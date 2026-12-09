import assert from "node:assert/strict";
import {registerHooks} from "node:module";
const hooks=registerHooks({resolve(specifier,context,next){return next(specifier.startsWith("@/")?new URL("../src/"+specifier.slice(2)+".ts",import.meta.url).href:specifier,context);}});
try{
 const {whatsappUrl,publicInvitationUrl,invitationMessage}=await import("../src/lib/invitation-sharing.ts");
 const {galleryFromParams,galleryParams}=await import("../src/lib/gallery-return.ts");
 const raw="नमस्ते O'Neil & Aarav 🎉\nLine 2: 100%? https://www.createinvite.in/i/"+"a".repeat(32);
 assert.equal(new URL(whatsappUrl(raw)).searchParams.get("text"),raw);
 assert.equal(whatsappUrl(raw,"invalid"),null);
 assert(whatsappUrl(raw,"+91 (98765) 43210").startsWith("https://wa.me/919876543210?"));
 assert.equal(publicInvitationUrl("a".repeat(32)),"https://www.createinvite.in/i/"+"a".repeat(32));
 for(const value of ["/editor","http://localhost:3000","https://preview.vercel.app/i/x","x",""])assert.equal(publicInvitationUrl(value),null);
 const draft={heading:"Welcome",names:"आरव & Ananya",message:raw,dateTime:"18 Jan 2027",venue:"Fictional garden",rsvp:"",cardMode:"multi",schedule:[{name:"Haldi",dateTime:"10 AM",venue:"Fictional venue",note:"Yellow"}],customPages:[{title:"Details",body:"Bring joy"}]};
 const message=invitationMessage(draft);assert(message.includes(raw));assert(message.includes("Haldi · 10 AM · Fictional venue · Yellow"));assert(message.includes("Details\nBring joy"));
 for(const pricing of ["free","premium","all","bogus"]){
  const state=galleryFromParams(new URLSearchParams({event:"birthday",pricing}));assert.equal(state.tier,pricing==="free"?"Free":pricing==="premium"?"Premium":"All");
  assert.deepEqual(galleryFromParams(galleryParams(state)),state);
 }
 assert.equal(galleryFromParams(new URLSearchParams()).tier,"All");
 assert.equal(galleryFromParams(new URLSearchParams({pricing:"free",event:"bad"})).event,"all");
 const {default:robots}=await import("../src/app/robots.ts");
 const training=robots().rules.find(rule=>Array.isArray(rule.userAgent)&&rule.userAgent.includes("GPTBot"));assert.equal(training.disallow,"/");
 const old=process.env.VERCEL_ENV;process.env.VERCEL_ENV="preview";assert.equal(robots().rules.disallow,"/");if(old===undefined)delete process.env.VERCEL_ENV;else process.env.VERCEL_ENV=old;
 console.log("PASS encoding, URL allowlist, full text, gallery query validation/round-trip, training policy and preview robots");
}finally{hooks.deregister();}
