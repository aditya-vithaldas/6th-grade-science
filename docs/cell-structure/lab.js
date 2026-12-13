const $=id=>document.getElementById(id), clamp=(v,l,r)=>hi(l,lo(r,v))
const paths={
 help:'<circle cx="12" cy="12" r="9.5"/><path d="M9 9a3 3 0 1 1 5 2c-1.6 1-2 1.4-2 2.8M12 17h.01"/>',

 reset:'<path d="M4 4v6h6M4 10a8.6 8.6 0 1 1 1 7"/>',
 rotate:'<path d="M3 14c-3-7 18-9 19-2 1 4-8 7-16 4m3-3-4 3 4 4"/><path d="M12 3v6" stroke-dasharray="2 3"/>',
 plus:'<path d="M5 12h14M12 5v14"/>',minus:'<path d="M5 12h14"/>',
 check:'<path d="m5 12 4 4 10-10"/>',close:'<path d="M6 6l12 12M6 18 18 6"/>',

}
function ico(k,s=21){return '<svg aria-hidden="true" width="'+s+'" height="'+s+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+paths[k]+'</svg>'}

for(let k of ['plus','minus','reset','help'])$(k).innerHTML=ico(k,19)
let revealed=false,expanded=false,scope=true,type=0,mode=0,chosen='',game={},M,small,order,solved,hover='',timer,drag=null,ghost=null
try{game=JSON.parse(localStorage.getItem('cq-microscopy-1')||'{}')}catch{}
function save(){try{localStorage.setItem('cq-microscopy-1',JSON.stringify(game))}catch{}}
function hasCoreSet(){return !scope&&type<7&&Object.keys(coords[type]).some(k=>!coreParts.has(k))}
function round(r=mode){return [scope?'slide':hasCoreSet()&&!expanded?'core':'model',type,r].join('-')}
$('level').onclick=()=>{expanded=!expanded;start(type,mode)}
$('show').onclick=()=>{
 voiceGuide.stop();hide();chosen=hover='';revealed=!revealed
 if(revealed)showMarkers(true)
 updateStatus()
 if(!revealed&&solved.length===targetOrder.length)finish()
}
$('help').onclick=()=>$('guide').showModal()
let closeBtn=$('guide').querySelector('.close');closeBtn.innerHTML=ico('close',17)
closeBtn.onclick=$('resume').onclick=()=>$('guide').close()
$('replay').onclick=()=>{game[round()]=[];save();start(type,mode)}
$('scope').onclick=()=>{if(!scope){scope=true;start(type,mode)}}
$('model').onclick=()=>{if(scope){scope=false;start(type,mode)}}
function showMarkers(show){
 markers=show
 if(!show)voiceGuide.stop()
 $('markers').textContent=show?'Hide targets':'Show targets'
 $('wires').hidden=!show;$('wires').style.display=show?'':'none';$('pins').hidden=!show
}
$('markers').onclick=()=>showMarkers(!markers)
$('focus').oninput=()=>{canvas.style.filter='blur('+Math.abs(+$('focus').value)*.5+'px)'}

const coords=[
 {mit:[-1.08,-.63],nuc:[-.29,-.94],er:[.57,-.88],lys:[1.18,-.34],rib:[.77,.82],mem:[-.62,.87],gol:[-1.15,.42],cyto:[-1.21,-.12]},
 {mem:[-.5,-.94],mit:[.46,-.94],chl:[1.2,-.55],rib:[1.21,.56],vac:[.57,.94],cyto:[-.31,.94],wall:[-1.22,.65],nuc:[-1.21,-.41]},
 {mem:[-.62,-.82],dna:[.015,-.81],plasmid:[.68,-.75],tail:[1.15,.63],cyto:[.34,.83],wall:[-.89,.74],rib:[-1.23,-.16]},
 {mit:[-1.06,-.81],mem:[-.18,-.86],hair:[1.16,-.52],vac:[.64,.58],cyto:[-.26,.83],wall:[-1.11,.79],rib:[-1.24,.23],nuc:[-1.24,-.31]},
 {mem:[-.51,-.94],cyto:[-.035,-.91],mit:[.46,-.87],bud:[1.17,-.46],vac:[1.06,.42],rib:[-.08,.91],wall:[-1,.72],nuc:[-1.15,-.39]}
]
coords[5]={...coords[0],pump:[-.16,.92],mem:[-.76,.84]}
coords.push(...extraCoords)
let W,H,size,zoom=1,spin=0,tilt=.57,ids,current,frame,settle,locations={},pins={},targetOrder
const canvas=$('scene'),ctx=canvas.getContext('2d'),space=$('space')

