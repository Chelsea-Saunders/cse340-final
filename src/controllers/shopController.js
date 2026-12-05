import * as productModel from '../models/productModel.js';
import * as reviewModel from '../models/reviewModel.js';

export const showAll = async (req, res, next) => {
    try {
        const products = await productModel.getAllProducts();
        res.render('shop/shop-all', { title: 'Shop All', products })
    } catch (err) {
        next(err);
    }
};

export const showLeather = async (req, res, next) => {
    try {
        const products = await productModel.getProductsByCategory('leather');
        res.render('shop/leather', { title: 'Leather', products });
    } catch (err) {
        next(err);
    }
};

export const showPhotography = async (req, res, next) => {
    try {
        const products = await productModel.getProductsByCategory('photography');
        res.render('shop/photography', { title: 'Photography', products });
    } catch (err) {
        next(err);
    }
};

export const showPrints = async (req, res, next) => {
    try {
        const products = await productModel.getProductsByCategory('screen-prints');
        res.render('shop/screen-prints', { title: 'Screen Prints', products });
    } catch (err) {
        next(err);
    }
};

export const showItem = async (req, res, next) => {
    try {
        const product = await  productModel.getProductById(
            req.validatedId
        );

        if (!product) {
            const err = new Error('Product not found');
            err.status = 404;
            return next(err);
        }

        // get reviews and rating
        const [reviews, reviewSummary] = await Promise.all([
            reviewModel.getReviewsByProductId(product.id),
            reviewModel.getProductReviewSummary(product.id)
        ])

        //is user logged in
        const userId = req.session?.user?.id ?? null;

        // have they already left a review?
        const userReview = userId !== null
            ? reviews.find(
                    review => review.user_id === userId
            ) ?? null
            : null;

            return res.render('shop/item-details', {
                title: 'Item Details', 
                product,
                reviews,
                reviewSummary,
                userReview,
                canReview: userId !== null && !userReview,
                reviewCreated: req.query.review === 'created',
                reviewDuplicate: req.query.review === 'duplicate'
            });

    } catch (err) {
        return next(err);
    }
};

export const getProductAvailability = async (req, res, next) => {
    try {
        const product = await productModel.getProductById(req.validatedId);

        if (!product) {
            return res.status(404).json({
                message: 'Product not found'
            });
        }

        res.set('Cache-Control', 'no-store');

        res.json({
            id: product.id,
            available_quantity: product.available_quantity
        });
    } catch (err) {
        next(err);
    }
};