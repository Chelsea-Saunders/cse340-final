import * as userModel from '../models/userModel.js';

export const showManageEmployees = async (req, res, next) => {
    try {
        const employees = await userModel.getUserByRole('employee');
        const customers = await userModel.getUserByRole('user');
        // const admins = await userModel.getUserByRole('admin');

        res.render('admin/employees', {
            title: 'Employee Management',
            user: req.session.user,
            employees,
            customers,
            // admins
        });

    } catch (err) {
        console.error('Unable to load employees:', err);
        next(err);
    }
};

export const addEmployee = async (req, res, next) => {
    try {
        const updated = await userModel.updateUserRole(
            req.validatedId, 
            'employee',
            'user'
        );

        if (!updated) {
            return res.status(400).send('Unable to add employee');
        }

        return res.redirect('/dashboard/employees');
    } catch (err) {
        return next(err);
    }
};

export const removeEmployee = async (req, res, next) => {

    try {
        const updated = await userModel.updateUserRole(
            req.validatedId, 
            'user', 
            'employee'
        );

        if (!updated) {
            return res.status(400).send('Unable to remove employee');
        }

        return res.redirect('/dashboard/employees');

    } catch (err) {
        return next(err);
    }
};