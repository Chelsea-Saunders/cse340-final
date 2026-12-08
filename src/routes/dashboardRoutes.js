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

import * as reviewController
    from '../controllers/reviewController.js';

// middleware
import { 
    requireLogin,
    requireEmployee,
    requireAdmin, 
    requirePermission,
    requireAnyPermission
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

import { validateEmployeePermissions
} from '../middleware/employeeMiddleware.js';

import { validateReviewResponse
} from '../middleware/reviewMiddleware.js';

import { validateOrderStatus
} from '../middleware/orderMiddleware.js';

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
    requirePermission('manage_messages'), 
    contactController.showContactMessages
);

router.post(
    '/contact-messages/:id/respond', 
    requirePermission('manage_messages'), 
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
    validateEmployeePermissions,
    employeeController.addEmployee
);

// employee permissions page
router.get(
    '/employees/:id/edit',
    requireAdmin,
    validateId('params', 'id'),
    employeeController.showEditEmployee
);

// update employee permission
router.post(
    '/employees/:id/permissions', 
    requireAdmin, 
    validateId('params', 'id'),
    validateEmployeePermissions,
    employeeController.updateEmployeePermissions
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
    requireAnyPermission(
        'manage_products',
        'view_inventory'
    ),
    productController.showManageProducts
);

router.get(
    '/add', 
    requirePermission('manage_products'), 
    productController.showAddForm
);
router.post(
    '/add', 
    requirePermission('manage_products'),
    uploadProductImage,
    validateProductDetails,
    validateStockQuantity,
    requireProductImage, 
    productController.addProduct
);

router.get(
    '/edit/:id', 
    requirePermission('manage_products'), 
    validateId('params', 'id'),
    productController.showEditForm
);

router.post(
    '/edit/:id', 
    requirePermission('manage_products'),
    validateId('params', 'id'),
    uploadProductImage, 
    validateProductDetails,
    validateStockQuantity,
    productController.editProduct
);

// ARCHIVE
router.post(
    '/archive/:id', 
    requirePermission('manage_products'),
    validateId('params', 'id'),
    productController.removeProduct
);

// RESTORE ARCHIVED
router.post(
    '/restore/:id',
    requirePermission('manage_products'),
    validateId('params', 'id'),
    productController.restoreArchivedProduct
);

router.get(
    '/orders',
    requirePermission('manage_orders'),
    orderController.showManageOrders
);

router.post(
    '/orders/:id/status',
    requirePermission('manage_orders'),
    validateId('params', 'id'),
    validateOrderStatus,
    orderController.updateOrderStatus
);

// inventory
router.get(
    '/inventory',
    requirePermission('view_inventory'),
    inventoryController.showInventory
);

// store overview
router.get(
    '/store-overview',
    requirePermission('view_store_overview'),
    storeController.showStoreOverview
);

// reviews management
router.get(
    '/manage-reviews',
    requireAnyPermission(
        'respond_to_reviews',
        'moderate_reviews'
    ),
    reviewController.showManageReviews
);

// respond to reviews
router.post(
    '/manage-reviews/:id/respond',
    requirePermission('respond_to_reviews'),
    validateId('params', 'id'),
    validateReviewResponse,
    reviewController.submitReviewResponse
);

// edit review response
router.post(
    '/manage-reviews/:id/edit-response',
    requirePermission('respond_to_reviews'),
    validateId('params', 'id'),
    validateReviewResponse,
    reviewController.editReviewResponse
);

// delete review
router.post(
    '/manage-reviews/:id/delete-response',
    requirePermission('respond_to_reviews'),
    validateId('params', 'id'),
    reviewController.removeReviewResponse
);

// moderate review
router.post(
    '/manage-reviews/:id/moderate',
    requirePermission('moderate_reviews'),
    validateId('params', 'id'),
    reviewController.moderateReview
);

export default router;