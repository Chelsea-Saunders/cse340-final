import bcrypt from 'bcrypt';
import * as userModel from '../models/userModel.js';
import {
    createUserSession
} from '../utils/sessionUtils.js';

const SALT_ROUNDS = 12;

// registration page
export const showRegister = async (req, res, next) => {
    return res.render('auth/register', {
        title: 'Register',
        errors: [],
        formData: {}
    });
};

// login
export const showLogin = async (req, res, next) => {
    return res.render('auth/login', {
        title: 'Login'
    });
};

// register new user
export const register = async (req, res, next) => {
        const { name, email, password } = req.body;
        
        const formData = { name, email };

        try {
            const existingUser =
                await userModel.getUserByEmail(email);

            if (existingUser) {
                return res.status(409).render('auth/register', {
                    title: 'Register',
                    errors: [
                        { message: 'An account with this email already exists.' }
                    ],
                    formData
                });
            }
            // hash password before storing
            const passwordHash = await bcrypt.hash(
                password,
                SALT_ROUNDS
            );

            // create user in postgreSQL
            await userModel.createUser(
                name,
                email,
                passwordHash
            );

            // success message
            return res.redirect('/auth/login');
    } catch (err) {
        // handle duplicate email attempts
        if (err.code === '23505') {
            return res.status(409).render('auth/register', {
                title: 'Register',
                errors: [
                    { message: 'An account with this email already exists.' }
                ],
                formData
            });
        }
        return next(err);
    }
};

// login
export const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        const user = await userModel.getUserByEmail(email);

        const passwordMatches = user?.password_hash
            ? await bcrypt.compare(password, user.password_hash)
            : false;

        if (!passwordMatches) {
            return res.status(401).render('auth/login', {
                title: 'Login',
                error: 'Invalid email or password.'
            });
        }

        // regenerate session and keep cart content
        await createUserSession(req, user);

        return res.redirect('/shop');
    } catch (err) {
         return next(err);
    }
};

export const logout = async (req, res, next) => {
    req.session.destroy((err) => {
        if (err) {
            return next(err);
        }

        res.clearCookie('connect.sid');

        return res.redirect('/');
    });
};