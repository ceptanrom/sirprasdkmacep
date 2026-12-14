import {createFileRoute} from '@tanstack/react-router';
import {InventoryPage} from '@/features/sipras/inventory';
import {overviewOptions} from '@/features/sipras/data.functions';
import {pageHead} from '@/features/sipras/schema';
export const Route=createFileRoute('/_authenticated/inventaris')({head:()=>pageHead('Data Inventaris','Kelola dan telusuri inventaris sarana dan prasarana DKM Masjid Almuhajirin.'),loader:({context})=>context.queryClient.ensureQueryData(overviewOptions),component:InventoryPage});
