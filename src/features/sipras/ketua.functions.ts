import {createServerFn} from '@tanstack/react-start';
import {requireSupabaseAuth} from '@/integrations/supabase/auth-middleware';
import {ketuaSessionFresh} from './ketua-rules';
export const getKetuaReport=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).handler(async({context})=>{
 const role=await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'admin'});
 if(role.error||role.data!==true)return {ok:false as const,reason:'forbidden' as const};
 const amr=(context.claims as {amr?:{method:string;timestamp:number}[]}).amr;
 if(!ketuaSessionFresh(amr,Date.now()/1000))return {ok:false as const,reason:'reauth' as const};
 const [summary,damaged,maint]=await Promise.all([
  context.supabase.rpc('inventory_summary'),
  context.supabase.from('inventory').select('id,code,name,quantity,unit,condition,locations(name)').neq('condition','Baik').order('name').limit(100),
  context.supabase.from('maintenance').select('id,scheduled_on,kind,status,cost,inventory(name)').order('scheduled_on',{ascending:false}).limit(20)]);
 for(const r of [summary,damaged,maint])if(r.error)throw new Error('Gagal memuat laporan.');
 return {ok:true as const,summary:summary.data as unknown as {total:number;good:number;light:number;heavy:number;categories:number;locations:number},damaged:damaged.data??[],maintenance:maint.data??[]};
});
