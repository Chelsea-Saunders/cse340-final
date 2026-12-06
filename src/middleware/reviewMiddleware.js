const isValidId = (value) => {
    return (
        typeof value === 'string' &&
        /^\d+$/.test(value) &&
        Number.isSafeInteger(Number(value)) &&
        Number(value) > 0 &&
        Number(value) <= 2147483647
    );
};

// validate product id
export const validateProductId = (req, res, next) => {
    const { productId } = req.params;

    if (!isValidId(productId)) {
        return res.status(400).send('Invalid product ID');
    }

    req.validatedProductId = Number(productId);

    return next();
};

// validate review id
export const validateReviewId = (req, res, next) => {
    const { reviewId } = req.params;

    if(!isValidId(reviewId)) {
        return res.status(400).send('Invalid review ID');
    }

    req.validatedReviewId = Number(reviewId);

    return next();
};

// validate review submission/updates
export const validateReviewSubmission = (req, res, next) => {
    const { rating, comment } = req.body ?? {};

    const cleanRating =
        typeof rating === 'string' && /^[1-5]$/.test(rating)
            ? Number(rating)
            : null;

    const cleanComment = 
        typeof comment === 'string'
            ? comment.trim()
            : '';

    if (
        cleanRating === null ||
        !cleanComment ||
        cleanComment.length > 2000
    ) {
        return res.status(400).send(
            'Please provide a rating between 1 and 5 ' +
            'and a review between 1 and 2000 characters.'
        );
    }

    req.body.rating = cleanRating;
    req.body.comment = cleanComment;

    return next();
};

// Validate employee/admin review response
export const validateReviewResponse = (req, res, next) => {
    const response = req.body?.response;

    if (typeof response !== 'string') {
        return res.status(400).send(
            'Invalid review response'
        );
    }

    const trimmedResponse = response.trim();

    if (
        trimmedResponse.length < 1 ||
        trimmedResponse.length > 2000
    ) {
        return res.status(400).send(
            'Review response must be between 1 and 2000 characters'
        );
    }

    req.validatedResponse = trimmedResponse;

    return next();
};