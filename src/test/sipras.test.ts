import {describe,it,expect} from 'vitest';
import {canManage,inventorySchema,maintenanceSchema,csvText} from '@/features/sipras/schema';
const valid={code:'INV-001',name:'Meja',category_id:'00000000-0000-4000-8000-000000000001',location_id:'00000000-0000-4000-8000-000000000002',quantity:1,unit:'Unit',condition:'Baik',acquired_on:'2026-12-06',source:'Hibah',responsible:'Petugas',notes:'',photo_url:null};
describe('SIPRAS DKM rules',()=>{
 it('Ketua can manage all data',()=>expect(canManage('admin')).toBe(true));
 it('Pengurus can manage all data',()=>expect(canManage('user')).toBe(true));
 it('an account without a DKM role cannot manage data',()=>expect(canManage('guest')).toBe(false));
 it('requires a nonempty inventory code',()=>expect(inventorySchema.safeParse({...valid,code:' '}).success).toBe(false));
 it('requires positive whole quantities',()=>{expect(inventorySchema.safeParse({...valid,quantity:0}).success).toBe(false);expect(inventorySchema.safeParse({...valid,quantity:1.5}).success).toBe(false);expect(inventorySchema.safeParse(valid).success).toBe(true);});
 it.each(['Baik','Rusak Ringan','Rusak Berat'])('accepts the requested condition %s',condition=>expect(inventorySchema.safeParse({...valid,condition}).success).toBe(true));
 it('rejects an unsupported condition',()=>expect(inventorySchema.safeParse({...valid,condition:'Hilang'}).success).toBe(false));
 it('requires linked category and location',()=>{expect(inventorySchema.safeParse({...valid,category_id:''}).success).toBe(false);expect(inventorySchema.safeParse({...valid,location_id:''}).success).toBe(false);});
 it.each(['Menunggu','Dalam Proses','Selesai'])('accepts maintenance status %s',status=>expect(maintenanceSchema.safeParse({inventory_id:valid.category_id,scheduled_on:valid.acquired_on,kind:'Perbaikan',condition_before:'Rusak Ringan',action:'',cost:0,officer:'Petugas',status,notes:''}).success).toBe(true));
 it('makes safe CSV exports without spreadsheet formulas',()=>{const result=csvText([{Nama:'=1+1',Catatan:'a,"b"'}]);expect(result).toContain("\"'=1+1\"");expect(result).toContain('"a,""b"""');});
});

import {ketuaSessionFresh} from '@/features/sipras/ketua-rules';
describe('halaman Ketua',()=>{
 it('terbuka bila kata sandi dimasukkan dalam 15 menit',()=>{expect(ketuaSessionFresh([{method:'password',timestamp:1000}],1000+14*60)).toBe(true);});
 it('meminta kata sandi lagi setelah 15 menit',()=>{expect(ketuaSessionFresh([{method:'password',timestamp:1000}],1000+16*60)).toBe(false);});
 it('tidak terbuka lewat masuk Google tanpa kata sandi',()=>{expect(ketuaSessionFresh([{method:'oauth',timestamp:1000}],1001)).toBe(false);});
});
