// Quiz progress is separate from the drag-and-drop exercise, grouped by specimen and view.
function createQuiz(){
 let state=null,answered=false,finished=false
 const id=()=>'quiz-'+round(0)
 const current=()=>state.queue[0]
 const showScore=()=>{
  $('score').textContent='First try '+state.first+' / '+state.total+'   ·   Learned '+state.learned+' / '+state.total
  $('quizBar').style.width=100*state.learned/state.total+'%'
 }
 function ask(){
  voiceGuide.stop();hide();answered=false;chosen=hover=''
  $('quizFeedback').textContent=''
  $('quizChoices').replaceChildren()
  $('again').hidden=true
  $('quizNext').hidden=true
  $('later').hidden=$('giveUp').hidden=false
  $('quizBack').textContent='Back to practice'
  $('show').hidden=$('listen').hidden=true
  for(const pin of Object.values(pins))pin.className='pin'
  targetOrder=shuffle(targetOrder)
  updateStatus();showMarkers(true);draw();showScore()
  const q=current()
  if(!q){
   finished=true
   $('question').textContent='All '+state.total+' questions learned!'
   $('quizStep').textContent='Quiz complete'
   $('quizFeedback').textContent=state.first+' correct on the first try. '+(state.total-state.first)+' learned on review.'
   $('later').hidden=$('giveUp').hidden=true
   $('again').hidden=false
   $('quizButton').textContent='New quiz'
   return
  }
  $('quizStep').textContent=q.missed?'Review':q.deferred?'Asked later':'Question '+q.number+' of '+state.total
  const [label,role]=entry(q.key)
  const plural=['mit','rib','cilia','rings','stripes'].includes(q.key)
  $('question').textContent=q.role?'Which target matches this clue? “'+role+'”':'Where '+(plural?'are':'is')+' the '+label[0].toLowerCase()+label.slice(1)+'?'
  for(let k of targetOrder){
   const b=document.createElement('button')
   b.textContent=letter(k);b.onclick=()=>answer(k)
   $('quizChoices').append(b)
  }
 }
 function schedule(q){
  // Place the question behind three other cards, or at the end of a shorter queue.
  state.queue.splice(Math.min(3,state.queue.length),0,q)
 }
 function answer(k){
  if(!state||answered||finished)return
  if(k&&!targetOrder.includes(k)){
   $('quizFeedback').textContent='Choose one of the lettered targets for this question.'
   return
  }
  const q=state.queue.shift(),correct=k===q.key
  answered=true
  if(correct){
   if(!q.missed)state.first++
   state.learned++
  }else{
   q.missed=true;schedule(q)
  }
  save();showScore()
  const detail=entry(q.key),actual=k?entry(k)[0]:''
  const text=correct?'Well spotted!':k?'You chose '+actual+'.':'Answer revealed.'
  $('quizFeedback').textContent=text+' '+letter(q.key)+' · '+detail[0]+'. '+explanation(q.key)+(correct?'':' You’ll get another try.')
  pins[q.key].classList.add('correct')
  if(k&&!correct)pins[k].classList.add('incorrect')
  for(const b of $('quizChoices').children)b.disabled=true
  $('later').hidden=$('giveUp').hidden=true
  $('quizNext').hidden=false
  $('quizNext').textContent=state.queue.length?'Next question':'See results'
  if(k)voiceGuide.feedback(k,q.key,!state.queue.length)
  else voiceGuide.run([q.key])
 }
 function enter(fresh=false){
  if(fresh)delete game[id()]
  state=game[id()]
  if(!state?.queue?.length){
   const queue=[false,true].flatMap(role=>shuffle(targetOrder).map(key=>({key,role})))
   if(queue[targetOrder.length-1].key===queue[targetOrder.length].key)queue.push(...queue.splice(targetOrder.length,1))
   queue.forEach((q,i)=>q.number=i+1)
   state=game[id()]={queue,first:0,learned:0,total:queue.length}
  }
  save();finished=false;revealed=false;solved=[]
  document.body.classList.add('quizzing')
  $('quizPanel').hidden=$('quizTop').hidden=false
  $('practice').hidden=true
  $('quizButton').textContent='End quiz'
  reset();ask()
 }
 function leave(){
  if(!state)return
  state=null;answered=false;finished=false
  document.body.classList.remove('quizzing')
  $('quizPanel').hidden=$('quizTop').hidden=true
  $('practice').hidden=$('show').hidden=$('listen').hidden=false
  start(type,mode)
 }
 $('quizButton').onclick=()=>state&&!finished?leave():enter()
 $('quizBack').onclick=leave
 $('quizNext').onclick=ask
 $('again').onclick=()=>enter(true)
 $('later').onclick=()=>{
  if(answered||!current())return
  const q=state.queue.shift();q.deferred=true;schedule(q);save();ask()
  if(state.queue.length===1)$('quizFeedback').textContent='This is the last question. Take your time or reveal the answer.'
 }
 $('giveUp').onclick=()=>answer('')
 $('fresh').onclick=()=>{
  if(state)enter(true)
  else{game[round()]=[];save();start(type,mode)}
 }
 return {answer,active:()=>!!state,ready:()=>{$('quizButton').textContent=game[id()]?.queue?.length?'Resume quiz':'Start quiz'}}
}
