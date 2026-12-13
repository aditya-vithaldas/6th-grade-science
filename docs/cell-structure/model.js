// Mesh generator. Model space is right, down, toward viewer.
const tau=2*Math.PI,{cos:C,sin:S,abs:A,sqrt:Q,max:hi,min:lo}=Math
function model(type,quick=false){
 const P=[],T=[],K=[],anchors={}, labels=[], binds=[]
 let seed=68+type, rand=()=> (seed=seed*16807%2147483647)/2147483647, key=''
 function mesh(n,m,fn,color,loop=true){
  if(quick){n=hi(7,Math.floor(n*.49));m=hi(4,Math.floor(m*.47))}
  let base=P.length/3, rgb=parseInt(color,16)
  for(let i=0;i<=m;i++)for(let j=0;j<n;j++){
   let p=fn(j/n*tau,i/m)
   P.push(p[0],p[1],p[2]);let k=p[3]??1
   K.push((rgb>>16)*k,(rgb>>8&255)*k,(rgb&255)*k)
   if(i&& (loop||j)){
    let a=base+i*n+j,b=j?a-1:a+n-1
    T.push(a,b,b-n,a,b-n,a-n);binds.push(key,key)
   }
  }
 }
 function ball(x,y,z,a,b,c,col,t=0,res=a>.2?88:a>.06?40:12,warp=0){
  mesh(res,res/2,(u,v)=>{
   v=(v-.5)*Math.PI
   let dx=a*C(u)*C(v),dy=b*S(u)*C(v)+warp*((dx/a)**2-.4)
   return [x+dx*C(t)-dy*S(t),y+dx*S(t)+dy*C(t),z+c*S(v)]
  },col)
 }
 function tube(fn,r,col,m=40,n=10){
  mesh(n,m,(u,v)=>{
   let [x,y,z,sz=1]=fn(v),p=fn(lo(1,v+.001)),q=fn(hi(0,v-.001)),t=Math.atan2(p[1]-q[1],p[0]-q[0])
   return [x-r*sz*C(u)*S(t),y+r*sz*C(u)*C(t),z+r*sz*S(u)]
  },col)
 }
 function mark(id,x,y,z){key=id;anchors[id]=[x,y,z];labels.push(id)}
 // Comparison specimens use the same depth buffer and part picking as the cutaways.
 if(type>=7){
  if(type===7){
   const spine=x=>.07-.16*x+.04*x*x
   mark('barb',-.64,spine(-.64),.077)
   tube(t=>[2*t-1,spine(2*t-1),0,1.15-.54*t],.089,'916347',48,22)
   const twig=(x,d,t)=>[x+.29*t+.04*t*t,spine(x)+d*.54*t,.04+.08*S(3*t),1-.76*t]
   mark('barbule',...twig(-.16,1,.75).slice(0,3))
   for(let j=0;j<14;j++)for(let d of [-1,1]){
    let x=-.94+j*.13
    tube(t=>twig(x,d,t),.026,'d4ac75',19)
   }
   for(let j=0;j<14;j++)for(let h=3;h<=6;h++){
    let [x,y,z]=twig(-.94+j*.13,-1,h/7)
    let curl=t=>[x+.082*t,y+.036*S(t*3.9),z+.02*t,1-.6*t]
    key='hook';if(j===9&&h===5)mark('hook',...curl(.62).slice(0,3))
    tube(curl,.012,'82502d',12,8)
   }
  }else if(type===8){
   const r=.51
   mark('face',-.17,.04,r)
   for(let d=0;d<3;d++)for(let s of [-1,1]){
    let base=P.length/3
    for(let i of [0,1,3,2]){
     let p=[0,0,0];p[d]=s*r;p[(d+1)%3]=i&1?r:-r;p[(d+2)%3]=i&2?r:-r
     P.push(...p);K.push(241,169+d*10,154+d*9)
    }
    T.push(base,base+1,base+2,base,base+2,base+3);binds.push(key,key)
   }
   mark('edge',r,.14,r)
   for(let a of [-r,r])for(let b of [-r,r]){
    tube(v=>[r*(2*v-1),a,b],.016,'bb6559',10)
    tube(v=>[a,r*(2*v-1),b],.016,'bb6559',10)
    mesh(12,10,(u,v)=>[a+.016*C(u),b+.016*S(u),r*(2*v-1)],'bb6559')
   }
   mark('corner',r,-r,r)
   for(let a of [-r,r])for(let b of [-r,r])for(let c of [-r,r])ball(a,b,c,.036,.036,.036,'823631')
  }else if(type===9){
   const line=x=>-.21*x+.065*x*x
   mark('segment',-.63,line(-.63),.195)
   for(let j=0;j<8;j++){
    let x=-1+.25*j
    tube(v=>[x+.25*v,line(x+.25*v),0,1-.065*j+.05*S(v*3.14)],.2,'d7b58b',14,30)
   }
   mark('joint',.25,line(.25),.15)
   for(let j=0;j<=8;j++){
    let x=-1+.25*j,r=.206-.013*j
    ball(x,line(x),0,.033,r,r,'98663e',-.21+.13*x,26)
   }
   mark('seta',.452+.256*.42,line(.452)-.111-.168-.043*S(1.26),.045)
   for(let j=1;j<8;j++)for(let d of [-1,1])for(let h=0;h<3;h++){
    let x=-1+.25*j-.048
    tube(v=>[x+(.256+.06*h)*v,line(x)+d*(.171-.012*j+(.4-.09*h)*v+.043*S(v*3)),.045+h*.012,1-.91*v],.015,'674326',21)
   }
  }else if(type===10){
   mark('shell',.634,.205,.135)
   ball(.16,.06,0,.68,.51,.34,'dbcf9c',.48)
   key='spine'
   tube(t=>[.62+.49*t,.34+.34*t,-.04,1-.98*t],.078,'c2ab76')
   // Cutaway through the carapace, revealing the gut, brood chamber and feeding legs.
   mark('leg',.083-.092*.65+.035*S(2.6),.114+.235*.65,.314)
   for(let j=0;j<5;j++){
    let x=-.133+.108*j,y=.04+j*.037
    tube(t=>[x-.092*t+.035*S(4*t),y+.235*t,.314,1-.66*t],.034,'ba945c',20)
    for(let b=1;b<6;b++){
     let t=b/6
     tube(v=>[x-.092*t+.035*S(4*t)-.096*v,y+.235*t+.05*v,.318,1-.7*v],.007,'ac864e',6)
    }
   }
   mark('gut',-.159,-.059,.341)
   tube(t=>[-.462+.963*t,-.084+.44*t*t,.262+.106*S(3.35*t)],.051,'775333',48,16)
   mark('egg',.277,-.108,.372)
   for(let j=0;j<4;j++)ball(.029+.124*j,-.215+.053*j,.286,.079,.087,.088,'e6b35a',-.36)
   key='head'
   ball(-.485,-.223,.01,.342,.31,.255,'e0d9b6',-.3)
   mark('eye',-.61,-.23,.265)
   ball(-.61,-.23,.236,.1,.1,.078,'352820')
   ball(-.627,-.25,.305,.04,.04,.018,'665333')
   mark('paddle',-.696,.154,.195)
   for(let z of [-.24,.195]){
    tube(t=>[-.39-.31*t,-.175+.33*t,z,1.1-.44*t],.059,'b68b53')
    for(let h of [0,1]){
     let x=t=>-.7-(h?.11:.41)*t,y=t=>.155+(h?.46:.19)*t
     tube(t=>[x(t),y(t),z,1-.76*t],.032,'99703c')
     for(let j=1;j<6;j++)tube(t=>[x(j/6)-.12*t,y(j/6)+.072*t,z,1-.8*t],.009,'81502d',6)
    }
   }
  }else if(type===11){
   mark('cyto',.36,.115,.22)
   ball(0,0,0,.98,.478,.29,'c0d8c6',-.22)
   for(let j=0;j<78;j++){
    let a=rand()*tau,r=Q(rand())*.93,x=.98*C(a)*r,y=.478*S(a)*r
    ball(x*C(.22)+y*S(.22),y*C(.22)-x*S(.22),.29*Q(1-r*r),.022,.021,.015,'99b5a2',0,10)
   }
   let angle=95*tau/130,cx=1.026*C(angle)-.055*.25,cy=.5285*S(angle)
   mark('cilia',cx*C(.22)+cy*S(.22),cy*C(.22)-cx*S(.22),.014*S(angle*7))
   for(let j=0;j<130;j++){
    let a=j*tau/130
    tube(v=>{let x=(.95+v*.152)*C(a)-.055*v*v,y=(.466+v*.125)*S(a)
     return [x*C(.22)+y*S(.22),y*C(.22)-x*S(.22),.014*S(a*7),1-.61*v]},.009,'497872',9,7)
   }
   mark('pump',-.52,.11,.286)
   for(let s of [-1,1]){
    ball(.52*s,-.11*s,.234,.128,.125,.061,'80cbed')
    for(let j=0;j<8;j++)tube(v=>[.52*s+(.11+.08*v)*C(j*tau/8),-.11*s+(.11+.08*v)*S(j*tau/8),.238-v*.016,1-.8*v],.018,'83d4e5',7)
   }
  }else if(type===12){
   key='cyto'
   ball(-.2,.08,0,.87,.351,.23,'bada85',-.29)
   mark('chl',-.45,.2,.22)
   for(let j=-3;j<=3;j++)for(let h=-1;h<=1;h++){
    let x=.202*j,y=h*.17*Q(1-(x/.8)**2)
    ball(-.2+x*C(.29)+y*S(.29),.08+y*C(.29)-x*S(.29),.225*Q(1-(x/.87)**2-(y/.351)**2),.098,.041,.045,'408c39',-.3+.22*S(j+h),24)
   }
   mark('spot',.421,-.18,.18)
   ball(.421,-.18,.16,.069,.056,.046,'d24822')
   mark('whip',.86,-.36-.085*S(3.5),.07+.088*S(3))
   tube(v=>[.565+.59*v,-.145-.43*v-.085*S(7*v),.07+.088*S(6*v),1-.68*v],.019,'46762b',72)
  }else if(type===13){
   // Cut away the front of the sphere to expose the daughter colonies.
   mark('matrix',.453,.184,.015)
   ball(0,0,0,.723,.723,.022,'d4e6ab')
   mark('member',0,-.696,.15)
   for(let j=0;j<390;j++){
    let z=-1+1.35*j/389,r=.727*Q(1-z*z),a=j*2.39996
    ball(r*C(a),r*S(a),.727*z,.036,.036,.036,'338a43',0,10)
   }
   mark('daughter',-.31,.14,.35)
   for(let [x,y,r] of [[-.31,.14,.183],[.21,-.19,.224],[-.24,-.31,.102],[.24,.25,.123]]){
    ball(x,y,r,r,r,r,'73b459')
    for(let i=0;i<60;i++){
     let z=i/60,d=r*Q(1-z*z)
     ball(x+d*C(i*2.4),y+d*S(i*2.4),r+r*z,.02,.02,.02,'47862a',0,10)
    }
   }
  }else if(type===14){
   mark('vac',.31,-.08,.207)
   tube(t=>[2*t-1,0,0],.226,'a4dbe3',36,44)
   mark('chl',-.25,.29,0)
   tube(t=>[2*t-1,.279*C(2*t*tau+Math.PI/2),.279*S(2*t*tau+Math.PI/2)],.052,'369538',148,18)
   mark('wall',0,-.34,0)
   for(let x of [-1,0,1]){
    mesh(64,14,(u,v)=>[x+.028*C(v*tau),(.34+.018*S(v*tau))*C(u),(.34+.018*S(v*tau))*S(u)],'8fc666')
   }
   for(let d of [-1,1])tube(t=>[2*t-1,.34*d,0],.022,'8fc666')
  }
  if(type===15){
   mark('red',-.633,-.29,.069)
   for(let [x,y] of [[-.63,-.29],[-.65,.3],[.75,-.24],[.76,.36],[.05,-.606]]){
    mesh(60,40,(u,t)=>{
     let v=(t-.5)*Math.PI,r=C(v)
     return [x+.298*r*C(u),y+.271*r*S(u),S(v)*(.065+.126*r*r)]
    },'d98083')
   }
   mark('white',.034,0,.36)
   ball(.034,0,0,.386,.397,.34,'dac4e2')
   for(let j=0;j<3;j++)ball(.034+.121*C(j*tau/3),.119*S(j*tau/3),.289,.128,.116,.095,'8153a0')
   mark('plate',-.23,.56,.05)
   for(let [x,y] of [[-.23,.56],[-.063,.625],[.379,.45],[-.377,-.556]])ball(x,y,0,.066,.059,.054,'86478a')
  }else if(type===16){
   mark('skin',.772,0,.045)
   for(let j=-1;j<=1;j++)for(let d of [-1,1]){
    ball(.767*d,j*.425,0,.309,.245,.07,'b9d88b')
    ball(j*.498,d*.62,0,.315,.16,.069,'acd491')
   }
   mark('pore',0,0,-.045)
   ball(0,0,-.067,.498,.133,.029,'233d32')
   mark('guard',0,-.28,.154)
   for(let d of [-1,1]){
    tube(v=>[-.57+v*1.14,d*(.049+.232*S(v*Math.PI)),.06,.22+.78*S(v*Math.PI)**.58],.164,'63ad57',70,24)
    for(let i=1;i<12;i++){
     let t=i/12
     ball(-.57+1.14*t,d*(.05+.232*S(t*Math.PI)),.054+.151*S(t*Math.PI)**.58,.037,.033,.026,'318442')
    }
   }
  }else if(type===17){
   mark('stalk',-.847,0,.05)
   tube(t=>[-1+.72*t,0,0],.06,'896039')
   mark('blade',.04,.095,.044)
   const blade=(x,y)=>[-.61+1.51*x+.045*C(16*y)*x**6,y*(.136+.373*Q(x)),.04+.069*y*y]
   mesh(51,64,(u,v)=>blade(u/tau,2*v-1),'d79b50',false)
   mark('ridge',.522,-.22,.065)
   for(let j=-10;j<=10;j++)tube(t=>blade(t,j/10),.011,'8c5734',50,8)
  }else if(type===18){
   mark('rings',-.585,.126,.024)
   ball(0,0,-.054,.92,.72,.066,'d6c799')
   for(let i=4;i<=23;i++)tube(t=>[.04*i*C(t*tau),.031*i*S(t*tau),.019],.008,'ad915e',92,7)
   mark('rays',.56,0,.032)
   for(let i=0;i<12;i++)tube(t=>[(.174+.744*t)*C(i*tau/12),(.133+.578*t)*S(i*tau/12),.028],.014,'836744',14)
   mark('focusPt',0,0,.045)
   ball(0,0,.014,.134,.113,.046,'cca040')
  }else if(type===19){
   mark('coat',-.28,.069,.48)
   ball(0,0,0,.556,.556,.556,'e1ac55')
   mark('spike',0,-.629,0)
   for(let j=0;j<28;j++){
    let a=j*tau/28
    tube(v=>[(.519+.168*v)*C(a),(.519+.168*v)*S(a),0,1-.94*v],.048,'ac6c28',12,10)
   }
   for(let j=0;j<75;j++){
    let a=j*2.4,r=.51*Q(j/75),x=r*C(a),y=r*S(a),z=Q(.556**2-r*r)
    if(Math.hypot(x-.28,y-.118)<.173||Math.hypot(x+.28,y-.069)<.085)continue
    ball(x,y,z,.041,.04,.063,'c88a37')
   }
   mark('aperture',.28,.118,.5)
   ball(.28,.118,.467,.093,.149,.061,'81552a',-.27)
  }else if(type===20){
   mark('tentacle',-.407,-.61,0)
   for(let j=-3;j<=3;j++){
    let a=j*.49
    tube(t=>[S(a)*(.109+.74*t)+.07*S(7*t+j),-.283-C(a)*(.1+.453*t)+.036*S(t*10+j),.102*S(j*8)*t,1-.74*t],.037,'728b52',40)
   }
   mark('column',.071,.102,.113)
   tube(t=>[.116*S(2*t),-.364+1.021*t,0,1-.55*t+.09*S(19*t)],.169,'abb870',72,32)
   mark('base',.103,.672,.078)
   ball(.103,.667,0,.194,.074,.139,'718543')
  }else if(type===21){
   mark('valve',-.672,.171,.035)
   ball(0,0,0,1.027,.371,.126,'d9c896')
   mark('stripes',.383,-.17,.134)
   for(let j=-24;j<=24;j++){
    let x=j*.039
    tube(t=>{let y=(2*t-1)*.321*Q(1-x*x);return [x,y,.126*Q(1-x*x-(y/.371)**2)]},.009,'967642',22,7)
   }
   mark('slit',-.19,0,.144)
   tube(t=>[1.82*t-.91,.014*S(t*tau),.135*Q(1-(1.82*t-.91)**2)],.023,'684727',70)
  }else if(type===22){
   mark('foot',.057,.565,.088)
   tube(t=>[.065*S(t*3),.26+.453*t,0,1-.48*t],.126,'b19963')
   for(let d of [-1,1])tube(t=>[d*.144*t,.657+.186*t,.019,1-.89*t],.041,'897042')
   mark('trunk',0,0,.23)
   ball(0,0,0,.332,.439,.238,'d7bc83')
   mark('crown',-.196,-.448,.097)
   for(let d of [-1,1]){
    ball(d*.196,-.445,0,.212,.12,.143,'93774c')
    for(let j=0;j<36;j++)tube(t=>[d*.196+(.19+.067*t)*C(tau*j/36),-.498-.167*t,.116*S(tau*j/36),1-.76*t],.009,'8c6b36',8)
   }
  }else if(type===23){
   mark('sheet',-.29,-.166,.026)
   ball(0,0,0,1.023,.319,.035,'d4d7cb',-.148)
   mark('vein',-.393,.061,.041)
   for(let j=-1;j<=1;j++)tube(t=>{let x=-.94+1.79*t;return [x,-.15*x+.168*j*S(t*2.6),.04]},.018,'74583c')
   mark('fringe',.0225,.3865,0)
   for(let i=0;i<93;i++){
    let a=(i+.5)*Math.PI/93
    tube(t=>[(1+.09*t)*C(a)+.045*t,-.15*C(a)+(.312+.149*t)*S(a),0,1-.79*t],.011,'8a6847',7)
   }
  }else if(type===24){
   mark('cuticle',-.654,0,.237)
   for(let j=0;j<9;j++)tube(t=>[-1.01+.082*j+.14*t,0,0,.93+.105*t],.259,'9c7348',9,32)
   mark('cortex',.017,0,.182)
   tube(t=>[-.512+1.014*t,0,0],.188,'b78e58',22,32)
   mark('medulla',.809,0,.064)
   tube(t=>[-.22+1.246*t,0,0,.94+.061*S(t*36)],.079,'5e3b2b',50,20)
  }
  return geometry()
 }

 const onion=type===6,green=onion||type==1||type==3,bac=type==2,yeast=type==4,amo=type==5,root=type==3,wall=green||bac||yeast
 let w=[1.02,1.02,.92,.78,.85,1,1.12][type],h=[.88,.8,.58,.7,.87,.84,.603][type],ofs=bac?-.13:root?-.32:yeast?-.1:0
 function edge(u,k=1){
  let f=1+.026*S(3*u+.2)+.018*C(5*u)+.01*S(7*u)
  if(amo) f=1+.12*S(5*u)+.09*C(3*u)-.062*S(8*u)
  if(green||bac) f=(A(C(u))**(bac?3:6)+A(S(u))**(bac?3:6))**(-1/(bac?3:6))
  let x=w*C(u)*f,y=h*S(u)*f
  if(root&&C(u)>0){let l=Math.exp(-1*((y*y)/.024)**2);x+=.815*l;y-=.092*l}
  return [ofs+x*k,y*k]
 }
 let membrane=green?'48b592':bac?'16b3bf':yeast?'da8540':amo?'588ee8':'ff8078',rim=green?'92db60':bac?'58dfd8':yeast?'ffbc60':amo?'a6ddff':'ffada0',fluid=green?'daef94':bac?'9ff2e1':yeast?'ffe39e':amo?'bfecff':'ffce9d'
 if(onion){rim='dcb06c';membrane='aa7043';fluid='f7e2af'}
 function body(scale,col,deep){
  mesh(184,76,(u,v)=>[...edge(u,scale*(1-S(v*1.57)**3)**.36),.012-deep*S(v*1.57),1-.29*v],col)
 }
 function border(k,r,z,col){
  mesh(184,22,(u,v)=>[...edge(u,k+r*C(v*tau)),z+r*S(v*tau),.95+.08*S(v*tau)],col)
 }
 key=wall?'wall':'mem'
 body(1,wall?rim:membrane,.565)
 if(wall){
  mark('wall',...edge(2.42,.98),.06);border(.965,.054,.007,rim)
  border(.918,.023,.02,onion?'ad784a':green?'6fba46':bac?'279ca6':'da8847')
 }
 let mk=wall?.876:.973,inner=mk-.04
 mark('mem',...edge(root?-1.41:wall?-2.01:2.55,mk),.066)
 border(mk,.046,.026,membrane);border(mk-.026,.019,.058,wall?onion?'ffd894':green?'8bdfb8':'ffdfaa':'ffc5ac')
 key='cyto'
 mesh(184,42,(u,v)=>[...edge(u,v*inner),.032+.018*(1-v*v),1-.16*v**9],fluid)
 for(let i=0;i<350;i++){
  let [x,y]=edge(rand()*tau,Q(rand())*inner*.975),a=.004+.012*rand()**3
  ball(x,y,.05,a,a,a*.7,i%3?green?'c5dd76':amo||bac?'7dd7de':'ffb874':green?'faffbf':amo||bac?'defffa':'ffe5b6',0,8)
 }
 function nuc(x,y,r){
  mark('nuc',x-.03,y-.08,.09+r*.85)
  ball(x,y,.077,r,r*.94,r*.88,'9361dd')
  ball(x-r*.08,y-r*.05,.104,r*.91,r*.84,r*.86,'b383fa')
  for(let i=0;i<34;i++){
   let t=i*2.399,d=Q((i+.5)/34)*.94
   let a=x+r*(.9*d*C(t)-.08),b=y+r*(.84*d*S(t)-.05),z=.104+r*.858*Q(1-d*d)
   ball(a,b,z,.014,.014,.012,i%2?'d3aeff':'9260cf',0,10)
  }
  ball(x+.09*r,y+.035*r,.087+r*.8,r*.34,r*.32,r*.235,'7134bd')
 }
 function mito(x,y,t,k=1,main=false){
  if(main)mark('mit',x,y,.185);key='mit'
  let a=.195*k,b=.096*k
  function at(i,j,z){let dx=i*a,dy=j*b+.052*k*(i*i-.4);return [x+dx*C(t)-dy*S(t),y+dx*S(t)+dy*C(t),z]}
  ball(x,y,.113,a,b,.084,'eb6030',t,36,.052*k)
  tube(v=>at(.925*C(v*tau),.835*S(v*tau),.16),.017*k,'ff9c42',48)
  tube(v=>{let i=v*1.54-.77;return at(i,.56*S(v*tau*3.5),.115+.084*Q(1-i*i))},.014*k,'ffbf5b',60)
 }
 function golgi(x,y,t,k=1){
  mark('gol',x,y,.162)
  for(let i=0;i<5;i++){
   let v=(i-2)*.059*k
   ball(x-v*S(t),y+v*C(t),.127-i*.004,(.24-.017*A(2-i))*k,.037*k,.045,['067e8d','059da6','0bb9b4','20cbc0','53dcd0'][i],t,40,-.083*k)
  }
  for(let i=0;i<9;i++){
   let a=(.218+rand()*.07)*k*(i%2?1:-1),b=(-.18+rand()*.24)*k,r=.021+rand()*.019
   ball(x+a*C(t)-b*S(t),y+a*S(t)+b*C(t),.108,r,r,r,'26c8c0')
  }
 }
 function er(x,y,r,t=-.75){
  mark('er',x+r*C(t),y+r*S(t),.16)
  for(let j=0;j<4;j++){
   let curve=v=>{let a=t+(v-.5)*(2.55-j*.29)+.12*S(j*3),d=r+.063*(j-1.6)+.012*C(a*9+j)+.008*C(a*17)
    return [x+d*C(a),y+d*S(a),.128-j*.012+.016*S(a*7),.97+.1*C(a*19)]}
   tube(curve,.046,['3967d6','4684ed','52a3fa','6fbaff'][j],84,16)
   for(let i=0;i<19;i++){let [a,b,c]=curve(rand());key='rib';ball(a,b,c+.046,.011,.011,.011,'244793');key='er'}
  }
 }
 function dots(x,y,r=.104){
  mark('rib',x,y,.112)
  for(let i=0;i<15;i++){let a=i*2.4,d=r*Q(i/14),s=.019+rand()*.006;ball(x+d*C(a),y+d*S(a),.082+rand()*.03,s,s,s,'36488d')}
 }
 function lyso(x,y,r=.09,name='lys'){
  if(name)mark(name,x,y,.095+r);key='lys'
  ball(x,y,.095,r,r,r,'ffb119')
  for(let i=0;i<7;i++){let a=i*2.4,d=.68*Q(i/7);ball(x+r*d*C(a),y+r*d*S(a),.095+r*Q(1-d*d),.013,.013,.012,'ffde56')}
 }
 function vac(x,y,a,b,name='vac'){
  mark(name,x,y,.22);ball(x,y,.062,a,b,.186,'55c2ed');ball(x-.023,y-.019,.084,a*.92,b*.91,.18,'8bdefb')
  for(let i=0;i<5;i++){let f=rand()-.5,g=rand()-.5;ball(x+a*f,y+b*g,.074+.18*Q(1-f*f-g*g),.027,.027,.02,'beefff')}
 }
 function chl(x,y,t,main=false){
  if(main)mark('chl',x,y,.19);key='chl'
  ball(x,y,.105,.17,.092,.08,'36ae46',t)
  for(let i=-1;i<2;i++)for(let j=0;j<3;j++) ball(x+.084*i*C(t),y+.084*i*S(t),.152+.018*j-.019*i*i,.036,.047,.013,j==2?'95e64f':'268736',t)
 }
 if(!wall){
  nuc(-.125,-.075,.298);er(-.125,-.075,.423,-.67)
  golgi(-.515,.212,.85,.96);mito(-.6,-.326,-.63,.98,true);mito(.505,.31,-.64,1.12);mito(-.045,.591,.22,.85)
  dots(.112,.338,.11);lyso(.615,-.19,.102);lyso(-.345,-.568,.061,null);lyso(.287,.565,.056,null)
  if(amo)vac(-.349,.485,.129,.117,'pump')
  mark('cyto',-.72,.025,.055)
 }else if(onion){
  nuc(-.68,-.08,.177);vac(.065,0,.528,.326)
  mito(.647,-.275,.18,.75,true);mito(-.56,.235,.23,.69)
  dots(.769,.168,.085);mark('cyto',-.251,.391,.055)
 }else if(green){
  nuc(root?-.588:-.46,-.162,.217);vac(root?-.185:.098,.107,root?.36:.465,.317)
  mito(root?-.68:.32,-.461,.14,.81,true);mito(root?-.64:-.53,.39,.45,.82)
  dots(root?-.692:.652,root?.133:.38,.085)
  if(!root){chl(.666,-.29,1.12,true);chl(-.128,-.488,-.13);chl(-.72,.079,1.48);chl(.038,.539,.06)}
  else mark('hair',.81,-.069,.072)
  mark('cyto',root?-.392:-.268,.459,.058)
 }else if(bac){
  mark('dna',-.182,-.056,.16)
  tube(v=>{let u=v*tau;return [-.19+.309*C(3*u)+.082*C(13*u),.005+.204*S(4*u)+.046*S(15*u),.136+.033*S(11*u)]},.015,'8750d9',344)
  dots(-.698,.015);mark('tail',.927,.283,0)
  tube(v=>[.73+.63*v,.11+.205*S(v*7.9),-.11+.18*v],.023,'1b99aa',88)
  mark('plasmid',.431,-.181,.11)
  tube(v=>[.342+.09*C(v*tau),-.181+.106*S(v*tau),.1+.018*C(v*tau)],.018,'e95e79')
  mark('cyto',.285,.25,.07)
 }else{
  nuc(-.345,-.161,.221);vac(.132,.162,.277,.291);mito(.145,-.393,.46,.99,true);mito(-.516,.25,.85,.8)
  dots(-.232,.451);mark('bud',.782,-.43,.123)
  ball(.704,-.449,-.103,.36,.33,.32,'f6a446')
  ball(.704,-.449,-.028,.304,.278,.269,'ffd88c');ball(.704,-.45,.143,.126,.136,.132,'ac79ef')
  mark('cyto',-.163,-.51,.055)
 }
 return geometry()
 function geometry(){return {p:new Float32Array(P),c:new Float32Array(K),t:new Uint32Array(T),binds,anchors,labels}}
}

