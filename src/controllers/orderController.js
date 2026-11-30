import * as orderModel from '../models/orderModel.js';

// all orders
export const showManageOrders = async (req, res, next) => {
    try {
        const orders = await orderModel.getAllOrders();

        const ordersWithItems = await Promise.all(
            orders.map(async order => ({
                ...order,
                items: await orderModel.getOrderItems(order.id)
            }))
        );

        return res.render('admin/orders', {
            title: 'Order Managment',
            user: req.session.user,
            orders: ordersWithItems
        });
    } catch (err) {
        return next(err);
    }
};