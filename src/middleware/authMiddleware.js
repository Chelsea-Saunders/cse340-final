import * as userModel from '../models/userModel.js';
import * as employeeModel from '../models/employeeModel.js';

export const requireLogin = (req, res, next) => {
    if (!req.session?.user) {
        return res.redirect('/auth/login');
    }

    return next();
};

const requireRole = (...allowedRoles) => {
    return async (req, res, next) => {
        if (!req.session?.user) {
            return res.redirect('/auth/login');
        }

        try {
            const role = await userModel.getUserRole(
                req.session.user.id
            );

            if (!role) {
                return res.status(403).send('Access denied');
            }

            // keep current role
            req.session.user.role = role;

            if (!allowedRoles.includes(role)) {
                return res.status(403).send('Access denied');
            }

            return next();
        } catch (err) {
            return next(err);
        }
    };
};

// admin access
export const requireAdmin = requireRole('admin');

// employee or admin acces
export const requireEmployee = requireRole ('employee', 'admin');

// individual employee permissions
export const requirePermission = (permission) => {
    return async (req, res, next) => {
        if (!req.session?.user) {
            return res.redirect('/auth/login');
        }

        try {
            const userId = req.session.user.id;
            const role = await userModel.getUserRole(userId);

            if (!role) {
                return res.status(403).send('Access denied');
            }

            // keep current role
            req.session.user.role = role;

            // admin have all permissions
            if (role === 'admin') {
                return next();
            }

            // deny access to regular customers
            if (role !== 'employee') {
                return res.status(403).send('Access denied');
            }

            // check assigned employee permissions
            const hasPermission = await employeeModel.hasPermission(
                userId,
                permission
            );

            if (!hasPermission) {
                return res.status(403).send('Access denied');
            }

            return next();
        } catch (err) {
            return next(err);
        }
    };
};

// require permissions
export const requireAnyPermission = (...permissions) => {
    return async (req, res, next) => {
        if (!req.session?.user) {
            return res.redirect('/auth/login');
        }

        try {
            const userId = req.session.user.id;
            const role = await userModel.getUserRole(userId);

            if (!role) {
                return res.status(403).send(
                    'Access denied'
                );
            }
            req.session.user.role = role;

            if (role === 'admin') {
                return next();
            }

            // deny users
            if (role !== 'employee') {
                return res.status(403).send(
                    'Access denied'
                );
            }

            // employee permissions
            const employeePermissions = 
            await employeeModel.getEmployeePermissions(
                userId
            );

            // check permissions
            const hasPermission = permissions.some(
                permission =>
                    employeePermissions.includes(permission)
            );

            if (!hasPermission) {
                return res.status(403).send(
                    'Access Denied'
                );
            }

            return next();

        } catch (err) {
            return next(err);
        }
    };
};