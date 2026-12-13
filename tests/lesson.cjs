const fs=require('fs'),assert=require('node:assert/strict')
const markup=fs.readFileSync('docs/cell-structure/index.html','utf8')
const nodes={},events={}
class Element{
 constructor(){this.style={setProperty(){}};this.classList={toggle(){},add(){},remove(){}};this.clientWidth=720;this.clientHeight=480;this.children=[]}
 set id(s){nodes[s]=this;this.key=s}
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
const location={search:process.argv[2]||''}
const script='(function(){'+Array.from(markup.matchAll(/<script src="([^"]+)"/g),m=>fs.readFileSync('docs/cell-structure/'+m[1],'utf8')).join('\n')+'})();'
eval(script.slice(0,script.lastIndexOf('})();'))+`

assert.equal(scope,!location.search.includes('view=model'))
assert.equal(type,Math.max(0,['cheek','leaf','bacteria','root','yeast','amoeba'].indexOf(new URLSearchParams(location.search).get('specimen'))))
let matches=0,more=0
for(scope of [true,false])for(let i=0;i<6;i++)for(let r=0;r<2;r++){
 space.clientWidth=r?365:850;space.clientHeight=r?280:520
 start(i,r)
 assert.equal(order.length,targetOrder.length+(scope?2:0))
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
  assert.equal(hit({clientX:u,clientY:v}),id)
  select(id);let e={pointerId:1,button:0,currentTarget:$('item-'+id),clientX:-50,clientY:20}
  begin(e,id);e.clientX=x;e.clientY=y;events.pointermove(e);release({...e,type:'pointerup'})
  assert(solved.includes(id),id)
  assert($('note').html.includes(explanation(id))&&explanation(id))
  matches++
 }
 assert($('note').html.includes('matched.'))
 spin=1;tilt=.9;zoom=1.2;draw(true);reset()
 console.log(scope?'Slide':'Model',cells[i][0],r?'functions':'parts',solved.length)
}
scope=true;start(0);assert.equal(solved.length,3)
$('replay').onclick();assert.equal(solved.length,0)
$('hint').onclick();assert.equal(chosen,'');assert.equal(solved.length,0)
console.log(matches+' matches, '+more+' extra labels, reset and hints passed')
hide()
})();`)