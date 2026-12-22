import {handle} from '../../../lib/mitra.mjs';
export async function POST(request) { return handle(request); }
import {configured} from '../../../lib/workers-ai.mjs';
export const dynamic='force-dynamic';
export function GET(){
 return Response.json({available:configured()},{headers:{'Cache-Control':'no-store'}});
}
