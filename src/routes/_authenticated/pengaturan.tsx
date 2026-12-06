import {createFileRoute} from '@tanstack/react-router';
import {SettingsPage} from '@/features/sipras/settings';
import {overviewOptions} from '@/features/sipras/data.functions';
import {pageHead} from '@/features/sipras/schema';
export const Route=createFileRoute('/_authenticated/pengaturan')({head:()=>pageHead('Pengaturan','Atur identitas lembaga, nama pengguna dan kata sandi SIPRAS.'),loader:({context})=>context.queryClient.ensureQueryData(overviewOptions),component:SettingsPage});
