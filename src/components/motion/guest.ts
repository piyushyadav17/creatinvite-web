import {demo} from "../../../public/motion/art.js";

function dataUrl(file: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error);
    reader.onload = () => resolve(String(reader.result));
    reader.readAsDataURL(file);
  });
}

// The downloaded invitation must work offline, including the same timed text and fonts.
export async function guestInvite(video: Blob, clip: string, details: typeof demo, music: boolean, qr: HTMLCanvasElement | null, signal: AbortSignal) {
  async function asset(url: string) {
    const response = await fetch(url, {signal});
    if (!response.ok) throw Error("Could not load invitation assets");
    return response;
  }
  const [page, renderer, animation, css, notices, media] = await Promise.all([
    asset("/motion/guest.html").then(r=>r.text()),
    asset("/motion/art.js").then(r=>r.text()),
    asset("/motion/celebrate.js").then(r=>r.text()),
    asset("/motion/fonts.css").then(r=>r.text()),
    asset("/motion/NOTICES.txt").then(r=>r.text()),
    dataUrl(video),
  ]);
  let fonts = css;
  await Promise.all(Array.from(css.matchAll(/url\((\/motion\/[\w.]+)\)/g),async ([,url])=>{
    const font = await dataUrl(await (await asset(url)).blob());
    fonts=fonts.replace(url,font);
  }));
  const config = JSON.stringify({clip,details,music,qr:qr?.toDataURL(),media}).replaceAll("<","\\u003c");
  const html = page.replace("/*FONTS*/",()=>fonts).replace("/*ART*/",()=>renderer.replace('import { celebrate } from "./celebrate.js"',()=>animation))
    .replace("/*LICENSES*/",()=>notices).replace("/*CONFIG*/",()=>config);
  return new Blob([html],{type:"text/html"});
}
