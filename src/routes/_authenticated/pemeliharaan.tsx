import {createFileRoute} from '@tanstack/react-router';
import {MaintenancePage} from '@/features/sipras/maintenance';
import {overviewOptions} from '@/features/sipras/data.functions';
import {pageHead} from '@/features/sipras/schema';
export const Route=createFileRoute('/_authenticated/pemeliharaan')({head:()=>pageHead('Pemeliharaan','Catat perawatan, biaya dan perbaikan inventaris Masjid Almuhajirin.'),loader:({context})=>context.queryClient.ensureQueryData(overviewOptions),component:MaintenancePage});
