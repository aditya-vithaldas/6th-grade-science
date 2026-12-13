const fs=require('fs'),assert=require('node:assert/strict')
const markup=fs.readFileSync('docs/cell-structure/index.html','utf8')
const nodes={},events={}
class Element{
 constructor(){this.style={setProperty(){}};this.classList={toggle(){},add(){},remove(){}};this.clientWidth=720;this.clientHeight=480;this.children=[]}
 set id(s){nodes[s]=this;this.key=s}
 set textContent(t){this.html="";this.text=t}
 get textContent(){return this.text}
 set innerHTML(v){v=String(v);this.html=v;if(this.key=='wires')this.children=Array.from(v.matchAll(/<path|<circle/g),()=>new Element());if(v.includes('id="next"'))nodes.next=new Element()}
 append(el){this.children.push(el)}
 cloneNode(){return new Element()}
 querySelector(){return new Element()}
 replaceChildren(){this.children=[]}
 addEventListener(name,fn){events[name]=fn}
 getContext(){return {createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(){},drawImage(){}}}
 setAttribute(){}
 setPointerCapture(){}
 getBoundingClientRect(){return {left:0,top:0,width:40}}
 scrollIntoView(){}
 removeAttribute(){}
 remove(){}
}
for(let m of markup.split('<script>')[0].matchAll(/id="(.*?)"/g))new Element().id=m[1]
const document={getElementById:id=>nodes[id],createElement:()=>new Element(),body:new Element(),addEventListener(){}},window=new Element(),devicePixelRatio=1,ResizeObserver=class{observe(){}},matchMedia=()=>({matches:true}),localStorage={getItem(){},setItem(){}}
class Image{naturalWidth=1600}
window.AudioContext=class{
 constructor(){this.state='running'}
 decodeAudioData(){return {}}
 createBufferSource(){return {connect(){},start(){},stop(){}}}
}
const fetch=async()=>({ok:true,arrayBuffer(){return []}})
const location={search:process.argv[2]||''}
const script='(function(){'+Array.from(markup.matchAll(/<script src="([^"]+)"/g),m=>fs.readFileSync('docs/cell-structure/'+m[1].split('?')[0],'utf8')).join('\n')+'})();'
eval(script.slice(0,script.lastIndexOf('})();'))+`

assert.equal(scope,!location.search.includes('view=model'))
assert.equal(type,selected<0?6:selected)
assert.equal(slides.length,15)
assert.equal(cells.length,slides.length)
assert.deepEqual(specimenOrder.slice(0,5),[6,7,8,9,10])
assert.deepEqual(specimenOrder.map(i=>slugs[i]),Array.from(fs.readFileSync('docs/index.html','utf8').matchAll(/specimen=([a-z]+)/g),m=>m[1]))
let matches=0,more=0
for(let level of [0,1,2])for(let i of specimenOrder)for(let r=0;r<2;r++){
 scope=level===0;expanded=level===2
 if(expanded&&(i>=7||Object.keys(coords[i]).every(k=>coreParts.has(k))))continue
 assert.deepEqual(Object.keys(coords[i]).sort(),cells[i][1].split(' ').sort())
 space.clientWidth=r?365:850;space.clientHeight=r?280:520
 start(i,r)
 assert.equal(order.length,targetOrder.length+(scope?2:0))
 for(let k of order)assert(voiceGuide.lines()[targetOrder.includes(k)?k:'!'+k],'Missing spoken clue '+i+' '+k)
 $('listen').onclick();assert($('caption').textContent.includes(voiceGuide.lines().intro[2]))
 $('nextVoice').onclick();assert($('caption').textContent.includes(' · '))
 $('stopVoice').onclick();assert($('caption').hidden)
 assert.equal(solved.length,0)
 if(scope)for(let k of inspectOnly[i]||[]){
  let at=hitMap.indexOf(String.fromCharCode(targetOrder.length+1+inspectOnly[i].indexOf(k)))
  assert(at>=0)
  assert.equal(scopeTarget(originX+(at%400*4+2)*mag,originY+(Math.floor(at/400)*4+2)*mag),k)
  attempt(k);assert($('note').html.includes(entry(k)[0]))
 }
 if(!scope&&i<7&&!expanded)assert(targetOrder.every(k=>coreParts.has(k)))
 for(let id of targetOrder){
  assert(swatches[colorName(id)],'Colour for '+id+' '+i)
  attempt(id)
  assert($('note').html.includes(entry(id)[0])&&$('note').html.includes(explanation(id)))
  assert.equal(solved.length,0)
 }
 $('show').onclick()
 for(let id of order){
  let el=$('item-'+id)
  assert.equal(el.hidden,!targetOrder.includes(id))
  if(!el.hidden)assert(el.html.includes(entry(id)[0])&&el.html.includes(entry(id)[1])&&el.html.includes(colorName(id)))
 }
 attempt(targetOrder[0]);assert.equal(solved.length,0)
 $('show').onclick()
 for(let id of order){
  assert(entry(id)[mode]);assert.equal($('item-'+id).textContent,entry(id)[mode]);assert(!$('item-'+id).html)
  select(id);$('hint').onclick();assert(!String($('note').html).includes('undefined'));assert.equal(chosen,id);select(id);if(targetOrder.includes(id))continue
  select(id);attempt(targetOrder[0]);assert.equal(solved.length,0);select(id);more++
 }
 for(let id of targetOrder){
  const {x,y,u,v}=locations[id]
  if(scope){
   let [px,py]=slides[type][5][id]
   assert.equal(slides[type][3].split(' ')[hitMap.charCodeAt((py>>2)*400+(px>>2))-1],id,'physical mask '+i+' '+id)
  }
  assert.equal(hit({clientX:x,clientY:y}),id)
  select(id);attempt(targetOrder.find(q=>q!==id))
  assert(!solved.includes(id))
  assert(!$('note').html.includes(entry(id)[2]))
  if(!scope&&i>=6&&!r){
   let picked=current.binds[ids[Math.floor(v/H*canvas.height)*canvas.width+Math.floor(u/W*canvas.width)]]
   assert.equal(picked,id,'Model surface '+i+' '+id)
  }
  assert.equal(hit({clientX:u,clientY:v}),id)
  select(id);let e={pointerId:1,button:0,currentTarget:$('item-'+id),clientX:-50,clientY:20}
  begin(e,id);e.clientX=x;e.clientY=y;events.pointermove(e);release({...e,type:'pointerup'})
  assert(solved.includes(id),id)
  assert($('note').html.includes(explanation(id))&&explanation(id))
  if(solved.length===1){
   $('show').onclick();$('show').onclick();assert.deepEqual(solved,[id])
  }
  matches++
 }
 assert($('note').html.includes('matched.'))
 spin=1;tilt=.9;zoom=1.2;draw(true);reset()
 console.log(scope?'Slide':'Model',cells[i][0],r?'functions':'parts',solved.length)
}
scope=true;start(0);assert.equal(solved.length,3)
$('replay').onclick();assert.equal(solved.length,0)
$('hint').onclick();assert.equal(chosen,'');assert.equal(solved.length,0)
$('quizButton').onclick()
let q=game['quiz-'+round(0)]
assert.equal(q.queue.length,6)
let original=q.queue[0]
$('later').onclick();assert.equal(q.queue[3],original)
let missed=q.queue[0]
attempt(targetOrder.find(k=>k!==missed.key))
assert.equal(q.queue[3],missed);assert.equal(q.first,0)
attempt(missed.key);assert.equal(q.learned,0)
for(let j=0;j<3;j++){$('quizNext').onclick();attempt(q.queue[0].key)}
$('quizNext').onclick();assert.equal(q.queue[0],missed)
assert.equal($('quizFeedback').textContent,'')
assert.equal(q.first,3);assert.equal(q.learned,3)
$('quizBack').onclick();assert.equal($('quizButton').textContent,'Resume quiz')
$('quizButton').onclick()
while(q.queue.length){attempt(q.queue[0].key);$('quizNext').onclick()}
assert.equal(q.first,5);assert.equal(q.learned,6)
$('fresh').onclick();assert.equal(game['quiz-'+round(0)].learned,0)
$('quizBack').onclick();assert.equal(solved.length,0)
console.log(matches+' matches, '+more+' extra labels, reset and hints passed')
hide()
})();`)