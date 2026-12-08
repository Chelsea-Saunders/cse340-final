import * as productModel from '../models/productModel.js';
import * as employeeModel from '../models/employeeModel.js';

export const showInventory = async (req, res, next) => {
    try {
        const user = req.session.user;

        const canManageProducts = user.role === 'admin'
            || (
                user.role === 'employee'
                && await employeeModel.hasPermission(
                    user.id,
                    'manage_products'
                )
            );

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
            user,
            products,
            summary,
            canManageProducts
        });
        
    } catch (err) {
        return next(err);
    }
};