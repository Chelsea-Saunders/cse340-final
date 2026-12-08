import {
    getAllProductsAdmin, 
    getInventory,
    getProductByIdAdmin, 
    createProduct, 
    updateProduct,
    archiveProduct,
    restoreProduct
} from '../models/productModel.js';

import {
    uploadImage,
    safeDeleteImage
} from '../utils/storageUtils.js';

import * as employeeModel
    from '../models/employeeModel.js';

export const showAddForm = (req, res) => {
    res.render('admin/edit-product', { 
        title: 'Add Product', 
        product: null
     });
};

export const addProduct = async (req, res, next) => {

    let image = null;
    let productCreated = false;

    try {
        image = await uploadImage(req.file);

        await createProduct({
            name: req.body.name,
            category: req.body.category,
            description: req.body.description,
            price: req.body.price,
            stock_quantity: req.body.stock_quantity,
            image_sm: image.url,
            image_med: image.url,
            image_lg: image.url,
            image_identifier: image.identifier
        });

        productCreated = true;

        res.redirect('/dashboard/products');

    }catch (err) {

        if (image && !productCreated) {
            await safeDeleteImage(image.identifier);
        }

        console.error(err);
        next(err);
    }
};

export const showEditForm = async (req, res, next) => {
    try {
        const product = await getProductByIdAdmin(req.validatedId);

        if (!product) {
            const err = new Error('Product not found');
            err.status = 404;
            return next(err);
        }
        res.render('admin/edit-product', { title: 'Edit Product', product });
    } catch (err) {
        console.error(err);
        next(err);
    }
};

export const editProduct = async (req, res, next) => {

    let image = null;
    let productUpdated = false;

    try {
        const existingProduct = await getProductByIdAdmin(req.validatedId);

        if(!existingProduct) {
            return res.status(404).send('Product not found');
        }

        image = req.file
            ? await uploadImage(req.file)
            : null;

        await updateProduct(req.validatedId, {
            name: req.body.name,
            category: req.body.category,
            description: req.body.description,
            price: req.body.price,
            stock_quantity: req.body.stock_quantity,
            image_sm: image?.url || existingProduct.image_sm,
            image_med: image?.url || existingProduct.image_med,
            image_lg: image?.url || existingProduct.image_lg,
            image_identifier: image?.identifier || existingProduct.image_identifier
        });

        productUpdated = true;

    if (image && existingProduct.image_identifier) {
        await safeDeleteImage(
            existingProduct.image_identifier
        );
    }
    
    res.redirect('/dashboard/products');

    } catch (err) {

        if (image && !productUpdated) {
            await safeDeleteImage(image.identifier);
        }

        console.error(err);
        next(err);
    }
};

// archive product
export const removeProduct = async (req, res, next) => {
    try {
        const product = await archiveProduct(
            req.validatedId
        );

        if (!product) {
            return res.status(404).send(
                'Product not found or already archived'
            );
        }

        res.redirect('/dashboard/products');

    } catch (err) {
        console.error(err);
        next(err);
    }
};

// restore archived product
export const restoreArchivedProduct = async (req, res, next) => {
    try {
        const product = await restoreProduct(
            req.validatedId
        );

        if (!product) {
            return res.status(404).send(
                'Product not found or already active'
            );
        }

        res.redirect('/dashboard/products');

    } catch (err) {
        console.error(err);
        next(err);
    }
};

// manage products page
export const showManageProducts = async (req, res, next) => {
    try {

        const user = req.session.user;
        const isAdmin = user.role === 'admin';
        const permissions = isAdmin
            ? []
            : await employeeModel.getEmployeePermissions(user.id);
        const canManageProducts = 
            isAdmin ||
            permissions.includes('manage_products');
        const canViewInventory = 
            isAdmin || permissions.includes('view_inventory');

            if (!canManageProducts && !canViewInventory) {
                return res.status(403).send(
                    'Access denied'
                );
            }

            const products = canViewInventory
                ? await getInventory()
                : await getAllProductsAdmin();

            const summary = canViewInventory
                ? products.reduce(
                    (totals, product) => {
                        totals.totalStock += product.stock_quantity;
                        totals.totalReserved += product.reserved_quantity;
                        totals.totalAvailable += product.available_quantity;

                        return totals;
                    },
                    {
                        totalProducts: products.length,
                        totalStock: 0,
                        totalReserved: 0,
                        totalAvailable: 0
                    }
                )
                : null;

        res.render('admin/products', {
            title: 'Products & Inventory',
            user,
            products,
            summary,
            canManageProducts,
            canViewInventory
        });

    } catch (err) {
        return next (err);
    }
};