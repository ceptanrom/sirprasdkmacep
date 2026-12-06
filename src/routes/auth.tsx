import {createFileRoute} from '@tanstack/react-router';
import {LoginPage} from '@/features/sipras/login';
import {pageHead} from '@/features/sipras/schema';
export const Route=createFileRoute('/auth')({head:()=>pageHead('Masuk Akun','Masuk ke SIPRAS untuk mengakses inventaris UIN Siber Syekh Nurjati Cirebon.'),component:LoginPage});
