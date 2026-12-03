// import express from 'express';
import { Router } from 'express';

// controllers
import * as dashboardController 
    from '../controllers/dashboardController.js';

import * as userController
    from '../controllers/userController.js';

import * as employeeController 
    from '../controllers/employeeController.js';

import * as productController
    from '../controllers/productController.js';

import * as contactController
    from '../controllers/contactController.js';

import * as orderController
    from '../controllers/orderController.js';

import * as inventoryController
    from '../controllers/inventoryController.js';

import * as storeController
    from '../controllers/storeController.js';

// middleware
import { 
    requireLogin,
    requireEmployee,
    requireAdmin
} from '../middleware/authMiddleware.js';

import {
    validateProfileName, 
    validatePasswordChange
} from '../middleware/userValidation.js';

import { validateId } 
    from '../middleware/validateMiddleware.js';

import { 
    validateContactResponse,
    validateContactEdit
} from '../middleware/contactMiddleware.js';

import {
    validateStockQuantity,
    validateProductDetails,
    requireProductImage
} from '../middleware/productMiddleware.js';

import { uploadProductImage }
    from '../middleware/uploadMiddleware.js';

const router = Router();

// require authentication for all dashboard routes
router.use(requireLogin);

// general dashboard
router.get(
    '/',
    dashboardController.showDashboard
);

// user profile
router.get(
    '/profile',
    userController.showProfile
);

router.post(
    '/profile', 
    validateProfileName,
    userController.updateProfile
);

// messages
router.get(
    '/messages', 
    contactController.showMyMessages
);

router.get(
    '/messages/:id/edit',
    validateId('params', 'id'),
    contactController.showEditMessage
);

router.post(
    '/messages/:id/edit',
    validateId('params', 'id'),
    validateContactEdit,
    contactController.editContactMessage
);

router.post(
    '/messages/:id/delete',
    validateId('params', 'id'),
    contactController.removeContactMessage
);

// account security
router.get(
    '/security', 
    userController.showSecurity
);

router.post(
    '/security', 
    validatePasswordChange,
    userController.updatePassword
);

// employee dashboard
router.get(
    '/employee', 
    requireEmployee, 
    dashboardController.showEmployeeDashboard
);

// contact message management
router.get(
    '/contact-messages', 
    requireEmployee, 
    contactController.showContactMessages
);

router.post(
    '/contact-messages/:id/respond', 
    requireEmployee, 
    validateId('params', 'id'),
    validateContactResponse,
    contactController.respondToContactMessage
);

// admin dashboard
router.get(
    '/admin', 
    requireAdmin, 
    dashboardController.showAdminDashboard
);

// admin employee management
router.get(
    '/employees', 
    requireAdmin, 
    employeeController.showManageEmployees
);

router.post(
    '/employees/add', 
    requireAdmin, 
    validateId('body', 'userId'),
    employeeController.addEmployee
);

router.post(
    '/employees/remove/:id', 
    requireAdmin, 
    validateId('params', 'id'),
    employeeController.removeEmployee
);

// product management
router.get(
    '/products', 
    requireAdmin, 
    productController.showManageProducts
);

router.get(
    '/add', 
    requireAdmin, 
    productController.showAddForm
);
router.post(
    '/add', 
    requireAdmin, 
    uploadProductImage,
    validateProductDetails,
    validateStockQuantity,
    requireProductImage, 
    productController.addProduct
);

router.get(
    '/edit/:id', 
    requireAdmin, 
    validateId('params', 'id'),
    productController.showEditForm
);

router.post(
    '/edit/:id', 
    requireAdmin, 
    validateId('params', 'id'),
    uploadProductImage, 
    validateProductDetails,
    validateStockQuantity,
    productController.editProduct
);

router.post(
    '/delete/:id', 
    requireAdmin, 
    validateId('params', 'id'),
    productController.removeProduct
);

router.get(
    '/orders',
    requireAdmin,
    orderController.showManageOrders
);

// inventory
router.get(
    '/inventory',
    requireAdmin,
    inventoryController.showInventory
);

// store overview
router.get(
    '/store-overview',
    requireAdmin,
    storeController.showStoreOverview
);

export default router;