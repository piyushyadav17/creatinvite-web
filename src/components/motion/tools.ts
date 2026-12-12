import qrcode from "qrcode-generator";
import {demo, maps} from "../../../public/motion/art.js";

export type Details = typeof demo;
export const scenes = ["Opening","Wedding","Events","Family","Initials"] as const;
export type Scene = (typeof scenes)[number] | (typeof animatedScenes)[number];
export const sceneTime = (scene: Scene, garden: boolean) =>
  ({Invitation:4,"When & where":12, Host:21, Opening:0, Wedding:17, Events:27.5, Family:garden?29:32.3, Initials:33})[scene];

export function locationData(details: Details) {
  const url = maps(details);
  if (!details.map) return url;
  try {
    const link = new URL(details.map);
    if (link.protocol==="https:" && !link.username && !link.password &&
      /^(maps\.app\.goo\.gl|goo\.gl|(?:www\.|maps\.)?google\.(?:com|co\.in))$/.test(link.hostname)) return url;
  } catch {}
  return "";
}

export function makeQr(url:string) {
  const q=qrcode(0,"M");
  q.addData(url);
  q.make();
  const n=q.getModuleCount(),k=Math.max(2,Math.ceil(360/(n+8)));
  const code=document.createElement("canvas");
  code.width=code.height=k*(n+8);
  const ctx=code.getContext("2d")!;
  ctx.fillStyle="#fff";ctx.fillRect(0,0,code.width,code.height);
  ctx.fillStyle="#270c13";
  for(let x=0;x<n;x++)for(let y=0;y<n;y++)if(q.isDark(y,x))ctx.fillRect((x+4)*k,(y+4)*k,k,k);
  return code;
}

export function saveFile(blob:Blob,name:string){
  const url=URL.createObjectURL(blob);
  const a=document.createElement("a");
  a.href=url;a.download=name;document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
}

export const animatedScenes = ["Invitation","When & where","Host"] as const;
