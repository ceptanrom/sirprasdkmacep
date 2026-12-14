import {createFileRoute} from '@tanstack/react-router';
import {LoginPage} from '@/features/sipras/login';
import {pageHead} from '@/features/sipras/schema';
export const Route=createFileRoute('/auth')({head:()=>pageHead('Masuk Akun','Masuk sebagai Ketua atau Pengurus untuk mengelola inventaris DKM Masjid Almuhajirin.'),component:LoginPage});
