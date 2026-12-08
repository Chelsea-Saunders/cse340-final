import pool from '../db/pgSQL.js';
import * as cartUtils from '../utils/cartUtils.js';
import {
    canTransitionOrderStatus
} from '../utils/orderStatusUtils.js';

// checkout validation (helps distinguish expected checkout problems from unexpected database or server errors)
export class CheckoutError extends Error {
    constructor(message) {
        super(message);
        this.name = 'CheckoutError';
    }
}

export const createOrder = async (order, sessionId, checkoutSnapshot) => {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        // identify products with active reservations
        const reservationResult = await client.query(
            `SELECT product_id
            FROM inventory_reservations
            WHERE session_id = $1
                AND expires_at > clock_timestamp()
            ORDER BY product_id`,
            [sessionId]
        );

        // prevent checkout with an empty/expired cart
        if (reservationResult.rows.length === 0) {
            throw new CheckoutError(
                'Your cart is empty or your reservation has expired'
            );
        }

        const productIds = reservationResult.rows.map(
            row => row.product_id
        );

        // lock reserved products in consistent ID order
        const productResult = await client.query(
            `SELECT id, name, price, stock_quantity
            FROM products
            WHERE id = ANY($1::integer[])
                AND is_active = TRUE
            ORDER BY id
            FOR UPDATE`,
            [productIds]
        );

        // verify all products are still available
        if (productResult.rows.length !== productIds.length) {
            throw new CheckoutError(
                'A product in your cart is no longer available'
            );
        }

        // recheck customers active reservation
        const activeResult = await client.query(
            `SELECT id, product_id, quantity, expires_at
            FROM inventory_reservations
            WHERE session_id = $1
                AND product_id = ANY($2::integer[])
                AND expires_at > clock_timestamp()
            ORDER BY product_id
            FOR UPDATE`,
            [sessionId, productIds]
        );

        if (activeResult.rows.length !== productIds.length) {
            throw new CheckoutError(
                'Your cart has changed or a reservation has expired. Please review your cart'
            );
        }

        // validate inventory and prepare order items
        const items = activeResult.rows.map(reservation => {
            const product = productResult.rows.find(
                product => product.id === reservation.product_id
            );

            if (
                !Number.isInteger(reservation.quantity) ||
                reservation.quantity < 1 ||
                reservation.quantity > 10
            ) {
                throw new CheckoutError(
                    'Your cart contains an invalid quantity'
                );
            }

            if (
                !product ||
                product.stock_quantity < reservation.quantity
            ) {
                throw new CheckoutError(
                    'A product in your cart has insufficient inventory'
                );
            }

            return {
                id: product.id,
                name: product.name,
                price: Number(product.price),
                quantity: reservation.quantity,
                reservationId: reservation.id,
                expiresAt: reservation.expires_at
            };
        });

        // build a snapshot
        const databaseSnapshot = cartUtils.createCartSnapshot(items);

        if (
            !Array.isArray(checkoutSnapshot) || 
            checkoutSnapshot.length === 0
        ) {
            throw new CheckoutError(
                'Please review your cart before placing an order'
            );
        }

        //sort snapshots for comparison
        const sortedCheckoutSnapshot = [
            ...checkoutSnapshot].sort(
                (a, b) => a.productId - b.productId
            );

        const sortedDatabaseSnapshot = [
            ...databaseSnapshot].sort(
                (a, b) => a.productId - b.productId
            );

        // verify cart matches what customer reviewed
        if (
            JSON.stringify(sortedCheckoutSnapshot) !==
            JSON.stringify(sortedDatabaseSnapshot)
        ) {
            throw new CheckoutError(
                'Your cart has changed. Please review your cart before placing your order.'
            );
        }

        // verify inventory against active reservations
        for (const product of productResult.rows) {
            const reservedResult = await client.query(
                `SELECT COALESCE(SUM(quantity), 0) AS reserved
                FROM inventory_reservations
                WHERE product_id = $1
                    AND expires_at > clock_timestamp()`,
                [product.id]
            );

            const reserved = Number(
                reservedResult.rows[0].reserved
            );

            if (reserved > product.stock_quantity) {
                throw new CheckoutError(
                    'Inventory has changed. Please review your cart.'
                );
            }
        }

        // calculate order total with database prices
        const total = cartUtils.getCartTotal(items);

        if (!Number.isFinite(total) || total < 0 || total > 99999999.99) {
            throw new CheckoutError(
                'Unable to calculate your order total'
            );
        }

        // verify reservations haven't expired during checkout
        const expirationResult = await client.query(
            `SELECT id
            FROM inventory_reservations
            WHERE session_id = $1
                AND id = ANY($2::bigint[])
                AND expires_at > statement_timestamp()`,
            [sessionId, items.map(item => item.reservationId)]
        );

        if (expirationResult.rows.length !== items.length) {
            throw new CheckoutError(
                'Your reservation has expired. Please review your cart'
            );
        }

        const orderResult = await client.query(
            `INSERT INTO orders (
                user_id,
                full_name, 
                address, 
                city, 
                state, 
                zip, 
                total
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7)
            RETURNING id`,
            [
                order.userId, 
                order.fullName, 
                order.address, 
                order.city,
                order.state,
                order.zip,
                total
            ]
        );

        const orderId = orderResult.rows[0].id;

        await client.query(
            `INSERT INTO order_status_history (
                order_id, 
                old_status,
                new_status,
                changed_by
            )
            VALUES ($1, $2, $3, $4)`,
            [
                orderId,
                null,
                'pending',
                order.userId
            ]
        );

        for (const item of items) {
            await client.query(
                `INSERT INTO order_items (
                    order_id, 
                    product_id, 
                    product_name, 
                    quantity, 
                    unit_price
                    )
                VALUES ($1, $2, $3, $4, $5)`,
                [
                    orderId, 
                    item.id, 
                    item.name,
                    item.quantity,
                    item.price
                ]
            );

            // deduct purchased inventory
            const stockResult = await client.query(
                `UPDATE products
                SET stock_quantity = stock_quantity - $1
                WHERE id = $2
                    AND is_active = TRUE
                    AND stock_quantity >= $1
                RETURNING stock_quantity`,
                [item.quantity, item.id]
            );

            if (stockResult.rowCount !== 1) {
                throw new CheckoutError(
                    'A product in your cart has insufficient inventory'
                );
            }

        }

        // delete purchases reservations
        const deleteResult = await client.query(
            `DELETE FROM inventory_reservations
            WHERE session_id = $1
                AND id = ANY($2::bigint[])`,
            [sessionId, items.map(item => item.reservationId)]
        );

        if (deleteResult.rowCount !== items.length) {
            throw new CheckoutError(
                'Unable to finalize your cart reservations'
            );
        }

        await client.query('COMMIT');

        return orderId;
    } catch (err) {
        await client.query('ROLLBACK');
        throw err;
    } finally {
        client.release();
    }
};

