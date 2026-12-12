"use client";
import type {InvitationDraft} from "@/lib/draft-store";
import type {CoverOptions} from "@/lib/luxe-artwork";
import {cn} from "@/lib/utils";
export default function LuxeControls({draft,update}:{draft:InvitationDraft;update:(patch:Partial<InvitationDraft>)=>void}){
 const options=draft.coverOptions??{},blocks=options.blocks??[];
 const change=(patch:Partial<CoverOptions>)=>update({coverOptions:{...options,...patch}});
 const input="mt-1 w-full rounded-lg border border-light-outline-variant bg-white p-2.5 text-sm";
 const updateBlock=(i:number,patch:Partial<NonNullable<CoverOptions["blocks"]>[number]>)=>change({blocks:blocks.map((b,j)=>i===j?{...b,...patch}:b)});
 function move(i:number,delta:number){const next=[...blocks];const j=i+delta;if(j<0||j>=next.length)return;[next[i],next[j]]=[next[j],next[i]];change({blocks:next});}
 return <section className="flex flex-col gap-3 border-b border-light-outline-variant pb-4" aria-label="Cover customization">
  <h3 className="font-headline text-headline-sm">Make this cover yours</h3>
  <p className="text-sm text-light-on-surface-variant">The illustration is a separate background. Customize text and photos without changing the artwork.</p>
  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
   <label className="text-sm">Text colour<select aria-label="Text colour" className={input} value={options.textTone??"auto"} onChange={e=>change({textTone:e.target.value as CoverOptions["textTone"]})}><option value="auto">Design default</option><option value="ink">Dark ink</option><option value="white">White</option><option value="burgundy">Burgundy</option><option value="forest">Forest green</option><option value="gold">Gold</option></select></label>
   <label className="text-sm">Content position<select aria-label="Content position" className={input} value={options.placement??"center"} onChange={e=>change({placement:e.target.value as CoverOptions["placement"]})}><option value="center">Center</option><option value="upper">Higher</option><option value="lower">Lower</option></select></label>
   <label className="text-sm">Text background<select aria-label="Text background" className={input} value={options.paperTint??"none"} onChange={e=>change({paperTint:e.target.value as CoverOptions["paperTint"]})}><option value="none">Original artwork</option><option value="ivory">Ivory</option><option value="blush">Blush</option><option value="sage">Sage</option><option value="gold">Gold</option></select></label>
   <label className="text-sm">Guest opening<select aria-label="Guest opening" className={input} value={options.opening??"none"} onChange={e=>change({opening:e.target.value as CoverOptions["opening"]})}><option value="none">Show card immediately</option><option value="doors">Royal doors</option><option value="curtain">Curtain reveal</option><option value="envelope">Envelope reveal</option></select></label>
  </div>
  <p className="text-xs text-light-on-surface-variant">Opening effects apply to the published link. Downloads stay static.</p>
  <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!options.photo} onChange={e=>change({photo:e.target.checked})}/>Use first uploaded photo on the cover</label>
  {options.photo&&<label className="text-sm">Photo shape<select aria-label="Photo shape" className={input} value={options.photoShape??"arch"} onChange={e=>change({photoShape:e.target.value as CoverOptions["photoShape"]})}><option value="arch">Arch</option><option value="circle">Circle</option><option value="rectangle">Rectangle</option></select></label>}
  {options.photo&&!draft.photos?.length&&<p className="text-xs text-light-on-surface-variant">Add your photo in Personal photos below.</p>}
  <h4 className="font-label text-sm font-semibold">Additional cover text</h4>
  {blocks.map((b,i)=><div key={i} className="space-y-2 rounded-lg border p-3">
   <label className="text-sm">Text {i+1}<textarea maxLength={120} rows={2} className={input} value={b.text} onChange={e=>updateBlock(i,{text:e.target.value})}/></label>
   <div className="grid grid-cols-2 gap-2"><label className="text-sm">Position<select aria-label={`Text ${i+1} position`} className={input} value={b.position} onChange={e=>updateBlock(i,{position:e.target.value as typeof b.position})}><option value="above">Above title</option><option value="below">Below details</option></select></label><label className="text-sm">Size<select aria-label={`Text ${i+1} size`} className={input} value={b.size} onChange={e=>updateBlock(i,{size:e.target.value as typeof b.size})}><option value="small">Small</option><option value="medium">Medium</option><option value="large">Large</option></select></label></div>
   <div className="flex flex-wrap gap-3 text-sm"><button type="button" disabled={i===0} className="disabled:opacity-40" onClick={()=>move(i,-1)}>Move up</button><button type="button" disabled={i===blocks.length-1} className="disabled:opacity-40" onClick={()=>move(i,1)}>Move down</button><button type="button" className="underline" onClick={()=>change({blocks:blocks.filter((_,j)=>j!==i)})}>Remove text</button></div>
  </div>)}
  <button type="button" disabled={blocks.length>=4} className={cn("min-h-11 rounded-full border px-4 text-sm disabled:opacity-40")} onClick={()=>change({blocks:[...blocks,{text:"",position:"below",size:"medium"}]})}>Add text ({blocks.length}/4)</button>
 </section>;
}
