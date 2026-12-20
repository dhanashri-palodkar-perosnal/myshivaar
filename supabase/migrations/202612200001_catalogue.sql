-- Shivaar catalogue baseline + multilingual hardening.
-- Safe to apply to a fresh project or the previously supplied prototype schema.
-- No seed data, destructive drops, or farmer data. Run as database owner.
BEGIN;
CREATE TABLE IF NOT EXISTS public.schemes (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), slug text UNIQUE NOT NULL,
 name_mr text NOT NULL, name_en text NOT NULL, description_mr text, description_en text,
 category text, state text DEFAULT 'Maharashtra', district text,
 benefit_mr text, benefit_en text, eligibility_mr text, eligibility_en text,
 application_url text, application_start date, application_deadline date,
 prior_approval_required boolean, status text NOT NULL DEFAULT 'draft'
 CHECK (status IN ('draft','verified','closed','archived')),
 verified_at timestamptz, created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now(),
 CHECK (status <> 'verified' OR verified_at IS NOT NULL)
);
CREATE TABLE IF NOT EXISTS public.scheme_documents (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 scheme_id uuid NOT NULL REFERENCES public.schemes(id) ON DELETE CASCADE,
 name_mr text NOT NULL, name_en text NOT NULL, description_mr text, description_en text,
 is_required boolean NOT NULL DEFAULT true, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.scheme_sources (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 scheme_id uuid NOT NULL REFERENCES public.schemes(id) ON DELETE CASCADE,
 source_name text NOT NULL, source_url text NOT NULL, last_checked_at timestamptz,
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.scheme_reviews (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 scheme_id uuid NOT NULL REFERENCES public.schemes(id) ON DELETE RESTRICT,
 reviewer_id uuid REFERENCES auth.users(id),
 decision text NOT NULL CHECK (decision IN ('approved','rejected','needs_review')),
 notes text, reviewed_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.languages (
 code text PRIMARY KEY, name text NOT NULL, native_name text NOT NULL,
 enabled boolean NOT NULL DEFAULT false
);
INSERT INTO public.languages(code,name,native_name,enabled) VALUES
 ('en','English','English',true),('mr','Marathi','मराठी',true),('hi','Hindi','हिन्दी',true),
 ('gu','Gujarati','ગુજરાતી',false),('bn','Bengali','বাংলা',false),
 ('ta','Tamil','தமிழ்',false),('te','Telugu','తెలుగు',false),
 ('kn','Kannada','ಕನ್ನಡ',false),('pa','Punjabi','ਪੰਜਾਬੀ',false),
 ('ml','Malayalam','മലയാളം',false),('or','Odia','ଓଡ଼ିଆ',false),
 ('as','Assamese','অসমীয়া',false),('ur','Urdu','اردو',false)
 ON CONFLICT (code) DO NOTHING;
CREATE TABLE IF NOT EXISTS public.scheme_translations (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 scheme_id uuid NOT NULL REFERENCES public.schemes(id) ON DELETE CASCADE,
 language_code text NOT NULL REFERENCES public.languages(code),
 name text NOT NULL, description text, benefit text, eligibility text,
 review_status text NOT NULL DEFAULT 'draft'
 CHECK (review_status IN ('draft','pending','approved','rejected')),
 reviewed_at timestamptz, updated_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE (scheme_id,language_code),
 CHECK (review_status <> 'approved' OR reviewed_at IS NOT NULL)
);
CREATE TABLE IF NOT EXISTS public.document_translations (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 document_id uuid NOT NULL REFERENCES public.scheme_documents(id) ON DELETE CASCADE,
 language_code text NOT NULL REFERENCES public.languages(code),
 name text NOT NULL, description text,
 review_status text NOT NULL DEFAULT 'draft'
 CHECK (review_status IN ('draft','pending','approved','rejected')),
 reviewed_at timestamptz, UNIQUE (document_id,language_code),
 CHECK (review_status <> 'approved' OR reviewed_at IS NOT NULL)
);
ALTER TABLE public.schemes ADD COLUMN IF NOT EXISTS source_revision bigint NOT NULL DEFAULT 1;
ALTER TABLE public.scheme_documents ADD COLUMN IF NOT EXISTS source_revision bigint NOT NULL DEFAULT 1;
-- NULL on existing translations intentionally requires a new review.
ALTER TABLE public.scheme_translations ADD COLUMN IF NOT EXISTS source_revision bigint;
ALTER TABLE public.document_translations ADD COLUMN IF NOT EXISTS source_revision bigint;

-- Any canonical update invalidates the previous translation approvals.
CREATE OR REPLACE FUNCTION public.bump_catalogue_revision() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
 NEW.source_revision := OLD.source_revision + 1;
 RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.bump_catalogue_revision() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS bump_scheme_revision ON public.schemes;
CREATE TRIGGER bump_scheme_revision BEFORE UPDATE ON public.schemes
 FOR EACH ROW EXECUTE FUNCTION public.bump_catalogue_revision();
DROP TRIGGER IF EXISTS bump_document_revision ON public.scheme_documents;
CREATE TRIGGER bump_document_revision BEFORE UPDATE ON public.scheme_documents
 FOR EACH ROW EXECUTE FUNCTION public.bump_catalogue_revision();

-- Changing an approved translation requires an explicit new approval.
CREATE OR REPLACE FUNCTION public.reset_translation_review() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
 IF OLD.review_status = 'approved' AND
    (to_jsonb(NEW) - ARRAY['review_status','reviewed_at','updated_at']) IS DISTINCT FROM
    (to_jsonb(OLD) - ARRAY['review_status','reviewed_at','updated_at']) THEN
   NEW.review_status := 'draft';
   NEW.reviewed_at := NULL;
 END IF;
 RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.reset_translation_review() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS reset_scheme_translation_review ON public.scheme_translations;
CREATE TRIGGER reset_scheme_translation_review BEFORE UPDATE ON public.scheme_translations
 FOR EACH ROW EXECUTE FUNCTION public.reset_translation_review();
DROP TRIGGER IF EXISTS reset_document_translation_review ON public.document_translations;
CREATE TRIGGER reset_document_translation_review BEFORE UPDATE ON public.document_translations
 FOR EACH ROW EXECUTE FUNCTION public.reset_translation_review();

ALTER TABLE public.schemes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scheme_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scheme_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scheme_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.languages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scheme_translations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.document_translations ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.schemes, public.scheme_documents, public.scheme_sources,
 public.scheme_reviews, public.languages, public.scheme_translations, public.document_translations
 FROM PUBLIC, anon, authenticated;
-- Explicit columns: legacy untranslated fields are not exposed.
GRANT SELECT (id,slug,category,state,district,application_url,application_start,
 application_deadline,prior_approval_required,status,verified_at,source_revision)
 ON public.schemes TO anon, authenticated;
GRANT SELECT (id,scheme_id,is_required,source_revision)
 ON public.scheme_documents TO anon, authenticated;
GRANT SELECT (id,scheme_id,source_name,source_url,last_checked_at)
 ON public.scheme_sources TO anon, authenticated;
GRANT SELECT ON public.languages TO anon, authenticated;
GRANT SELECT (id,scheme_id,language_code,name,description,benefit,eligibility,review_status,reviewed_at,source_revision)
 ON public.scheme_translations TO anon, authenticated;
GRANT SELECT (id,document_id,language_code,name,description,review_status,reviewed_at,source_revision)
 ON public.document_translations TO anon, authenticated;

DROP POLICY IF EXISTS "Read verified schemes" ON public.schemes;
CREATE POLICY "Read verified schemes" ON public.schemes FOR SELECT TO anon, authenticated
 USING (status = 'verified');
DROP POLICY IF EXISTS "Read verified scheme documents" ON public.scheme_documents;
CREATE POLICY "Read verified scheme documents" ON public.scheme_documents FOR SELECT TO anon, authenticated
 USING (EXISTS (SELECT 1 FROM public.schemes s WHERE s.id = scheme_id AND s.status = 'verified'));
DROP POLICY IF EXISTS "Read verified scheme sources" ON public.scheme_sources;
CREATE POLICY "Read verified scheme sources" ON public.scheme_sources FOR SELECT TO anon, authenticated
 USING (EXISTS (SELECT 1 FROM public.schemes s WHERE s.id = scheme_id AND s.status = 'verified'));
DROP POLICY IF EXISTS "Read enabled languages" ON public.languages;
CREATE POLICY "Read enabled languages" ON public.languages FOR SELECT TO anon, authenticated USING (enabled);
DROP POLICY IF EXISTS "Read approved scheme translations" ON public.scheme_translations;
CREATE POLICY "Read approved scheme translations" ON public.scheme_translations FOR SELECT TO anon, authenticated
 USING (review_status = 'approved' AND reviewed_at IS NOT NULL AND EXISTS
 (SELECT 1 FROM public.schemes s WHERE s.id = scheme_id AND s.status = 'verified'
 AND s.source_revision = scheme_translations.source_revision)
 AND EXISTS (SELECT 1 FROM public.languages l WHERE l.code = language_code AND l.enabled));
DROP POLICY IF EXISTS "Read approved document translations" ON public.document_translations;
CREATE POLICY "Read approved document translations" ON public.document_translations FOR SELECT TO anon, authenticated
 USING (review_status = 'approved' AND reviewed_at IS NOT NULL AND EXISTS
 (SELECT 1 FROM public.scheme_documents d JOIN public.schemes s ON s.id = d.scheme_id
 WHERE d.id = document_id AND s.status = 'verified'
 AND d.source_revision = document_translations.source_revision)
 AND EXISTS (SELECT 1 FROM public.languages l WHERE l.code = language_code AND l.enabled));

CREATE INDEX IF NOT EXISTS schemes_status_idx ON public.schemes(status);
CREATE INDEX IF NOT EXISTS schemes_category_idx ON public.schemes(category);
CREATE INDEX IF NOT EXISTS scheme_documents_scheme_idx ON public.scheme_documents(scheme_id);
CREATE INDEX IF NOT EXISTS scheme_sources_scheme_idx ON public.scheme_sources(scheme_id);
CREATE INDEX IF NOT EXISTS scheme_reviews_scheme_idx ON public.scheme_reviews(scheme_id);
COMMIT;
