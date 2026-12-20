// Pure helpers shared by the server route and tests. No private data or credentials.
export function httpsUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : null;
  } catch { return null; }
}
export function approvedLocale(rows, locale) {
  const list = Array.isArray(rows) ? rows : [];
  return list.find(r => r.language_code === locale) || list.find(r => r.language_code === 'en') || null;
}
export function publicCatalogue(rows) {
  if (!Array.isArray(rows)) throw new Error('Invalid catalogue response');
  return rows.filter(r => r.status === 'verified' && r.verified_at &&
    Array.isArray(r.scheme_translations) && r.scheme_translations.some(t => t.language_code === 'en') &&
    Array.isArray(r.scheme_sources) && r.scheme_sources.some(s => httpsUrl(s.source_url) && s.last_checked_at))
    .map(r => ({
      id:r.id, slug:r.slug, category:r.category, state:r.state, district:r.district,
      application_url:httpsUrl(r.application_url), application_start:r.application_start,
      application_deadline:r.application_deadline, prior_approval_required:r.prior_approval_required,
      verified_at:r.verified_at, translations:r.scheme_translations,
      documents:(r.scheme_documents || []).map(d=>({id:d.id,is_required:d.is_required,translations:d.document_translations || []})),
      sources:r.scheme_sources.filter(s=>httpsUrl(s.source_url)&&s.last_checked_at).map(s=>({
        source_name:s.source_name,source_url:httpsUrl(s.source_url),last_checked_at:s.last_checked_at
      }))
    }));
}
export function matchesQuery(row, query) {
  const haystack=[row.category,row.state,row.district,...row.translations.flatMap(t=>[t.name,t.description])].filter(Boolean).join(' ').toLocaleLowerCase();
  return query.trim().toLocaleLowerCase().split(/\s+/).every(word=>haystack.includes(word));
}
