// Expose only the explicitly public publishable key, never a secret key.
export const dynamic='force-dynamic';
const reply=(data)=>Response.json(data,{headers:{'Cache-Control':'no-store'}});
export async function GET(){
 if(process.env.SHIVAAR_AUTH_ENABLED!=='true')return reply({enabled:false});
 const base=process.env.SUPABASE_URL,key=process.env.SUPABASE_PUBLISHABLE_KEY;
 if(!base||!key||!key.startsWith('sb_publishable_'))return reply({enabled:false});
 try{
  const u=new URL(base);
  if(u.protocol!=='https:'||! /^[a-z0-9]+\.supabase\.co$/.test(u.hostname)||u.port||u.username||u.password||u.pathname!=='/'||u.search||u.hash)return reply({enabled:false});
  return reply({enabled:true,url:u.origin,key,redirectTo:'https://www.myshivaar.com/?account=1'});
 }catch{return reply({enabled:false})}
}
