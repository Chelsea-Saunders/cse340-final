import {
    normalizeName,
    normalizeEmail,
    isValidName,
    isValidEmail
} from '../utils/validationUtils.js';

export const validateContactResponse = (req, res, next) => {
    const response = req.body?.response;

    if (
        typeof response !== 'string' ||
        !response.trim() ||
        response.trim().length > 5000
    ) {
        return res.status(400).send('Invalid response');
    }

    req.body.response = response.trim();
    next();
};

// contact form
export const validateContactSubmission = (req, res, next) => {
    const { 
        name,
        email,
        subject,
        message
    } = req.body ?? {};

    const cleanName = normalizeName(name);
    const cleanEmail = normalizeEmail(email);

    const cleanSubject = typeof subject === 'string'
        ? subject.trim()
        : '';

    const cleanMessage = typeof message === 'string'
        ? message.trim()
        : '';

    if (
        !isValidName(cleanName) ||
        !isValidEmail(cleanEmail) ||
        !cleanSubject ||
        cleanSubject.length > 150 ||
        !cleanMessage ||
        cleanMessage.length > 5000
    ) {
        return res.status(400).send(
            'invalid contact information'
        );
    }

    req.body.name = cleanName;
    req.body.email = cleanEmail;
    req.body.subject = cleanSubject;
    req.body.message = cleanMessage;

    return next();
};

export const validateContactEdit = (req, res, next) => {
    const {
        subject,
        message
    } = req.body ?? {};

    const cleanSubject = typeof subject === 'string'
        ? subject.trim()
        : '';

    const cleanMessage = typeof message === 'string'
        ? message.trim()
        : '';

    if (
        !cleanSubject ||
        cleanSubject.length > 150 ||
        !cleanMessage ||
        cleanMessage.length > 5000
    ) {
        return res.status (400).send(
            'Invalid contact message'
        );
    }

    req.body.subject = cleanSubject;
    req.body.message = cleanMessage;

    return next();
};