// VAIDATE CHECKOUT TOKEN & SNAPSHOT
export const validateCheckoutSession = (req, res, next) => {
    const { checkoutToken } = req.body ?? {};

    if (
        typeof checkoutToken !== 'string' ||
        !req.session?.checkoutToken ||
        checkoutToken !== req.session.checkoutToken ||
        !Array.isArray(req.session.checkoutSnapshot) ||
        req.session.checkoutSnapshot.length === 0
    ) {
        return res.status(409).send(
            'Your checkout sesson has changed. ' +
            'Please review your cart and try again.'
        );
    }

    return next();
};

// VALIDATE SHIPPING INFO
export const validateShippingInfo = (req, res, next) => {
    const {
        fullName,
        address,
        city,
        state,
        zip
    } = req.body ?? {};

    const fields = [
        fullName,
        address,
        city,
        state,
        zip
    ];

    if (
        fields.some(value => 
            typeof value !== 'string' || !value.trim()
        ) ||
        fullName.trim().length > 100 ||
        address.trim().length > 255 ||
        city.trim().length > 100 ||
        state.trim().length > 100 ||
        zip.trim().length > 20
    ) {
        return res.status(400).send(
            'Please provide valid shipping information.'
        );
    }

    req.body.fullName = fullName.trim();
    req.body.address = address.trim();
    req.body.city = city.trim();
    req.body.state = state.trim();
    req.body.zip = zip.trim();

    return next();
};