const voiceGuide=createVoiceGuide(),quiz=createQuiz()
function reset(){
 zoom=1;spin=0;tilt=.57;panX=panY=0
 $('focus').value=0;canvas.style.filter=''
 draw()
}
function draw(fast=false){
 W=space.clientWidth;H=space.clientHeight
 if(!W||!H||(!scope&&!M))return;$('zoom').textContent=Math.round(zoom*100)+'%'
 let margin=W<490?21:28
 let P;if(scope)P=drawField();else{
 size=lo((W/2-margin)/1.25,(H/2-margin)/.955)*zoom
 let ratio=lo(fast?.68:hi(devicePixelRatio,1.3),Q((fast?194000:1320000)/(W*H)))
 let w=canvas.width=Math.ceil(W*ratio),h=canvas.height=Math.ceil(H*ratio)
 let a=C(spin),b=S(spin),proj=view(.085,tilt,size,0,0),cy=H/2-size*.045
 function project(x,y,z){return proj(x*a-y*b,x*b+y*a,z)}
 let img=ctx.createImageData(w,h)
 current=fast?small:M
 ids=render(current,(x,y,z)=>{let [u,v,d]=project(x,y,z);return [(u+W/2)*ratio,(v+cy)*ratio,d*ratio]},w,h,size*ratio,img.data,fast)
 ctx.putImageData(img,0,0)
 space.style.setProperty('--shadow',zoom)
 P=targetOrder.map(k=>{
  let [x,y]=coords[type][k],[u,v]=project(...M.anchors[k])
  return {k,x:W/2+size*(x*a-y*b),y:H/2+size*(x*b+y*a),u:W/2+u,v:cy+v}
 })
 }
 let sep=W<490?36:46
 for(let j=0;j<20;j++){
  for(let p of P){
   p.x=clamp(p.x,margin,W-margin);p.y=clamp(p.y,margin,H-margin)
   for(let q of P)if(q!==p){
    let x=p.x-q.x,y=p.y-q.y,d=Math.hypot(x,y)
    if(d<sep){
     if(!d)x=1,d=1
     let t=(sep-d)*.53;p.x+=t*x;p.y+=t*y;q.x-=t*x;q.y-=t*y
    }
   }
  }
 }
 $('wires').innerHTML=P.map(({k,x,y,u,v})=>{
  locations[k]={x,y,u,v};let pin=pins[k],done=solved.includes(k),color=done?'#086756':'#163943'
  pin.style.left=x+'px';pin.style.top=y+'px'
  return '<path d="M'+x+' '+y+' L'+u+' '+v+'" stroke="white" opacity=".8" stroke-width="3.5"/><path d="M'+x+' '+y+' L'+u+' '+v+'" stroke="'+color+'" stroke-width="1.4"/><circle cx="'+u+'" cy="'+v+'" r="3.8" fill="'+color+'" stroke="white" stroke-width="2"/>'
 }).join('')
}
function move(){
 if(!frame)frame=requestAnimationFrame(()=>{frame=0;draw(true)})
 clearTimeout(settle);settle=setTimeout(()=>draw(),145)
}
function magnify(k){zoom=clamp(zoom*k,scope?1:.63,scope?3.5:2.1);move()}
$('plus').onclick=()=>magnify(1.16);$('minus').onclick=()=>magnify(1/1.16);$('reset').onclick=reset
canvas.addEventListener('wheel',e=>{e.preventDefault();magnify(Math.exp(-clamp(e.deltaY,-150,150)*.002))},{passive:false})
let fingers=new Map(),swipe=false
function dist(){let [p,q]=[...fingers.values()];return Math.hypot(p.x-q.x,p.y-q.y)||1}
canvas.onpointerdown=e=>{
 if(drag||e.button>0)return
 canvas.setPointerCapture(e.pointerId)
 fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});swipe=fingers.size>1
}
canvas.onpointermove=e=>{
 let p=fingers.get(e.pointerId);if(!p)return
 let x=e.clientX,y=e.clientY,dx=x-p.x,dy=y-p.y
 if(fingers.size>1){let d=dist();fingers.set(e.pointerId,{x,y});magnify(dist()/d);return}
 if(!swipe&&Math.hypot(dx,dy)<4)return
 swipe=true;if(scope){panX+=dx;panY+=dy}else{spin+=dx*.009;tilt=clamp(tilt-dy*.008,-.99,1.06)}fingers.set(e.pointerId,{x,y});move()
}
canvas.onpointerup=e=>{
 if(!fingers.has(e.pointerId))return
 fingers.delete(e.pointerId)
 if(!swipe){let k=hit(e);if(k)attempt(k)}
}
canvas.onpointercancel=e=>fingers.delete(e.pointerId)
canvas.onkeydown=e=>{
 let k=e.key;if(k=='+'||k=='=')magnify(1.15);else if(k=='-')magnify(1/1.15)
 else if(scope&&k.startsWith('Arrow')){panX+=k=='ArrowRight'?28:k=='ArrowLeft'?-28:0;panY+=k=='ArrowUp'?-28:k=='ArrowDown'?28:0;move()}else if(k.startsWith('Arrow')){spin+=k=='ArrowRight'?.2:k=='ArrowLeft'?-.2:0;tilt=clamp(tilt+(k=='ArrowUp'?.12:k=='ArrowDown'?-.12:0),-.99,1.06);move()}
 else return;e.preventDefault()
}
function hit(e){
 let box=space.getBoundingClientRect(),x=e.clientX-box.left,y=e.clientY-box.top
 let k=markers&&targetOrder.find(k=>Math.hypot(locations[k].x-x,locations[k].y-y)<(W<490?17:22))
 if(k)return k
 let i=lo(canvas.width-1,Math.floor(x/W*canvas.width)),j=Math.floor(y/H*canvas.height)
 if(x<0||x>W||y<0||y>=H)return ''
 if(scope){
   let dot=targetOrder.find(k=>Math.hypot(locations[k].u-x,locations[k].v-y)<9)
   return (markers&&dot)||scopeTarget(x,y)
 }
 let direct=current.binds[ids[j*canvas.width+i]]
 let near=targetOrder.find(k=>Math.hypot(locations[k].u-x,locations[k].v-y)<14)
 if(near===chosen&&chosen)return near
 if(type===3&&chosen==='hair'&&direct&&x>0){
  let a=locations.hair,b=locations.vac
  if((x-b.u)*(a.u-b.u)+(y-b.v)*(a.v-b.v)>.52*((a.u-b.u)**2+(a.v-b.v)**2))return 'hair'
 }
 if(direct===chosen&&chosen)return direct
 return near||direct||''
}