// check order id and user to prevent customer from viewing anyone else's order
export const getOrderById = async (orderId, userId) => {
    const result = await pool.query(
        `SELECT 
            id,  
            total, 
            status, 
            created_at
        FROM orders
        WHERE id = $1
            AND user_id = $2`,
        [orderId, userId]
    );

    return result.rows[0] || null;
};

// customer order history
export const getOrderByUserId= async (userId) => {
    const result = await pool.query(
        `SELECT
            id,
            total,
            status,
            created_at
        FROM orders
        WHERE user_id = $1
        ORDER BY created_at DESC, id DESC`,
        [userId]
    );

    return result.rows;
};

// get all orders for admin
export const getAllOrders = async () => {
    const result = await pool.query(
        `SELECT
            o.id,
            o.user_id,
            o.full_name,
            o.address,
            o.city,
            o.state,
            o.zip,
            o.total,
            o.status,
            o.created_at,
            u.email
        FROM orders o
            INNER JOIN users u 
                ON u.id = o.user_id
        ORDER BY o.created_at DESC, o.id DESC`
    );

    return result.rows;
};

// retrieve order items
export const getOrderItems = async (orderId) => {
    const result = await pool.query(
        `SELECT 
            product_name,
            quantity,
            unit_price
        FROM order_items
        WHERE order_id = $1
        ORDER BY id`,
        [orderId]
    );

    return result.rows;
};

