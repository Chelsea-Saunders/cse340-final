import pool from '../db/pgSQL.js';

export const getStoreSummary = async () => {
    const result = await pool.query(
        `SELECT
            (SELECT COUNT(*)::integer
                FROM products) 
                WHERE is_active = TRUE) AS total_products,

            (SELECT COUNT(*)::integer
                FROM products p
                    LEFT JOIN (
                        SELECT 
                            product_id,
                            SUM(quantity) AS reserved_quantity
                        FROM inventory_reservations
                        WHERE expires_at > NOW()
                        GROUP BY product_id
                        ) r ON r.product_id = p.id
                WHERE p.is_active = TRUE
                    AND p.stock_quantity -
                    COALESCE(r.reserved_quantity, 0) = 1
            ) AS low_stock_products,

            (SELECT COUNT(*)::integer
                FROM users
                WHERE role = 'user') AS total_customers,

            (SELECT COUNT(*)::integer
                FROM orders) AS total_orders,

            (SELECT COUNT(*)::integer
                FROM orders
                WHERE status = 'pending') AS pending_orders,

            (SELECT COUNT(*)::integer
                FROM contact_messages
                WHERE status = 'pending') AS pending_messages,

            (SELECT COALESCE(SUM(total), 0)
                FROM orders
                WHERE status != 'cancelled') AS total_order_value`
    );

    return result.rows[0];
};

export const getOrderStatusBreakdown = async () => {
    const result = await pool.query(
        `SELECT
            status,
            COUNT(*)::integer AS order_count
        FROM orders
        GROUP BY status`
    );

    return result.rows;
};

export const getRecentOrders = async () => {
    const result = await pool.query(
        `SELECT
            o.id,
            o.full_name,
            o.total,
            o.status,
            o.created_at
        FROM orders o
        ORDER BY o.created_at DESC, o.id DESC
        LIMIT 10`
    );

    return result.rows;
}