function letter(k){return 'ABCDEFGHIJK'[targetOrder.indexOf(k)]}
function inspect(k){
 if(!parts[k]&&!extras[k])return
 const prefix=targetOrder.includes(k)?letter(k)+' · ':''
 note(prefix+entry(k)[0]+' '+colorKey(k),explanation(k),true)
 voiceGuide.run([k])
}
function updateStatus(){
 let n=solved.length,total=targetOrder.length,forms=scope&&type===2||type===8
 $('progress').textContent=n+' of '+total
 $('bar').style.width=n/total*100+'%'
 $('task').textContent=forms?(mode?'Match descriptions':'Identify shapes'):(mode?'Match functions':'Identify structures')
 $('names').textContent=forms?'Shapes':'Parts'
 $('roles').textContent=forms?'Descriptions':'Functions'
 $('show').textContent=revealed?'Hide answers':'Show all'
 $('show').setAttribute('aria-pressed',revealed)
 $('level').hidden=!hasCoreSet()
 $('level').textContent=expanded?'Practice class parts':'Practice all parts'
 $('hint').hidden=revealed
 $('tabs').hidden=revealed
 if(revealed)$('task').textContent='Colour key'
 $('instruction').textContent=revealed?(scope?'Slide colours vary with light and stain.':'Model colours help you tell parts apart.')+' Tap a row to learn more.':n===total?'Select a match to review its explanation.':chosen?'Select the matching target, or choose another label.':'Tap a structure to explore it. To practise, drag a label to a letter or tap both.'+(scope?' Two labels are extra.':'')
 for(let k of order){
  let el=$('item-'+k),done=solved.includes(k)
  el.hidden=revealed&&!targetOrder.includes(k)
  el.style.order=revealed?targetOrder.indexOf(k):0
  el.className='item'+(revealed?' answer':'')+(done&&!revealed?' done':'')+(chosen===k?' selected':'')
  el.disabled=n===total&&!done
  el.setAttribute('aria-pressed',chosen===k)
  el.setAttribute('data-letter',done?letter(k):'')
  if(revealed&&!el.hidden){
   el.innerHTML='<span><b>'+letter(k)+' · '+entry(k)[0]+'</b> '+colorKey(k)+'<small>'+entry(k)[1]+'</small></span>'
  }else if(done){
   el.innerHTML='<span>'+entry(k)[mode]+' '+colorKey(k)+'</span>'
  }else el.textContent=entry(k)[mode]
 }
 for(let k of targetOrder){
  let done=solved.includes(k),pin=pins[k]
  pin.className='pin'+(done?' done':'')+(hover===k?' over':'')
  pin.textContent=letter(k)
  pin.title=done||revealed?entry(k)[0]:'Target '+letter(k);pin.setAttribute('aria-label',pin.title)
 }
}
function start(i,m=0){
 voiceGuide.stop()
 hide();chosen=hover=''
 type=i;mode=m;revealed=false
 let d=slides[i]
 if(scope)specimen(i)
 else if(!M||M.which!==i){M=model(i);M.which=i;small=model(i,true)}
 document.body.classList.toggle('model',!scope)
 $('scope').setAttribute('aria-pressed',scope);$('model').setAttribute('aria-pressed',!scope)
 $('focusRow').hidden=!scope;$('rotate').hidden=scope
 $('title').textContent=scope?d[1]:cells[i][0]
 $('meta').textContent=scope?'Simulated slide · '+d[2]:'3D model · Illustrative colours and scale'
 $('original').textContent=$('mobileLink').textContent=i>=15?'Find real photos':i===8?'Compare with salt crystals':i===9?'See a whole shrimp':'Compare with a real specimen'
 $('original').href=$('mobileLink').href=i>=15?'https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search='+encodeURIComponent(d[1]+' microscopy'):'https://commons.wikimedia.org/wiki/File:'+references[i]
 canvas.setAttribute('aria-label',scope?'Simulated microscope slide. Zoom and use arrow keys to pan.':'3D model. Use arrow keys to rotate.')
 const keys=scope?d[3].split(' '):Object.keys(coords[i])
 targetOrder=shuffle(hasCoreSet()&&!expanded?keys.filter(k=>coreParts.has(k)):keys)
 order=shuffle(scope?(d[3]+' '+d[4]).split(' '):targetOrder)
 solved=game[round()]??=[]
 for(let j of specimenOrder.slice(0,5))$('cell'+j).setAttribute('aria-pressed',i===j)
 $('more').value=specimenOrder.indexOf(i)<5?'':String(i)
 $('more').className=$('more').value?'active':''
 for(let j of [0,1])$(j?'roles':'names').setAttribute('aria-pressed',mode===j)
 $('items').replaceChildren();$('pins').replaceChildren();pins={};locations={}
 for(let k of order){
  let el=document.createElement('button');el.id='item-'+k
  el.onpointerdown=e=>begin(e,k)
  el.onclick=e=>{if(e.detail===0||revealed||solved.includes(k))select(k)}
  $('items').append(el)
 }
 for(let k of targetOrder){
  let el=pins[k]=document.createElement('button');el.onclick=()=>attempt(k);$('pins').append(el)
 }
 quiz.ready();updateStatus();showMarkers(true);reset()
 if(targetOrder.length===solved.length)finish()
}
specimenOrder.forEach((i,j)=>{
 let el=document.createElement(j<5?'button':'option')
 el.id='cell'+i;el.textContent=slides[i][0]
 if(j<5){el.onclick=()=>start(i);$('picker').append(el)}
 else{el.value=String(i);$('more').append(el)}
})
$('more').onchange=()=>{if($('more').value!=='')start(Number($('more').value))}
$('names').onclick=()=>{if(mode)start(type,0)};$('roles').onclick=()=>{if(!mode)start(type,1)}
function hide(){clearTimeout(timer);$('note').hidden=true}
function note(title,message,good=false,ms=0){
 let el=$('note');clearTimeout(timer)
 el.className=good?'good':''
 el.innerHTML='<button class="close" aria-label="Close">'+ico('close',16)+'</button><strong>'+title+'</strong>'+message
 el.querySelector('.close').onclick=()=>{hide();voiceGuide.stop()};el.hidden=false
 if(ms)timer=setTimeout(hide,ms)
}
function select(k){
 voiceGuide.stop()
 if(revealed){inspect(k);return}
 hide();chosen=chosen===k?'':k
 if(solved.includes(k)){chosen='';inspect(k)}
 else if(chosen)showMarkers(true)
 updateStatus()
}

