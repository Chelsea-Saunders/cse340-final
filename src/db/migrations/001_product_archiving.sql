
-- Migration: 001_product_archiving
-- Purpose: Support product archiving instead of permanent
-- deletion to preserve order history and inventory integrity.

BEGIN;

ALTER TABLE public.products
ADD COLUMN is_active BOOLEAN NOT NULL DEFAULT TRUE;

ALTER TABLE public.products
ADD COLUMN archived_at TIMESTAMPTZ;

ALTER TABLE public.products
ADD CONSTRAINT products_archive_status_check
CHECK (
    (is_active = TRUE AND archived_at IS NULL)
    OR
    (is_active = FALSE AND archived_at IS NOT NULL)
);

COMMIT;
