import { Router } from 'express';

import { 
    requireLogin 
} from '../middleware/authMiddleware.js';

import {
    validateCheckoutSession,
    validateShippingInfo
} from '../middleware/checkoutMiddleware.js';

import { 
    showCheckout,
    placeOrder,
    showConfirmation,
    showMyOrders
} from '../controllers/checkoutController.js';


const router = Router();

// make sure all checkouts are authenticated
router.use(requireLogin);

// checkout page
router.get('/', showCheckout);

// orders history
router.get('/orders', showMyOrders);

// order confirmation
router.get(
    '/confirmation/:orderId', showConfirmation);

router.post(
    '/',
    validateCheckoutSession,
    validateShippingInfo,
    placeOrder
);


export default router;