function begin(e,k){
 if(e.button!==0||drag||fingers.size||revealed||solved.includes(k))return
 voiceGuide.stop()
 hide()
 drag={k,x:e.clientX,y:e.clientY,id:e.pointerId,el:e.currentTarget}
 e.currentTarget.setPointerCapture(e.pointerId)
}
function highlight(k){
 if(hover)pins[hover]?.classList.remove('over')
 hover=k
 if(k)pins[k]?.classList.add('over')
}
window.addEventListener('pointermove',e=>{
 if(!drag||e.pointerId!==drag.id||solved.includes(drag.k))return
 if(!ghost){
  if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return
  chosen=drag.k;showMarkers(true);updateStatus()
  ghost=drag.el.cloneNode(true);ghost.removeAttribute('id');ghost.classList.add('ghost');document.body.append(ghost)
 }
 ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px'
 let b=space.getBoundingClientRect()
 highlight(targetOrder.find(k=>Math.hypot(locations[k].x-e.clientX+b.left,locations[k].y-e.clientY+b.top)<20)||'')
})
function release(e){
 if(!drag||e.pointerId!==drag.id)return
 let k=drag.k;drag=null
 if(ghost){
  ghost.remove();ghost=null;highlight('')
  let dest=hit(e)
  if(e.type==='pointerup'&&dest)attempt(dest)
  else {chosen='';updateStatus()}
 }else if(e.type==='pointerup')select(k)
}
window.addEventListener('pointerup',release);window.addEventListener('pointercancel',release)

