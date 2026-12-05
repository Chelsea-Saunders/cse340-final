const initializeImagePreview = () => {
    const input = document.querySelector('#product_image');
    const preview = document.querySelector('.product-image-preview');

    if (!input || !preview) return;

    const originalSrc = preview.getAttribute('src');

    let previewUrl = null;

    input.addEventListener('change', () => {
        const file = input.files[0];

        // release the previous temporary image url
        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
            previewUrl = null;
        }

        // restore the origional image if selection is clear
        if (!file) {
            preview.src = originalSrc || '';
            preview.hidden = !originalSrc;
            return;
        }

        // create temporaty preview URL
        previewUrl = URL.createObjectURL(file);

        preview.src = previewUrl;
        preview.hidden = false;
    });
};

const initializeProductForm = () => {
    const form = document.querySelector('#product-form');

    // only run on add/edit product page
    if (!form) {
        return;
    }

    form.addEventListener('submit', async (event) => {
        event.preventDefault();

        const csrfToken = document.querySelector(
            'meta[name="csrf-token"]'
        )?.content;

        if (!csrfToken) {
            alert('Security token missing. Please refresh the page');
            return;
        }

        const formData = new FormData(form)

        const submitButton = form.querySelector(
            'button[type="submit"]'
        );

        if (submitButton) {
            submitButton.disabled = true;
        }

        try {
            const response = await fetch(form.action, {
                method: 'POST',
                credentials: 'same-origin',
                headers: {
                    'X-CSRF-Token': csrfToken
                },
                body: formData
            });

            if (!response.ok) {
                const contentType = response.headers.get('content-type');

                if (
                    [400, 413, 415].includes(response.status) &&
                    contentType?.includes('text/plain')
                ) {
                    const errorMessage = await response.text();

                    throw new Error(
                        errorMessage || 'Please check your information'
                    )
                }
                throw new Error(
                    'Unable to save items. Please check your information or refresh the page.'
                );
            }

            // follow existing controller redurect
            if (response.redirected) {
                window.location.assign(response.url);
                return;
            }

            window.location.assign('/dashboard/products');
        } catch (err) {
            alert(err.message);
        } finally {
            if (submitButton) {
                submitButton.disabled = false;
            }
        }
    });
};

initializeImagePreview();
initializeProductForm();