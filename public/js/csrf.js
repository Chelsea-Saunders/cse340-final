// retrieve the CSRF token from page
export const getCsrfToken = () => {
    return document.querySelector(
        'meta[name="csrf-token"]'
    )?.content;
};

// send protected same-origin requests
export const csrfFetch = async (url, options = {}) => {
    const requestUrl = new URL(url, window.location.href);

    // never send csrf to another website
    if(requestUrl.origin !== window.location.origin) {
        throw new Error('Cross-origin requests are not allowed');
    }

    const csrfToken = getCsrfToken();

    if (!csrfToken) {
        throw new Error(
            'Security token missing. Please refresh the page'
        );
    }

    const headers = new Headers(options.headers);

    headers.set('X-CSRF-Token', csrfToken);

    return fetch(requestUrl, {
        ...options,
        headers,
        credentials: 'same-origin'
    });
};