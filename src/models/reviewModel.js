import pool from '../db/pgSQL.js';

// get all reviews
export const getReviewsByProductId = async (productId) => {
    const result = await pool.query(
        `SELECT
            r.*,
            u.name AS reviewer_name,
            rr.id AS response_id,
            rr.response AS store_response,
            rr.created_at AS response_created_at,
            rr.updated_at AS response_updated_at
        FROM reviews r
            INNER JOIN users u
                ON r.user_id = u.id
            LEFT JOIN review_responses rr
                ON r.id = rr.review_id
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

// get all reviews for staff management
export const getAllReviews = async () => {
    const result = await pool.query(
        `SELECT
            r.*,
            u.name AS reviewer_name,
            p.name AS product_name,
            p.image_sm,
            rr.id AS response_id,
            rr.response AS store_response,
            rr.responded_by,
            staff.name AS responder_name,
            rr.created_at AS response_created_at,
            rr.updated_at AS response_updated_at
        FROM reviews r
            INNER JOIN users u
                ON r.user_id = u.id
            INNER JOIN products p
                ON r.product_id = p.id
            LEFT JOIN review_responses rr
                ON r.id = rr.review_id
            LEFT JOIN users staff
                ON rr.responded_by = staff.id
            ORDER BY r.created_at DESC, r.id DESC`
    );

    return result.rows;
};

// get response for specific review
export const getReviewResponse = async (reviewId) => {
    const result = await pool.query(
        `SELECT
            rr.*,
            u.name AS responder_name
        FROM review_responses rr
            LEFT JOIN users u
                ON rr.responded_by = u.id
        WHERE rr.review_id = $1`,
        [reviewId]
    );

    return result.rows[0] || null;
};

// create admin/employee response
export const createReviewResponse = async ({
    reviewId,
    respondedBy,
    response
}) => {
    const result = await pool.query(
        `INSERT INTO review_responses (
        review_id,
        responded_by,
        response
    )
    VALUES ($1, $2, $3)
    RETURNING *`,
    [reviewId, respondedBy, response]
    );

    return result.rows[0];
};

// update and admin/employee response
export const updateReviewResponse = async ({
    reviewId,
    respondedBy,
    response
}) => {
    const result = await pool.query(
        `UPDATE review_responses
        SET response = $1,
            responded_by = $2,
            updated_at = NOW()
        WHERE review_id = $3
        RETURNING *`,
        [response, respondedBy, reviewId]
    );

    return result.rows[0] || null;
};

// delete admin/employee response
export const deleteReviewResponse = async (reviewId) => {
    const result = await pool.query(
        `DELETE FROM review_responses
        WHERE review_id = $1
        RETURNING *`,
        [reviewId]
    );

    return result.rows[0] || null;
};

// remove customer review
export const moderateReview = async (reviewId) => {
    const result = await pool.query(
        `DELETE FROM reviews
        WHERE id = $1
        RETURNING *`,
        [reviewId]
    );

    return result.rows[0] || null;
};