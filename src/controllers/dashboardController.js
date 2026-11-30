export const showDashboard = async (req, res) => {
    const user = req.session.user;

    if (user.role === 'admin') {
        return res.redirect('/dashboard/admin');
    }

    if (user.role === 'employee') {
        return res.redirect('/dashboard/employee');
    }

    return res.render('users/index', { 
        title: 'My Account', 
        user
    });
};

// employee controller
export const showEmployeeDashboard = (req, res) => {
    res.render('employee/index', {
        title: 'Employee Dashboard', 
        user: req.session.user
    });
};


// admin dashboard controller
export const showAdminDashboard = (req, res) => {
    res.render('admin/index', {
        title: 'Admin Dashboard', 
        user: req.session.user
    });
};