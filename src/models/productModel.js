import pool from '../db/pgSQL.js';

export const getAllProducts = async () => {
    const result = await pool.query(
        `SELECT * 
        FROM products 
        WHERE is_active = TRUE
        ORDER BY category ASC, id DESC`
        );
    return result.rows;
};

// get active and archived products for admin
export const getAllProductsAdmin = async () => {
    const result = await pool.query(
        `SELECT *
        FROM products
        ORDER BY is_active DESC, id DESC`
    );

    return result.rows;
};

export const getProductById = async (id) => {
    const result = await pool.query(
        `SELECT 
            p.*,
            GREATEST(
                p.stock_quantity - COALESCE(
                (
                    SELECT SUM(r.quantity)
                    FROM inventory_reservations r
                    WHERE r.product_id = p.id
                        AND r.expires_at > NOW()
                    ), 0
                ), 0
            )::integer AS available_quantity
        FROM products p
        WHERE p.id = $1
            AND p.is_active = TRUE`,
        [id]
    );

    return result.rows[0];
};

// get archived products
export const getProductByIdAdmin = async (id) => {
    const result = await pool.query(
        `SELECT *
        FROM products
        WHERE id = $1`,
        [id]
    );

    return result.rows[0];
};

export const createProduct = async ({ 
    name, 
    category, 
    description, 
    price, 
    image_sm,
    image_med,
    image_lg ,
    image_identifier,
    stock_quantity
}) => {
    const result = await pool.query(
        `INSERT INTO products (
            name, 
            category, 
            description, 
            price, 
            image_sm,
            image_med,
            image_lg,
            image_identifier,
            stock_quantity
            )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING *`, 
        [
            name, 
            category, 
            description, 
            price, 
            image_sm,
            image_med,
            image_lg, 
            image_identifier,
            stock_quantity
        ]
    );
    return result.rows[0];
};

export const updateProduct = async (id, { 
    name, 
    category, 
    description, 
    price, 
    image_sm,
    image_med,
    image_lg,
    image_identifier,
    stock_quantity
}) => {
    const result = await pool.query(
        `UPDATE products
        SET name = $1, 
            category = $2, 
            description = $3, 
            price = $4, 
            image_sm = $5,
            image_med = $6,
            image_lg = $7,
            image_identifier = $8,
            stock_quantity = $9
        WHERE id = $10
        RETURNING *`, 
        [
            name, 
            category, 
            description, 
            price, 
            image_sm,
            image_med,
            image_lg, 
            image_identifier,
            stock_quantity,
            id
        ]
    );
    
    return result.rows[0];
};

// archive product
export const archiveProduct = async (id) => {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        // archive product
        const result = await pool.query(
            `UPDATE products
            SET is_active = FALSE,
                archived_at = NOW()
            WHERE id = $1
                AND is_active = TRUE
            RETURNING *`,
            [id]
        );

        // check if archived
        if (result.rowCount !== 1) {
            await client.query('ROLLBACK');
            return null;
        }

        await client.query(
            `DELETE FROM inventory_reservations
            WHERE product_id = $1`,
            [id]
        );

        await client.query('COMMIT');

        return result.rows[0] || null;

    } catch (err) {
        await client.query('ROLLBACK');
        throw err;

    } finally {
        client.release();
    }
};

// restore archived product
export const restoreProduct = async (id) => {
    const result = await pool.query(
        `UPDATE products
        SET is_active = TRUE,
            archived_at = NULL
        WHERE id =$1
            AND is_active = FALSE
        RETURNING *`,
        [id]
    );

    return result.rows[0] || null;
};

export const getProductsByCategory = async (category) => {
    const sql = 
        `SELECT * 
        FROM products 
        WHERE category = $1 
            AND is_active = TRUE
        ORDER BY id ASC`;
    const result = await pool.query(sql, [category]);
    return result.rows;
};

export const getInventory = async () => {
    const result = await pool.query(
        `SELECT
            p.id,
            p.name,
            p.category,
            p.image_sm,
            p.price,
            p.stock_quantity,
            p.is_active,
            p.archived_at,
            COALESCE(r.reserved_quantity, 0)::integer
                AS reserved_quantity,
            CASE
                WHEN p.is_active = TRUE
                THEN
                    GREATEST(
                        p.stock_quantity -
                        COALESCE(r.reserved_quantity, 0),
                        0
                    )
                ELSE 0
            END::integer AS available_quantity
        FROM products p
            LEFT JOIN (
                SELECT
                    product_id,
                    SUM(quantity) AS reserved_quantity
                FROM inventory_reservations
                WHERE expires_at > NOW()
                GROUP BY product_id
        ) r ON r.product_id = p.id
         ORDER BY p.category ASC, p.created_at ASC NULLS LAST, p.id ASC`
    );

    return result.rows;
};