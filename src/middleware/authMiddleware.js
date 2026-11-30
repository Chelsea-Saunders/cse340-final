import * as userModel from '../models/userModel.js';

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

// export const requireAdmin = async (req, res, next) => {
//     if (!req.session?.user) {
//         return res.redirect('/auth/login');
//     }

//     try {
//         const role = await userModel.getUserRole(
//             req.session.user.id
//         );

//         if (!role) {
//             return res.status(403).send('Access denied');
//         }

//         if (role !== 'admin') {
//             return res.status(403).send('Access denied');
//         }

//         return next();

//     } catch (err) {
//         return next(err);
//     }
// };

// export const requireEmployee = async (req, res, next) => {
//     if(!req.session?.user) {
//         return res.redirect('/auth/login');
//     }

//     try {
//         const role = await userModel.getUserRole (
//             req.session.user.id
//         );

//         if (!role) {
//             return res.status(403).send('Access denied');
//         }

//         req.session.user.role = role;

//         if (role !== 'employee' && role !== 'admin') {
//             return res.status(403).send('Access denied');
//         }
//         return next();
//     } catch (err) {
//         return next(err);
//     }
// };