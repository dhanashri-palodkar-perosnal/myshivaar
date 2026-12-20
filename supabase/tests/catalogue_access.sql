-- Run only after migration. Synthetic rows are rolled back.
BEGIN;
INSERT INTO public.schemes(id,slug,name_en,name_mr,status,verified_at) VALUES
 ('d48b0000-0000-4000-8000-000000000001','shivaar-test-verified','Test verified','Test','verified',now()),
 ('d48b0000-0000-4000-8000-000000000002','shivaar-test-draft','Test draft','Test','draft',NULL);
INSERT INTO public.scheme_translations(scheme_id,language_code,name,review_status,reviewed_at,source_revision) VALUES
 ('d48b0000-0000-4000-8000-000000000001','en','Test approved','approved',now(),1),
 ('d48b0000-0000-4000-8000-000000000001','mr','Test stale','approved',now(),0),
 ('d48b0000-0000-4000-8000-000000000001','hi','Test pending','pending',NULL,1),
 ('d48b0000-0000-4000-8000-000000000002','en','Test hidden','approved',now(),1);
SET LOCAL ROLE anon;
DO $$
BEGIN
 IF (SELECT count(id) FROM public.schemes WHERE slug LIKE 'shivaar-test-%') <> 1 THEN
  RAISE EXCEPTION 'Anonymous draft isolation failed';
 END IF;
 IF (SELECT count(id) FROM public.scheme_translations WHERE scheme_id IN
 ('d48b0000-0000-4000-8000-000000000001','d48b0000-0000-4000-8000-000000000002')) <> 1 THEN
  RAISE EXCEPTION 'Anonymous translation approval/revision isolation failed';
 END IF;
 IF has_table_privilege(current_user,'public.schemes','INSERT') OR
    has_table_privilege(current_user,'public.scheme_reviews','SELECT') OR
    has_column_privilege(current_user,'public.schemes','name_mr','SELECT') THEN
  RAISE EXCEPTION 'Unexpected anonymous access';
 END IF;
END $$;
RESET ROLE;
UPDATE public.schemes SET name_en='Updated test' WHERE id='d48b0000-0000-4000-8000-000000000001';
SET LOCAL ROLE authenticated;
DO $$
BEGIN
 IF EXISTS (SELECT id FROM public.scheme_translations WHERE scheme_id='d48b0000-0000-4000-8000-000000000001') THEN
  RAISE EXCEPTION 'Canonical update failed to invalidate translations';
 END IF;
 IF has_table_privilege(current_user,'public.schemes','UPDATE') OR
    has_table_privilege(current_user,'public.scheme_reviews','SELECT') THEN
  RAISE EXCEPTION 'Unexpected authenticated access';
 END IF;
END $$;
RESET ROLE;
ROLLBACK;
