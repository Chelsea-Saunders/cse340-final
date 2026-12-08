import * as storeModel from '../models/storeModel.js';
import * as employeeModel from '../models/employeeModel.js';

import { EMPLOYEE_PERMISSIONS } from '../utils/permissionUtils.js';
import { 
    ORDER_STATUSES,
    ORDER_STATUS_LABELS
} from '../utils/orderStatusUtils.js';

export const showStoreOverview = async (req, res, next) => {
    try {
        const user = req.session.user;

        const permissions = user.role === 'admin'
            ? EMPLOYEE_PERMISSIONS
            : await employeeModel.getEmployeePermissions(user.id);
        
        const [summary, orderStatuses, recentOrders] =
            await Promise.all([
                storeModel.getStoreSummary(),
                storeModel.getOrderStatusBreakdown(),
                storeModel.getRecentOrders()
            ]);

        const totalOrders = orderStatuses.reduce(
            (total, record) => total + Number(record.order_count),
            0
        );

        const statusBreakdown = ORDER_STATUSES.map(status => {
            const record = orderStatuses.find(
                item => item.status === status
            );

            const count = record 
                ? Number(record.order_count)
                : 0;

            const percentage = totalOrders > 0
                ? (count / totalOrders) * 100
                : 0

            return {
                status,
                label: ORDER_STATUS_LABELS[status],
                count,
                percentage
            };
        });

        return res.render('admin/store-overview', {
            title: 'Store Overview',
            user,
            permissions,
            summary,
            recentOrders,
            statusBreakdown,
            statusLabels: ORDER_STATUS_LABELS,
        });

    } catch (err) {
        return next(err);
    }
};