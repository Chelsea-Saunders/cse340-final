import {
    EMPLOYEE_PERMISSIONS
} from '../utils/permissionUtils.js';

// validate selected employee permissions
export const validateEmployeePermissions = (req, res, next) => {
    let permissions = req.body?.permissions;

    if (permissions === undefined) {
        permissions = [];
    }

    // a single selected checkbox returns a string
    if (typeof permissions === 'string') {
        permissions = [permissions];
    }

    // validate permissions names
    if (
        !Array.isArray(permissions) ||
        permissions.some(permission =>
            !EMPLOYEE_PERMISSIONS.includes(permission)
        )
    ) {
        return res.status(400).send(
            'Invalid employee permission'
        );
    }

    // remove duplicate permissions (manage_orders, manage_orders = removes duplicate)
    req.validatedPermissions = [...new Set(permissions)];

    return next();
};