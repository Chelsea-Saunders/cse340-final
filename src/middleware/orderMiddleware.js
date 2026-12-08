import {
    isValidOrderStatus
} from '../utils/orderStatusUtils.js';

// validate order status
export const validateOrderStatus = (req, res, next) => {
    const status = req.body?.status;

    if (
        typeof status !== 'string' || 
        !isValidOrderStatus(status)
    ) {
        return res.status(400).send('Invalid order status');
    }

    req.validatedOrderStatus = status

    return next();
};