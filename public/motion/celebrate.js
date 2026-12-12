// Drawn at the media timestamp in the editor, MP4 encoder and offline invitation.
// The common light film provides drifting reflections underneath each illustration.
const palettes = {
  birthday: ['#fff1cf','#ffa993','#9a3055','#55344f','#da684b'],
  engagement: ['#fff9ed','#edb6b4','#943f52','#59333c','#b2733b'],
  haldi: ['#fff6b2','#ffb21f','#a03514','#592d17','#b65212'],
  mehendi: ['#155747','#012c29','#ffe7a1','#fff6dc','#e4ab58'],
  reception: ['#18365d','#070f29','#f7ce87','#fff3da','#d6a363'],
  sangeet: ['#692873','#230f40','#ffc47d','#fff0ef','#ee86c1'],
  anniversary: ['#902c48','#460f24','#ffdda1','#fff4db','#eca362'],
  'baby-shower': ['#fff6ed','#b7b7e4','#67518f','#433761','#9c658d'],
  housewarming: ['#fff8da','#b5d9c0','#1e604e','#284738','#ad673c'],
  festival: ['#832541','#390f30','#ffda81','#fff1c9','#ffb24c'],
  party: ['#292062','#080924','#8bfff4','#ffe2ff','#fa78d3'],
  other: ['#fff6e3','#eacb9e','#834534','#5e302c','#b17a3e'],
}
export function celebrate(c,t,d,id,qr,date,time){
  const [center,edge,accent,ink,trim]=palettes[id]
  const {sin,cos,PI}=Math, tau=PI*2
  const sat=x=>Math.min(1,Math.max(0,x)), reveal=x=>1-(1-sat(x))**3
  const gold='#ffcc66', cream='#fff4d6', pink='#ec6579'
  c.save();c.scale(c.canvas.width/540,c.canvas.height/960)
  c.lineCap='round';c.lineJoin='round'
  function at(x,y,r,scale,draw){
    c.save();c.translate(x,y);c.rotate(r);c.scale(scale,scale);draw();c.restore()
  }
  function finish(fill,stroke,w){
    if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=w||1;c.stroke()}
  }
  function oval(x,y,rx,ry,fill,stroke,w){
    c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);finish(fill,stroke,w)
  }
  function box(x,y,w,h,fill,r=0,stroke=null){
    c.beginPath();c.roundRect(x,y,w,h,r);finish(fill,stroke,1.4)
  }
  function path(points,fill,stroke,w){
    c.beginPath();c.moveTo(...points[0])
    for(const p of points.slice(1)){
      if(p.length===6)c.bezierCurveTo(...p)
      else if(p.length===4)c.quadraticCurveTo(...p)
      else c.lineTo(...p)
    }
    finish(fill,stroke,w)
  }
  function gleam(x,y,r,color){
    at(x,y,0,r,()=>path([[0,-1],[.1,-.12,.69,0],[.1,.12,0,1],[-.1,.12,-.69,0],[-.1,-.12,0,-1]],color))
  }
  function flower(x,y,r,color,angle=0){
    at(x,y,angle,r/20,()=>{
      for(let i=0;i<12;i++){
        c.rotate(PI/6);oval(0,-11,5,10,color);oval(0,-9,1.2,6,'#ffffff54')
      }
      oval(0,0,7,7,'#ae5129');oval(0,0,5,5,gold)
    })
  }
  function flame(x,y,s){
    at(x,y,.13*sin(7*t+x),s*(1+.06*sin(10*t+x)),()=>{
      const light=c.createRadialGradient(0,-14,0,0,-14,41)
      light.addColorStop(0,'#ffe272ee');light.addColorStop(1,'#ffac1400')
      oval(0,-14,41,41,light)
      path([[0,0],[-17,-3,-5,-22,3,-36],[3,-16,17,-7,0,0]],'#ff9612')
      oval(0,-9,4,9,cream)
    })
  }
  function jewel(x,y,k){
    at(x,y,0,k,()=>{
      path([[-24,-18],[-14,-30],[14,-30],[24,-18],[0,6],[-24,-18]],'#c9ecff',cream,2)
      path([[-24,-18],[24,-18],[0,6],[-8,-18],[0,-30],[8,-18],[0,6]],'#82bcdd',cream,1.8)
      gleam(17,-26,11+6*cos(4*t),cream)
    })
  }
  const bg=c.createRadialGradient(270,475,28,270,475,545)
  bg.addColorStop(0,center);bg.addColorStop(1,edge)
  c.globalCompositeOperation='screen';c.fillStyle=bg;c.fillRect(0,0,540,960);c.globalCompositeOperation='source-over'
  const neon=id==='party'||id==='sangeet', festive=id==='festival'||id==='haldi'
  const floral=['engagement','anniversary','other'].includes(id)
  if(neon){
    for(let i=0;i<8;i++){
      const target=270+470*sin(i*23+t*.72)
      path([[270,-50],[target-42,950],[target+42,950]],i%2?'#ff80fa10':'#83f3ff10')
    }
  }else{
    const radius=['mehendi','reception','festival'].includes(id)?225:48
    box(24,24,492,912,null,radius,trim);box(30,30,480,900,null,radius-6,trim+'88')
  }
  for(let i=0;i<65;i++){
    const x=270+250*sin(i*123.7+t*.055),y=960-((i*71+t*(8+i%12))%960)
    const k=1+cos(i*2+t*2)
    const py=neon||id==="birthday"?960-y:y
    if(x>57&&x<483&&py>290&&py<805)continue
    if(neon||id==='birthday')at(x,py,i+t,1,()=>box(-2,-5,4,10,[pink,gold,'#67d4cd',cream][i%4]))
    else gleam(x,y,k*4.4,trim+'b5')
  }
  if(festive||id==='baby-shower'){
    for(const x of [57,108,162,217,270,323,378,432,483]){
      const h=65+(Math.abs(x-270)/213)**2*152
      at(x,0,.055*sin(t*1.5+x),1,()=>{
        path([[0,0],[0,h]],null,trim,1.3)
        if(id==='haldi'){
          for(let y=0;y<h;y+=18)flower(0,y,11,y%36?'#ffae00':'#ee6b0d')
        }else{
          for(let y=0;y<h;y+=26)oval(0,y,3,3,gold)
          gleam(0,h,18+4*sin(t*3+x),id==='festival'?gold:cream)
        }
      })
    }
  }
  if(floral){
    for(const side of [-1,1])at(270+side*220,side===1?900:60,side===1?PI:0,1,()=>{
      for(let i=0;i<11;i++)at(0,0,i*.19-1.8+.06*sin(i+t),1,()=>{
        const h=90+31*cos(i*7)
        path([[0,0],[-17,h*.55,0,h],[25,h*.58,0,0]],i%2?'#456d5a':'#819465')
        path([[0,0],[0,h]],null,cream,1)
      })
      for(let i=0;i<5;i++)flower(46*cos(i*1.8),44*sin(i*1.8),i%2?25:31,i%2?'#f89b91':'#b83a4e',t*.08)
      flower(0,0,41,pink,-t*.1)
    })
  }
  const details=t>=8&&t<17,closing=t>=17
  const phase=closing?t-17:details?t-8:t
  const fade=closing?1:sat(((details?17:8)-t)*2)
  const slide=reveal(phase*1.6)
  function motif(){
    switch(id){
      case 'engagement':
        for(const s of [-1,1]){
          at(s*(39+112*(1-reveal(t*.75))),0,-s*.3,1,()=>{
            oval(0,0,58,58,null,'#975525',16)
            oval(0,0,58,58,null,gold,12)
            oval(0,0,60,60,null,cream,3)
            if(s===1)jewel(0,-60,1.4)
          })
        }
        gleam(-88,-37,16+8*sin(3*t),cream)
        break
      case 'anniversary':
        for(let i=0;i<3;i++){
          c.setLineDash([630*reveal(t/2),800])
          at(0,0,0,1-i*.09,()=>path([[0,90],[-240,-66,-54,-140,0,-52],[54,-140,240,-66,0,90]],null,i===1?cream:gold,i===1?4:1.5))
          c.setLineDash([])
        }
        for(let i=-2;i<=2;i++)flower(i*23,78-Math.abs(i)*13,23+4*cos(t+i),i%2?pink:'#fb9b8a',t*.16)
        break
      case 'birthday':
        for(const s of [-1,1])at(149*s,20*sin(t+s)-30,-s*.24,1,()=>{
          path([[0,24],[-32,66,38,79,0,131]],null,trim,1.5)
          oval(0,-15,38,48,s===1?'#6bbdb8':pink)
          oval(-17,-35,6,12,'#ffffff9e')
          path([[0,29],[-6,42],[6,42]],accent)
        })
        oval(0,83,120,13,cream,trim,2)
        box(-87,3,174,80,'#df6171',14);box(-87,48,174,9,'#feb078')
        for(let i=-3;i<=3;i++)oval(i*25,14,13,18,cream)
        oval(0,2,87,14,cream)
        for(let i=-2;i<=2;i++){
          box(i*29-5,-42,10,45,i%2?'#f58455':'#53a6a8',4)
          flame(i*29,-42,.85)
        }
        break
      case 'haldi':
        for(let i=-4;i<=4;i++)at(0,42,i*.36+.05*sin(t+i),1,()=>{
          path([[0,0],[-30,-34,0,-119],[30,-34,0,0]],i%2?'#457842':'#669154')
          path([[0,0],[0,-110]],null,'#f4d156',1.5)
        })
        oval(0,0,96,20,'#aa511a',cream,4)
        path([[-80,1],[-53,-8,-28,-42,-4,-55],[26,-39,43,-8,80,1]],'#ffa004')
        path([[-96,0],[-67,100,67,100,96,0],[0,32,-96,0]],'#c97219',cream,3)
        for(let i=-4;i<=4;i++)gleam(i*16,35-i*i*.6,8,gold)
        for(let i=-3;i<=3;i++)flower(i*32,74+7*cos(i),23,i%2?'#f87b0f':'#ffba02',t*.25)
        break
      case 'mehendi':
        for(let layer=0;layer<4;layer++){
          const r=113-layer*26
          at(0,0,t*.13*(layer%2?1:-1),reveal((t+.45-layer*.14)*1.15),()=>{
            oval(0,0,r,r,edge,trim,2)
            for(let i=0;i<24;i++){
              c.rotate(PI/12)
              const w=r*.14
              path([[0,-r],[-w,-r+10,-w,-r+20,0,-r+26],[w,-r+20,w,-r+10,0,-r]],null,accent,1.5)
              oval(0,-r+12,2.4,4.9,trim)
              oval(0,-r-5,2,2,cream)
            }
          })
        }
        flower(0,0,22,trim,t*.32)
        break
      case 'sangeet':
        for(let i=-23;i<=23;i++){
          const h=9+(1+sin(5*t+i*.65))*(7+16*Math.abs(sin(i*.17)))
          box(i*7,60-h/2,4,h,i%3?trim:accent,2)
        }
        for(let i=-1;i<=1;i++)at(i*105,10*sin(t*3+i)-11,.1*sin(t*2+i),i===0?1:.6,()=>{
          for(const x of [-36,31]){
            oval(x,12,20,14,gold);box(x+13,-73,7,85,gold)
          }
          box(-23,-76,74,17,gold,3)
        })
        break
      case 'reception':
        for(const i of [-2,2,-1,1,0]){
          const h=[63,27,-7][Math.abs(i)]
          at(i*70,0,0,1,()=>{
            box(-35,-h,70,93+h,'#ac703e',4,cream)
            path([[-39,-h],[ -50,-h-28,-12,-h-32,0,-h-59],[12,-h-32,50,-h-28,39,-h]],'#e6a55b',cream,2)
            gleam(0,-h-60,11,cream)
            for(const x of [-20,0,20]){
              box(x-7,23-h,14,39,cos(t*1.6+x+i)>.1?gold:edge,7,cream)
              box(x-8,55,16,43,edge,8,gold)
            }
          })
        }
        box(-183,92,366,6,gold)
        break
      case 'baby-shower':
        at(0,-4,.22*sin(t),1,()=>{
          path([[22,-97],[-115,-109,-121,90,14,78],[50,75,80,47,86,15],[16,67,-49,-35,22,-97]],'#ffcf6f',cream,4)
          gleam(36,-37,30+5*sin(3*t),cream)
        })
        for(const i of [-1,1])at(i*80+17*cos(t*.65+i),56+14*i,0,i<0?.81:1,()=>{
          for(const x of [-42,0,42])oval(x,0,37,x?26:45,'#fffcf8')
          box(-52,0,104,26,'#fffcf8')
        })
        break
      case 'housewarming':
        for(const i of [-1,1]){
          box(i*125-4,0,8,77,'#8d4b32')
          oval(i*125+4*sin(t*1.5),-13,33,65,i<0?'#66a778':'#388466')
        }
        box(-89,-15,178,95,cream,3,trim)
        path([[-109,-12],[0,-105],[109,-12]],'#cf5a3d','#a04933',4)
        oval(0,-47,13,13,gold,cream,4)
        box(-21,3,42,77,accent,16);oval(11,48,3,3,gold)
        for(const x of [-55,55]){
          box(x-15,10,30,39,sin(t+x)>.1?gold:'#ffd7a6',3,trim)
          path([[x,10],[x,49]],null,trim,2)
        }
        for(let i=-6;i<=6;i++)flower(i*23,79,15,i%2?pink:gold,t*.21)
        break
      case 'festival':
        for(const i of [-1,1,0])at(i*121,i?35:-5,0,i?.76:1,()=>{
          flame(0,0,2.2);oval(0,0,75,13,gold,cream,2)
          path([[-75,0],[-34,99,34,99,75,0],[0,35,-75,0]],'#d95b32',gold,3)
          for(let j=-3;j<=3;j++)gleam(j*14,43-j*j*2,8,cream)
        })
        break
      case 'party':
        box(-1,-240,2,149,cream)
        oval(0,0,96,96,'#2f3464',accent,2)
        c.save();c.beginPath();c.arc(0,0,95,0,tau);c.clip()
        for(let i=-7;i<=7;i++)for(let j=-8;j<8;j++){
          const a=(j+(t*2)%1)*PI/16,b=a+PI/16
          box(96*sin(a),i*14,Math.max(.1,96*(sin(b)-sin(a))-1),12,[cream,trim,accent,'#8288f7'][(i*13+j*7+240)%4],1)
        }
        c.restore()
        for(let i=0;i<6;i++)gleam(87*cos(i*5+t*.5),87*sin(i*5+t*.5),18+10*cos(4*t+i),cream)
        break
      case 'other': {
        const open=reveal(t/2)
        box(-115,-39,230,138,'#99472b',6)
        path([[-115,-36],[0,-36-90*open],[115,-36]],'#ad5f43',cream,2)
        box(-99,-32-open*54,198,124,cream,6,trim)
        flower(0,-2-open*42,26,pink,t*.2)
        path([[-115,-39],[0,37],[115,-39],[115,99],[-115,99]],'#dd986d',cream,2)
        path([[-115,99],[0,17],[115,99]],'#cb7a54',cream,2)
        oval(0,37,22,22,'#922539',gold,2);gleam(0,37,14,gold)
      }
    }
  }
  at(270,details?174:closing?169:190+(id==="housewarming"?65*(1-reveal(t)):0),0,(.65+.35*slide)*(details||closing?.72:1),motif)
  const serif='Lora,serif'
  function line(text,y,size,font=serif,color=ink,width=422,delay=0,spacing=0){
    const progress=reveal((phase-delay)*1.24)
    c.save();c.globalAlpha=progress*fade;c.textAlign='center';c.textBaseline='middle'
    c.font=size+'px '+font;c.fillStyle=color;c.letterSpacing=spacing+'px'
    const k=Math.min(1,width/(c.measureText(text).width||1))
    c.translate(270,y+24*(1-progress));c.scale(k,k);c.fillText(text,0,0);c.restore()
  }
  function paragraph(text,y,size,delay){
    c.font=size+'px '+serif
    const lines=['']
    for(const word of text.trim().split(/\s+/)){
      const last=lines.length-1,next=(lines[last]+' '+word).trim()
      if(lines[last]&&c.measureText(next).width>395)lines.push(word)
      else lines[last]=next
    }
    const leading=Math.min(size*1.48,152/lines.length)
    lines.forEach((s,i)=>line(s,y+(i-(lines.length-1)/2)*leading,Math.min(leading*.8,size),serif,ink,399,delay+i*.12))
  }
  function rule(y){
    c.save();c.globalAlpha=slide*fade
    for(const s of [-1,1]){
      path([[270+s*22,y],[270+s*(22+100*slide),y]],null,trim,1.3)
      oval(270+s*134,y,2,2,trim)
    }
    gleam(270,y,14+3*sin(t*3),trim);c.restore()
  }
  if(closing){
    line('WITH LOVE FROM',307,17,serif,accent,382,.2,3)
    line(d.family,391,54,'Swash,serif',ink,414,.55)
    rule(466)
    if(qr){
      c.save();c.globalAlpha=fade*reveal(phase-1);c.imageSmoothingEnabled=false
      c.drawImage(qr,163,517,214,214);c.restore()
    }
    line('SCAN FOR DIRECTIONS',777,16,serif,accent,380,1.15,2)
  }else if(details){
    line(d.title,311,42,'Swash,serif',accent,412,.1)
    rule(376)
    line(date,451,35,serif,ink,406,.42)
    line(time,517,26,serif,accent,390,.7,2)
    rule(583)
    line(d.venue,651,35,serif,ink,415,1)
    paragraph(d.address,749,22,1.32)
  }else{
    line('YOU’RE INVITED',350,17,serif,accent,370,.15,4)
    line(d.title,445,61,'Swash,serif',accent,430,.4)
    line(d.names,543,41,serif,ink,423,.85)
    rule(610)
    paragraph(d.message,725,24,1.25)
  }
  c.restore()
}
