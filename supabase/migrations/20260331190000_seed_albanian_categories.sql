-- Seed Albanian categories by type.
-- Idempotent inserts: each row is inserted only if (name, type) does not exist.

INSERT INTO public.categories (name, type, parent_id, sort_order)
SELECT 'Apartament 1+1', 'apartment', NULL, 1
WHERE NOT EXISTS (
  SELECT 1 FROM public.categories WHERE name = 'Apartament 1+1' AND type = 'apartment'
);

INSERT INTO public.categories (name, type, parent_id, sort_order)
SELECT 'Apartament 2+1', 'apartment', NULL, 2
WHERE NOT EXISTS (
  SELECT 1 FROM public.categories WHERE name = 'Apartament 2+1' AND type = 'apartment'
);

INSERT INTO public.categories (name, type, parent_id, sort_order)
SELECT 'Apartament 3+1', 'apartment', NULL, 3
WHERE NOT EXISTS (
  SELECT 1 FROM public.categories WHERE name = 'Apartament 3+1' AND type = 'apartment'
);

INSERT INTO public.categories (name, type, parent_id, sort_order)
SELECT 'Penthouse', 'apartment', NULL, 4
WHERE NOT EXISTS (
  SELECT 1 FROM public.categories WHERE name = 'Penthouse' AND type = 'apartment'
);

INSERT INTO public.categories (name, type, parent_id, sort_order)
SELECT 'Studio', 'apartment', NULL, 5
WHERE NOT EXISTS (
  SELECT 1 FROM public.categories WHERE name = 'Studio' AND type = 'apartment'
);

INSERT INTO public.categories (name, type, parent_id, sort_order)
SELECT 'Shtëpi private', 'house', NULL, 1
WHERE NOT EXISTS (
  SELECT 1 FROM public.categories WHERE name = 'Shtëpi private' AND type = 'house'
);

INSERT INTO public.categories (name, type, parent_id, sort_order)
SELECT 'Shtëpi fshati', 'house', NULL, 2
WHERE NOT EXISTS (
  SELECT 1 FROM public.categories WHERE name = 'Shtëpi fshati' AND type = 'house'
);

INSERT INTO public.categories (name, type, parent_id, sort_order)
SELECT 'Duplex', 'house', NULL, 3
WHERE NOT EXISTS (
  SELECT 1 FROM public.categories WHERE name = 'Duplex' AND type = 'house'
);

INSERT INTO public.categories (name, type, parent_id, sort_order)
SELECT 'Shtëpi me oborr', 'house', NULL, 4
WHERE NOT EXISTS (
  SELECT 1 FROM public.categories WHERE name = 'Shtëpi me oborr' AND type = 'house'
);

INSERT INTO public.categories (name, type, parent_id, sort_order)
SELECT 'Vilë moderne', 'villa', NULL, 1
WHERE NOT EXISTS (
  SELECT 1 FROM public.categories WHERE name = 'Vilë moderne' AND type = 'villa'
);

INSERT INTO public.categories (name, type, parent_id, sort_order)
SELECT 'Vilë luksoze', 'villa', NULL, 2
WHERE NOT EXISTS (
  SELECT 1 FROM public.categories WHERE name = 'Vilë luksoze' AND type = 'villa'
);

INSERT INTO public.categories (name, type, parent_id, sort_order)
SELECT 'Vilë buzë detit', 'villa', NULL, 3
WHERE NOT EXISTS (
  SELECT 1 FROM public.categories WHERE name = 'Vilë buzë detit' AND type = 'villa'
);

INSERT INTO public.categories (name, type, parent_id, sort_order)
SELECT 'Vilë me pishinë', 'villa', NULL, 4
WHERE NOT EXISTS (
  SELECT 1 FROM public.categories WHERE name = 'Vilë me pishinë' AND type = 'villa'
);

INSERT INTO public.categories (name, type, parent_id, sort_order)
SELECT 'Tokë për ndërtim', 'land', NULL, 1
WHERE NOT EXISTS (
  SELECT 1 FROM public.categories WHERE name = 'Tokë për ndërtim' AND type = 'land'
);

INSERT INTO public.categories (name, type, parent_id, sort_order)
SELECT 'Tokë bujqësore', 'land', NULL, 2
WHERE NOT EXISTS (
  SELECT 1 FROM public.categories WHERE name = 'Tokë bujqësore' AND type = 'land'
);

INSERT INTO public.categories (name, type, parent_id, sort_order)
SELECT 'Truall', 'land', NULL, 3
WHERE NOT EXISTS (
  SELECT 1 FROM public.categories WHERE name = 'Truall' AND type = 'land'
);

INSERT INTO public.categories (name, type, parent_id, sort_order)
SELECT 'Tokë industriale', 'land', NULL, 4
WHERE NOT EXISTS (
  SELECT 1 FROM public.categories WHERE name = 'Tokë industriale' AND type = 'land'
);

