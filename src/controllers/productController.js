import {
    getAllProducts, 
    getProductById, 
    createProduct, 
    updateProduct, 
    deleteProduct
} from '../models/productModel.js';

export const showAddForm = (req, res) => {
    res.render('admin/edit-product', { title: 'Add Product', product: null });
};

export const addProduct = async (req, res, next) => {
    try {
        const imagePath = `/uploads/products/${req.file.filename}`;

        await createProduct({
            ...req.body,
            image_sm: imagePath,
            image_med: imagePath,
            image_lg: imagePath
        });

        res.redirect('/dashboard/products');

    }catch (err) {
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
    try {
        const existingProduct = await getProductById(req.validatedId);

        if(!existingProduct) {
            return res.status(404).send('Product not found');
        }

        const imagePath = req.file
            ?`/uploads/products/${req.file.filename}`
            : null;

        await updateProduct(req.validatedId, {
            ...req.body,
            image_sm: imagePath || existingProduct.image_sm,
            image_med: imagePath || existingProduct.image_med,
            image_lg: imagePath || existingProduct.image_lg
        });

        res.redirect('/dashboard/products');

    } catch (err) {
        console.error(err);
        next(err);
    }
};

export const removeProduct = async (req, res, next) => {
    try {
        await deleteProduct(req.validatedId);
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