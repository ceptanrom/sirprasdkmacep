import {createFileRoute} from '@tanstack/react-router';
import {KetuaPage} from '@/features/sipras/ketua';
import {pageHead} from '@/features/sipras/schema';
export const Route=createFileRoute('/_authenticated/ketua')({head:()=>pageHead('Laporan Ketua','Laporan sarana dan prasarana khusus Ketua DKM Masjid Almuhajirin.'),component:KetuaPage});
