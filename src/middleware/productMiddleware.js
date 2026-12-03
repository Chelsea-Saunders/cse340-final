import {
    parseInteger
} from '../utils/validationUtils.js';

// validate what's in stock
export const validateStockQuantity = (req, res, next) => {
    const stockQuantity = parseInteger(
        req.body?.stock_quantity,
        0,
        2147483647
    );

    if (stockQuantity === null) {
        return res.status(400).send(
            'The stock quantity amount must me a non-negative whole number'
        );
    }

    req.body.stock_quantity = stockQuantity;

    next();
};

// require an uploaded product image
export const requireProductImage = (req, res, next) => {
    if (!req.file) {
        return res.status(400).send(
            'Please upload a product image'
        );
    }

    next();
};