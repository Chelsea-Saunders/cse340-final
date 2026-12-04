import {
    getAllProducts, 
    getProductById, 
    createProduct, 
    updateProduct, 
    deleteProduct
} from '../models/productModel.js';

import {
    uploadImage,
    safeDeleteImage
} from '../utils/storageUtils.js';

export const showAddForm = (req, res) => {
    res.render('admin/edit-product', { title: 'Add Product', product: null });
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
        const product = await getProductById(req.validatedId);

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
        const existingProduct = await getProductById(req.validatedId);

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

export const removeProduct = async (req, res, next) => {
    try {
        const existingProduct = await getProductById(
            req.validatedId
        );

        if (!existingProduct) {
            return res.status(404).send('Product not found');
        }

        await deleteProduct(req.validatedId);

        if (existingProduct.image_identifier) {
            await safeDeleteImage(
                existingProduct.image_identifier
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
        const products = await getAllProducts();

        res.render('admin/products', {
            title: 'Manage Products',
            user: req.session.user, 
            products
        });
    } catch (err) {
        console.error('Unable to load products:', err);
        next (err);
    }
};