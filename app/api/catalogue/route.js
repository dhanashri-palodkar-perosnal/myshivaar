import {publicCatalogue} from '../../../lib/catalogue.mjs';

export const dynamic = 'force-dynamic';
const fields = 'id,slug,category,state,district,application_url,application_start,application_deadline,prior_approval_required,status,verified_at,scheme_translations(language_code,name,description,benefit,eligibility),scheme_documents(id,is_required,document_translations(language_code,name,description)),scheme_sources(source_name,source_url,last_checked_at)';
const reply=(status,schemes=[],http=200)=>Response.json({status,schemes},{status:http,headers:{'Cache-Control':'no-store'}});
export async function GET() {
  const base=process.env.SUPABASE_URL;
  const key=process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!base || !key) return reply('not_configured');
  // Do not allow privileged keys or arbitrary upstream hosts.
  if (!key.startsWith('sb_publishable_')) return reply('unavailable',[],503);
  try {
    const url=new URL(base);
    if(url.protocol!=='https:' || !/^[a-z0-9]+\.supabase\.co$/.test(url.hostname) ||
      url.port || url.username || url.password || url.pathname!=='/' || url.search || url.hash)
      return reply('unavailable',[],503);
    url.pathname='/rest/v1/schemes';
    url.searchParams.set('select',fields);
    url.searchParams.set('status','eq.verified');
    url.searchParams.set('order','verified_at.desc,id.asc');
    url.searchParams.set('limit','100');
    const res=await fetch(url,{headers:{apikey:key,Accept:'application/json'},cache:'no-store',signal:AbortSignal.timeout(8000)});
    if(!res.ok) return reply('unavailable',[],503);
    return reply('ready',publicCatalogue(await res.json()));
  } catch { return reply('unavailable',[],503); }
}
