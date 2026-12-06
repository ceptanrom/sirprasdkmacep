import {createContext,useContext,useEffect,useState,type ReactNode} from 'react';
import type {User} from '@supabase/supabase-js';
import {supabase} from '@/integrations/supabase/client';
import {useRouter} from '@tanstack/react-router';
import {useQueryClient} from '@tanstack/react-query';
const AuthContext=createContext<{user:User|null;loading:boolean}>({user:null,loading:true});
export function AuthProvider({children}:{children:ReactNode}){
 const [user,setUser]=useState<User|null>(null);const [loading,setLoading]=useState(true);const router=useRouter();const qc=useQueryClient();
 useEffect(()=>{let active=true;if(window.location.hash.includes('type=recovery'))sessionStorage.setItem('sipras-recovery','yes'); const {data:{subscription}}=supabase.auth.onAuthStateChange((event,session)=>{if(event==='PASSWORD_RECOVERY'){sessionStorage.setItem('sipras-recovery','yes');setUser(session?.user??null);setLoading(false);return;}if(event==='INITIAL_SESSION')return;if(!['SIGNED_IN','SIGNED_OUT','USER_UPDATED'].includes(event))return;setUser(session?.user??null);setLoading(false);if(event==='SIGNED_OUT')qc.clear();else qc.invalidateQueries();void router.invalidate();});void supabase.auth.getUser().then(({data})=>{if(active){setUser(data.user);setLoading(false);}});return()=>{active=false;subscription.unsubscribe();};},[router,qc]);
 return <AuthContext.Provider value={{user,loading}}>{children}</AuthContext.Provider>;
}
export const useAuth=()=>useContext(AuthContext);
