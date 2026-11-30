import bcrypt from 'bcrypt';

import * as userModel from '../models/userModel.js';

export const showProfile = async (req, res, next) => {
    try {
        const userId = req.session.user.id;
        const user = await userModel.getUserProfile(userId);

        if (!user) {
            return res.status(404).send('User not found');
        }

        res.render('users/profile', {
            title: 'My Profile',
            user,
            hasPassword: user.has_password,
            updated: req.query.updated === '1',
            passwordUpdated: req.query.passwordUpdated === '1'
        });

    } catch (err) {
        console.error(err);
        next(err);
    }
};

export const updateProfile = async (req, res, next) => {
    try {
        const userId = req.session.user.id;
        const name = req.body.name;

        const user = await userModel.updateUserName(userId, name);

        if (!user) {
            return res.status(404).send('User not found');
        }

        // sync session name w/database
        req.session.user.name = user.name;

        req.session.save((err) => {
            if (err) {
                return next(err);
            }

            res.redirect('/dashboard/profile?updated=1');
        });
    }catch (err) {
        console.error(err);
        next(err);
    }
};

export const showSecurity = async (req, res, next) => {
    try {
        const userId = req.session.user.id;
        const user = await userModel.getUserPassword(userId);

        if (!user) {
            return res.status(404).send('User not found');
        }

        res.render('users/security', {
            title: 'Account Security',
            hasPassword: Boolean(user.password_hash),
            updated: req.query.updated === '1',
            error: null
        });

    }catch (err) {
        console.error(err);
        next(err);
    }
};

export const updatePassword = async (req, res, next) => {
    try {
        const userId = req. session.user.id;
        const {currentPassword, newPassword } = req.body;

        const user = await userModel.getUserPassword(userId);

        if(!user) {
            return res.status(404).send('User not found');
        }  

        // google accounts that dont have local password
        if (!user.password_hash) {
            return res.status(403).send(
                'Password changes are unavailable for this account'
            );
        }

        const passwordMatches = await bcrypt.compare(
            currentPassword, 
            user.password_hash
        );

        if (!passwordMatches) {
            return res.status(400).send(
                'Current password is incorrect'
            );
        }

        const newHash = await bcrypt.hash(newPassword, 12);

        const updated = await userModel.updateUserPassword(
            userId, 
            newHash
        );

        if (!updated) {
            return res.status(404).send('User not found');
        }

        res.redirect('/dashboard/profile?passwordUpdated=1');

    } catch (err) {
        console.error(err);
        next(err);
    }
};