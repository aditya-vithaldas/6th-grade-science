// Stable indices keep saved lessons and old links working even when the menu changes.
const specimenOrder=[6,7,8,9,10,0,1,2,3,4,5,11,12,13,14]
const slugs=['cheek','leaf','bacteria','root','yeast','amoeba','onion','feather','salt','shrimp','daphnia','paramecium','euglena','volvox','spirogyra']
const coreParts=new Set('nuc cyto mit rib mem wall vac chl'.split(' '))
Object.assign(parts,{
 barb:['Barb','Supports a row of smaller branches','Find the broad support running across the field.','A feather has a central shaft with barbs branching off it. This barb is like the main stem of a tiny fern.'],
 barbule:['Barbule','Connects a barb to its neighbors','Trace a fine branch growing from the broad support.','Each barb carries smaller branches called barbules. They help neighboring barbs fit together into a smooth sheet.'],
 hook:['Hooklet','Catches a nearby barbule','Look for a tiny curved tip on a fine branch.','These hooks catch barbules on the next barb like the hooks on a backpack fastener. A bird can zip a gap closed by grooming its feathers.'],
 face:['Crystal face','A flat surface of the crystal','Look for a wide, flat area.','A face is a flat side. Sodium and chloride ions repeat in a regular pattern that can give a salt crystal six square faces.'],
 edge:['Edge','The line where two faces meet','Follow a straight boundary between corners.','An edge runs between two corners, like the fold between two sides of a box. A perfect cube has twelve edges.'],
 corner:['Corner','A point where three edges meet','Look for the point at the end of two visible lines.','A cube has eight corners. It looks square from directly above because the lower four corners hide behind the upper ones.'],
 segment:['Segment','Forms one link of the antenna','Find a section between two narrow bands.','Each segment has a firm outer covering. Together these sections make a long feeler that can bend at many points.'],
 joint:['Joint','Lets adjoining segments bend','Look for a narrow band between two sections.','The flexible connection works like a hinge. Small bends at many joints let a shrimp sweep its antenna through the water.'],
 seta:['Sensory bristle','Helps detect movement in water','Look for a fine strand projecting from the surface.','A bristle like this is called a seta. Moving water can bend sensory setae, giving a shrimp clues about nearby movement.'],
 shell:['Carapace','Covers and protects the trunk','Trace the broad, curved outer covering.','The carapace is a protective shell around the trunk. It is so transparent that you can often see the animal’s organs through it.'],
 paddle:['Swimming antenna','Pushes water to move the animal','Find a branched arm extending from the head.','A water flea beats two large antennae like oars. Each stroke makes it jump forward, which explains the name water flea.'],
 eye:['Compound eye','Detects light and movement','Look for a dark round spot in the head.','Many small light sensors work together in one compound eye. The dark dot belongs to a whole animal made of many cells.'],
 cilia:['Cilia','Beat together to move the cell','Look for a fringe along the outside.','Thousands of tiny hairs beat in waves like a team of rowers. They move the cell and sweep food toward its mouth.'],
 whip:['Flagellum','Pulls the cell through water','Look for one long thread extending from the front.','A wave travels along this flexible thread. The moving thread pulls Euglena through the water like a swimmer’s arm.'],
 spot:['Eyespot','Shades a light sensor to help find light','Find a small patch near the base of the long thread.','As Euglena turns, this patch shades its light sensor from one side. The changing signal helps the cell steer toward useful light.'],
 matrix:['Jelly layer','Holds the colony together','Look in the spaces between the surface cells.','A clear jelly holds the cells in a hollow ball. Think of pieces of fruit suspended in jelly.'],
 member:['Surface cell','Helps the colony swim and make sugars','Find one tiny green dot on the outer sphere.','Each green dot is a cell. It uses sunlight to make sugars and beats two tiny flagella in time with its neighbors.'],
 daughter:['Daughter colony','Grows inside the parent into a new colony','Look for a smaller sphere made of many dots.','A smaller group of cells forms a ball inside the larger one. It can later break free and swim on its own.']
})
parts.mit[0]='Mitochondria'
parts.mit[1]='Release energy from food to make ATP'
const comparisons=[
 ['Onion cells','Onion bulb skin','Iodine stain','wall nuc vac','chl mit',
 {wall:[754,738,550,922],nuc:[602,486,420,290],vac:[906,598,1190,480]},
 'The bulb stores food underground. Its clear skin cells usually lack chloroplasts. Compare them with green leaf cells.',
 'Onionepidermis400x2.jpg','Onion skin cell','wall mem nuc vac cyto mit rib'],
 ['Feather barb','Chicken feather barb','Feather fragment','barb barbule hook','seta cilia',
 {barb:[758,678,404,550],barbule:[574,866,875,975],hook:[882,466,1170,291]},
 'A feather is made of keratin, the same tough material found in fingernails. Look for branches growing from branches.',
 'Feather,_distal_barbules_with_hooks.jpg'],
 ['Himalayan salt','Himalayan pink salt','Nonliving crystal','face edge corner','wall nuc',
 {face:[798,598,389,490],edge:[1054,542,1240,754],corner:[990,298,1240,295]},
 'Salt crystals can grow as more ions join them. They have no cells, do not eat and are not alive.',
 'Salt_crystals_under_the_microscope.jpg','Salt crystal'],
 ['Shrimp antenna','Shrimp antenna','Sensory appendage','segment joint seta','barbule cilia',
 {segment:[654,654,479,920],joint:[946,618,1169,817],seta:[838,422,660,270]},
 'A shrimp sweeps its long antennae around to sense its surroundings. Compare the bristles here with the branches on a feather.',
 'Palaemonetes_antennarius.jpg'],
 ['Water flea','Water flea (Daphnia)','Freshwater crustacean','shell paddle eye egg leg gut','spot whip',
 {shell:[1066,602,1262,515],paddle:[490,614,370,834],eye:[486,422,325,307],
 egg:[938,546,1044,295],leg:[766,714,799,928],gut:[702,538,672,284]},
 'A water flea is a tiny relative of shrimp. Even though it fits under a microscope, it has many cells and organs.',
 'Daphnia_magna1-SEM_microphotograph.jpg'],
 ['Paramecium','Paramecium','Single pond cell','cilia pump cyto','whip chl',
 {cilia:[822,390,630,278],pump:[558,650,384,840],cyto:[938,674,1175,846]},
 'One cell does all the swimming, feeding and water control that this organism needs.',
 'Paramecium_caudatum_(Light_Microscope).jpg'],
 ['Euglena','Euglena','Single pond cell','chl whip spot','cilia eye',
 {chl:[666,622,522,920],whip:[1250,390,1040,274],spot:[1094,486,1268,680]},
 'This single cell can swim and use sunlight to make sugar. Look for features it shares with a leaf.',
 'Euglena.gracilis.jpg'],
 ['Volvox','Volvox','Green algal colony','matrix member daughter','nuc vac',
 {matrix:[786,618,1192,776],member:[846,326,1132,285],daughter:[634,670,369,868]},
 'Compare the tiny green cells on the surface with the smaller colonies growing inside the sphere.',
 'Volvox_daughter_colony.jpg'],
 ['Spirogyra','Spirogyra','Filament of green algae','wall chl vac','cilia whip',
 {wall:[802,506,616,282],chl:[534,590,416,881],vac:[1018,502,1193,768]},
 'A chain of cells makes a thread. Try tracing the green spiral inside a single cell, then find the cross wall where the next cell starts.',
 'Microscopic_image_of_spirogyra.jpg']
]
for(const row of comparisons){
 slides.push(row.slice(0,7))
 cells.push([row[8]||row[1],row[9]||row[3],row[6]])
 references.push(row[7])
}
findings[6]={nuc:'The darker oval is the nucleus. It holds most of the DNA. The large vacuole often pushes it toward one side.',vac:'The pale area is where the permanent vacuole sits. It holds watery cell sap, like a filled water balloon pressing against the cell wall.',wall:'The firm walls form the lines between cells, like bricks in a wall. The thin membrane lies just inside and is hard to see separately.'}
findings[11]={pump:'Water enters this freshwater cell through its membrane. Each clear sac collects the extra water and pumps it out, like a pump in a boat.',cyto:'The grainy filling inside the fringe is cytoplasm. Food pockets move through it as the cell digests its meal.'}
findings[12]={chl:'These green bodies capture light energy to make sugars, just like the chloroplasts of a leaf.'}
findings[14]={chl:'A long chloroplast coils like a ribbon around the inside of each cell. It captures light energy to make sugars.',wall:'Look for a cross wall dividing the thread into cells. Each cell has a firm wall that supports it.',vac:'A large vacuole full of cell sap occupies most of the middle. It pushes the cytoplasm and green ribbon toward the edges.'}
const customHints={11:{pump:'Look for one of the round, clear pockets inside the cell.'},12:{chl:'Look for many small green patches inside the swimmer.'},14:{chl:'Find the green ribbon twisting along the thread.',vac:'Look for the clear space inside the coil.'}}