function attempt(k){
 if(quiz.active()){quiz.answer(k);return}
 if(!chosen||revealed){inspect(k);return}
 hide()
 if(!targetOrder.includes(k)||k!==chosen){
  const actual=(targetOrder.includes(k)?letter(k)+' · ':'')+entry(k)[0]
  const target=targetOrder.includes(chosen)?'Find '+entry(chosen)[0]+' at '+letter(chosen)+'.':voiceGuide.lines()['!'+chosen]?.[2]
  note('Not quite. '+actual,explanation(k)+' <b>'+target+'</b>',false,13000)
  voiceGuide.feedback(k,chosen)
  return
 }
 solved.push(k);chosen='';save();updateStatus()
 let title='Well spotted! '+letter(k)+' · '+entry(k)[0]
 if(solved.length===targetOrder.length)finish(title,explanation(k))
 else note(title,explanation(k),true,11500)
 voiceGuide.feedback(k,k,solved.length===targetOrder.length)
 drawLines()
}
function drawLines(){
 let lines=$('wires').children
 targetOrder.forEach((k,i)=>{if(solved.includes(k)){lines[3*i+1].setAttribute('stroke','#089876');lines[3*i+2].setAttribute('fill','#089876')}})
}

function finish(title,reason){
 let alt=round(1-mode)
 let other=(game[alt]||[]).length<targetOrder.length
 let next=other?type:specimenOrder[(specimenOrder.indexOf(type)+1)%specimenOrder.length]
 let label=other?(mode?'Try the names':(scope&&type===2||type===8)?'Match descriptions':'Match functions'):'Next specimen'
 note(title||'All targets matched', (reason?reason+'<br>':'')+'<b>'+targetOrder.length+' of '+targetOrder.length+' matched.</b> '+(scope?slides[type][6]:cells[type][2])+'<button class="primary" id="next">'+label+'</button>',true)
 $('next').onclick=()=>{start(next,other?1-mode:0)}
}
$('hint').onclick=()=>{
 if(solved.length===targetOrder.length){finish();return}
 if(!chosen){note('Hint','Select the label you want help with, then choose Hint again.',true);return}
 let advice={spiral:'Think of a single cell shaped like a corkscrew.',pair:'Look for two round cells together, separate from a larger group.',mit:'This structure needs more detail than a regular classroom slide usually shows.'}
 let clue=scope&&chosen==='nuc'&&type!==0?'A nucleus contains DNA. Is there a distinct dark body inside a marked cell?':scope&&chosen==='mem'&&type===1?'A membrane pressed against a wall is very hard to see separately.':advice[chosen]&&scope?advice[chosen]:entry(chosen)[2]
 note('Hint · '+entry(chosen)[mode],clue,true)
}

document.addEventListener('keydown',e=>{if(e.key==='Escape'){voiceGuide.stop();hide();chosen='';if(!quiz.active())updateStatus()}})
const params=new URLSearchParams(location.search)
const selected=slugs.indexOf(params.get('specimen'))
scope=params.get('view')!=='model'
start(selected<0?specimenOrder[0]:selected)
new ResizeObserver(()=>{if(W!==space.clientWidth||H!==space.clientHeight)move()}).observe(space)
