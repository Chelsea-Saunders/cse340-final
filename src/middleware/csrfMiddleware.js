import {
    randomBytes,
    timingSafeEqual
} from 'node:crypto';

// http methods that do not require CSRF validation
const SAFE_METHODS = ['GET', 'HEAD', 'OPTIONS'];

// GENERATE AND STORE CSRF TOKEN IN USERS SESSION
export const generateCsrfToken = (req, res, next) => {
    if (!req.session.csrfToken) {
        req.session.csrfToken = randomBytes(32).toString('hex')
    }

    // make token available to EJS template
    res.locals.csrfToken = req.session.csrfToken;

    // prevent caching responses containing session token
    res.set('Cache-Control', 'no-store');

    return next();
};

// validate csrf token on state-changing requrests
export const validateCsrfToken = (req, res, next) => {
    // skip validation for safe http methods
    if (SAFE_METHODS.includes(req.method)) {
        return next();
    }

    const sessionToken = req.session?.csrfToken;

    // get token submitted by browser
    const submittedToken = 
        req.get('X-CSRF-Token') ?? req.body?._csrf;

    // reject missing or malformed tokens
    if (
        typeof sessionToken !== 'string' || 
        typeof submittedToken !== 'string' ||
        !/^[a-f0-9]{64}$/.test(sessionToken) ||
        !/^[a-f0-9]{64}$/.test(submittedToken)
    ) {


        // TEMPORARY CSRF DEBUGGING
        console.warn('CSRF VALIDATION FAILED:', {
            method: req.method,
            path: req.path,
            hasSessionToken: Boolean(sessionToken),
            hasSubmittedToken: Boolean(submittedToken),
            sessionTokenLength: sessionToken?.length,
            submittedTokenLength: submittedToken?.length,
            hasHeaderToken: Boolean(req.get('X-CSRF-Token')),
            hasBodyToken: Boolean(req.body?._csrf),
            isLoggedIn: Boolean(req.session?.user)
        });

        return res.status(403).json({
            message: 'Missing or invalid CSRF token. Please refresh page'
        });
    }

    // convert token to buffer for secure comparison
    const expected = Buffer.from(sessionToken, 'hex');
    const received = Buffer.from(submittedToken, 'hex');

    // compare tokens without leaking comparison timing
    if (!timingSafeEqual(expected, received)) {
        return res.status(403).json({
            message: 'Invalid CSRF token. Please refresh the page'
        });
    }

    // valid token
    return next();
};


    //     return res.status(403).json({
    //         message: 'Missing or invalid CSRF token. Please refresh page'
    //     });
    // }

    // // convert token to buffer for secure comparison
    // const expected = Buffer.from(sessionToken, 'hex');
    // const received = Buffer.from(submittedToken, 'hex');

    // // compare tokens without leaking comparision timing
    // if (!timingSafeEqual(expected, received)) {
    //     return res.status(403).json({
    //         message: 'Invalid CSRF token. Please refresh the page'
    //     });
    // } 
    // valid token
//     return next();
// };
