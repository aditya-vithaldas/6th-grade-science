const references=["Human_Cheek_Cells_(Methylene_Blue_Stain).jpg","Turgid_Elodea_Cells_under_400X_Magnification.jpg","Gram_stain_01.jpg","Tomato_root_hairs.jpg","Saccharomyces_cerevisiae_100x_phase-contrast_microscopy2.jpg","Amoeba_proteus_with_many_pseudopodia.jpg"]
const slides=[
 ['Cheek cells','Human cheek cells','Methylene blue stain','nuc mem cyto','wall mit',
 {nuc:[775,575,505,318],mem:[1104,472,1300,326],cyto:[680,716,527,900]},
 'These flat cells form a protective lining inside your mouth. The blue stain makes some features stand out.'],
 ['Leaf cells','Elodea leaf','Freshwater plant','wall chl vac','mem nuc',
 {wall:[425,550,243,449],chl:[710,445,615,261],vac:[852,590,1155,800]},
 'Compare several neighboring cells. Is there a pattern in the way the green bodies are arranged?'],
 ['Bacteria','Bacterial shapes','Stained mixed sample','rod chain cluster','spiral pair',
 {rod:[644,501,423,324],chain:[988,552,1227,390],cluster:[767,765,659,953]},
 'A light microscope reveals shapes and groupings. Shape alone cannot tell you the exact species. The 3D view shows one example of a rod.'],
 ['Root hairs','Root epidermis','Young plant root','hair wall tissue','chl nuc',
 {hair:[1030,630,1179,437],wall:[364,576,530,350],tissue:[422,600,597,819]},
 'Each hair is an extension of a single surface cell. A long, narrow shape gives the plant more contact with soil.'],
 ['Yeast','Budding yeast','Unstained cells','bud parent wall','nuc mit',
 {bud:[885,495,1090,317],parent:[739,635,475,545],wall:[796,731,1030,902]},
 'The small cell attached to a larger one is a sign that this yeast is reproducing.'],
 ['Amoeba','Freshwater amoeba','Pond water','pseudo food cyto','nuc wall',
 {pseudo:[1110,630,1334,520],food:[884,680,1062,893],cyto:[734,620,455,443]},
 'An amoeba is one cell. It can change shape to move and surround food.']
]
const extras={
 rod:['Bacillus','A long, straight cell','Look for a shape longer than it is wide.','A bacillus is a rod-shaped cell. Here you can see its outline, but you cannot pick out the DNA inside it.'],
 chain:['Chain of cocci','Round cells lined up end to end','Look for a row of separate little cells.','Cocci are round bacteria. When cells divide and stay attached in a row, they make a chain like beads on a string.'],
 cluster:['Cluster of cocci','Round cells in a bunch','Look for many small cells with neighbors on several sides.','The cells are round and touch in several directions. The group looks a little like a bunch of grapes.'],
 spiral:['Spirillum','A single cell with a corkscrew shape'],
 pair:['Pair of cocci','Two round cells joined together'],
 tissue:['Epidermal cell','Forms a protective layer at the root surface','Look for one of the cells that make up the outside of the root.','A row of closely packed cells covers the root. Some epidermal cells form long hairs that help absorb water.'],
 parent:['Parent cell','Supplies material to a growing daughter cell','Compare the sizes of the two attached cells.','The larger yeast cell gives some of its contents and a copy of its DNA to its growing bud.'],
 pseudo:['Pseudopod','Extends to move or surround food','Look for a temporary arm reaching outward.','A pseudopod is a temporary extension. Cytoplasm flows into it, letting the amoeba creep forward or wrap around food.'],
 food:['Food vacuole','Holds food while it is digested','Look for an enclosed pocket with particles inside.','When the amoeba surrounds food, it traps it in a small pocket. Enzymes break the food down inside that pocket.']
}
const clues={
 nuc:'Look for the feature that takes up more stain than its surroundings.',
 cyto:'Look for the material filling the cell between its other structures.',
 mem:'Trace the place where the cell meets its surroundings.',
 chl:'Look for small bodies that appear repeatedly in neighboring cells.',
 wall:'Look at the firm boundary that helps the cell keep its shape.',
 vac:'Look for a region that appears mostly empty because it is filled with watery fluid.',
 hair:'Think about which shape would give a single cell more contact with the soil.',
 bud:'Look for a new cell that is still attached to an older one.'
}
const findings=[
 {nuc:'The dense oval took up more blue stain. That contrast helps you locate the nucleus, where the cell keeps most of its DNA.',mem:'The outline marks where the cell ends. The membrane controls what crosses that boundary. Its individual layers are too thin to see here.',cyto:'The pale, speckled area around the nucleus is cytoplasm. Many chemical reactions happen here, including the first steps in breaking down sugar.'},
 {chl:'The small green bodies contain chlorophyll. It traps light energy that helps the plant make sugars.',wall:'The line shared by neighboring cells marks their stiff walls. Those walls help the cells keep their shape. The membrane next to the wall is hard to distinguish.',vac:'The clear middle gives you a clue to the central vacuole’s location. It stores watery fluid and pushes the cytoplasm toward the edges. You cannot see its membrane here.'},
 {},{wall:'The line between neighboring root cells marks their walls. Like a frame, a cell wall helps each cell keep its shape.'},
 {wall:'The rim marks the yeast cell’s outer boundary. Its wall supports the cell. The membrane just beneath it cannot be distinguished separately here.'},
 {cyto:'The grainy material inside the amoeba is cytoplasm. It flows as the amoeba moves, carrying cell structures and food pockets along with it.'}
]
function entry(k){
 const [label,role,hint,whyText]=scope&&extras[k]||parts[k]
 const name=k==='vac'&&[1,3,6,14].includes(type)?'Permanent vacuole':label
 return [name,role,customHints[type]?.[k]||(scope&&clues[k])||hint,findings[type]?.[k]||whyText]
}
function explanation(k){return scope||type>=11?entry(k)[3]:why(k)}
function shuffle(values){
 let a=values.slice()
 for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
let panX=0,panY=0,mag=1,originX=0,originY=0,slideImg,hitMap,markers=true
function specimen(i){
 let img=new Image()
 slideImg=img
 img.onload=()=>{if(slideImg===img&&scope)draw()}
 img.src='assets/'+i+'.jpg'
 hitMap=unpackMask(i)
}
function drawField(){
 let ratio=lo(devicePixelRatio||1,2)
 let w=canvas.width=Math.round(W*ratio),h=canvas.height=Math.round(H*ratio)
 mag=hi(W/1600,H/1200)*zoom
 // Fit the field while keeping the main structures in the viewing area.
 if(W/H<1.02)mag=lo(mag,W/1090*zoom)
 if(W/H>2.42)mag=lo(mag,H/670*zoom)
 let limX=hi(0,800*mag-W/2),limY=hi(0,600*mag-H/2)
 panX=clamp(panX,-limX,limX);panY=clamp(panY,-limY,limY)
 originX=W/2-800*mag+panX;originY=H/2-600*mag+panY
 if(slideImg.naturalWidth)ctx.drawImage(slideImg,originX*ratio,originY*ratio,1600*mag*ratio,1200*mag*ratio)
 return targetOrder.map(k=>{
  let [u,v,x,y]=slides[type][5][k]
  return {k,x:x*mag+originX,y:y*mag+originY,u:u*mag+originX,v:v*mag+originY}
 })
}
function scopeTarget(x,y){
 let u=(x-originX)/mag,v=(y-originY)/mag
 if(u<0||u>=1600||v<0||v>=1200)return ''
 let options=slides[type][3].split(' ').concat(inspectOnly[type]||[])
 let at=(x,y)=>x>=0&&y>=0&&x<1600&&y<1200?options[hitMap.charCodeAt((y>>2)*400+(x>>2))-1]:null
 let key=at(u,v)
 // A few screen pixels of tolerance for hairline structures and small cells.
 for(let r=1;r<=lo(18,6/mag);r+=2)for(let j=0;j<12;j++){
  let near=at(u+r*C(j*tau/12),v+r*S(j*tau/12))
  if(near===chosen||(!chosen&&!key&&near))return near
 }
 return key||''
}
