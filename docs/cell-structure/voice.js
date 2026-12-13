// Each local MP3 contains a guided tour, individual clues and feedback phrases.
// Only the current specimen is downloaded. A new action cancels any older sequence.
function createVoiceGuide(){
 let context,source,cacheName='',data,serial=0,queue=[],position=0,paused=false,enabled=true,focused=''
 const name=()=>slugs[type]+(!scope&&type<7?'-model':'')
 const lines=()=>narration[name()]
 const play=$('listen'),mute=$('sound'),caption=$('caption'),close=$('stopVoice')
 const icon=(path)=>'<svg width="17" height="17" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">'+path+'</svg>'
 const triangle=icon('<path d="M6 4v16l13-8Z" fill="currentColor"/>')
 const pauseIcon=icon('<path d="M8 5v14M16 5v14" stroke-width="4"/>')
 try{enabled=localStorage.getItem('science-audio')!=='off'}catch{}
 function paint(){
  const active=queue.length>0
  play.innerHTML=active&&!paused?pauseIcon+'Pause':triangle+(active?'Resume':'Listen to tour')
  play.setAttribute('aria-label',active?(paused?'Resume audio':'Pause audio'):'Listen to tour')
  close.hidden=$('backVoice').hidden=$('nextVoice').hidden=!active
  $('nextVoice').disabled=position>=queue.length-1
  mute.innerHTML=icon('<path d="M3 9h4l5-4v14l-5-4H3Z"/>'+(enabled?'<path d="M16 9q3 3 0 6M19 6q6 6 0 12"/>':'<path d="m16 9 6 6m-6 0 6-6"/>'))+(enabled?'Sound on':'Sound off')
  mute.setAttribute('aria-pressed',String(enabled))
  mute.title=enabled?'Mute spoken feedback':'Enable spoken feedback'
  $('narrator').classList.toggle('speaking',active)
 }
 function focus(k){
  if(focused)pins[focused]?.classList.remove('listening')
  focused=k
  if(k&&markers)pins[k]?.classList.add('listening')
 }
 function cancel(){
  serial++
  if(source){source.onended=null;source.stop();source=null}
  focus('')
 }
 function stop(){
  cancel();queue=[];position=0;paused=false
  caption.hidden=true;caption.textContent='';paint()
 }
 function load(){
  const file=name()
  if(!data||file!==cacheName){
   cacheName=file
   data=fetch('audio/'+file+'.mp3').then(r=>{
    if(!r.ok)throw Error('Missing recording')
    return r.arrayBuffer()
   }).then(buf=>context.decodeAudioData(buf))
  }
  return data
 }
 async function speak(){
  cancel()
  const token=serial,k=queue[position],line=lines()[k]
  if(!line){stop();return}
  paused=false;paint()
  caption.hidden=false
  caption.textContent=(targetOrder.includes(k)?letter(k)+' · ':'')+line[2]
  focus(k==='instead'?queue[position+1]:k)
  try{
   context??=new (window.AudioContext||window.webkitAudioContext)()
   if(context.state!=='running')await context.resume()
   if(token!==serial)return
   const audio=await load()
   if(token!==serial)return
   source=context.createBufferSource()
   source.buffer=audio;source.connect(context.destination)
   source.onended=()=>{
    if(token!==serial)return
    source=null
    if(++position<queue.length)speak()
    else stop()
   }
   source.start(0,line[0],line[1])
  }catch{
   if(token!==serial)return
   data=null;stop()
   caption.hidden=false
   caption.textContent='Audio unavailable. '+line[2]
  }
 }
 function run(keys){
  stop()
  if(!enabled)return
  queue=keys.filter(k=>lines()[k])
  if(queue.length)speak()
 }
 function toggle(on){
  enabled=on
  try{localStorage.setItem('science-audio',enabled?'on':'off')}catch{}
  if(!enabled)stop()
  paint()
 }
 mute.onclick=()=>toggle(!enabled)
 play.onclick=async()=>{
  if(!queue.length){
   hide();chosen='';updateStatus();showMarkers(true)
   if(!enabled)toggle(true)
   run(['intro',...Object.keys(lines()).filter(k=>targetOrder.includes(k))])
  }else if(!context||!source){stop()}
  else if(paused){paused=false;paint();await context.resume()}
  else{paused=true;paint();await context.suspend()}
 }
 close.onclick=stop
 $('backVoice').onclick=()=>{position=Math.max(0,position-1);speak()}
 $('nextVoice').onclick=()=>{if(position+1<queue.length){position++;speak()}}
 function feedback(k,expected,final=false){
  if(k===expected)run([final?'last':['yes','nice','look'][Math.floor(Math.random()*3)],k])
  else run([Math.random()<.5?'miss':'try',k,...(targetOrder.includes(expected)?['instead',expected]:['!'+expected])])
 }
 paint()
 return {stop,run,feedback,lines,refresh:()=>focus(focused)}
}
