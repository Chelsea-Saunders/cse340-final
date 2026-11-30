import * as orderModel from '../models/orderModel.js';
import * as reservationModel from '../models/reservationModel.js';
import * as cartUtils from '../utils/cartUtils.js';

import { parseInteger } from '../utils/validationUtils.js';
import { randomUUID } from 'node:crypto';

// SHOW CHECKOUT PAGE
export const showCheckout = async (req, res, next) => {
    try {
        const items = await reservationModel.getCartItems(
            req.sessionID
        );

        // prevent checkout with empty cart
        if (items.length === 0) {
            return res.redirect('/cart');
        }

        // calculate total at checkout
        const total = cartUtils.getCartTotal(items);

        // store a snapshot of customer's reviewed cart
        req.session.checkoutSnapshot = 
            cartUtils.createCartSnapshot(items);

        req.session.checkoutToken = randomUUID();

        res.render('checkout/checkout-index', {
            title: 'Checkout',
            items, 
            total,
            checkoutToken: req.session.checkoutToken
        });
    } catch (err) {
        console.error('Checkout page error:', err);
        next(err);
    }
};

// PLACE ORDER
export const placeOrder = async (req, res, next) => {
    try {
        const { 
            fullName,
            address,
            city,
            state,
            zip
        } = req.body;

        const orderId = await orderModel.createOrder(
            {
                userId: req.session.user.id,
                fullName,
                address,
                city,
                state,
                zip
            },
            req.sessionID,
            req.session.checkoutSnapshot
        );

        // remove completed checkout info
        delete req.session.checkoutToken;
        delete req.session.checkoutSnapshot;

        //clear cart after order is saved
        return res.redirect(
            `/checkout/confirmation/${orderId}`
        );

    } catch (err) {
        // expected checkout  errors
        if (err instanceof orderModel.CheckoutError) {
            return res.status(409).send(err.message);
        }
        // unexpected server errors
        console.error('Checkout error:', err);
        next(err);
    }
};

// confirmation controller
export const showConfirmation = async (req, res, next) => {
    try {
        const orderId = parseInteger(
            req.params.orderId,
            1,
            2147483647
        );

        if (orderId === null) {
            return res.status(404).send('Order not found');
        }

        const order = await orderModel.getOrderById(
            orderId, 
            req.session.user.id
        );

        if (!order) {
            return res.status(404).send('Order not found');
        }

        res.render('checkout/confirmation', {
            title: 'Order confirmation', 
            order
        });
    } catch (err) {
        console.error('Confirmation error:', err);
        next(err);
    }
};

// CUSTOMER HISTORY
export const showMyOrders = async (req, res, next) => {
    try {
        const orders = await orderModel.getOrderByUserId(
            req.session.user.id
        );

        const orderWithItems = await Promise.all(
            orders.map(async order => ({
                ...order,
                items: await orderModel.getOrderItems(order.id)
            }))
        );

        res.render('users/my-orders', {
            title: 'My Orders', 
            orders: orderWithItems
        });
    } catch (err) {
        return next(err);
    }
};