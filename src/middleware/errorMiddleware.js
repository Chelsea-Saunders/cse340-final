export const errorHandler = (err, req, res, next) => {
    if (res.headersSent) {
        return next(err);
    }

    const NODE_ENV = process.env.NODE_ENV || 'production';
    const isProduction = NODE_ENV === 'production';

    const errorStatus = err.status || err.statusCode;

    const status = Number.isInteger(errorStatus) &&
        errorStatus >= 400 &&
        errorStatus <= 599
            ? errorStatus
            : 500;

    console.error(
        `${status} on ${req.method} ${req.path}: ${err.message}`
    );

    const template = status === 404 ? '404' : '500';

    const context = {
        title: status === 404
            ? 'Page Not Found'
            : status >= 500
                ? 'Server Error'
                : 'Request Error',

        error: isProduction
            ? 'An error occurred'
            : err.message,

        stack: isProduction
            ? null
            : err.stack,
    
        NODE_ENV
    };

    return res.status(status).render(
        `errors/${template}`,
        context
    );
};