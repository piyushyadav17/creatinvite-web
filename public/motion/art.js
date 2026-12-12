import { celebrate } from "./celebrate.js"
export const demo={title:"",names:"",message:"",bride:"Aarohi",groom:"Vihaan",date:"2027-02-14",time:"19:00",venue:"The Oberoi Rajvilas",address:"Goner Road, Jaipur, Rajasthan",family:"Sharma & Mehra",map:"",first:"2027-02-13",pre:"Haldi — 10:00 AM\nLadies Sangeet — 5:00 PM\nMehndi — 8:00 PM",post:"Arrival of Baraat — 7:00 PM\nDinner — 8:00 PM\nVidaai — Under the stars"}
export const dateOf=s=>new Date((s||demo.date)+'T12:00:00')
export const day=(s,part)=>dateOf(s).toLocaleDateString("en-US",{[part]:"long"}).toUpperCase()
export function clock(t){
 const [h,m]=(t||demo.time).split(":").map(Number)
 return (h%12||12)+(m?":"+String(m).padStart(2,'0'):"")+(h<12?" AM":" PM")
}
export function maps(d){
 try {
  const url=new URL(d.map)
  if(url.protocol==="https:" && !url.username && !url.password)return url.href
 }catch{}
 return "https://www.google.com/maps/search/?api=1&query="+encodeURIComponent([d.venue,d.address].filter(Boolean).join(', '))
}
const caps=s=>s.toUpperCase(), clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>1-(1-clamp(x))**3
export function art(c,t,d,id,qr){
 if(id!=='baraat'&&id!=='garden'){
  const date=dateOf(d.date).toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'})
  return celebrate(c,t,d,id,qr,date,day(d.date,'weekday')+' · '+clock(d.time))
 }
 const garden=id==='garden',W=garden?810:480,H=garden?1440:854,C=W/2
 c.save();c.scale(c.canvas.width/W,c.canvas.height/H)
 const red='#8e1127',brown='#72431c',ink=garden?brown:red
 function line(txt,y,size,font,max,x=C,color=ink,space=0,progress=1){
  if(!txt||progress<=0)return
  c.save();c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle=color
  c.font=font.replace('@',size+'px');c.letterSpacing=space+'px'
  const w=c.measureText(txt).width,k=Math.min(1,max/(w||1))
  c.translate(x,y);c.scale(k,k)
  if(progress<1){c.beginPath();c.rect(-w*.55,-size*1.4,(w*1.1)*clamp(progress),size*2);c.clip()}
  c.fillText(txt,0,0);c.restore()
 }
 const dow=day(d.date,'weekday'),month=day(d.date,'month'),date=dateOf(d.date),n=date.getDate(),year=date.getFullYear(),hr=clock(d.time)
 const serif='@ Lora,serif',bold='bold @ Lora,serif',italic='italic @ Lora,serif'
 if(!garden && t>=10.62 && t<20.34){
  c.globalAlpha=clamp((t-10.62)*2.1)*clamp((20.34-t)*3)
  ;['With love, joy, and blessings,','we warmly invite you to the','wedding ceremony of'].forEach((s,i)=>line(s,252+i*17,13.8,italic,202,C,red,0,(t-10.7-i*.84)/.84))
  line(d.bride,348,39,'@ Swash,serif',198,C,red,0,(t-10.65)/1.08)
  line('&',408,57,italic,76,C,red,0,(t-10.72)/.65)
  line(d.groom,452,39,'@ Swash,serif',290,C,red,0,(t-10.67)/1.12)
  c.globalAlpha*=ease((t-10.88)/1.45)
  line(month,508,22,serif,255,C,red,1)
  line(''+n,566,46,bold,78,C,'#205337')
  line(''+year,606,22,serif,110,C,red,1)
  ;[dow,'AT '+hr].forEach((s,i)=>{
   let x=134+212*i
   line(s,558,19.5,serif,121,x,red,.3)
   for(let l of [-1,1]){
    let y=551+l*20
    c.fillStyle=red;c.fillRect(x-57,y,114,.9)
    c.save();c.translate(x,y);c.rotate(Math.PI/4);c.fillRect(-2.5,-2.5,5,5);c.restore()
    for(let dx of [-7,7]){c.beginPath();c.arc(x+dx,y,1.6,0,7);c.fill()}
   }
  })
  line(caps(d.venue),661,19,serif,302,C,red,.65,(t-10.8)/1.55)
  line(d.address,686,14.5,italic,307,C,red,0,(t-10.95)/2.1)
 }else if(!garden && t>=20.34 && t<28.1){
  c.globalAlpha=clamp((28.1-t)*3)
  ;['WEDDING','CELEBRATIONS'].forEach((s,i)=>line(s,311+i*26,22,serif,205,C,red,.6,(t-20.34-i*.5)/.55))
  const groups=d.pre.trim()?[[d.first,d.pre,393,20.5],[d.date,d.post,547,23]]:[[d.date,d.post,446,20.5]]
  groups.forEach(([ds,content,y,start])=>{
    const dt=dateOf(ds)
    line(day(ds,'weekday')+', '+dt.getDate()+' '+day(ds,'month')+' '+dt.getFullYear(),y,16.5,bold,316,C,red,.35,(t-start)/.87)
    content.split('\n').slice(0,4).forEach((s,i)=>line(caps(s),y+33+i*20,16,serif,318,C,red,.3,(t-start-.84-i*.57)/.64))
  })
 }else if(!garden && t>=28.1){
  ;['WITH LOVE & BEST','COMPLIMENTS FROM',caps(d.family)+' FAMILY'].forEach((s,i)=>line(s,393+i*26,22,serif,319,C,red,.5,(t-28.1-i*.84)/.87))
  c.globalAlpha=ease((t-28.25)/.55)
  ;['SCAN FOR','THE VENUE','LOCATION'].forEach((s,i)=>line(s,567+i*21,17,serif,126,163,red,.4,(t-28.2-i*.86)/.86))
  if(qr)c.drawImage(qr,235,511,143,143)
 }else if(garden && t>=14.44 && t<25.2){
  c.globalAlpha=clamp((t-14.44)/1.02)*clamp((25.2-t)/1.58)
  c.translate(0,-50*(1-ease((t-14.44)/1.34)))
  const label=(s,y)=>line(s,y,20.5,bold,646,C,brown,2)
  label('TOGETHER WITH THEIR FAMILIES',259)
  line(d.bride+' & '+d.groom,353,78,'@ Script,serif',655)
  label('INVITE YOU TO JOIN THEIR WEDDING',420)
  label('CELEBRATION ON',448)
  line(hr+', '+dow,531,42,serif,642,C,brown,1)
  line(n+' '+month+', '+year,584,47,serif,637,C,brown,1)
  c.save();c.translate(C,628);c.fillStyle=brown;c.beginPath();c.arc(0,0,13,Math.PI*.85,Math.PI*2.15);c.lineTo(0,22);c.closePath();c.moveTo(6,0);c.arc(0,0,6,0,Math.PI*2);c.fill('evenodd');c.restore()
  label(caps(d.venue),685);label(caps(d.address),714)
 }else if(garden && t>27 && t<31.32){
  c.globalAlpha=clamp((t-27.05)/1.1)*clamp((31.32-t)/.49)
  c.translate(0,55*(1-ease((t-27.05)/1.15))+50*(1-clamp((31.32-t)/.46)))
  line(caps(d.family),714,26,bold,560,C,brown,2.5)
  line('FAMILY AWAITS YOU.',751,25,bold,557,C,brown,2.4)
 }else if(garden && t>=31.41){
  const k=ease((t-31.41)/.85)
  c.globalAlpha=k;c.translate(418,684);c.scale(.75+.25*k,.75+.25*k)
  line(caps([...d.groom][0]||''),14,102,"@ Script,serif",94,-32)
  line(caps([...d.bride][0]||''),45,101,"@ Script,serif",94,27)
 }
 c.restore()
}
