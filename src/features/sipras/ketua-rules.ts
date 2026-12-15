export const KETUA_SESSION_SECONDS=15*60;
/** Halaman Ketua hanya terbuka bila kata sandi dimasukkan dalam 15 menit terakhir. */
export function ketuaSessionFresh(amr:{method:string;timestamp:number}[]|undefined,now:number){return !!amr?.some(a=>a.method==='password'&&now-a.timestamp<=KETUA_SESSION_SECONDS&&a.timestamp<=now+60);}
