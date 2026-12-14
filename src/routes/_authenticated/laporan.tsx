import {createFileRoute} from '@tanstack/react-router';
import {ReportsPage} from '@/features/sipras/reports';
import {overviewOptions} from '@/features/sipras/data.functions';
import {pageHead} from '@/features/sipras/schema';
export const Route=createFileRoute('/_authenticated/laporan')({head:()=>pageHead('Laporan','Cetak dan ekspor laporan inventaris serta pemeliharaan DKM Masjid Almuhajirin.'),loader:({context})=>context.queryClient.ensureQueryData(overviewOptions),component:ReportsPage});
