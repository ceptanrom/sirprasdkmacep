import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { z } from 'zod';
import { inventorySchema, namedSchema, maintenanceSchema } from './schema';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
async function checkAdmin(client:SupabaseClient<Database>,userId:string) { const {data,error}=await client.rpc('has_role',{_user_id:userId,_role:'admin'}); if(error || !data) throw new Error('Hanya administrator yang dapat mengubah data.'); }
function fail(error:{message:string;code?:string}|null) { if(error) throw new Error(error.code==='23505'?'Kode atau nama sudah digunakan.':error.code==='23503'?'Data masih digunakan oleh inventaris atau pemeliharaan.':error.message); }
export const getOverview = createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).handler(async({context})=>{
 const [summary,categories,locations,settings,profile,role,recent,maintenance]=await Promise.all([
 context.supabase.rpc('inventory_summary'),context.supabase.from('categories').select('*').order('name').limit(1000),context.supabase.from('locations').select('*').order('name').limit(1000),context.supabase.from('settings').select('*').eq('id',1).single(),context.supabase.from('profiles').select('*').eq('id',context.userId).single(),context.supabase.rpc('has_role',{_user_id:context.userId,_role:'admin'}),context.supabase.from('inventory').select('*,categories(name),locations(name)').order('created_at',{ascending:false}).limit(5),context.supabase.from('maintenance').select('*,inventory(name,code)').order('scheduled_on',{ascending:false}).limit(100)
 ]); for(const r of [summary,categories,locations,settings,profile,role,recent,maintenance]) fail(r.error);
 return {summary:summary.data,categories:categories.data ?? [],locations:locations.data ?? [],settings:settings.data,profile:profile.data,isAdmin:role.data===true,recent:recent.data ?? [],maintenance:maintenance.data ?? []};
});
export const listInventory=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({search:z.string().default(''),category:z.string().default(''),condition:z.string().default(''),location:z.string().default(''),sort:z.enum(['name','acquired_on','created_at']).default('created_at'),ascending:z.boolean().default(false),page:z.number().int().min(0).default(0),size:z.number().int().min(1).max(100).default(10)})).handler(async({data,context})=>{
 let q=context.supabase.from('inventory').select('*,categories(name),locations(name)',{count:'exact'});
 const s=data.search.replace(/[,%()]/g,' ').trim(); if(s) q=q.or(`name.ilike.%${s}%,code.ilike.%${s}%`);
 if(data.category) q=q.eq('category_id',data.category); if(data.location)q=q.eq('location_id',data.location); if(data.condition)q=q.eq('condition',data.condition);
 const r=await q.order(data.sort,{ascending:data.ascending}).order('id').range(data.page*data.size,(data.page+1)*data.size-1);fail(r.error); return {rows:r.data ?? [],count:r.count ?? 0};
});
export const saveInventory=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({id:z.string().uuid().optional(),item:inventorySchema})).handler(async({data,context})=>{
 await checkAdmin(context.supabase,context.userId); const r=data.id?await context.supabase.from('inventory').update(data.item).eq('id',data.id).select('id').single():await context.supabase.from('inventory').insert(data.item).select('id').single();fail(r.error);return r.data;
});
export const saveNamed=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({table:z.enum(['categories','locations']),id:z.string().uuid().optional(),item:namedSchema})).handler(async({data,context})=>{await checkAdmin(context.supabase,context.userId);const r=data.id?await context.supabase.from(data.table).update(data.item).eq('id',data.id).select().single():await context.supabase.from(data.table).insert(data.item).select().single();fail(r.error);return r.data;});
export const saveMaintenance=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({id:z.string().uuid().optional(),item:maintenanceSchema})).handler(async({data,context})=>{await checkAdmin(context.supabase,context.userId);const r=data.id?await context.supabase.from('maintenance').update(data.item).eq('id',data.id).select().single():await context.supabase.from('maintenance').insert(data.item).select().single();fail(r.error);return r.data;});
export const deleteRecord=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({table:z.enum(['categories','locations','inventory','maintenance']),id:z.string().uuid()})).handler(async({data,context})=>{await checkAdmin(context.supabase,context.userId);const r=await context.supabase.from(data.table).delete().eq('id',data.id).select('id').single();fail(r.error);return {success:true};});
export const saveSettings=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({institution_name:z.string().trim().min(1),admin_name:z.string().trim().min(1),logo_url:z.string().nullable()})).handler(async({data,context})=>{await checkAdmin(context.supabase,context.userId);const r=await context.supabase.from('settings').update(data).eq('id',1).select().single();fail(r.error);return r.data;});
export const overviewOptions={queryKey:['sipras','overview'],queryFn:()=>getOverview(),staleTime:30000};
