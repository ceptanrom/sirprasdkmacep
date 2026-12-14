import {createFileRoute} from '@tanstack/react-router';
import {NamedPage} from '@/features/sipras/named';
import {overviewOptions} from '@/features/sipras/data.functions';
import {pageHead} from '@/features/sipras/schema';
export const Route=createFileRoute('/_authenticated/kategori')({head:()=>pageHead('Kategori','Kelola kategori sarana dan prasarana Masjid Almuhajirin.'),loader:({context})=>context.queryClient.ensureQueryData(overviewOptions),component:()=> <NamedPage table="categories"/>});
