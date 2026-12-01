import * as contactModel from '../models/contactModel.js';

export const showContact = (req, res) => {
    res.render('contact/contact-index', {
        title: 'Contact Us',
        success: req.query.success === 'true'
    });
};

export const submitContact = async (req, res, next) => {
    const { name, email, subject, message } = req.body;

    const userId = req.session?.user?.id ?? null;

    try {
        const created = await contactModel.createContactMessage({
            userId, 
            name, 
            email,
            subject, 
            message
        });
            
        if (!created) { 
            throw new Error('Una ble to create contact message');
        }
        return res.redirect('/contact?success=true');
        
    } catch (err) {
        return next(err);
    }
};

export const showContactMessages = async (req, res, next) => {
    try {
        const messages = await contactModel.getAllContactMessages();

        res.render('contact/contact-responses', {
            title: 'Contact Messages', 
            user: req.session.user,
            messages
        });
    } catch (err) {
        return next(err);
    }
};

export const respondToContactMessage = async (req, res, next) => {
    try {
        const updated = await contactModel.respondToMessage(
            req.validatedId,
            req.body.response,
            req.session.user.id
        );
        if(!updated) {
            return res.status(400).send(
                'Unable to respond to message'
            );
        }

        return res.redirect('/dashboard/contact-messages');

    } catch (err) {
        return next(err);
    }
};

export const showMyMessages = async (req, res, next) => {
    try {
        const messages = 
            await contactModel.getContactMessagesByUserId(
                req.session.user.id
            );

        res.render('users/my-messages', {
            title: 'My Messages',
            user: req.session.user,
            messages
        });
        
    } catch (err) {
        return next(err);
    }
};

export const showEditMessage = async (req, res) => {
    const messageId = req.validatedId;
    const userId = req.session.user.id;

    // Temporary debugging
    console.log('Route parameters:', req.params);
    console.log('Validated message ID:', messageId);
    console.log('Session user ID:', userId);

    const message = await contactModel.getPendingMessageById(
        messageId,
        userId
    );

    if (!message) {
        return res.status(404).send(
            'Message not found or no longer editable'
        );
    }

    res.render('users/edit-message', {
        title: 'Edit Message',
        message
    });
};

export const editContactMessage = async (req, res) => {
    const messageId = req.validatedId;
    const userId = req.session.user.id;

    const {
        subject,
        message
    } = req.body;

    const updated = await contactModel.updateContactMessage(
        messageId,
        userId,
        subject,
        message
    );

    if (!updated) {
        return res.status(404).send(
            'Message not found or no longer editable'
        );
    }

    res.redirect('/dashboard/messages?updated=1');
};

export const removeContactMessage = async (req, res) => {
    const messageId = req.validatedId;
    const userId = req.session.user.id;

    const deleted = await contactModel.deleteContactMessage(
        messageId,
        userId
    );

    if (!deleted) {
        return res.status(404).send(
            'Message not found or you can no longer delete it'
        );
    }

    res.redirect('/dashboard/messages?deleted=1');
};