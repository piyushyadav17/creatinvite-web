"use client";
import {motionById} from "@/lib/motion";
import {useState,useEffect,useRef} from "react";
import {toast} from "sonner";
import {listTemplateFavorites,setTemplateFavorite,type FavoriteResult} from "@/lib/favorite-actions";
import {useDraftStore} from "@/lib/draft-store";
import {createSupabaseBrowserClient} from "@/lib/supabase/client";

export function useCloudFavorites(){
 const local=useDraftStore(s=>s.favoriteTemplateIds);
 const toggleLocal=useDraftStore(s=>s.toggleFavorite);
 const hydrated=useDraftStore(s=>s.hydrated);
 const [cloud,setCloud]=useState<FavoriteResult|null>(null);
 const [busy,setBusy]=useState(false);
 const lock=useRef(false),version=useRef(0),refreshPending=useRef(false);
 useEffect(()=>{
  let mounted=true;
  const refresh=()=>{
   if(lock.current){refreshPending.current=true;return;}
   refreshPending.current=false;
   const seq=++version.current;
   void listTemplateFavorites().then(result=>{if(mounted&&seq===version.current)setCloud(result);}).catch(()=>{if(mounted&&seq===version.current)setCloud({mode:"error",ids:[]});});
  };
  refresh();
  let identity:string|null|undefined;
  let timer:number|undefined;
  const client=createSupabaseBrowserClient();
  const subscription=client?.auth.onAuthStateChange((_event,session)=>{const id=session?.user.id||null;if(id===identity)return;identity=id;++version.current;setCloud(null);if(timer!==undefined)window.clearTimeout(timer);timer=window.setTimeout(refresh,0);}).data.subscription;
  window.addEventListener("focus",refresh);
  window.addEventListener("createinvite-auth-changed",refresh);
  return ()=>{mounted=false;subscription?.unsubscribe();if(timer!==undefined)window.clearTimeout(timer);window.removeEventListener("focus",refresh);window.removeEventListener("createinvite-auth-changed",refresh);};
 },[]);
 const ids=cloud?.mode==="account"?cloud.ids:cloud?.mode==="guest"||cloud?.mode==="error"?local:[];
 async function toggle(id:string){
  if(lock.current||!cloud||!hydrated)return;
  if(cloud.mode==="guest"){toggleLocal(id);return;}
  if(cloud.mode==="error"){toast.error("Favorites unavailable. Refresh and try again.");return;}
  lock.current=true;const seq=++version.current;setBusy(true);
  const next=!cloud.ids.includes(id);
  try{
   const result=await setTemplateFavorite(id,next);
   if(seq!==version.current)return;
   if(result.error){toast.error(result.error);return;}
   if(!next&&useDraftStore.getState().favoriteTemplateIds.includes(id))toggleLocal(id);
   setCloud(prev=>prev?.mode==="account"?{...prev,ids:next?[...new Set([...prev.ids,id])]:prev.ids.filter(x=>x!==id)}:prev);
  }catch{toast.error("Unable to update favorite.");}
  finally{lock.current=false;setBusy(false);if(refreshPending.current)window.dispatchEvent(new Event("createinvite-auth-changed"));}
 }
 async function importLocal(){
  if(lock.current||cloud?.mode!=="account"||!local.length)return;
  lock.current=true;const seq=++version.current;setBusy(true);
  try{
   let failed=false;
   for(const id of local){if(motionById(id))continue;if(seq!==version.current)return;const result=cloud.ids.includes(id)?{}:await setTemplateFavorite(id,true);if(seq!==version.current)return;if(result.error)failed=true;else if(useDraftStore.getState().favoriteTemplateIds.includes(id))toggleLocal(id);}
   const result=await listTemplateFavorites();if(seq!==version.current)return;setCloud(result);
   if(failed)toast.error("Some browser favorites could not be imported.");
   else toast.success("Browser favorites copied to your account.");
  }catch{toast.error("Unable to import favorites.");}
  finally{lock.current=false;setBusy(false);if(refreshPending.current)window.dispatchEvent(new Event("createinvite-auth-changed"));}
 }
 return {ids,toggle,busy:busy||!cloud||!hydrated,mode:cloud?.mode,importLocal,localIds:local,toggleBrowser:toggleLocal,canImport:cloud?.mode==="account"&&local.some(id=>!cloud.ids.includes(id))};
}
