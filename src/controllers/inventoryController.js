import * as productModel from '../models/productModel.js';

export const showInventory = async (req, res, next) => {
    try {
        const products = await productModel.getInventory();

        const summary = products.reduce(
            (totals, product) => {
                totals.totalStock += product.stock_quantity;
                totals.totalReserved += product.reserved_quantity;
                totals.totalAvailable += product.available_quantity;

                return totals;
            },
            {
                totalProducts: products.length,
                totalStock: 0,
                totalReserved:0,
                totalAvailable: 0
            }
        );

        return res.render('admin/inventory', {
            title: 'Inventory Management',
            user: req.session.user,
            products,
            summary
        });
    } catch (err) {
        return next(err);
    }
};