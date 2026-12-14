import { z } from 'zod';
export const conditions = ['Baik', 'Rusak Ringan', 'Rusak Berat'] as const;
export const statuses = ['Menunggu', 'Dalam Proses', 'Selesai'] as const;
export const inventorySchema = z.object({
  code: z.string().trim().min(1, 'Kode barang wajib diisi').max(60),
  name: z.string().trim().min(1, 'Nama barang wajib diisi').max(150),
  category_id: z.string().uuid('Pilih kategori'), location_id: z.string().uuid('Pilih lokasi'),
  quantity: z.coerce.number().int().positive('Jumlah harus lebih dari 0'),
  unit: z.string().trim().min(1, 'Satuan wajib diisi'), condition: z.enum(conditions),
  acquired_on: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Tanggal wajib diisi').refine(v => !Number.isNaN(Date.parse(v)), 'Tanggal tidak valid'),
  source: z.string().trim().max(200), responsible: z.string().trim().min(1,'Penanggung jawab wajib diisi').max(150), notes: z.string().max(2000), photo_url: z.string().nullable(),
});
export const namedSchema = z.object({name: z.string().trim().min(1,'Nama wajib diisi').max(150), description:z.string().max(1000)});
export const maintenanceSchema = z.object({inventory_id:z.string().uuid(),scheduled_on:z.string().regex(/^\d{4}-\d{2}-\d{2}$/), kind:z.string().trim().min(1),condition_before:z.enum(conditions),action:z.string().max(2000),cost:z.coerce.number().min(0),officer:z.string().trim().min(1),status:z.enum(statuses),notes:z.string().max(2000)});
export function canManage(role:string) { return role === 'admin' || role === 'user'; }
export function csvText(rows:Record<string,unknown>[]) {
 const keys=Object.keys(rows[0] ?? {}); const cell=(v:unknown)=>{ let s=String(v ?? ''); if(/^[=+@\-\t\r]/.test(s)) s="'"+s; return '"'+s.replaceAll('"','""')+'"'; };
 return '\uFEFF'+[keys.map(cell).join(','),...rows.map(r=>keys.map(k=>cell(r[k])).join(','))].join('\r\n');
}
export function pageHead(title:string,description:string) { return {meta:[{title:`${title} — SIPRAS`},{name:'description',content:description},{property:'og:title',content:`${title} — SIPRAS`},{property:'og:description',content:description},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}; }
