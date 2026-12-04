export const addLocalVariables = (req, res, next) => {
    const user = req.session?.user ?? null;

    res.locals.user = user;
    res.locals.isLoggedIn = Boolean(user);
    res.locals.isAdmin = user?.role === 'admin';
    res.locals.isEmployee = user?.role === 'employee';
    res.locals.isStaff = 
        user?.role === 'employee' ||
        user?.role === 'admin';

    return next();
};