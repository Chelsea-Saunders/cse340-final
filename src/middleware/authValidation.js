import {
    normalizeName, 
    normalizeEmail,
    isValidName,
    isValidEmail,
    isValidPassword,
    PASSWORD_REQUIREMENTS
} from '../utils/validationUtils.js';

// validate registration
export const validateRegister = (req, res, next) => {
    const {
        name,
        email,
        password,
        confirmPassword,
    } = req.body ?? {};

    const cleanName = normalizeName(name);
    const cleanEmail = normalizeEmail(email);

    const errors = [];

    const formData = {
        name: cleanName,
        email: cleanEmail
    };

    if (!isValidName(cleanName)) {
        errors.push({
            message: 'Name must be between 1 and 100 characters.'
        });
    }

    if (!isValidEmail(cleanEmail)) {
        errors.push({
            message: 'Please enter a valid email address.'
        });
    }

    if (!isValidPassword(password)) {
        errors.push({
            message: PASSWORD_REQUIREMENTS
        });
    }

    if (password !== confirmPassword) {
        errors.push({
            message: 'Passwords do not match.'
        });
    }

    if (errors.length > 0) {
        return res.status(400).render('auth/register', {
            title: 'Register',
            errors,
            formData
        });
    }

    req.body.name = cleanName;
    req.body.email = cleanEmail;

    return next();
};

// validata login
export const validateLogin = (req, res, next) => {
    const { email, password } = req.body ?? {};

    const cleanEmail = normalizeEmail(email);

    if (
        !cleanEmail ||
        typeof password !== 'string' ||
        !password ||
        Buffer.byteLength(password, 'utf8') > 72
    ) {
        return res.status(400).render('auth/login', {
            title: 'Login', 
            error: 'Please enter a valid email and password.'
        });
    }

    req.body.email = cleanEmail;

    return next();
};