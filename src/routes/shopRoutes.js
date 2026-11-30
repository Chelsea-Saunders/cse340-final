import { Router } from 'express';

import {
    showAll, 
    showLeather, 
    showPhotography, 
    showPrints, 
    showItem,
    getProductAvailability
} from '../controllers/shopController.js';

import {
    validateId
} from '../middleware/validateMiddleware.js';

const router = Router();

router.get('/', showAll);
router.get('/leather', showLeather);
router.get('/photography', showPhotography);
router.get('/screen-prints', showPrints);

// individual product
router.get(
    '/item/:id', 
    validateId('params', 'id'),
    showItem
);

// current available inventory
router.get(
    '/item/:id/availability', 
    validateId('params', 'id'),
    getProductAvailability
);

export default router;