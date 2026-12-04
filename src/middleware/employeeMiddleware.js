import {
    EMPLOYEE_PERMISSIONS
} from '../utils/permissionUtils.js';

// validate selected employee permissions
export const validateEmployeePermissions = (req, res, next) => {
    let permissions = req.body?.permissions ?? [];

    // a single selected checkbox returns a string
    if (typeof permissions === 'string') {
        permissions = [permissions];
    }

    // validate permissions names
    if (
        !Array.isArray(permissions) ||
        permissions.some(permissions =>
            !EMPLOYEE_PERMISSIONS.includes(permissions)
        )
    ) {
        return res.status(400).send(
            'Invalid employee permission'
        );
    }

    // remove duplicate permissions (manage_orders, manage_orders = removes duplicate)
    req.body.permissions = [...new Set(permissions)];

    return next();
};