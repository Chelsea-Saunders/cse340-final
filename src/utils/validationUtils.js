export const MIN_PASSWORD_LENGTH = 15;
export const MAX_PASSWORD_BYTES = 72;

// normalize user name
export const normalizeName = (name) => {
    return typeof name === 'string'
        ? name.trim()
        : '';
};

// normalize email
export const normalizeEmail = (email) => {
    return typeof email === 'string'
        ? email.trim().toLowerCase()
        : '';
};

// validate user's name
export const isValidName = (name) => {
    return (
        typeof name === 'string' &&
        name.length >= 1 &&
        name.length <= 100
    );
};

// validate email address
export const isValidEmail = (email) => {
    return (
        typeof email === 'string' &&
        email.length <= 255 &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    );
};

// validate new password
export const isValidPassword = (password) => {
    return (
        typeof password === 'string' &&
        password.length >= MIN_PASSWORD_LENGTH &&
        Buffer.byteLength(password, 'utf8') <= MAX_PASSWORD_BYTES
    );
};

export const PASSWORD_REQUIREMENTS = 
    `Password must be at least ${MIN_PASSWORD_LENGTH} characters ` +
    `and no more than ${MAX_PASSWORD_BYTES} bytes.`;

// validate and convert integers
export const parseInteger = (
    value, 
    min = 1,
    max = Number.MAX_SAFE_INTEGER
) => {
    if (
        (typeof value !== 'string' &&
            typeof value !== 'number') ||
            !/^\d+$/.test(String(value))
    ) {
        return null;
    }

    const number = Number(value);

    if (
        !Number.isSafeInteger(number) ||
        number < min || number > max
    ) {
        return null;
    }

    return number;
};

// validate and normalize product prices
export const parsePrice = (value) => {
    if (
        typeof value !== 'string' &&
        typeof value !== 'number'
    ) {
        return null;
    }

    const price = String(value).trim();

    if (!/^\d{1,8}(\.\d{1,2})?$/.test(price)) {
        return null;
    }

    const number = Number(price);

    if (
        !Number.isFinite(number) ||
        number < 0 ||
        number > 99999999.99
    ) {
        return null;
    }

    return number;
};