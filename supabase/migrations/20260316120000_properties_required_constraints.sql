-- Enforce required / valid values for properties (add and edit)
-- Backfill empty required fields so existing rows satisfy new checks
UPDATE public.properties SET title = 'Untitled' WHERE trim(title) = '';
UPDATE public.properties SET description = 'No description.' WHERE trim(description) = '';
UPDATE public.properties SET location = 'Unknown' WHERE trim(location) = '';

-- Title, description, location must be non-empty after trim
ALTER TABLE public.properties
  ADD CONSTRAINT properties_title_non_empty CHECK (trim(title) <> ''),
  ADD CONSTRAINT properties_description_non_empty CHECK (trim(description) <> ''),
  ADD CONSTRAINT properties_location_non_empty CHECK (trim(location) <> '');

-- Numeric fields must be non-negative
ALTER TABLE public.properties
  ADD CONSTRAINT properties_price_original_non_negative CHECK (price_original >= 0),
  ADD CONSTRAINT properties_square_meters_non_negative CHECK (square_meters >= 0),
  ADD CONSTRAINT properties_rooms_non_negative CHECK (rooms >= 0),
  ADD CONSTRAINT properties_bathrooms_non_negative CHECK (bathrooms >= 0);
