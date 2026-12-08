import * as orderModel from '../models/orderModel.js';

import {
    ORDER_STATUSES,
    ORDER_STATUS_LABELS,
    ORDER_STATUS_ACTIONS,
    getAllowedOrderStatuses
} from '../utils/orderStatusUtils.js';

const ORDER_FILTERS = Object.freeze([
    'attention',
    'all',
    ...ORDER_STATUSES
]);

const ATTENTION_STATUSES = Object.freeze ([
    'pending', 
    'processing',
    'shipped'
]);

// all orders
export const showManageOrders = async (req, res, next) => {
    try {
        const orders = await orderModel.getAllOrders();

        // validate requested filters
        const requestedFilter = req.query.status;

        const activeFilter = ORDER_FILTERS.includes(requestedFilter)
            ? requestedFilter
            : 'attention';

        // calculate number of orders
        const orderCounts = {
            all: orders.length,
            attention: 0,
            pending: 0,
            processing: 0,
            shipped: 0,
            delivered: 0,
            cancelled: 0
        };

        orders.forEach(order => {
            if (ORDER_STATUSES.includes(order.status)) {
                orderCounts[order.status]++;
            }

            if (ATTENTION_STATUSES.includes(order.status)) {
                orderCounts.attention++;
            }
        });

        // filter orders
        const filteredOrders = orders.filter(order => {
            if (activeFilter === 'all') {
                return true;
            }

            if (activeFilter === 'attention') {
                return ATTENTION_STATUSES.includes(order.status);
            }

            return order.status === activeFilter;
        });

        // get items and history
        const ordersWithItems = await Promise.all(
            filteredOrders.map(async order => ({
                ...order,
                items: await orderModel.getOrderItems(order.id),
                history: await orderModel.getOrderStatusHistory(order.id),
                allowedStatuses: getAllowedOrderStatuses(order.status)
            }))
        );

        return res.render('admin/orders', {
            title: 'Manage Orders',
            user: req.session.user,
            orders: ordersWithItems,
            statusLabels: ORDER_STATUS_LABELS,
            statusActions: ORDER_STATUS_ACTIONS,
            activeFilter,
            orderCounts,
            updateStatus: req.query.updated,
            updateError: req.query.error
        });

    } catch (err) {
        return next(err);
    }
};

// updated order status
export const updateOrderStatus = async (req, res, next) => {
    try {
        const orderId = req.validatedId;
        const newStatus = req.validatedOrderStatus;
        const changedBy = req.session.user.id;

        const requestedFilter = req.body?.returnFilter;

        const returnFilter = ORDER_FILTERS.includes(requestedFilter)
            ? requestedFilter
            : 'attention';

        const redirectPath = `/dashboard/orders?status=${returnFilter}`;

        const result = await orderModel.updateOrderStatus({
            orderId,
            newStatus,
            changedBy
        });

        if (!result.success) {
            switch (result.reason) {
                case 'not_found':
                    return res.status(404).send('Order not found' );

                case 'invalid_transition':
                    return res.redirect(
                        `${redirectPath}&error=invalid_transition`
                    );

                case 'product_not_found':
                    return res.redirect(
                        `${redirectPath}&error=product_not_found`
                    );

                default: 
                return next(
                    new Error( 'Unable to update order status' )
                );
            }
        }

        return res.redirect(
            `${redirectPath}&updated=true`
        );
    } catch (err) {
        return next(err);
    }
};