
import express from'express';
import { fileURLToPath } from 'url'
import path from 'path';
import session from 'express-session';
import connectPgSimple from 'connect-pg-simple';
import pool from './src/db/pgSQL.js';

import routesIndex from './src/routes/routes-index.js';
import { addCartLocals } from './src/middleware/cartMiddleware.js';
import { addLocalVariables } from './src/middleware/localMiddleware.js';
import {
    generateCsrfToken,
    validateCsrfToken
} from './src/middleware/csrfMiddleware.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const NODE_ENV = process.env.NODE_ENV || 'production';

const app = express();
const PgSession = connectPgSimple(session);

// reverse proxy for render
app.set('trust proxy', 1);

// CONFIG EXPRESS
app.use(express.static(path.join(__dirname, 'public')));
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'src', 'views'));

// BODY PARSING
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(session({
    store: new PgSession({
        pool: pool,
        createTableIfMissing: true
    }),
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { 
        maxAge: 1000 * 60 * 60 * 24,
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production'
    }
}));

// CSRF PROTECTION
app.use(validateCsrfToken);
app.use(generateCsrfToken);

// GLOBAL MIDDLEWARE
app.use(addLocalVariables);
app.use(addCartLocals);
app.use((req, res, next) => {
    res.locals.isLoggedIn = Boolean(req.session?.user);
    res.locals.isAdmin = req.session?.user?.role === 'admin';
    res.locals.currentUser = req.session?.user || null;
    res.locals.NODE_ENV = NODE_ENV;
    res.locals.currentYear = new Date().getFullYear();

    next();
});

// ROUTER
app.use('/', routesIndex);

// 404's
app.use((req, res, next) => {
    const err = new Error('Page Not Found');
    err.status = 404;
    next(err);
});

// GLOBAL ERROR HANDLING
app.use((err, req, res, next) => {
    if (res.headersSent) {
        return next(err)
    }

    const status = err.status || 500;
    console.error(`${status} on ${req.method} ${req.path}: ${err.message}`);

    console.error('Error details:', {
        name: err.name,
        code: err.code,
        oauthError: err.error,
        causeCode: err.cause?.code,
        causeError: err.cause?.error
    });

    const template = status === 404 ? '404' : '500';

    const context = {
        title: status === 404 ? 'Page Not Found' : 'Server Error', 
        error: NODE_ENV === 'production' ? 'An error occured' : err.message,
        stack: NODE_ENV === 'production' ? null : err.stack, NODE_ENV,
    };

    res.status(status).render(`errors/${template}`, context); 
});

export default app;