// Additional regions can be inspected without adding more letters to a small screen.
const inspectOnly={10:['head','spine'],12:['cyto']}
parts.egg=['Egg','Develops into a young water flea','Look for a row of round shapes just inside the back.','This female carries eggs in a space under her shell called the brood chamber. The young develop there until they can swim away.']
parts.leg=['Feeding leg','Sweeps tiny food particles toward the mouth','Find the row of combs underneath the curved tube.','These legs beat to move water past the body. Tiny bristles catch food like a kitchen strainer catching grains of rice.']
parts.gut=['Gut','Digests food and absorbs nutrients','Trace the tube from the head through the body.','The gut is a curved tube where food is broken down and nutrients are taken up. Food inside can make the tube easier to see.']
parts.spine=['Tail spine','Helps protect against some predators','Look for the pointed end of the shell.','The narrow spine sticking out of the shell can make it harder for a predator to swallow the water flea.']
parts.head=['Head','Holds the eye and antennae','Find the smaller rounded region.','The head carries the eye and the antennae. They help the water flea sense its surroundings and swim.']
const extraCoords=[
 {nuc:[-1.18,-.34],mem:[-.62,-.91],mit:[.63,-.9],rib:[1.19,.25],wall:[-1.18,.68],vac:[.41,.91],cyto:[-.42,.9]},
 {barb:[-1.12,-.17],barbule:[.38,.88],hook:[.91,-.8]},
 {face:[-.98,-.28],corner:[.95,-.84],edge:[1.04,.38]},
 {segment:[-.8,.84],joint:[.51,.85],seta:[.27,-.88]},
 {shell:[1.14,.11],paddle:[-.52,.81],eye:[-1.12,-.77],egg:[.58,-.87],leg:[.39,.917],gut:[-.14,-.94]},
 {cilia:[-.47,-.91],cyto:[1.12,.53],pump:[-.83,.84]},
 {chl:[-.78,.8],whip:[.77,-.88],spot:[.95,.36]},
 {matrix:[.93,.48],member:[-.61,-.89],daughter:[-1.03,.37]},
 {wall:[-.29,-.86],chl:[-.61,.84],vac:[.72,.72]}
]
// Descriptive colors are paired with swatches so color is never the only cue.
const slideColors=[
 ['Navy','Blue','Pale blue'],['Olive','Green','Pale green'],['Purple','Purple','Purple'],
 ['Tan','Brown','Cream'],['Pale gray','Pearl','Gray'],['Pale gray','Gray','Pearl'],
 ['Amber','Brown','Cream'],['Brown','Tan','Brown'],['Blush','Rose','Rose'],
 ['Tan','Brown','Brown'],['Cream','Tan','Black','Tan','Tan','Brown'],['Gray','Pearl','Pale gray'],
 ['Green','Olive','Red'],['Pale green','Green','Dark green'],['Pale green','Green','Cream']
]
const swatches={Lime:'92db60',Navy:'263776',Blue:'5080b8','Pale blue':'c3def2',Olive:'70923f',Green:'569944','Pale green':'d1e6b5',Purple:'9763d4',Tan:'c5a577',Brown:'795335',Cream:'f6e8bc','Pale gray':'cacec8',Pearl:'f3f5ef',Gray:'959e9f',Amber:'d5a255',Blush:'f5c5b9',Rose:'bf7665',Black:'282018',Red:'ce462c','Dark green':'347638',Orange:'ea782e',Turquoise:'24bdb9',Gold:'f8b42d','Sky blue':'80d3f3',Pink:'fa8b86',Teal:'47af92',Peach:'ffce9d',Mint:'9ff2e1',Aqua:'57ccc8',Ochre:'b98a53',Rust:'913f36'}
const modelColors={
 nuc:'Purple',mit:'Orange',rib:'Navy',er:'Blue',gol:'Turquoise',lys:'Gold',chl:'Green',vac:'Sky blue',pump:'Sky blue',
 mem:['Pink','Teal','Turquoise','Teal','Orange','Blue','Brown'],
 wall:['','Lime','Aqua','Lime','Gold','','Amber'],cyto:['Peach','Pale green','Mint','Pale green','Cream','Pale blue','Cream'],
 hair:'Pale green',bud:'Gold',dna:'Purple',tail:'Teal',plasmid:'Rose'
}
const comparisonColors=[['Brown','Tan','Brown'],['Blush','Rose','Rust'],['Tan','Brown','Brown'],['Cream','Ochre','Black','Gold','Tan','Brown'],['Teal','Sky blue','Mint'],['Green','Olive','Red'],['Pale green','Dark green','Green'],['Pale green','Green','Sky blue']]
function colorName(k){
 const j=slides[type][3].split(' ').indexOf(k)
 if(j<0&&inspectOnly[type]?.includes(k))return {head:'Cream',spine:'Tan',cyto:'Pale green'}[k]
 if(scope)return slideColors[type][j]
 if(type>=7)return comparisonColors[type-7][j]
 const val=modelColors[k]
 return Array.isArray(val)?val[type]:val
}
function colorKey(k){
 const name=colorName(k)
 return name?'<span class="color"><i style="background:#'+swatches[name]+'"></i>'+name+'</span>':''
}
