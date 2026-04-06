-- Add property type ownership to categories for Type -> Category flow
ALTER TABLE public.categories
  ADD COLUMN IF NOT EXISTS type text NOT NULL DEFAULT 'apartment';

-- Backfill child categories from parent type when possible
UPDATE public.categories AS child
SET type = parent.type
FROM public.categories AS parent
WHERE child.parent_id = parent.id;

-- Normalize legacy values
UPDATE public.categories
SET type = CASE
  WHEN lower(type) IN ('home', 'house') THEN 'house'
  WHEN lower(type) = 'villa' THEN 'villa'
  WHEN lower(type) = 'land' THEN 'land'
  ELSE 'apartment'
END;

-- Keep category type values constrained
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'categories_type_check'
      AND conrelid = 'public.categories'::regclass
  ) THEN
    ALTER TABLE public.categories
      ADD CONSTRAINT categories_type_check
      CHECK (type IN ('apartment', 'house', 'villa', 'land'));
  END IF;
END $$;