// get status history
export const getOrderStatusHistory = async (orderId) => {
    const result = await pool.query(
        `SELECT
            osh.id,
            osh.order_id,
            osh.old_status,
            osh.new_status,
            osh.changed_by,
            osh.changed_at,
            u.name AS changed_by_name
        FROM order_status_history osh
            LEFT JOIN users u
                ON osh.changed_by = u.id
        WHERE osh.order_id = $1
        ORDER BY osh.changed_at ASC, osh.id ASC`,
        [orderId]
    );

    return result.rows;
};

// get status history for customers record
export const getOrderStatusHistoryByUserId = async (userId) => {
    const result = await pool.query(
        `SELECT 
            osh.id,
            osh.order_id,
            osh.old_status,
            osh.new_status,
            osh.changed_at
        FROM order_status_history osh
            INNER JOIN orders o 
                ON osh.order_id = o.id
        WHERE o.user_id = $1
        ORDER BY
            osh.order_id,
            osh.changed_at ASC,
            osh.id ASC`,
        [userId]
    );

    return result.rows;
};

// update order status & record the status history
export const updateOrderStatus = async ({
    orderId,
    newStatus,
    changedBy
}) => {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        // lock the order so it doesn't duplicate the update
        const orderResult = await client.query(
            `SELECT id, status
            FROM orders
            WHERE id = $1
            FOR UPDATE`,
            [orderId]
        );

        //verify order
        if (orderResult.rowCount !== 1) {
            await client.query('ROLLBACK');

            return {
                success: false,
                reason: 'not_found'
            };
        }

        const oldStatus = orderResult.rows[0].status;

        // verify request transition
        if (!canTransitionOrderStatus(oldStatus, newStatus)) {
            await client.query('ROLLBACK');

            return {
                success: false,
                reason: 'invalid_transition'
            };
        }

        // show inventory again after cancelled order
        if (newStatus === 'cancelled') {
            const itemResult = await client.query(
                `SELECT
                    product_id,
                    SUM(quantity)::integer AS quantity
                FROM order_items
                WHERE order_id = $1
                GROUP BY product_id
                ORDER BY product_id`,
                [orderId]
            );

            // restore inventory in consistent product ID order
            for (const item of itemResult.rows) {
                const stockResult = await client.query(
                    `UPDATE products 
                    SET stock_quantity = stock_quantity + $1
                    WHERE id = $2
                    RETURNING id`,
                    [item.quantity, item.product_id]
                );

                // prevent incomplete inventory restoration
                if (stockResult.rowCount !== 1) {
                    await client.query('ROLLBACK');

                    return {
                        success: false,
                        reason: 'product_not_found'
                    };
                }
            }
        }

        // update status of current order
        await client.query(
            `UPDATE orders
            SET status = $1
            WHERE id = $2`,
            [newStatus, orderId]
        );

        // record status change
        await client.query(
            `INSERT INTO order_status_history (
            order_id,
            old_status,
            new_status,
            changed_by
            )
            VALUES ($1, $2, $3, $4)`,
            [
                orderId,
                oldStatus,
                newStatus,
                changedBy
            ]
        );

        await client.query('COMMIT');

        return {
            success: true,
            orderId,
            oldStatus,
            newStatus
        };
    } catch (err) {
        await client.query('ROLLBACK');
        throw err;
    } finally {
        client.release();
    }
};