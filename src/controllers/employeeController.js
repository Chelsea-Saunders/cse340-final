import * as userModel from '../models/userModel.js';
import * as employeeModel from '../models/employeeModel.js';

import {
    EMPLOYEE_PERMISSIONS,
    PERMISSION_LABELS
} from '../utils/permissionUtils.js';

export const showManageEmployees = async (req, res, next) => {
    try {
        const employees = await employeeModel.getEmployees();
        const customers = await userModel.getUserByRole('user');

        res.render('admin/employees', {
            title: 'Employee Management',
            user: req.session.user,
            employees,
            customers,
            availablePermissions: EMPLOYEE_PERMISSIONS,
            permissionLabels: PERMISSION_LABELS
        });

    } catch (err) {
        return next(err);
    }
};

export const addEmployee = async (req, res, next) => {
    try {
        const updated = await employeeModel.addEmployee(
            req.validatedId, 
            req.validatedPermissions
        );

        if (!updated) {
            return res.status(400).send(
                'Unable to add employee'
            );
        }

        return res.redirect('/dashboard/employees');

    } catch (err) {
        return next(err);
    }
};

export const removeEmployee = async (req, res, next) => {

    try {
        const updated = await employeeModel.removeEmployee(
            req.validatedId
        );

        if (!updated) {
            return res.status(400).send(
                'Unable to remove employee'
            );
        }

        return res.redirect('/dashboard/employees');

    } catch (err) {
        return next(err);
    }
};

// employee permission editing page
export const showEditEmployee = async (req, res, next) => {
    try {
        const employee = await employeeModel.getEmployeeById(
            req.validatedId
        );

        if (!employee) {
            return res.status(404).send(
                'Employee not found'
            );
        }

        return res.render('admin/edit-employee-permission', {
            title: 'Edit Employee Permissions',
            user: req.session.user,
            employee,
            availablePermissions: EMPLOYEE_PERMISSIONS,
            permissionLabels: PERMISSION_LABELS
        });
    } catch (err) {
        return next(err);
    }
};

// update assigned employee permissions
export const updateEmployeePermissions = async (
    req, 
    res, 
    next
) => {
    try {
        const updated = await employeeModel.updateEmployeePermissions(
            req.validatedId,
            req.validatedPermissions
        );

        if (!updated) {
            return res.status(404).send(
                'Employee not found'
            );
        }

        return res.redirect('/dashboard/employees');

    } catch (err) {
        return next(err);
    }
};