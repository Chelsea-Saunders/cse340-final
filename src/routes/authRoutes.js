import { Router } from 'express';

import {
    showRegister,
    showLogin,
    register,
    login,
    logout
} from '../controllers/authControllers.js';

import {
    startGoogleLogin,
    googleCallback
} from '../controllers/googleAuthController.js';

import {
    validateRegister,
    validateLogin
} from '../middleware/authValidation.js';

const router = Router();

// REGISTRATION
router.get('/register', showRegister);
router.post('/register', validateRegister, register);

// LOGIN
router.get('/login', showLogin);
router.post('/login', validateLogin, login);

// GOOGLE LOGIN
router.get('/google', startGoogleLogin);
router.get('/google/callback', googleCallback);

// LOGOUT
router.post('/logout', logout);

export default router;