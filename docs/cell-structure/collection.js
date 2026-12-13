// Additional slides share a narrated three-part tour with their rotating models.
// Each feature has a label, role, visual clue, colour, slide target and 3D pin.
const collection=[
 ['blood','Blood cells','Human blood smear','Stained sample','wall chl',[
  ['red','Red blood cell','Carries oxygen','Find a disc with a pale centre.','Pink',[502,582,322,377],[-1.07,-.77]],
  ['white','White blood cell','Defends the body against germs','Find a large cell with a dark, lobed nucleus.','Purple',[882,550,1101,318],[.65,-.87]],
  ['plate','Platelet','Helps seal a cut','Look for a speck much smaller than a cell.','Purple',[662,778,938,942],[-.54,.9]]]],
 ['stoma','Leaf pores','Leaf surface','Open stoma','hair eye',[
  ['pore','Pore','Lets gases pass through the leaf','Look between two curved cells.','Dark green',[798,598,513,833],[-.76,.46]],
  ['guard','Guard cell','Controls the size of the opening','Find one of the two curved cells.','Green',[878,506,1056,276],[-.34,-.9]],
  ['skin','Leaf skin cell','Forms a protective surface','Look for a larger cell around the opening.','Pale green',[1074,802,1269,657],[1.16,.54]]]],
 ['butterfly','Butterfly scales','Butterfly wing scales','Detached scales','barb joint',[
  ['blade','Scale blade','Forms a broad patch of colour','Find the flat area between the lines.','Amber',[698,642,760,912],[.4,.84]],
  ['ridge','Ridge','Can change how light reflects','Trace one fine raised line.','Brown',[974,534,1178,288],[.83,-.76]],
  ['stalk','Scale stalk','Anchors a scale to the wing','Look for the thin handle at the base.','Brown',[350,598,458,323],[-1.06,-.55]]]],
 ['fish','Fish scale','Fish scale','Growth pattern','nuc joint',[
  ['focusPt','Focus','Marks where the scale began growing','Find the centre of the curved lines.','Gold',[798,598,684,927],[-.28,.92]],
  ['rings','Growth ridges','Record growth in curved lines','Follow a ring around the oldest region.','Tan',[582,434,390,275],[-1.11,.48]],
  ['rays','Radial groove','Runs across ridges toward the edge','Look for a spoke crossing the curved lines.','Brown',[1066,602,1244,387],[1.14,-.38]]]],
 ['pollen','Sunflower pollen','Sunflower pollen','Single grain','cilia eye',[
  ['coat','Outer wall','Protects the grain in transit','Trace the rounded coat below the points.','Amber',[606,714,379,863],[-1.02,.31]],
  ['spike','Spine','Helps pollen cling to a visitor','Look for a pointed projection.','Ochre',[794,322,511,273],[.48,-.91]],
  ['aperture','Aperture','Lets a pollen tube grow out','Find a smooth opening among the bumps.','Cream',[930,646,1204,783],[1.05,.48]]]],
 ['hydra','Hydra','Freshwater hydra','Pond animal','hair barbule',[
  ['tentacle','Tentacle','Catches prey with stinging cells','Trace a flexible arm at the upper end.','Olive',[478,366,322,551],[-1.15,-.67]],
  ['column','Body column','Surrounds the digestive cavity','Find the thick tube below the arms.','Tan',[846,690,1179,544],[.97,.2]],
  ['base','Basal disc','Attaches the animal to a surface','Look for a flat pad at the bottom.','Tan',[882,950,571,914],[-.67,.848]]]],
 ['diatom','Diatom','Boat-shaped diatom','Silica shell','whip joint',[
  ['valve','Valve','Forms one half of a silica shell','Trace the rim of the boat shape.','Tan',[410,534,415,325],[-1.03,.72]],
  ['stripes','Pore rows','Allow substances to cross the shell','Look for fine stripes across the width.','Brown',[958,518,1138,281],[.83,-.76]],
  ['slit','Central slit','Helps the cell glide over surfaces','Look along the length of the shell.','Brown',[766,598,878,893],[-.38,.79]]]],
 ['rotifer','Rotifer','Freshwater rotifer','Pond animal','paddle barb',[
  ['crown','Crown','Sweeps food towards the mouth','Find the fringe at the head end.','Tan',[698,374,437,321],[-.96,-.73]],
  ['trunk','Trunk','Contains the digestive organs','Find the widest part of the body.','Cream',[798,602,1178,466],[.94,.09]],
  ['foot','Foot','Anchors the animal while it feeds','Find the narrow end with two tiny toes.','Tan',[826,834,503,904],[-.72,.84]]]],
 ['wing','Mosquito wing','Mosquito wing','Insect flight','mem cilia',[
  ['vein','Wing vein','Supports the surface during flight','Look for a strong line crossing the wing.','Brown',[614,630,376,421],[-.97,-.59]],
  ['sheet','Wing membrane','Pushes air as the wing beats','Look for a clear panel between two veins.','Pearl',[870,526,1037,273],[.34,-.86]],
  ['fringe','Wing fringe','Forms a border of narrow scales','Follow the row of tassels on the edge.','Brown',[898,778,1206,880],[.52,.83]]]],
 ['hair','Human hair','Human hair shaft','Thick hair with a central core','hair joint',[
  ['cuticle','Cuticle','Protects the outside of the hair','Trace the thin scaly outer coating.','Brown',[598,502,444,294],[-.84,-.71]],
  ['cortex','Cortex','Gives hair strength and colour','Find the broad layer around the core.','Tan',[906,662,750,923],[.04,.78]],
  ['medulla','Medulla','Forms a central core in some hairs','Trace the narrow band in the middle.','Brown',[1034,558,1183,326],[.93,-.62]]]]
]
for(const [slug,label,title,description,extrasList,features] of collection){
 const i=slides.length,field={},pin={},colors=[],ids=[]
 for(const [key,name,role,hint,color,point,anchor] of features){
  parts[key]=[name,role,hint,narration[slug][key][2]]
  field[key]=point;pin[key]=anchor;colors.push(color);ids.push(key)
 }
 const fact=narration[slug].intro[2]
 specimenOrder.push(i);slugs.push(slug)
 slides.push([label,title,description,ids.join(' '),extrasList,field,fact])
 cells.push([title,ids.join(' '),fact])
 slideColors.push(colors);comparisonColors.push(colors.slice());extraCoords.push(pin)
}
comparisonColors[19-7][2]='Brown'
comparisonColors[16-7][0]='Dark green'
comparisonColors[18-7][1]='Tan'
comparisonColors[20-7]=['Olive','Pale green','Olive']
comparisonColors[22-7]=['Brown','Tan','Tan']
