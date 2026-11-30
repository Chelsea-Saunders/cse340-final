import {
    normalizeName, 
    isValidName,
    isValidPassword,
    PASSWORD_REQUIREMENTS
} from '../utils/validationUtils.js';

// validate profile name change
export const validateProfileName = (req, res, next) => {
    const name = normalizeName(req.body?.name);
    
    if (!isValidName(name)) {
        return res.status(400).send(
            'Name must be between 1 and 100 characters'
        );
    }
    req.body.name = name;

    return next();
};

// validate password change
export const validatePasswordChange = (req, res, next) => {
    const {
        currentPassword, 
        newPassword, 
        confirmPassword
    } = req.body ?? {};

    if (
        typeof currentPassword !== 'string' ||
        typeof newPassword !== 'string' ||
        typeof confirmPassword !== 'string' ||
        !currentPassword
    ) {
        return res.status(400).send(
            'Invalid password information'
        );
      }

      if (!isValidPassword(newPassword)) {
        return res.status(400).send(
            PASSWORD_REQUIREMENTS
        );
      }

    if (newPassword !== confirmPassword) {
        return res.status(400).send(
            'Passwords do not match'
        );
    }
    next();
};