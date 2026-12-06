import * as reviewModel 
    from '../models/reviewModel.js';

import * as productModel
    from '../models/productModel.js';

import * as employeeModel
    from '../models/employeeModel.js';


// submit new product review
export const submitReview = async (req, res, next) => {
    const userId = req.session.user.id;
    const productId = req.validatedProductId;
    const { rating, comment } = req.body;

    try {
        const product = await productModel.getProductById(
            productId
        );

        if (!product) {
            return res.status(404).send('Product not found');
        }

        await reviewModel.createReview({
            userId,
            productId,
            rating,
            comment
        });

        return res.redirect(
            `/shop/item/${productId}?review=created#reviews`
        );
    } catch (err) {
        // prevent duplicates
        if (
            err.code === '23505' &&
            err.constraint === 'reviews_user_id_product_id_key'
        ) {
            return res.redirect(
                `/shop/item/${productId}?review=duplicate#reviews`
            );
        }

        return next(err);
    }
};

// display all reviews of user
export const showMyReviews = async (req, res, next) => {
    try {
        const reviews = await reviewModel.getReviewsByUserId(
            req.session.user.id
        );

        return res.render('users/my-reviews', {
            title: 'My Reviews',
            user: req.session.user,
            reviews,
            updated: req.query.updated === '1',
            deleted: req.query.deleted === '1'
        });
    } catch (err) {
        return next(err);
    }
};

// edit review form
export const showEditReview = async (req, res, next) => {
    try {
        const review = await reviewModel.getReviewById(
            req.validatedReviewId,
            req.session.user.id
        );

        if (!review) {
            return res.status(404).send('Review not found');
        }

        return res.render('users/edit-review', {
            title: 'Edit Review', 
            user: req.session.user,
            review
        });
    } catch (err) {
        return next(err);
    }
};

// update review
export const editReview = async (req, res, next) => {
    try {
        const updated = await reviewModel.updateReview({
            reviewId: req.validatedReviewId,
            userId: req.session.user.id,
            rating: req.body.rating,
            comment: req.body.comment
        });

        if (!updated) {
            return res.status(404).send('Review not found');
        }

        return res.redirect('/dashboard/reviews?updated=1');
    } catch (err) {
        return next(err);
    }
};

// delete review
export const removeReview = async (req, res, next) => {
    try {
        const deleted = await reviewModel.deleteReview(
            req.validatedReviewId, 
            req.session.user.id
        );

        if (!deleted) {
            return res.status(404).send('Review not found');
        }

        return res.redirect('/dashboard/reviews?deleted=1');
    } catch (err) {
        return next(err);
    }
};

// REVIEWS
// show reviews
export const showManageReviews = async (req, res, next) => {
    try {
        const user = req.session.user;
        const permissions = user.role === 'admin'
            ? ['respond_to_reviews', 'moderate_reviews']
            : await employeeModel.getEmployeePermissions(
                user.id
            );
        const canRespond = permissions.includes(
            'respond_to_reviews'
        );

        const canModerate = permissions.includes(
            'moderate_reviews'
        );

        if (!canRespond && !canModerate) {
            return res.status(403).send(
                'Access Denied'
            );
        }

        const reviews = await reviewModel.getAllReviews();

        return res.render('employee/manage-reviews', {
            title: 'Product Review Management',
            user,
            reviews,
            canRespond,
            canModerate,
            totalReviews: reviews.length,
            unansweredReviews: reviews.filter(
                review=> !review.response_id
            ).length,
            responseStatus: req.query.response,
            reviewStatus: req.query.review
        });

    } catch (err) {
        return next(err);
    }
};

// submit response 
export const submitReviewResponse = async (req, res, next) => {
    try {
        await reviewModel.createReviewResponse({
            reviewId: req.validatedId,
            respondedBy: req.session.user.id,
            response: req.validatedResponse
        });

        return res.redirect(
            '/dashboard/manage-reviews?response=created'
        );

    } catch (err) {
        if (err.code === '23505') {
            return res.redirect(
                '/dashboard/manage-reviews?response=duplicate'
            );
        }

        if (err.code === '23503') {
            return res.status(404).send(
                'Review or responding user not found'
            );
        }

        return next(err);
    }
};

// edit response
export const editReviewResponse = async (req, res, next) => {
    try {
        const updated = await reviewModel.updateReviewResponse({
            reviewId: req.validatedId,
            respondedBy: req.session.user.id,
            response: req.validatedResponse
        });

        if (!updated) {
            return res.status(404).send(
                'Review response not found'
            );
        }

        return res.redirect(
            '/dashboard/manage-reviews?response=updated'
        );
    } catch (err) {
        return next(err);
    }
};

// delete response
export const removeReviewResponse = async (req, res, next) => {
    try {
        const deleted = await reviewModel.deleteReviewResponse(
            req.validatedId
        );

        if (!deleted) {
            return res.status(404).send(
                'Review response not found'
            );
        }

        return res.redirect(
            '/dashboard/manage-reviews?response=deleted'
        );
    } catch (err) {
        return next(err);
    }
};

// moderate a review
export const moderateReview = async (req, res, next) => {
    try {
        const deleted = await reviewModel.moderateReview(
            req.validatedId
        );

        if (!deleted) {
            return res.status(404).send(
                'Review not found'
            );
        } 

        return res.redirect(
            '/dashboard/manage-reviews?review=removed'
        );
        
    } catch (err) {
        return next(err);
    }
}