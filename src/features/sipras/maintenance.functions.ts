import {createServerFn} from '@tanstack/react-start';
import {requireSupabaseAuth} from '@/integrations/supabase/auth-middleware';
import {z} from 'zod';
export const listMaintenance=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({status:z.string().default(''),page:z.number().int().min(0).default(0),size:z.number().int().min(1).max(100).default(10)})).handler(async({data,context})=>{let q=context.supabase.from('maintenance').select('*,inventory(name,code)',{count:'exact'});if(data.status)q=q.eq('status',data.status);const r=await q.order('scheduled_on',{ascending:false}).order('id').range(data.page*data.size,(data.page+1)*data.size-1);if(r.error)throw new Error(r.error.message);return {rows:r.data??[],count:r.count??0};});
