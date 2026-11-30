import {
    transferReservations
} from '../models/reservationModel.js';

// CREATE AUTHENTICATION AND KEEP RESERVATIONS
export const createUserSession = async (req, user) => {
    const oldSessionId = req.sessionID;

    await new Promise((resolve, reject) => {
        req.session.regenerate((err) => {
            if (err) {
                return reject(err);
            }

            resolve();
        });
    });

    // transfer cart to new session
    await transferReservations(
        oldSessionId,
        req.sessionID
    );

    req.session.user = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
    };

    req.session.cartInitialized = true;

    await new Promise((resolve, reject) => {
        req.session.save((err) => {
            if (err) return reject(err);

            resolve();
        });
    });
};