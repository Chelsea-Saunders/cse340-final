import pool from '../db/pgSQL.js';

// get all reviews
export const getReviewsByProductId = async (productId) => {
    const result = await pool.query(
        `SELECT r.*, u.name AS reviewer_name
        FROM reviews r
            INNER JOIN users u 
                ON r.user_id = u.id
        WHERE r.product_id = $1
        ORDER BY r.created_at DESC`,
        [productId]
    );

    return result.rows;
};

// get all reviews by user
export const getReviewsByUserId = async (userId) => {
    const result = await pool.query(
        `SELECT r.*, p.name AS product_name, p.image_sm
        FROM reviews r
        INNER JOIN products p
            ON r.product_id = p.id
        WHERE r.user_id = $1
        ORDER BY r.created_at DESC`,
        [userId]
    );

    return result.rows;
};

// get specific review created by user
export const getReviewById = async (reviewId, userId) => {
    const result = await pool.query(
        `SELECT r.*, p.name AS product_name, p.image_sm
        FROM reviews r
        INNER JOIN products p
            ON r.product_id = p.id
        WHERE r.id = $1
            AND r.user_id =$2`,
        [reviewId, userId]
    );

    return result.rows[0];
};

// create new review
export const createReview = async ({
    userId, 
    productId,
    rating,
    comment
}) => {
    const result = await pool.query(
        `INSERT INTO reviews
            (user_id, product_id, rating, comment)
        VALUES ($1, $2, $3, $4)
        RETURNING *`,
        [userId, productId, rating, comment]
    );

    return result.rows[0];
}

// update existing review
export const updateReview = async ({
    reviewId,
    userId,
    rating,
    comment
}) => {
    const result = await pool.query(
        `UPDATE reviews
        SET rating = $1,
            comment = $2,
            updated_at = NOW()
        WHERE id = $3
            AND user_id = $4
        RETURNING *`,
        [rating, comment, reviewId, userId]
    );

    return result.rows[0];
};

// delete a review
export const deleteReview = async (reviewId, userId) => {
    const result = await pool.query(
        `DELETE FROM reviews
        WHERE id = $1
            AND user_id = $2
        RETURNING *`,
        [reviewId, userId]
    );

    return result.rows[0];
};

// avg rating and total review count
export const getProductReviewSummary = async (productId) => {
    const result = await pool.query(
        `SELECT
            COUNT(*)::integer AS review_count,
            COALESCE(ROUND(AVG(rating), 1), 0)
                AS average_rating
        FROM reviews
        WHERE product_id = $1`,
        [productId]
    );

    return result.rows[0];
};