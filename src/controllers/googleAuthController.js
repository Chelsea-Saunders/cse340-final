// GOOGLE LOGIN
import * as oidc from 'openid-client';
import * as userModel from '../models/userModel.js';

import { getGoogleConfig } from '../config/googleAuth.js';
import { createUserSession } from '../utils/sessionUtils.js';
import { normalizeEmail } from '../utils/validationUtils.js';

export const startGoogleLogin = async (req, res, next) => {
    try {

        console.log('GOOGLE: Callback controller reached');


        const config = await getGoogleConfig();
        const verifier = oidc.randomPKCECodeVerifier();
        const challenge = await oidc.calculatePKCECodeChallenge(verifier);

        const state = oidc.randomState();
        const nonce = oidc.randomNonce();

        // save cart while loggin in
        req.session.googleAuth = {
            verifier,
            state,
            nonce
        };

        const authorizatonUrl = oidc.buildAuthorizationUrl(
            config,
            {
            redirect_uri: process.env.GOOGLE_CALLBACK_URL,
            scope: 'openid email profile',
            code_challenge: challenge,
            code_challenge_method: 'S256',
            state,
            nonce
        });

        req.session.save((err) => {
            if (err)
                return next(err);

            return res.redirect(authorizatonUrl.href);
        });
    } catch (err) {
        next(err);
    }
};

export const googleCallback = async (req, res, next) => {
    try {


         console.log('GOOGLE: Callback controller reached');


         
        const auth = req.session?.googleAuth;

        if(!auth) {
            return res.status(400).send(
                'Google login session expired. Please try again.'
            );
        }

        // make oauth transaction single-use
        delete req.session.googleAuth;

        const config = await getGoogleConfig();

        const callbackUrl = new URL (
            req.originalUrl, 
            process.env.GOOGLE_CALLBACK_URL
        );

        console.log('GOOGLE CALLBACK DEBUG:', {
            callbackOrigin: callbackUrl.origin,
            callbackPath: callbackUrl.pathname,
            configuredCallback: process.env.GOOGLE_CALLBACK_URL,
            hasClientId: Boolean(process.env.GOOGLE_CLIENT_ID),
            hasClientSecret: Boolean(process.env.GOOGLE_CLIENT_SECRET),
            hasVerifier: Boolean(auth.verifier),
            hasState: Boolean(auth.state),
            hasNonce: Boolean(auth.nonce)
        });


        console.log('GOOGLE: Starting token exchange');


        // exchange auth code and verify response
        const tokens = await oidc.authorizationCodeGrant(
            config, 
            callbackUrl,
            {
                pkceCodeVerifier: auth.verifier,
                expectedState: auth.state, 
                expectedNonce: auth.nonce,
                idTokenExpected: true
            }
        );


        console.log('GOOGLE: Token exchange successful');




        const claims = tokens.claims();

        // require a verified Google identity
        if (
            !claims?.sub ||
            typeof claims.email !== 'string' ||
            !claims.email ||
            claims.email_verified !== true
        ) {
            return res.status(403).send(
                'Unable to verify your Google account.'
            );
        }

        const email = normalizeEmail(claims.email);

        const name = (
            typeof claims.name === 'string'
                ? claims.name.trim() || email
                : email
        ).slice(0, 100);

        // find existing Google user
        let user = await userModel.getUserByGoogleId(
            claims.sub
        );

        // register new Google user
        if (!user) {
            user = await userModel.createGoogleUser(
                name,
                email,
                claims.sub
            );
        } 



        console.log('GOOGLE: Creating authenticated session');




        // create a secure session and preserve cart
        await createUserSession(req, user);

        return res.redirect('/shop');

    
    } catch (err) {
        console.error('GOOGLE AUTH ERROR:', {
            name: err.name,
            message: err.message,
            code: err.code,
            status: err.status,
            error: err.error,
            causeCode: err.cause?.code,
            causeError: err.cause?.error,
            causeDescription: err.cause?.error_description
        });

        // Prevent automatic linking to existing accounts
        if (err.code === '23505') {
            return res.status(409).send(
                'An account with this email already exists. ' +
                'Please sign in using your existing method.'
            );
        }

        return next(err);
    }
};
