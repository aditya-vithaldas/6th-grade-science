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
 const green=type==1||type==3,bac=type==2,yeast=type==4,amo=type==5,root=type==3,wall=green||bac||yeast
 let w=[1.02,1.02,.92,.78,.85,1][type],h=[.88,.8,.58,.7,.87,.84][type],ofs=bac?-.13:root?-.32:yeast?-.1:0
 function edge(u,k=1){
  let f=1+.026*S(3*u+.2)+.018*C(5*u)+.01*S(7*u)
  if(amo) f=1+.12*S(5*u)+.09*C(3*u)-.062*S(8*u)
  if(green||bac) f=(A(C(u))**(bac?3:6)+A(S(u))**(bac?3:6))**(-1/(bac?3:6))
  let x=w*C(u)*f,y=h*S(u)*f
  if(root&&C(u)>0){let l=Math.exp(-1*((y*y)/.024)**2);x+=.815*l;y-=.092*l}
  return [ofs+x*k,y*k]
 }
 let membrane=green?'48b592':bac?'16b3bf':yeast?'da8540':amo?'588ee8':'ff8078',rim=green?'92db60':bac?'58dfd8':yeast?'ffbc60':amo?'a6ddff':'ffada0',fluid=green?'daef94':bac?'9ff2e1':yeast?'ffe39e':amo?'bfecff':'ffce9d'
 function body(scale,col,deep){
  mesh(184,76,(u,v)=>[...edge(u,scale*(1-S(v*1.57)**3)**.36),.012-deep*S(v*1.57),1-.29*v],col)
 }
 function border(k,r,z,col){
  mesh(184,22,(u,v)=>[...edge(u,k+r*C(v*tau)),z+r*S(v*tau),.95+.08*S(v*tau)],col)
 }
 body(1,wall?rim:membrane,.565)
 if(wall){
  mark('wall',...edge(2.42,.98),.06);border(.965,.054,.007,rim)
  border(.918,.023,.02,green?'6fba46':bac?'279ca6':'da8847')
 }
 let mk=wall?.876:.973,inner=mk-.04
 mark('mem',...edge(root?-1.41:wall?-2.01:2.55,mk),.066)
 border(mk,.046,.026,membrane);border(mk-.026,.019,.058,wall?green?'8bdfb8':'ffdfaa':'ffc5ac')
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
 return {p:new Float32Array(P),c:new Float32Array(K),t:new Uint32Array(T),binds,anchors,labels}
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
