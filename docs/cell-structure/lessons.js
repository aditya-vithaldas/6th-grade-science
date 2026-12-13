const cells=[
 ['Animal cell','nuc mem cyto mit rib er gol lys','A cheek cell helps line your mouth. Like this model, it has a flexible membrane and no stiff cell wall.'],
 ['Plant cell','wall mem nuc chl vac mit cyto rib','This is a leaf cell. Its chloroplasts make sugar in sunlight. Its mitochondria help release energy from that sugar, even at night.'],
 ['Bacterium','mem wall dna rib cyto plasmid tail','This bacterium has DNA but no nucleus. Some bacteria have extra DNA rings or tails like the ones here.'],
 ['Root hair cell','hair wall mem nuc vac cyto mit rib','A root hair is part of one long plant cell. Underground, it absorbs water and minerals instead of collecting sunlight.'],
 ['Yeast cell','bud nuc wall mem mit vac rib cyto','Yeast is a single-celled fungus. As it feeds on sugar, it can release the carbon dioxide bubbles that make bread rise.'],
 ['Amoeba','pump nuc mem cyto mit rib er gol lys','A freshwater amoeba changes shape to wrap around food. Its contractile vacuole pumps away extra water.']
]
// Each record contains the label, function challenge, visual clue and explanation.
const parts={
 nuc:['Nucleus','Holds DNA inside a protective envelope','Find a large purple ball with a darker center.','The nucleus keeps most of the cell’s DNA safe. Think of a library that keeps the original recipes and sends out copies for making proteins.'],
 mem:['Cell membrane','Controls what enters and leaves','Look for a narrow rim around the filling. If there’s a wall, look just inside it.','Like a security gate, the membrane lets some substances cross more easily than others. Tiny protein gates help useful things like sugar get through.'],
 cyto:['Cytoplasm','Holds cell parts and hosts many reactions','Look for the jelly-like filling between the other structures.','The jelly-like fluid supports the parts inside. It’s a busy kitchen, too. The first steps of breaking down sugar happen here.'],
 mit:['Mitochondrion','Makes ATP using energy from food','Look for an orange bean with a folded line inside.','Like a charging station, a mitochondrion uses energy from food to make ATP. Your muscles spend ATP every time you jump.'],
 rib:['Ribosomes','Build proteins from amino acids','Find the cluster of tiny dark blue beads.','A ribosome reads a copied instruction and links amino acids like beads on a string. That chain folds into a protein.'],
 er:['Rough ER','Helps fold and move new proteins','Look for blue folds covered with tiny dots beside the nucleus.','The rough endoplasmic reticulum is like a factory line. Ribosomes on its surface make proteins that enter the folds for processing and transport.'],
 gol:['Golgi apparatus','Sorts and packages proteins for delivery','Look for stacked, curved turquoise ribbons.','The Golgi works like a post office. It changes, sorts and packs proteins into tiny bubbles for delivery to the right place.'],
 lys:['Lysosome','Breaks down waste and worn-out parts','Find a golden bubble with little yellow dots.','A lysosome uses enzymes like tiny scissors. They cut old cell parts into smaller pieces the cell can use again.'],
 wall:['Cell wall','Gives firm support and protection','Follow the thick outer layer beyond the thin membrane.','Like the frame of a tent, the wall holds the cell’s shape. It helps stop the cell from bursting as water enters.'],
 chl:['Chloroplast','Uses sunlight to make sugars','Find a green oval with stacks of green discs.','Chlorophyll catches light like a solar panel. The chloroplast uses that energy to turn water and carbon dioxide into sugars, releasing oxygen. That’s photosynthesis!'],
 vac:['Vacuole','Stores water and dissolved substances','Look for the large, light blue storage sac.','Think of a water reservoir. A vacuole holds water and dissolved materials. A full central vacuole presses against a plant’s cell wall and helps the plant stand tall.'],
 dna:['Nucleoid','Holds the main DNA without a nucleus','Find the tangled purple coil in the middle.','A bacterium keeps its main DNA in this region. Imagine an instruction book lying on a desk instead of locked inside a library.'],
 tail:['Flagellum','Spins to propel the bacterium','Follow the long, wavy tail outside the cell.','A tiny motor turns the flagellum like a boat’s propeller. It helps this bacterium swim toward food.'],
 plasmid:['Plasmid','Carries extra genes on a small DNA ring','Look for a separate pink loop.','A plasmid is like a bonus page of instructions. It carries extra genes, separate from the bacterium’s main DNA.'],
 hair:['Root hair','Adds surface area to absorb more water','Find the long, narrow extension on the right.','A long extension touches more of the soil, like fingers spreading out. More surface area helps the root take in water and minerals.'],
 bud:['Bud','Grows into a new yeast cell','Find a smaller round cell growing out of the side.','A bud is like a little balloon growing on the parent. It gets a copy of the DNA, grows and can eventually separate.'],
 pump:['Contractile vacuole','Pumps excess water out of the cell','Find the little blue sac near the bottom.','Fresh water keeps entering the amoeba. This sac fills and squeezes water back out, like a pump keeping a boat from flooding.']
}
function why(id){
 if(type===4&&id==='vac')return 'A yeast vacuole is a storage cupboard and recycling bin in one. It stores nutrients and helps break down worn-out materials.'
 if(type===2&&id==='mem')return 'This thin layer works like a gatekeeper just inside the wall. It helps the bacterium take in nutrients and move waste out.'
 return parts[id][3]
}