// Orthographic projection and software depth buffer keep the cutaways usable without a GPU.
function view(yaw,pitch,scale,cx,cy){
 let a=C(yaw),b=S(yaw),c=C(pitch),d=S(pitch)
 return (x,y,z)=>[cx+scale*(a*x+b*z),cy+scale*(c*y+d*(b*x-a*z+.045)),scale*(c*(a*z-b*x)+d*y)]
}
function render(M,project,W,H,size,rgba,fast=false){
 let Z=new Float32Array(W*H).fill(-1e6),ids=new Int32Array(W*H).fill(-1),{p,c,t}=M,V=new Float32Array(p.length)
 for(let i=0;i<p.length;i+=3){
  let [x,y,z]=project(p[i],p[i+1],p[i+2]);V[i]=x;V[i+1]=y;V[i+2]=z
 }
 for(let i=0;i<t.length;i+=3){
  let a=t[i]*3,b=t[i+1]*3,d=t[i+2]*3, x=V[a],y=V[a+1],z=V[a+2],x2=V[b],y2=V[b+1],x3=V[d],y3=V[d+1]
  let L=hi(0,Math.ceil(lo(x,x2,x3))),R=lo(W-1,hi(x,x2,x3)|0),U=hi(0,Math.ceil(lo(y,y2,y3))),B=lo(H-1,hi(y,y2,y3)|0)
  if(L>R||U>B) continue
  let m=x2-x,n=y2-y,o=x3-x,q=y3-y,D=m*q-n*o
  if(A(D)<.00001)continue
  let dz=V[b+2]-z,ez=V[d+2]-z,f=q/D,g=-n/D
  for(let j=U;j<=B;j++){
   let l=(L-x)*f-(j-y)*o/D,r=(L-x)*g+(j-y)*m/D,idx=j*W+L
   for(let k=L;k<=R;k++,idx++,l+=f,r+=g)if(l>=-1e-5&&r>=-1e-5&&l+r<=1.00001){
    let h=z+l*dz+r*ez
    if(h>Z[idx]){Z[idx]=h;ids[idx]=i/3}
   }
  }
 }
 let taps=[]
 for(let j=0;j<28;j++){
  let r=(.008+.24*((j+1)/28)**2)*size,dx=Math.round(C(j*2.4)*r),dy=Math.round(S(j*2.4)*r)
  taps.push([dy*W+dx,r,dx,dy])
 }
 function slope(v,u){return A(v-u)<.65?(v+u)*.5:A(v)<A(u)?v:u}
 for(let i=0;i<ids.length;i++){
  let tr=ids[i];if(tr<0)continue
  let z=Z[i],nx=slope(Z[i-1]-z,z-Z[i+1]),ny=slope(Z[i-W]-z,z-Z[i+W]),nz=1/Q(1+nx*nx+ny*ny)
  nx*=nz;ny*=nz
  let light=hi(0,-.432*nx-.613*ny+.661*nz),shine=hi(0,-.228*nx-.337*ny+.913*nz)**29,ao=0
  if(!fast){
   for(let j=0;j<28;j++){
    let tap=taps[j],d=Z[i+tap[0]]-z
    if(d>0){
     let v=(d*nz+tap[2]*nx+tap[3]*ny)/Q(d*d+tap[1]*tap[1])
     if(v>.08)ao+=(v-.08)*(.048-.024*j/28)
    }
   }
   for(let j=1;j<=12;j++){
    let s=Math.round(size*.011*j)
    if(Z[i-s*W-Math.round(.71*s)]-z>s*1.28){ao+=.125-.009*j;break}
   }
  }
  let k=(.715+.395*light+.123*(1-nz))*(1-lo(.535,ao)),spec=(45*shine+17*(1-nz)**3)*(1-ao)+(!fast?(((i*1709%3571)/3571)-.5)*7:0)
  let a=t[tr*3]*3
  rgba[i*4]=c[a]*k+spec+9;rgba[i*4+1]=c[a+1]*k*(1-.09*ao)+spec+3;rgba[i*4+2]=c[a+2]*k+spec+12+ao*9;rgba[i*4+3]=255
 }
 return ids
}
