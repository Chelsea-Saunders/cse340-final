import supabase from '../db/supabase.js';
import {randomUUID } from 'node:crypto';

const BUCKET_NAME = process.env.SUPABASE_STORAGE_BUCKET || 'images';

console.log('STORAGE CONFIG:', {
    bucket: BUCKET_NAME,
    envBucket: process.env.SUPABASE_STORAGE_BUCKET,
    supabaseUrl: process.env.SUPABASE_URL
});

const IMAGE_TYPES = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp'
};

export const uploadImage = async (file) => {
    if (!file) {
        throw new Error('No image provided');
    }

    const extension = IMAGE_TYPES[file.mimetype];

    if (!extension) {
        throw new Error('Unsupported image type');
    }

    const identifier = `${randomUUID()}.${extension}`;

    const { data, error } = await supabase.storage
        .from(BUCKET_NAME)
        .upload(identifier, file.buffer, {
            contentType: file.mimetype,
            upsert: false
        });

    if (error) {
        throw new Error(`Image upload failed: ${error.message}`);
    }

    const { data: urlData } = supabase.storage
        .from(BUCKET_NAME)
        .getPublicUrl(data.path);

    return {
        url: urlData.publicUrl,
        identifier: data.path
    };
};

export const deleteImage = async (identifier) => {
    if (!identifier) {
        throw new Error('No image identifier provided');
    }

    const { error } = await supabase.storage
        .from(BUCKET_NAME)
        .remove([identifier]);

    if (error) {
        throw new Error(`Image deletion failed: ${error.message}`);
    }

    return true;
}

export const safeDeleteImage = async (identifier) => {
    if (!identifier) {
        return false;
    }

    try {
        await deleteImage(identifier);
        return true;
        
    } catch (err) {
        console.error('Image cleanup failed:', identifier, err);
        return false;
    }
};