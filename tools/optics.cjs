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
 ['nuc','mem','cyto'],['wall','chl','vac'],['rod','chain','cluster'],['hair','wall','tissue'],['bud','parent','wall'],['pseudo','food','cyto']
]
const filters=[[1,.55,.18],[.56,.36,1.08],[.65,1,.46],[.55,.59,.78],[.73,.69,.64],[.58,.57,.64]]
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
 let tint=[[222,235,240],[234,236,205],[244,237,233],[239,237,218],[235,236,227],[237,235,214]][type]
 for(let i=0;i<N;i++){
  let x=i%W,y=i/W|0,l=((x-805)**2+(y-573)**2)/970000
  let v=1.046-.135*l-.13*l**3+.061*noise(x,y,532)+.025*noise(x,y,34)+.014*noise(x,y,4)
  let grain=(R()+R()-1)*8
  for(let j=0;j<3;j++){
   let p=i+(1-j),k=Z[p]*1.17-D[p]*.17+F[p]
   out[3*i+j]=v*(tint[j]-14)*E(-k*filters[type][j])+14+grain+(R()-.5)*3
  }
 }
 fs.writeFileSync('generated/'+type+'.ppm',Buffer.concat([Buffer.from('P6\n1600 1200\n255\n'),Buffer.from(out)]))
 const hit=Buffer.alloc(400*300)
 for(let i=0;i<hit.length;i++)hit[i]=mask[(i/400|0)*W*4+i%400*4]
 fs.writeFileSync('generated/'+type+'.mask',hit)
}
fs.mkdirSync('generated',{recursive:true})
for(let t=0;t<6;t++)generate(t)
