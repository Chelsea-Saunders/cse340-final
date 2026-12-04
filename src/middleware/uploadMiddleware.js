// for image uploads
import multer from 'multer'; 
import { fileTypeFromBuffer } from 'file-type';

const allowedTypes = [
    'image/jpeg',
    'image/png',
    'image/webp'
];

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        const err = new Error(
            'Only JPG, PNG, and WebP images are allowed'
        );

        err.status = 415;

        cb(err);
    }
};

const upload = multer({
    storage, 
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024
    }
}).single('product_image');

export const uploadProductImage = (req, res, next) => {
    upload(req, res, async (err) => {

        if (err?.code === 'LIMIT_FILE_SIZE') {
            return res.status(413).type('text/plain').send(
                'Image must be 5 MB or smaller'
            );
        }

        if (err?.code === 'LIMIT_UNEXPECTED_FILE') {
            return res.status(400).type('text/plain').send(
                'Please upload only one image'
            );
        }

        if (err?.status === 415) {
            return res.status(415).type('text/plain').send(err.message);
        }

        if (err) {
            return next(err);
        }

        // validate the uploaded file's binary signature
        if (req.file) {
            let detectedType;

            try {
                detectedType = await fileTypeFromBuffer(
                    req.file.buffer
                );
            } catch (err) {
                return res.status(415).type('text/plain').send(
                    'Unable to verify the uploaded file'
                );
            }

            if (
                !detectedType ||
                !allowedTypes.includes(detectedType.mime) ||
                detectedType.mime !== req.file.mimetype
            ) {
                return res.status(415).type('text/plain').send(
                    'Please upload a valid JPG, PNG, or WebP image'
                );
            }
        }

        next();
    });
};