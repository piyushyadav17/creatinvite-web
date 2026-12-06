"use client";
import {useState,useEffect,useRef} from "react";
import {toast} from "sonner";
import {listTemplateFavorites,setTemplateFavorite,type FavoriteResult} from "@/lib/favorite-actions";
import {useDraftStore} from "@/lib/draft-store";

export function useCloudFavorites(){
 const local=useDraftStore(s=>s.favoriteTemplateIds);
 const toggleLocal=useDraftStore(s=>s.toggleFavorite);
 const [cloud,setCloud]=useState<FavoriteResult|null>(null);
 const [busy,setBusy]=useState(false);
 const lock=useRef(false),version=useRef(0);
 useEffect(()=>{
  let mounted=true;
  const refresh=()=>{
   if(lock.current)return;
   const seq=++version.current;
   void listTemplateFavorites().then(result=>{if(mounted&&seq===version.current)setCloud(result);}).catch(()=>{if(mounted&&seq===version.current)setCloud({mode:"error",ids:[]});});
  };
  refresh();
  window.addEventListener("focus",refresh);
  window.addEventListener("createinvite-auth-changed",refresh);
  return ()=>{mounted=false;version.current++;window.removeEventListener("focus",refresh);window.removeEventListener("createinvite-auth-changed",refresh);};
 },[]);
 const ids=cloud?.mode==="account"?cloud.ids:local;
 async function toggle(id:string){
  if(lock.current||!cloud)return;
  if(cloud.mode==="guest"){toggleLocal(id);return;}
  if(cloud.mode==="error"){toast.error("Favorites unavailable. Refresh and try again.");return;}
  lock.current=true;version.current++;setBusy(true);
  const next=!cloud.ids.includes(id);
  try{
   const result=await setTemplateFavorite(id,next);
   if(result.error){toast.error(result.error);return;}
   setCloud(prev=>prev?.mode==="account"?{...prev,ids:next?[...new Set([...prev.ids,id])]:prev.ids.filter(x=>x!==id)}:prev);
  }catch{toast.error("Unable to update favorite.");}
  finally{lock.current=false;setBusy(false);}
 }
 async function importLocal(){
  if(lock.current||cloud?.mode!=="account"||!local.length)return;
  lock.current=true;version.current++;setBusy(true);
  try{
   let failed=false;
   for(const id of local.filter(id=>!cloud.ids.includes(id))){const result=await setTemplateFavorite(id,true);if(result.error)failed=true;}
   setCloud(await listTemplateFavorites());
   if(failed)toast.error("Some browser favorites could not be imported.");
   else toast.success("Browser favorites copied to your account.");
  }catch{toast.error("Unable to import favorites.");}
  finally{lock.current=false;setBusy(false);}
 }
 return {ids,toggle,busy:busy||!cloud,mode:cloud?.mode,importLocal,canImport:cloud?.mode==="account"&&local.some(id=>!cloud.ids.includes(id))};
}
