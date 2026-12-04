import {
    parseInteger,
    parsePrice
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
        return res.status(400).type('text/plain').send(
            'Please upload a product image'
        );
    }

    next();
};

// validate product information
export const validateProductDetails = (req, res, next) => {
    const name = typeof req.body?.name === 'string'
        ? req.body.name.trim()
        : '';

    const category = typeof req.body?.category === 'string'
        ? req.body.category.trim()
        : '';

    const description = req.body?.description ?? '';

    const price = parsePrice(req.body?.price);

    if (name.length < 1 || name.length > 150) {
        return res.status(400).send(
            'Product name must contain 1 to 150 characters'
        );
    }

    const allowedCategories = [
        'leather',
        'photography',
        'screen-prints'
    ];

    if (!allowedCategories.includes(category)) {
        return res.status(400).send(
            'Invalid product catefory'
        );
    }

    if (typeof description !== 'string') {
        return res.status(400).send(
            'Invalid product description'
        );
    }

    if (price === null) {
        return res.status(400).send(
            'Price must be between 0 and 99999999.99 with no more than two decimal places'
        );
    }

    req.body.name = name;
    req.body.category = category;
    req.body.description = description.trim();
    req.body.price = price;

    next();
};