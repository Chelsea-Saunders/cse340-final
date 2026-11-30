import * as storeModel from '../models/storeModel.js';

export const showStoreOverview = async (req, res, next) => {
    try {
        const [summary, orderStatuses, recentOrders] =
            await Promise.all([
                storeModel.getStoreSummary(),
                storeModel.getOrderStatusBreakdown(),
                storeModel.getRecentOrders()
            ]);

        return res.render('admin/store-overview', {
            title: 'Store Overview',
            user: req.session.user,
            summary,
            orderStatuses,
            recentOrders,
        });
    } catch (err) {
        return next(err);
    }
};