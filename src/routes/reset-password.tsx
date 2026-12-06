import {createFileRoute} from '@tanstack/react-router';
import {ResetPasswordPage} from '@/features/sipras/login';
import {pageHead} from '@/features/sipras/schema';
export const Route=createFileRoute('/reset-password')({head:()=>pageHead('Atur Kata Sandi','Pulihkan akses akun SIPRAS dengan kata sandi baru.'),component:ResetPasswordPage});
