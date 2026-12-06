import * as userModel from '../models/userModel.js';
import * as employeeModel from '../models/employeeModel.js';

import {
    EMPLOYEE_PERMISSIONS
} from '../utils/permissionUtils.js';

export const showDashboard = async (req, res) => {
    try {
        const user = req.session.user;
        const role = await userModel.getUserRole(user.id);

        if (!role) {
            return res.status(403).send(
                'Access Denied'
            );
        }

        // keep session roll up to date
        user.role = role;

        if (role === 'admin') {
            return res.redirect('/dashboard/admin');
        }

        if (role === 'employee') {
            return res.redirect('/dashboard/employee');
        }

        return res.render('users/index', { 
            title: 'My Account', 
            user
        });

    } catch (err) {
        return next(err);
    }
};

// employee controller
export const showEmployeeDashboard = async (req, res, next) => {
    try {
        const user = req.session.user;

        // admin have all employee permissions
        const permissions = user.role === 'admin'
            ? [...EMPLOYEE_PERMISSIONS]
            : await employeeModel.getEmployeePermissions(user.id);

        res.render('employee/index', {
            title: 'Employee Dashboard', 
            user,
            permissions
        });

    } catch (err) {
        return next(err);
    }
};


// admin dashboard controller
export const showAdminDashboard = (req, res) => {
    res.render('admin/index', {
        title: 'Admin Dashboard', 
        user: req.session.user,
        permissions: [...EMPLOYEE_PERMISSIONS]
    });
};