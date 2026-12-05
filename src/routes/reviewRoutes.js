import { Router } from 'express';

// controllers
import * as reviewController
    from '../controllers/reviewController.js';

// middleware
import { requireLogin }
    from '../middleware/authMiddleware.js';

import {
    validateProductId,
    validateReviewId,
    validateReviewSubmission
} from '../middleware/reviewMiddleware.js';

const router = Router();

router.use(requireLogin);

// submit product review
router.post(
    '/product/:productId', 
    validateProductId,
    validateReviewSubmission,
    reviewController.submitReview
);

// display a user's reviews
router.get(
    '/', 
    reviewController.showMyReviews
);

// edit review form
router.get(
    '/:reviewId/edit',
    validateReviewId,
    reviewController.showEditReview
);

// update review
router.post(
    '/:reviewId/edit',
    validateReviewId,
    validateReviewSubmission,
    reviewController.editReview
);

// delete review
router.post(
    '/:reviewId/delete',
    validateReviewId,
    reviewController.removeReview
);

export default router;