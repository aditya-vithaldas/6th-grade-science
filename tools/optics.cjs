// Projection of transmitted light through textured, translucent specimens.
// Field coordinates are in pixels, center (800,600). IDs are for hit testing.
const fs=require('fs'),{sin:S,cos:C,abs:A,atan2:angle,sqrt:Q,exp:E,max,min,hypot:h}=Math
const W=1600,H=1200,tau=2*Math.PI,N=W*H
let seed=831, R=()=> (seed=seed*16807%2147483647)/2147483647
const rand=Float32Array.from({length:65536},()=>R()-.5)
function mix(a,b,x){return a+(b-a)*x}
function noise(x,y,s){
 x/=s;y/=s
 let a=Math.floor(x),b=Math.floor(y),i=(a+b*271)&65535
 x-=a;y-=b;x=x*x*(3-2*x);y=y*y*(3-2*y)
 return mix(mix(rand[i],rand[i+1&65535],x),mix(rand[i+271&65535],rand[i+272&65535],x),y)
}
const gauss=t=>E(-t*t)
const sets=[
 ['nuc','mem','cyto'],['wall','chl','vac'],['rod','chain','cluster'],['hair','wall','tissue'],['bud','parent','wall'],['pseudo','food','cyto'],['wall','nuc','vac'],
 ['barb','barbule','hook'],['face','edge','corner'],['segment','joint','seta'],['shell','paddle','eye','egg','leg','gut','head','spine'],
 ['cilia','pump','cyto'],['chl','whip','spot','cyto'],['matrix','member','daughter'],['wall','chl','vac'],
 ['red','white','plate'],['pore','guard','skin'],['blade','ridge','stalk'],['focusPt','rings','rays'],['coat','spike','aperture'],
 ['tentacle','column','base'],['valve','stripes','slit'],['crown','trunk','foot'],['vein','sheet','fringe'],['cuticle','cortex','medulla']
]
const filters=[[1,.55,.18],[.56,.36,1.08],[.65,1,.46],[.55,.59,.78],[.73,.69,.64],[.58,.57,.64],[.36,.74,1.43],[.69,.86,1.1],[.29,.74,.92],[.54,.79,1.05],[.6,.7,.95],[.6,.66,.72],[.97,.45,1.34],[1.14,.48,1.2],[1.1,.5,1.28],[.28,1.3,.87],[1,.52,1.47],[.34,.9,1.7],[.61,.71,.86],[.27,.83,1.83],[.76,.66,1.04],[.58,.74,1.11],[.69,.71,.88],[.76,.84,.97],[.66,.94,1.26]]
function generate(type){
 seed=80+type
 let z=new Float32Array(N),mask=new Uint8Array(N),fog=new Float32Array(N),depth=z
 function zone(cx,cy,width,height,fn){
  for(let y=max(0,cy-height|0);y<min(cy+height,H);y++)for(let x=max(0,cx-width|0);x<min(cx+width,W);x++)fn(x-cx,y-cy,y*W+x,x,y)
 }
 function oval(x,y,a,b,t,k,fn,off=0){
  let c=C(t),s=S(t),w=(max(a,b)*1.13+10)|0
  zone(x,y,w,w,(u,v,i,X,Y)=>{
   let dx=(u*c+v*s)/a,dy=(v*c-u*s)/b,r=Q(dx*dx+dy*dy)
   if(r>1.82)return
   if(off)r+=off*(noise(X,Y,9)+.36*noise(X,Y,3))
   if(r<1&&k)mask[i]=k
   depth[i]+=fn(r,(1-r)*b,X,Y,dx,dy,i)
  })
 }
 function specks(n,m=1){
  for(let j=0;j<n;j++){
   let x=W*R(),y=H*R(),r=(R()**6*4+1)*m,q=R()**3*.62
   oval(x,y,r,r*.75,R()*tau,0,(f,d)=>q*gauss(f*1.1)-.13*q*gauss(d+1))
  }
 }
 if(type===0){
  // Squamous epithelial cells. Irregular folded margins, mottled chromatin.
  function cheek(cx,cy,a,b,t,nx,ny,p){
   let c=C(t),s=S(t),ph=t*17+2.6
   zone(cx,cy,1.52*a,1.52*a,(u,v,i,X,Y)=>{
    let x=(c*u+s*v)/a,y=(-s*u+c*v)/b,o=angle(y,x),r=Q(x*x+y*y)
    let e=1+.082*C(o*3+ph)+.049*S(o*4+2)+.048*C(6*o+ph)+.019*S(o*11-1)+.012*C(o*14+2)
    let d=(e-r)*b+noise(X,Y,71)*17+noise(X,Y,15)*4+noise(X,Y,3)*2
    if(d<-20)return
    let fine=noise(X,Y,2)*.12+noise(X,Y,5)*.11+noise(X,Y,12)*.095
    let fleck=hiPass(X,Y)
    let tone=.21+fine+noise(X,Y,45)*.078+noise(X,Y,92)*.135+fleck*.31+.083*gauss((r-.32)/.19)
    let folds=.27*gauss((d-12-9*S(4*o)) / (3.4+1.6*C(o*4)))*max(0,S(5*o+ph))**3
    let rim=(.34+noise(X,Y,19)*.36)*gauss(d/2.5)+.12*gauss(d/6)-.073*gauss((d+5)/3)
    let crease=.13*gauss((.73*x+y-.36+.036*S(x*7)+.018*noise(X,Y,22))/.026)*gauss((x+.07)/.56)
    depth[i]+=p*((d>0?tone+crease:0)+rim+folds)
    if(d>-4)mask[i]=d<8?2:3
   })
   oval(nx,ny,a*.197,b*.16,t+.47,1,(r,d,x,y)=>{
    let w=noise(x,y,6)*.36+noise(x,y,14)*.39+noise(x,y,2)*.32
    return p*((d>0?.98+w+.25*(1-r*r):0)+.41*gauss(d/3.5)-.08*gauss((d+7)/3))
   },.047)
  }
  depth=fog
  cheek(130,113,237,182,.41,132,90,.63);cheek(1280,1110,277,204,.65,1270,1090,.85)
  cheek(790,-146,320,250,-.7,735,-140,.62)
  depth=z
  cheek(236,883,285,206,1,206,850,.82)
  cheek(1461,490,273,213,-.6,1495,470,.88)
  cheek(822,590,333,276,-.27,775,575,1)
  cheek(1175,88,211,144,.3,1190,85,.8)
  for(let j=0;j<620;j++){
   let x=R()*W,y=R()*H
   if(mask[(y|0)*W+(x|0)]!==3)continue
   let r=1+R()*3
   oval(x,y,r*1.45,r,R()*tau,0,(f,d)=>.23*gauss(f)-.085*gauss((d+1)/1.45))
  }
 }
 function hiPass(x,y){return max(0,noise(x,y,3)+noise(x,y,5)-.28)**1.4}
 if(type===1){
  // Staggered Elodea mesophyll, peripheral chloroplasts
  function map(x,y){
   return [x+.13*(y-600)+noise(x,y,390)*51+noise(x,y,60)*6,y-.108*(x-800)+noise(x,y,363)*39+noise(x,y,50)*4]
  }
  let pts=[]
  const rows=[-400,-99,150,416,745,1013,1290,1670]
  for(let j=0;j<rows.length-1;j++){
   let top=rows[j],bottom=rows[j+1],xx=j==3?[-380,425,1147,1930]:[-720,-75+R()*370,740+R()*280,1510+R()*250,2500]
   for(let l=0;l<xx.length-1;l++){
    let left=xx[l],right=xx[l+1]
    function scatter(x,y,t,k=true){
     let a=16+R()*10,b=a*(.52+R()*.33),X=x,Y=y
     for(let q=0;q<3;q++){let [u,v]=map(X,Y);X+=x-u;Y+=y-v}
     if(X<0||X>W||Y<0||Y>H)return
     if(pts.some(([u,v])=>(X-u)**2+(Y-v)**2<1050))return
     pts.push([X,Y,t,a,b,k])
    }
    for(let i=0;i<200;i++){
     let x=left+35+R()*(right-left-70),y=top+35+R()*(bottom-top-70)
     let d=min(x-left,right-x,y-top,bottom-y)
     if(d<70||R()<.022)scatter(x,y,R()*tau,d<67||R()>.58)
    }
   }
   zone(800,600,W/2,H/2,(x,y,i,X,Y)=>{
    let [u,v]=map(X,Y)
    if(v<top||v>=bottom)return
    let d=min(v-top,bottom-v,...xx.map(x=>A(u-x)))
    mask[i]=d<12?1:3
    depth[i]+=.087+.08*noise(X,Y,39)+.04*noise(X,Y,5)+.083*gauss((d-19)/19)+.49*gauss((d-5.3)/2.45)+.23*gauss(d/7)-.16*gauss(d/2.3)+.065*gauss((d-10)/3)
   })
  }
  for(let [x,y,t,a,b,k] of pts){
   depth=k?z:fog
   oval(x,y,a,b,t,2,(r,d,X,Y)=> (d>0?.88+.48*noise(X,Y,4)+.48*noise(X,Y,2)-.18*(1-r):0)+.36*gauss(d/2.5)-.075*gauss((d+4)/3),.045)
  }
  fs.writeFileSync('generated/leaf.json',JSON.stringify(pts.filter(q=>q[5]&&q[0]>600&&q[0]<1050&&q[1]>350&&q[1]<650)))
 }
 if(type===2){
  function micro(x,y,k,t){
   let num=k==1?1:k==2?6+Math.floor(R()*5):9+Math.floor(R()*13)
   for(let j=0;j<num;j++){
    let u=k==1?0:k==2?(j-num/2)*20:Q(j)*11*C(j*2.39)+R()*4,v=k==1?0:k==2?11*S(j*.66):Q(j)*11*S(j*2.39)+R()*5
    let a=k==1?23+R()*14:9.1+R()*1.7,b=8.7+R()*1.7,o=k==1?3.15:2
    oval(x+u*C(t)-v*S(t),y+u*S(t)+v*C(t),a,b,t,k,(r,d,X,Y,dx,dy)=>{
     let f=A(dx)**o+dy*dy
     return (f<1?1.49+noise(X,Y,4)*.43:0)+.16*gauss((f-1)*3)
    })
   }
  }
  for(let i=0;i<142;i++){
   let x=R()*W,y=R()*H
   if(h(x-800,y-600)<420)continue
   micro(x,y,R()<.8?1:R()>.6?2:3,R()*tau)
  }
  micro(644,501,1,.58);micro(984,550,2,-.87);micro(767,765,3,.4);micro(860,410,1,1.98);micro(1076,800,1,.7);micro(508,681,1,2.1)
 }
 if(type===3){
  // Longitudinal section of a root epidermis with tubular hairs.
  zone(800,600,800,600,(x,y,i,X,Y)=>{
   let u=X+29*S(Y*.004)+noise(X,Y,160)*29+noise(X,Y,19)*4
   let v=Y+.065*X+noise(X,Y,192)*32+noise(X,Y,18)*4
   let d=517-u
   if(d< -9)return
   let dist=min(A((d+1300)%130-65)-55,10)
   let dx=min((d+1300)%130,130-(d+1300)%130),dy=A(((v+67*(d/130|0)+400)%338)-169)
   let w=min(dx,dy)
   depth[i]+=(d>0?.16+noise(X,Y,3)*.14+noise(X,Y,82)*.15+.37*gauss(w/3)+.14*gauss((w-7)/2):0)+.22*gauss(d/4)
   if(d>0)mask[i]=w<9?2:3
  })
  function hair(y,length,b,t){
   zone(800,600,800,600,(x,v,i,X,Y)=>{
    let u=X-506+29*S(Y*.004)+noise(X,Y,160)*29
    if(u<0||u>length+b+15)return
    let f=u/length,mid=y+u*t+39*S(f*4.5)+noise(X,Y,100)*9
    let dy=Y-mid,r=(1-.19*f)*b+22*E(-u*.023)
    let d=r-h(max(u-length,0),dy)+noise(X,Y,36)*3+noise(X,Y,5)*.9
    if(d< -11)return
    if(u<18&&d>5)depth[i]=.115
    depth[i]+=(d>0?.055+hiPass(X,Y)*.36+.13*noise(X,Y,6)+.19*gauss((d-9)/6):0)+.4*gauss(d/2.5)-.09*gauss((d+6)/3)
    if(d>-4)mask[i]=1
   })
  }
  depth=fog;hair(348,610,44,-.13);hair(1050,919,40,.12);depth=z
  hair(126,796,42,-.038);hair(565,757,50,.09);hair(866,629,46,.2)
 }
 if(type===4){
  function yeast(x,y,a,b,t,k){
   oval(x,y,a,b,t,k,(r,d,X,Y,dx,dy,i)=>{
    if(d<6&&d>0)mask[i]=3
    return (d>0?.24+.13*noise(X,Y,4)+.23*noise(X,Y,12)+.32*hiPass(X,Y):0)+.54*gauss((d-1)/2.5)+.24*gauss((d-9)/4)-.17*gauss((d+5)/4)-.125*gauss((d-5)/2)
   },.013)
   if(a>48)oval(x-a*.105,y+b*.06,a*.45,b*.59,t+.5,0,(r,d,X,Y)=> (d>0?-.134-noise(X,Y,12)*.21:0)+.125*gauss(d/4))
  }
  for(let i=0;i<37;i++){
   let x=R()*W,y=R()*H,a=72+R()*55
   if(h(x-800,y-600)<410)continue
   depth=R()<.43?fog:z;yeast(x,y,a,.79*a,R()*tau,2)
  }
  depth=z;yeast(739,635,140,110,-.86,2);yeast(885,495,74,63,-.61,1)
  yeast(1105,771,108,87,.43,2);yeast(452,354,96,79,1,2)
 }
 if(type===5){
  zone(800,600,800,600,(u,v,i,x,y)=>{
   let t=angle(v,u),r=h(u,v)
   let d=289+72*S(3*t)+61*C(5*t)+42*S(7*t)+23*C(10*t)+24*S(11*t)+64*noise(x,y,133)+10*noise(x,y,35)+3*noise(x,y,7)-r
   if(d<-13)return
   mask[i]=r>290?1:3
   let granular=min(1,max(0,(d-20)*.021))*min(1,max(0,(358-r)*.017))
   z[i]+=(d>0?.092+granular*(.26+.2*noise(x,y,39)+.28*noise(x,y,9)+.25*noise(x,y,2)+.49*hiPass(x,y)):0)+.37*gauss(d/2.7)-.11*gauss((d+5)/2.4)
  })
  for(let j=0;j<2400;j++){
   let a=tau*R(),b=Q(R())*309,x=800+b*C(a),y=600+b*S(a),s=R()**4*8+1
   if(mask[(y|0)*W+(x|0)]!=3||mask[((y+16)|0)*W+(x|0)]!=3)continue
   oval(x,y,s,s*.8,a,0,(r,d)=>.28*gauss(d/1.5)-.2*gauss((d-3)/1.5))
  }
  for(let [x,y,a] of [[884,680,75],[701,524,46],[795,724,28],[868,462,39],[664,633,21]]){
   oval(x,y,a,a*.97,.28,2,(r,d,X,Y,dx,dy,i)=> (d>0?-z[i]+.064+.1*noise(X,Y,5):0)+.41*gauss(d/2)-.11*gauss((d+5)/2))
   for(let i=0;i<16;i++){
    let f=tau*R(),l=R()*a*.55,g=a*(.09+.13*R())
    oval(x+l*C(f),y+l*S(f),g,g*.7,f,2,(r,d)=>d>0?.24+.1*R():0)
   }
  }
  specks(560,2)
 }
 if(type===6){
  // Onion bulb epidermis. Neighboring cells share a slightly bowed wall.
  const rows=[-400,-10,207,470,735,1000,1230,1670]
  const ends=rows.map((_,j)=>j===3?[-700,345,1265,2350]:[-1300,-400+R()*440,533+R()*393,1372+R()*500,2800])
  function map(x,y){
   return [x+.158*(y-600)+noise(x,y,245)*51+noise(x,y,52)*6,
     y-.158*(x-800)+noise(x,y,390)*51+noise(x,y,64)*5+noise(x,y,11)*1.6]
  }
  zone(800,600,800,600,(x,y,i,X,Y)=>{
   let [u,v]=map(X,Y),j=rows.findIndex(edge=>edge>v)-1
   let dy=min(v-rows[j],rows[j+1]-v),dx=min(...ends[j].map(e=>A(u-e)))
   let d=min(dx,dy)-max(0,22-dx)*max(0,22-dy)/60
   let wash=.15+.085*noise(X,Y,184)+.028*noise(X,Y,9)+.035*noise(X,Y,3)
   let edge=.44*gauss((d-3.1)/2.45)+.18*gauss(d/5)-.08*gauss((d-8)/2)
   let texture=.08+.21*hiPass(X,Y)+.13*noise(X,Y,6)+.11*noise(X,Y,34)
   depth[i]=wash+edge+texture*gauss((d-13)/19)+.05*gauss((d-19-6*noise(X,Y,66))/2)
   mask[i]=d<9?1:d<26?0:3
  })
  for(let j=0;j<ends.length-1;j++){
   let row=ends[j]
   for(let k=1;k<row.length;k++){
    let u=mix(row[k-1],row[k],.17+R()*.65)
    let v=R()<.5?rows[j]+55:rows[j+1]-55
    if(j===3&&k===2){u=589;v=531}
    let x=u,y=v
    for(let n=0;n<5;n++){let [a,b]=map(x,y);x+=u-a;y+=v-b}
    let a=36+R()*17,b=24+R()*9,t=.16+R()*.55-.28
    oval(x,y,a,b,t,2,(r,d,X,Y)=>(d>0?.69+.23*noise(X,Y,11)+.34*noise(X,Y,4)+.19*noise(X,Y,2):0)
     +.35*gauss(d/2.5)+.113*gauss(d/11)-.07*gauss((d+4)/3),.041)
    oval(x+.22*a,y-.05*b,6,5,t,2,r=>.72*gauss(r))
   }
  }
 }
 // Tapered strokes with a dark refractive margin.
 function fibre(fn,r,k,strong=.45,steps=96){
  const values=new Map()
  for(let n=0;n<=steps;n++){
   let [x,y,size=1]=fn(n/steps),a=size*r
   zone(x,y,a+6,a+6,(dx,dy,i)=>{
    let d=a-h(dx,dy)
    if(d>-5&&(!values.has(i)||values.get(i)<d))values.set(i,d)
   })
  }
  for(let [i,d] of values){
   if(d>-.7&&k)mask[i]=k
   depth[i]+=(d>0?strong*(.75+.3*R()):0)+strong*.7*gauss(d/1.8)-.05*gauss((d+3)/1.8)
  }
 }
 function line(x,y,a,b,r,k,c=.45,end=.1,bow=0){
  fibre(t=>[mix(x,a,t),mix(y,b,t)+bow*S(t*Math.PI),mix(1,end,t)],r,k,c,Math.ceil(h(a-x,b-y)/1.4))
 }
 if(type===7){
  // Pennaceous feather. Hooklets along the distal barbules.
  for(let offset of [-640,0,640]){
   if(offset)depth=fog
   else depth=z
   let mid=x=>685-.16*(x-800)+offset+11*S(x/205)
   for(let j=-4;j<19;j++)for(let side of [-1,1]){
    let start=100*j+(side>0?43:0),len=355+35*S(j*4.8)
    let ray=t=>[start+302*t+16*S(t*3),mid(start)+side*len*t-45*t,1.05-.89*t]
    fibre(ray,15,2,.56,280)
    for(let n=0;n<6;n++){
     let [x,y]=ray(.19+n*.12)
     if(side<0){
      fibre(t=>[x+38*S(t*2.35),y+18*t+13*S(t*4.1),1-.76*t],5,3,.78)
     }else line(x,y,x+27,y+38,2,2,.47)
    }
   }
   fibre(t=>[1600*t,mid(1600*t),1.4-.64*t],43,1,1.05,880)
   for(let k=0;k<8;k++)fibre(t=>[1600*t,mid(1600*t)+(k-3.5)*7*(1.4-.64*t)+3*S(t*14+k)],1.8,1,.26,880)
  }
 }
 if(type===8){
  // A tilted square face and smaller fractured halite crystals.
  function grain(cx,cy,a,t,p){
   zone(cx,cy,a*1.6,a*1.6,(x,y,i,X,Y)=>{
    let u=x*C(t)+y*S(t),v=-x*S(t)+y*C(t)
    let f=noise(X,Y,60)*11+noise(X,Y,8)*3,d=a-max(A(u),A(v))+f
    if(d< -18)return
    if(d>0)mask[i]=min(A(u),A(v))>a-24?3:d<16?2:1
    let layers=0
    for(let s of [0,14,24,44,55,79])layers+=(.62-.006*s)*gauss((d-s)/3.3)-.12*gauss((d-s-5)/2)
    let cloudy=.21+.28*noise(X,Y,101)+.16*noise(u+600,v+500,15)+.15*noise(X,Y,4)
    let salt=.14*gauss((u-v+f)/4)+.083*gauss((u+v+f)/7)
    depth[i]+=p*((d>0?cloudy+salt+.37*gauss((d-29)/34)+.18*gauss((d-68)/20):0)+layers)
   })
  }
  grain(800,600,263,-.223,1);grain(217,306,153,.22,.85);grain(1398,807,145,.31,.76)
  grain(1211,68,124,-.32,.68);grain(388,1052,127,.51,1);grain(749,1132,99,.13,.9)
  for(let j=0;j<320;j++){
   let x=R()*W,y=R()*H
   if(mask[(y|0)*W+(x|0)]===1)oval(x,y,1+7*R(),2+R()*3,-.24,0,(r,d)=>.22*gauss(d/2))
  }
 }
 if(type===9){
  // Shrimp antennal flagellum, annuli and setae.
  for(let j=-2;j<10;j++){
   let x=64+174*j,y=625-.235*(x-800),a=104-j*4
   for(let side of [-1,1])for(let q=0;q<4;q++){
    let len=95+R()*142, X=x+122+q*7,Y=y+side*(a-15)-32
    line(X,Y,X+len,Y+side*(148-q*26)-51,5.2-q*.58,3,.56,.05,side*16)
   }
   zone(x+87,y-20,152,163,(u,v,i,X,Y)=>{
    let dy=v+u*.235,dx=u-.19*dy+.00058*dy*dy
    let d=a+dx*.055-A(dy),w=87-A(dx)
    if(w<0||d< -8)return
    mask[i]=w<10?2:1
    let r=.23+.095*noise(X,Y,13)+.18*noise(X,Y,4)+.09*S(.43*dy+noise(X,Y,48))
    depth[i]+=(d>0?r+.24*gauss((d-13)/13)+.3*gauss(w/14):0)+.53*gauss(d/3)+.46*gauss((w-6)/2.3)+.32*gauss((w-22)/2)
   })
  }
  line(744,544,941,338,6,3,.87,.15,-24)
 }
 if(type===10){
  // Daphnia in side view, head to the left, dorsal side up.
  function shell(x,y,a,b,t,k,s){
   oval(x,y,a,b,t,k,(r,d,X,Y,dx,dy,i)=>{
    if(k===1&&d>0)mask[i]=1
    return (d>0?s+.15*noise(X,Y,14)+.13*noise(X,Y,3)+.31*hiPass(X,Y):0)+.39*gauss(d/2.5)+.18*gauss((d-9)/2)-.08*gauss((d+6)/3)
   },.005)
  }
  line(1040,737,1440,1017,37,8,.24,.02,3)
  shell(880,625,345,245,.49,1,.09)
  shell(554,454,178,141,-.51,7,.19)
  for(let j=0;j<4;j++)shell(811+j*65,492+j*26,44,49,.33,4,.17)
  fibre(t=>[532+507*t,530+245*t-77*S(3*t),.63+.32*S(3*t)],34,6,.47,350)
  for(let j=0;j<5;j++){
   let x=648+54*j,y=606+31*j
   line(x+42,y-52,x-43,y+68,18,5,.33,.32,37)
   for(let i=0;i<8;i++)line(x,y+i*5,x-58-i*4,y+38+i*5,1.8,5,.44)
  }
  line(639,467,444,679,29,2,.42,.55,-6)
  for(let k=0;k<2;k++){
   let x=444,y=679
   for(let j=0;j<3;j++){
    let X=x-(k?66:34),Y=y+(k?27:69)
    line(x,y,X,Y,13-j*2,2,.55,.72)
    for(let q=0;q<3;q++)line(X,Y,X-120+35*q,Y+15+37*q,2,2,.58)
    x=X;y=Y
   }
  }
  shell(487,424,49,46,.2,3,2.1)
  for(let j=0;j<19;j++)shell(487+32*C(j*2.4),424+31*S(j*2.4),11,10,0,3,.71)
 }
 if(type===11){
  // Paramecium with short cilia and two contractile vacuoles.
  for(let j=0;j<228;j++){
   let t=tau*j/228,x=800+424*C(t),y=600+201*S(t)-.21*(x-800)
   line(x,y,x+29*C(t)-9,y+33*S(t)-7,1.8,1,.51)
  }
  zone(800,600,480,280,(x,y,i,X,Y)=>{
   let d=(1-h(x/425,(y+x*.21)/202))*220
   if(d<-7)return
   if(d>0)mask[i]=3
   z[i]+=(d>0?.25+.21*noise(X,Y,20)+.23*noise(X,Y,5)+.26*hiPass(X,Y):0)+.5*gauss(d/2)+.18*gauss((d-10)/3)
  })
  for(let j=0;j<100;j++){
   let x=800+R()*703-340,y=600+R()*280-148
   if(mask[(y|0)*W+(x|0)]===3)oval(x,y,7+R()*14,8+R()*9,2,0,(r,d)=>.24*gauss(d/2))
  }
  for(let [x,y] of [[557,649],[1043,545]]){
   for(let j=0;j<8;j++)line(x,y,x+80*C(j*.79),y+80*S(j*.79),7,2,.14)
   oval(x,y,41,40,.5,2,(r,d,X,Y,dx,dy,i)=>d>0?.072-z[i]:.32*gauss(d/2))
  }
 }
 if(type===12){
  oval(795,612,395,147,-.28,4,(r,d,x,y)=>d>0?.35+.14*noise(x,y,8):.42*gauss(d/2))
  for(let j=0;j<74;j++){
   let x=800+(R()-.5)*672,y=612+(R()-.5)*203-(x-800)*.28
   if(mask[(y|0)*W+(x|0)])oval(x,y,12+R()*35,6+R()*7,-.3+R()*.41,1,(r,d,X,Y)=>d>0?.42+.28*noise(X,Y,5):.21*gauss(d/2))
  }
  fibre(t=>[1161+310*t,502-248*t-53*S(t*8)],2.8,2,.73,430)
  oval(1094,488,23,17,-.6,3,(r,d,x,y,u,v,i)=>d>0?1.12-z[i]:.18*gauss(d/2))
 }
 if(type===13){
  // Volvox colony with smaller daughter colonies.
  function colony(x,y,a,main){
   oval(x,y,a,a,.1,main?1:3,(r,d,X,Y)=>d>0?.065+.041*noise(X,Y,18)+.21*gauss(d/8):.24*gauss(d/2))
   let n=main?1400:135
   for(let j=0;j<n;j++){
    let t=j*2.39996,r=(a-4)*Q(1-(j/n)**2)
    oval(x+r*C(t),y+r*S(t),main?5.8:3.7,main?4.7:3.4,t,main?2:3,(f,d)=>.89*gauss(f))
   }
  }
  colony(800,600,352,true)
  for(let p of [[900,514,86],[636,670,77],[815,766,59],[994,706,56],[688,419,48]])colony(...p,false)
 }
 if(type===14){
  for(let off of [-430,0,430]){
   depth=off?fog:z
   zone(800,600+off,800,400,(x,y,i,X,Y)=>{
    let d=141-A(y+.18*x+noise(X,Y,80)*6)
    if(d< -9)return
    let divider=A(((X-.15*y+1100)%545)-272)
    let w=min(divider,d)
    mask[i]=w<10?1:3
    depth[i]+=(d>0?.09+.074*noise(X,Y,22):0)+.43*gauss(w/2.5)+.15*gauss((w-7)/2)
   })
   for(let j=-1;j<6;j++){
    let path=t=>{let u=j*330+t*330;return [u,600+off-.18*(u-800)+107*S(u*tau/330),.72+.35*A(C(u*tau/330))]}
    fibre(path,16,2,.73,360)
    for(let n=0;n<12;n++){let [x,y]=path(n/12);oval(x,y,7,6,0,2,(r,d)=>.47*gauss(r))}
   }
  }
 }

 // Additional specimens. The same geometry drives contrast and hit testing.
 function tissue(r,d,x,y){
  return (d>0?.16+noise(x,y,28)*.11+.13*noise(x,y,4)+.32*hiPass(x,y):0)+.46*gauss(d/3)+.19*gauss((d-9)/3)
 }
 if(type===15){
  for(let j=-4;j<=4;j++)for(let i=-5;i<=5;i++){
   let x=800+171*i+83*(j%2)+R()*31-15,y=600+155*j+R()*34-17
   if(h(x-846,y-580)<260||h(x-664,y-778)<104)continue
   oval(x,y,68+R()*13,64+R()*9,R()*tau,1,(r,d,x,y)=>d>0?.13+.58*gauss((r-.7)/.35)+.12*noise(x,y,4):.25*gauss(d/3),.017)
  }
  oval(846,580,139,138,0,2,tissue,.045)
  for(let [x,y,t] of [[789,529,.75],[829,627,-.75],[913,560,.3]])oval(x,y,47,63,t,2,(r,d,x,y)=>d>=0?1.19+.57*noise(x,y,6):.4*gauss(d/2),.07)
  for(let [x,y] of [[664,778],[695,802],[1072,340],[400,787],[1073,745]])oval(x,y,20,16,R()*3,3,(r,d,x,y)=>d>0?1.3+.8*noise(x,y,3):0,.12)
 }
 if(type===16){
  zone(800,600,800,600,(x,y,i,X,Y)=>{
   let a=X+49*S(Y/63)+12*C(X/32)+12*S(Y/16),b=Y+42*S(X/74)+17*C(X/25)
   let d=min(A((a+308)%308-154),A((b+229)%229-115))
   z[i]=.13+.44*gauss(d/4)+.19*gauss((d-8)/4)+.11*noise(X,Y,23)+.1*noise(X,Y,5);mask[i]=3
   let r=h(x/323,y/175)
   if(r<1.035){
    let gap=h(x/228,y/37)
    z[i]=.27+.11*noise(X,Y,7)+.62*gauss((1-r)*44)+.65*gauss((gap-1)*11)
    mask[i]=2
    if(gap<1){mask[i]=1;z[i]=1.06+.24*noise(X,Y,6)}
   }
  })
  for(let s of [-1,1])for(let j=0;j<20;j++){
   let x=(R()-.5)*507,y=(54+R()*80)*Q(1-(x/305)**2)
   oval(800+x,600+y*s,14,9,R()*tau,2,(r,d)=>d>0?.71:.1*gauss(d/3))
  }
 }
 if(type===17){
  for(let j of [-2,-1,0,1,2]){
   let cy=600+253*j,cx=770+92*(j%2)
   line(cx-547,cy,cx-308,cy,19,3,.75,.9)
   zone(cx,cy,408,170,(x,y,i,X,Y)=>{
    let t=(x+389)/769
    if(t<0||t>1)return
    let d=min(122*(1-(1-t)**4)+22*t-A(y),352+26*C(y*.094)-x)
    if(d<0)return
    let a=A((y+210+6*S(x/170)+y*(1-t)*.24)%19-9.5)
    z[i]=.35+.3*gauss(d/3)+.6*gauss(a/2.5)+.19*gauss((x%13)/2)+.18*noise(X,Y,10)
    mask[i]=a<3?2:1
   })
  }
 }
 if(type===18||type===21){
  zone(800,600,620,450,(x,y,i,X,Y)=>{
   let fish=type===18,r=fish?h(x/474,y/362):h(x/524,y/184)*(1+.26*A(x/524)*A(y/184))
   if(r>1.02)return
   let w=(1-r)*240
   z[i]=.12+.6*gauss(w/3)+.25*gauss((w-8)/2)+.13*noise(X,Y,8)+.09*noise(X,Y,48)
   if(fish){
    let a=angle(y,x),l=r*112+.6*S(a*5)+noise(X,Y,32)
    let ridge=A(S(l*.71)),spoke=A(S(a*6))
    mask[i]=r<.139?1:spoke<.065&&r>.22?3:2
    z[i]+=r<.14?.27*hiPass(X,Y):.34*gauss(ridge/.4)+.58*gauss(spoke/.043)
   }else{
    let b=A(S((x+.036*y*y/56)*.164)),sl=A(y-6*S(x/138))
    mask[i]=r>.89?1:sl<11?3:2
    z[i]+=(r<.9&&sl>19?.5*gauss(b/.48)*(.78+.18*C(y*.7)):0)+.67*gauss(sl/4)+.26*gauss((sl-10)/3)
   }
  })
 }
 if(type===19){
  for(let [cx,cy,a] of [[138,160,197],[1410,962,168],[1487,124,134],[168,1016,180],[800,600,256]]){
   oval(cx,cy,a,a,0,1,(r,d,X,Y)=>tissue(r,d,X,Y)+(d>0?.38+.52*hiPass(X,Y)+.26*noise(X,Y,13):0)+.44*gauss((d-16)/8))
   for(let j=0;j<31;j++){
    let t=j*tau/31
    line(cx+.959*a*C(t),cy+.959*a*S(t),cx+1.205*a*C(t),cy+1.205*a*S(t),a*.056,2,.75,.065)
   }
   for(let j=1;j<80;j++){
    let r=.86*a*Q(j/80),x=cx+r*S(j*2.4),y=cy+r*C(j*2.4)
    oval(x,y,8,9,.4,2,(r,d)=>.65*gauss(d/4))
   }
   oval(cx+.51*a,cy+.18*a,a*.105,a*.22,-.28,3,(r,d,X,Y,u,v,i)=>{if(d>0)z[i]=.125;return .84*gauss(d/4)})
  }
 }
 if(type===20){
  for(let j=0;j<8;j++){
   let a=(j-3.5)*.49
   fibre(t=>[765+S(a)*(40+445*t)+26*S(9*t+j),462-C(a)*(50+304*t)+35*S(j+5*t),1-.76*t],14,1,.65,375)
  }
  fibre(t=>[765+102*t+23*S(t*7),435+513*t,1-.56*t+.09*S(t*17)],73,2,.41,260)
  oval(882,950,78,32,.08,3,tissue)
 }
 if(type===22){
  fibre(t=>[805+36*S(t*3),702+206*t,1-.6*t],63,3,.35,192)
  for(let s of [-1,1])line(810,898,810+57*s,1002,17,3,.6,.1,10)
  oval(800,600,161,231,-.13,2,tissue,.044)
  for(let j=0;j<45;j++)oval(800+R()*164-82,530+R()*173,8+R()*24,8+R()*27,R()*4,2,(r,d)=>.21*gauss(d/3)+.14*gauss(r*2))
  for(let s of [-1,1]){
   let x=790+s*94
   oval(x,379,102,58,.28*s,1,tissue)
   for(let j=0;j<55;j++){
    let a=j/54*3.1+3.16
    line(x+100*C(a),380+54*S(a),x+133*C(a)+11,380+111*S(a),2,1,.55,.3)
   }
  }
 }
 if(type===23){
  oval(800,600,608,176,-.157,2,tissue)
  for(let j=-1;j<=1;j++)line(289,682,1271,525+95*j,6,1,.82,.6,64*j)
  for(let j=0;j<=138;j++){
   let t=.18+2.81*j/138,x=800+603*C(t)+28*S(t),y=600-95*C(t)+174*S(t)
   line(x,y,x+47*C(t)+22,y+76*S(t),4,3,.72,.24)
  }
 }
 if(type===24){
  zone(800,600,800,422,(x,y,i,X,Y)=>{
   y+=.16*x+9*S(x/220)
   let d=141-A(y)+noise(X,Y,35)*5
   if(d<0)return
   mask[i]=d<23?1:A(y)<27+noise(X,Y,32)*13?3:2
   z[i]=.55+noise(X,Y,18)*.14+noise(X,Y,4)*.21+.22*S(y*1.6+x*.009)**4+.6*gauss(d/5)
   if(mask[i]===3)z[i]+=.58+.66*noise(X,Y,10)
   if(mask[i]===1)z[i]+=.67*gauss(S((x+.46*d+3*noise(X,Y,9))*.081)/.27)
  })
 }

 depth=z;specks(580)
 function blur(field,n,count=3){
  let a=field,b=new Float32Array(N)
  for(let k=0;k<count;k++)for(let dim of [1,W]){
   let L=dim===1?W:H
   for(let row=0;row<N/L;row++){
    let i=dim===1?row*W:row,w=0
    for(let u=-n;u<=n;u++)w+=a[i+dim*max(0,u)]
    for(let u=0;u<L;u++){
     b[i+dim*u]=w/(2*n+1)
     w+=a[i+dim*min(L-1,u+n+1)]-a[i+dim*max(0,u-n)]
    }
   }
   ;[a,b]=[b,a]
  }
  return a
 }
 const F=blur(fog,5),Z=blur(z,type===2?2:1,2),D=blur(new Float32Array(Z),4)
 let out=new Uint8ClampedArray(N*3)
 let tint=[[222,235,240],[234,236,205],[244,237,233],[239,237,218],[235,236,227],[237,235,214],[251,234,189],[243,239,220],[255,242,238],[242,236,215],[233,237,221],[226,236,225],[239,242,217],[236,242,224],[247,246,214]][type]||[241,240,229]
 for(let i=0;i<N;i++){
  let x=i%W,y=i/W|0,l=((x-805)**2+(y-573)**2)/970000
  let v=1.046-.135*l-.13*l**3+.061*noise(x,y,532)+.025*noise(x,y,34)+.014*noise(x,y,4)
  let grain=(R()+R()-1)*8
  for(let j=0;j<3;j++){
   let p=i+(1-j),k=Z[p]*1.17-D[p]*.17+F[p]
   if(type===15&&mask[i]>1)k*=[2.6,.89,.54][j]
   if(type===12 && mask[i]===3)k*=[.21,2.4,1.5][j]
   out[3*i+j]=v*(tint[j]-14)*E(-k*filters[type][j])+14+grain+(R()-.5)*3
  }
 }
 fs.writeFileSync('generated/'+type+'.ppm',Buffer.concat([Buffer.from('P6\n1600 1200\n255\n'),Buffer.from(out)]))
 const hit=Buffer.alloc(400*300)
 for(let i=0;i<hit.length;i++)hit[i]=mask[(i/400|0)*W*4+i%400*4]
 fs.writeFileSync('generated/'+type+'.mask',hit)
}
fs.mkdirSync('generated',{recursive:true})
for(let t=0;t<sets.length;t++)generate(t)
