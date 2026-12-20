// The house as it stands today (from the photos, video and the hand-drawn plan).
import * as K from './kit.js';
const {THREE,HX,HD,L,SLAB,EXT,G,useRooms,buildWall,floors,slabHole,SLABM,HOLE,stairs,awning,rail,porchGrill,plinth,mumtyRoof,hbox,wbox,hp,M,TM,T,rep,rnd,Gp,B,Cy,put,onWall,ceilingFan,line,anchor,items,
 bed,cot,sofa,pchair,table,diwan,almirah,fridge,basin,lpg,bin,bucket,wc,geyser,acUnit,tube,frame,pic,suitcase,washer,sack,bottles,dresser,mirrorStand,mirror,loft,counter,stove,drum,tvSet,meter,trunk,clothesPile,memorial,stool,mandir,lampStand,floorMat,rack,sink,lamp,brickMat,grillMat,WOODL,TUBE,WARM,lantern}=K;

const LIME='#a9d43c',YEL='#f1b54c',SAL='#e8a083',PINK='#ee8e86',ROSE='#d5717b',PEACH='#f0c6a2',TILEW='#e9e5dc';
const P=(f,x,d)=>({x,d,y:f==='g'?0:L[f]}), S=(x,d,y)=>({x,d,y});

export const ROOMS_NOW=()=>[
 {f:0,id:'front',name:'Front room',sub:'guest sitting',r:[[0,0,4.25,4.0]],w:{def:LIME},seen:1},
 {f:0,id:'ver',name:'Verandah',r:[[4.25,0,9.8,4.0]],w:{def:LIME,n:YEL},fl:'#9c9a93',seen:1},
 {f:0,id:'store',name:'Store room',r:[[0,4.0,4.25,5.95]],w:{def:YEL},seen:1},
 {f:0,id:'bath0',name:'Bathroom',r:[[0,5.95,4.25,7.25]],w:{def:TILEW},seen:1},
 {f:0,id:'st0',name:'Staircase',r:[[0,7.25,4.25,9.4]],w:{def:SAL},seen:1,nolabel:1},
 {f:0,id:'hall',name:'Living hall',r:[[4.25,4.0,9.8,9.4]],w:{def:LIME,n:YEL},seen:1},
 {f:0,id:'bed2',name:'Bedroom 2',r:[[0,9.4,4.25,13.4]],w:{def:LIME,n:YEL}},
 {f:0,id:'bed1',name:'Bedroom 1',r:[[4.25,9.4,9.8,13.4]],w:{def:LIME,n:YEL},seen:1},
 {f:1,id:'bed3',name:'Bedroom 3',sub:'pink room',r:[[0,0,4.25,4.0]],w:{def:PINK},seen:1},
 {f:1,id:'pass',name:'Passage',sub:'to the balcony',r:[[4.25,0,5.25,4.0]],w:{def:PINK},seen:1},
 {f:1,id:'pooja',name:'Pooja room',r:[[5.25,0,9.8,4.0]],w:{def:'#f4cf78'}},
 {f:1,id:'kit',name:'Kitchen',r:[[0,4.0,4.25,7.25]],w:{def:PEACH}},
 {f:1,id:'uhall',name:'Hall',r:[[5.25,4.0,9.8,7.25]],w:{def:ROSE},seen:1},
 {f:1,id:'land',name:'Landing',r:[[4.25,4.0,5.25,9.4],[3.4,7.25,4.25,9.4]],w:{def:PEACH},seen:1,lp:[4.75,6.0]},
 {f:1,id:'st1',name:'Staircase',r:[[0,7.25,3.4,9.4]],w:{def:SAL},nofloor:1,nolabel:1,seen:1},
 {f:1,id:'bath1',name:'Bathroom',r:[[5.25,7.25,9.8,9.4]],w:{def:PEACH},seen:1},
 {f:1,id:'bed4',name:'Bedroom 4',r:[[0,9.4,4.25,13.4]],w:{def:PEACH}},
 {f:1,id:'bed5',name:'Bedroom 5',r:[[4.25,9.4,9.8,13.4]],w:{def:PINK}},
 {f:1,id:'balc',name:'Front balcony',r:[[0,-1.25,9.8,0]],w:{def:EXT},fl:'#a7a39a',seen:1},
 {f:2,id:'stT',name:'Stair cabin',r:[[0,7.17,3.65,9.48]],w:{def:'#dcc2a8',n:'#dcc2a8'},nofloor:1,nolabel:1,seen:1},
 {f:2,id:'terr',name:'Roof terrace',r:[[-0.25,-0.5,10.05,7.33],[-0.25,9.32,10.05,13.55],[-0.25,7.33,0.23,9.32],[3.4,7.33,10.05,9.32]],w:{def:'BRICK'},fl:'#b9b3a6',seen:1,lp:[6.5,4]},
];

const WALLS=[
 {f:0,a:'x',c:.115,s:.23,e:9.57,o:[{k:'win',at:3.0,w:1.4,g:'deco',cur:'#7b4a33',cs:1},{k:'open',at:6.98,w:5.16}]},
 {f:0,a:'x',c:13.285,s:.23,e:9.57,o:[{k:'win',at:2.1,w:1.2},{k:'win',at:6.4,w:1.2}]},
 {f:0,a:'d',c:.115,s:0,e:13.4,o:[{k:'vent',at:2.15,w:.8},{k:'win',at:5.0,w:.9},{k:'vent',at:6.6,w:.6},{k:'vent',at:8.3,w:.7,sill:2.2,h:.6},{k:'win',at:11.4,w:1}]},
 {f:0,a:'d',c:9.685,s:0,e:13.4,o:[{k:'grill',at:2.0,w:1.8,g:'bars'},{k:'vent',at:6.7,w:.9},{k:'win',at:11.4,w:1}]},
 {f:0,a:'d',c:4.25,s:.23,e:4.0,t:.15,o:[{k:'door',at:3.35,w:.8,side:-1,hinge:'s',open:70,fc:'#2c5a3c'}]},
 {f:0,a:'x',c:4.0,s:.23,e:9.57,o:[{k:'win',at:6.2,w:1.1,g:'deco',cur:'#7b4a33',cs:1},{k:'door',at:9.05,w:.9,side:1,hinge:'e',open:88}]},
 {f:0,a:'d',c:4.25,s:4.0,e:7.25,t:.15,o:[{k:'win',at:5.0,w:.45,g:'decob',fc:'#2f6e9f'},{k:'door',at:5.575,w:.55,side:-1,hinge:'e',open:60,fc:'#2f6e9f'},{k:'steel',at:6.6,w:.75}]},
 {f:0,a:'x',c:5.95,s:.23,e:4.25,t:.15},
 {f:0,a:'x',c:7.25,s:.23,e:4.25,t:.15},
 {f:0,a:'x',c:9.4,s:.23,e:9.57,t:.15,o:[{k:'curtain',at:3.825,w:.65,cc:'#7e5f8c',cs:-1},{k:'archdoor',at:4.9,w:.9,side:1,hinge:'s',open:80},{k:'win',at:8.7,w:.8,sill:.7,h:1.45,g:'decob',fc:'#2f6e9f',cur:'#a3283a',cs:-1}]},
 {f:0,a:'d',c:4.25,s:9.4,e:13.4,t:.15},
 {f:1,a:'x',c:.115,s:.23,e:9.57,o:[{k:'win',at:2.1,w:1.2,sill:.8,h:1.1,arch:1,cur:'#7a4b34',cs:1},{k:'door',at:4.75,w:.85,side:1,hinge:'s',open:75,lc:'#8a5a4a'},{k:'win',at:7.5,w:1.2,sill:.8,h:1.1,arch:1,cur:'#e07a2a',cs:1}]},
 {f:1,a:'x',c:13.285,s:.23,e:9.57,o:[{k:'win',at:2.1,w:1.2},{k:'win',at:7.0,w:1.2}]},
 {f:1,a:'d',c:.115,s:0,e:13.4,o:[{k:'win',at:1.9,w:1.0},{k:'win',at:5.6,w:1.0,g:'bars'},{k:'vent',at:8.3,w:.7,sill:2.15,h:.6},{k:'win',at:11.4,w:1}]},
 {f:1,a:'d',c:9.685,s:0,e:13.4,o:[{k:'win',at:1.9,w:1.0},{k:'win',at:5.6,w:1.2},{k:'vent',at:8.3,w:.6},{k:'win',at:11.4,w:1}]},
 {f:1,a:'d',c:4.25,s:.23,e:7.25,t:.115,o:[{k:'door',at:3.35,w:.75,side:-1,hinge:'e',open:80},{k:'win',at:5.1,w:.8,sill:1.0,h:.9,g:'bars'},{k:'door',at:6.65,w:.75,side:-1,hinge:'e',open:70}]},
 {f:1,a:'d',c:5.25,s:.23,e:4.0,t:.115,o:[{k:'door',at:3.35,w:.75,side:1,hinge:'e',open:80}]},
 {f:1,a:'x',c:4.0,s:.23,e:4.25,t:.15},
 {f:1,a:'x',c:4.0,s:5.25,e:9.57,t:.15},
 {f:1,a:'x',c:7.25,s:.23,e:4.25,t:.15},
 {f:1,a:'x',c:7.25,s:5.25,e:9.57,t:.15},
 {f:1,a:'d',c:5.25,s:7.25,e:9.4,t:.15,o:[{k:'steel',at:8.55,w:.75}]},
 {f:1,a:'x',c:9.4,s:.23,e:9.57,t:.15,o:[{k:'curtain',at:3.825,w:.65,cc:'#a8823a',cs:-1},{k:'curtain',at:4.75,w:.75,cc:'#8c1f33',cs:-1}]},
 {f:1,a:'d',c:4.25,s:9.4,e:13.4,t:.15},
 {f:2,a:'d',c:.115,s:7.17,e:9.48,h:2.45},
 {f:2,a:'d',c:3.535,s:7.17,e:9.48,h:2.45,o:[{k:'door',at:8.8,w:.75,side:1,hinge:'e',open:55,lc:'#6b4b33'}]},
 {f:2,a:'x',c:7.285,s:.23,e:3.42,h:2.45},
 {f:2,a:'x',c:9.365,s:.23,e:3.42,h:2.45},
];

export function buildNow(d){
 useRooms(d,ROOMS_NOW());
 plinth(4.25);
 slabHole(1,0,9.8,0,13.4,L[1]-SLAB,L[1],SLABM,HOLE);hbox(0,9.8,L[1]-SLAB,L[1],-1.25,0,SLABM,G(1));
 slabHole(2,-.25,10.05,-.5,13.55,L[2]-SLAB,L[2],SLABM,HOLE);
 floors();WALLS.forEach(w=>buildWall({...w}));stairs();
 awning(-.3,10.1,-1.25,L[1]-.12,-1.75,L[1]-.48,G(1));awning(-.45,10.25,-.5,L[2]-.12,-.98,L[2]-.46,G(2));
 rail(1,.08,-1.18,9.72,-1.18,L[1]);rail(1,.08,-1.18,.08,-.05,L[1]);rail(1,9.72,-1.18,9.72,-.05,L[1]);
 hbox(4.52,4.98,L[1],L[1]+1.2,-1.33,-1.03,M('#efe5d2'),G(1));hbox(4.6,4.9,L[1]+.55,L[1]+.95,-1.335,-1.33,M('#d9a93a'),G(1));
 rail(2,-.18,-.43,9.98,-.43,L[2]);rail(2,-.18,-.43,-.18,13.48,L[2]);rail(2,9.98,-.43,9.98,13.48,L[2]);rail(2,-.18,13.48,9.98,13.48,L[2],false);
 hbox(4.52,4.98,L[2],L[2]+1.25,-.58,-.28,M('#efe5d2'),G(2));
 for(const x of[.08,9.72])for(const [f,dd]of[[1,-1.18],[2,-.43]])hbox(x-.09,x+.09,L[f]+.55,L[f]+.75,dd-.152,dd-.15,M('#c8402e'),G(f));
 porchGrill(4.15);mumtyRoof();

 /* ground floor */
 put(bed(1.8,1.95,TM(T.patch)),0,1.21,2.15,90,'front','Double bed (blue patchwork cover)');
 put(sofa(1.9,TM(T.sofa)),0,3.15,.61,180,'front','3-seat sofa, brown floral, under the front window');
 put(memorial(),0,2.45,1.2,180,'front','Framed family photo with marigold garland');
 put(bottles(),0,3.75,1.55,0,'front','Packs of drinking-water bottles');put(sack(),0,3.25,1.7,20,'front','Rice sacks');put(sack(),0,3.7,2.1,-10);
 put(diwan(.7,1.4,M('#7b5a43')),0,2.65,3.55,90,'front','Wooden settee with folded clothes');put(clothesPile(),0,2.65,3.55,0,null,null,{y:.5});
 onWall(loft(2.4,.55),0,'front','n',1.45,2.1,'Concrete loft shelf',.55);onWall(frame(.42,.52),0,'front','n',.9,1.65,'Framed family photos');onWall(frame(.42,.52),0,'front','n',1.5,1.65);
 ceilingFan(0,'front',2.2,2.0);items('front','Ceiling fan','Door from the verandah','Grill-fronted porch on the road side');
 put(pchair('#5a4034',1),0,5.3,3.2,160,'ver','Brown plastic chairs');put(pchair('#5a4034',1),0,8.9,1.3,-100);onWall(meter(),0,'ver','n',4.95,1.45,'Electric meter board');
 items('ver','Open front under the balcony','Grilled opening to the side lane','Main door into the living hall');
 put(rack(1.6),0,.45,4.95,90,'store','Steel shelves with containers');put(sack(),0,1.3,4.4,0,'store','Grain sacks');put(sack(),0,1.85,4.4,10);put(trunk('#3e5f7a'),0,2.4,5.5,0,'store','Tin trunks');put(trunk('#7a3e3e'),0,2.4,5.5,0,null,null,{y:.5});put(drum('#3c7d5a',.28,.85),0,3.7,4.45,0,'store','Storage drum');
 put(wc(),0,.55,6.62,90,'bath0','Toilet');put(bucket('#2f8fd8'),0,1.6,6.85,0,'bath0','Bucket and mug');put(stool('#3a7bd5'),0,2.1,6.6,0);onWall(geyser(),0,'bath0','n',2.4,1.9,'Water heater',.36);
 put(sofa(1.9),0,9.19,6.5,-90,'hall','Wooden sofa set: 3-seater + 2 chairs');put(sofa(.82),0,8.05,8.95,0);put(sofa(.82),0,8.9,8.95,0);
 put(table(1.0,.55,.42,WOODL),0,8.0,6.5,90,'hall','Centre table');put(stool(WOODL),0,8.4,7.8,0);
 onWall(tvSet(),0,'hall','e',8.0,1.45,'Wall-mounted TV',.05);onWall(loft(.6,.25),0,'hall','e',8.0,1.25,null,.25);
 put(basin(),0,4.54,4.45,90,'hall','Wash basin with mirror');onWall(mirror(.45,.55),0,'hall','w',4.45,1.25,null,.03);
 put(lpg(),0,4.95,4.42,0,'hall','Spare gas cylinder');put(bin(),0,5.35,4.35,0,'hall','Steel bin');
 onWall(tube(),0,'hall','n',6.6,2.4,'Tube light',.04);ceilingFan(0,'hall',7.0,6.7);
 put(fridge(),0,4.65,12.84,0,'bed1','Fridge');put(bed(1.6,1.95,TM(T.pinkfl)),0,8.76,12.18,0,'bed1','Double bed, pink floral cover');
 onWall(acUnit(),0,'bed1','n',8.76,1.7,'Window AC',.3);onWall(loft(2.0,.55),0,'bed1','e',10.4,2.1,'Loft shelf',.55);
 put(cot(),0,7.4,9.95,90,'bed1','Folding cot');put(pchair('#4a3a33',1),0,5.9,10.4,120,'bed1','Plastic chair');onWall(tube(),0,'bed1','n',6.6,2.35,null,.04);ceilingFan(0,'bed1',7.0,11.3);
 put(bed(1.8,1.95,TM(T.orange)),0,2.1,12.18,0,'bed2','Double bed');put(almirah(.9,1.85,.5),0,.5,10.4,90,'bed2','Steel almirah');put(pchair('#5a4034',1),0,3.1,10.5,-150,'bed2','Plastic chair');onWall(loft(1.8,.5),0,'bed2','e',11.0,2.1,'Loft shelf',.5);ceilingFan(0,'bed2',2.1,11.3);

 /* first floor */
 put(almirah(.9,1.85,.55,TM(T.almirah),M('#f1ece7')),1,.75,3.65,0,'bed3','Almirah with floral doors');put(bed(1.5,1.95,TM(T.orange)),1,2.28,3.17,90,'bed3','Double bed, orange cover');
 put(cot(),1,2.14,.64,90,'bed3','Folding cot');put(mirrorStand(),1,.41,.75,90,'bed3','Dressing table with tall mirror');
 [['#1f8a8a',.42,.66],['#3a3f45',.4,.62],['#2a4fa0',.4,.6]].forEach(([c,w,h],i)=>put(suitcase(w,h,.26,c),1,.37,1.45+i*.45,90,i?null:'bed3',i?null:'Suitcases and travel bags'));
 onWall(loft(2.4,.5),1,'bed3','w',2.0,2.15,'Loft with suitcases',.5);ceilingFan(1,'bed3',2.1,2.0);
 {const fr=Gp();B(fr,.05,1.8,.75,0,0,0,'#5a5f63');B(fr,.02,1.7,.68,.03,.05,0,TM(T.woven));fr.children.forEach(c=>c.rotation.z=.12);put(fr,1,5.07,1.6,0,'pass','Folded cot leaning on the wall');}
 put(mandir(),1,7.55,3.62,0,'pooja','Wooden mandir with diya');onWall(pic(.36,.46,'#e0752e'),1,'pooja','n',6.5,1.5,'Framed pictures');onWall(pic(.36,.46,'#3f6fb3'),1,'pooja','n',8.6,1.5);
 put(floorMat(1.8,1.2,'#9a2b33'),1,7.55,2.4,0,'pooja','Floor mat');put(lampStand(),1,8.75,3.35,0,'pooja','Brass lamp stands');put(lampStand(),1,6.35,3.35,0);ceilingFan(1,'pooja',7.5,2.0);
 put(counter(2.4),1,.53,5.6,90,'kit','Cooking platform');put(counter(1.5),1,1.6,4.375,180);put(stove(),1,.53,5.0,90,null,null,{y:.82});put(sink(),1,.53,6.25,90,null,null,{y:.81});
 put(lpg(),1,2.65,4.3,0,'kit','Gas cylinder');put(drum('#c3c7ca',.25,.8),1,3.8,4.45,0,'kit','Steel water drum');put(bucket('#d43f5a'),1,3.2,4.35,0);put(rack(1.2),1,2.6,6.95,0,'kit','Steel rack with containers');
 put(diwan(.9,1.9,TM(T.patch)),1,9.12,5.55,0,'uhall','Diwan bed with patchwork sheet');put(pchair('#6b4a33'),1,8.1,4.6,60,'uhall','Wooden chair');
 put(dresser(),1,6.3,4.3,180,'uhall','Dark wooden cupboard');put(washer(),1,5.7,6.9,0,'uhall','Semi-automatic washing machine');
 put(drum('#f2c230',.28,.16),1,7.2,5.8,0,'uhall','Cooking basins and steel bowls');put(drum('#c3c7ca',.2,.12),1,7.75,6.2,0);ceilingFan(1,'uhall',7.5,5.6);
 put(basin(),1,4.96,7.7,-90,'land','Wash basin with mirror');put(mirror(.42,.52,'#e4c64a'),1,5.16,7.7,-90,null,null,{y:1.25});
 put(wc(),1,9.3,8.95,-90,'bath1','Toilet');put(bucket('#2f8fd8'),1,8.4,8.95,0,'bath1','Bucket');onWall(geyser(),1,'bath1','n',7.6,1.95,'Water heater',.36);
 put(almirah(.9,1.85,.55,TM(T.almirah),M('#f1ece7')),1,.52,10.35,90,'bed4','Almirah');put(bed(1.5,1.95,TM(T.redfl)),1,1.95,12.19,0,'bed4','Double bed');put(cot(),1,3.78,11.25,0,'bed4','Folding cot');put(mirrorStand(),1,3.75,12.95,0,'bed4','Dressing table');ceilingFan(1,'bed4',2.1,11.3);
 put(bed(1.6,1.95,TM(T.pinkfl)),1,8.76,12.18,0,'bed5','Double bed');onWall(acUnit(),1,'bed5','n',8.76,1.7,'Window AC',.3);put(almirah(.9,1.85,.5),1,4.6,12.3,90,'bed5','Steel almirah');put(cot(),1,6.4,10.6,90,'bed5','Folding cot');ceilingFan(1,'bed5',7.0,11.3);
 line(1,[5.3,6.35],[9.55,6.35],2.3,['#3b3f6b','#6c8f7a','#2a2a2a','#7b4b8a','#c9707a','#2f3a2f','#8a6e9e','#d8d2c4']);

 /* terrace: tanks on the roof slab */
 hbox(3.9,6.4,L[2],L[2]+.25,7.6,9.0,M('#cfc8bb'),G(2));
 put(drum('#f2f2ee',.56,1.25),2,4.6,8.3,0,'terr','Water tanks on the terrace');put(drum('#3fb4c4',.42,1.0),2,5.8,8.3,0);
 {const g=Gp();Cy(g,.03,.04,4.2,0,0,0,'#b08a52',6);const s=new THREE.Shape();s.moveTo(0,0);s.lineTo(.9,-.32);s.lineTo(0,-.62);const fl=new THREE.Mesh(new THREE.ShapeGeometry(s),M('#e2461f',{side:THREE.DoubleSide}));fl.position.set(.03,4.15,0);g.add(fl);put(g,2,4.1,.1,-20,'terr','Saffron flag on a bamboo pole');}
 {const g=Gp();Cy(g,.035,.045,3.4,0,0,0,'#a88655',6);put(g,2,7.7,.05,0);}
 line(2,[4.1,.1],[7.7,.05],2.0,['#1c2a4a','#1c2a4a','#2a6a5a','#c03050','#e9a0c0','#d8d2c4']);

 /* old cattle shed (plot coordinates) */
 const sh=G(0);
 const bw=(x0,d0,x1,d1,h,t=.2)=>{const len=Math.hypot(x1-x0,d1-d0);const me=new THREE.Mesh(K.BG(len,h,t),brickMat(len,h));me.position.set((x0+x1)/2,h/2,-(d0+d1)/2);me.rotation.y=Math.atan2(d1-d0,x1-x0);me.castShadow=me.receiveShadow=true;sh.add(me);};
 bw(4.0,18.4,6.0,18.4,2.1);wbox(6.0,8.4,.3,2.25,18.36,18.42,M('#5fcf3a',{roughness:.7}),sh);bw(8.3,18.4,8.3,21.77,2.25);
 bw(18.285,16.9,18.285,19.3,1.75,.23); // boundary wall behind the house (the house wall is the boundary further forward)
 {const me=new THREE.Mesh(K.BG(4.7,.04,4.0),[M('#4f86c6'),M('#4f86c6'),TM(rep(T.sheet,7,1)),M('#9bb4cf'),M('#4f86c6'),M('#4f86c6')]);me.position.set(6.2,2.42,-20.05);me.rotation.x=-.08;me.castShadow=me.receiveShadow=true;sh.add(me);}
 for(const x of[4.3,6.0,8.2])wbox(x-.05,x+.05,0,2.3,18.3,18.4,M('#6b5a4a'),sh);
 wbox(4.3,5.7,0,.5,20.6,21.5,M('#9a948a'),sh);wbox(6.2,7.9,0,.6,20.3,21.6,M('#d8c06a'),sh);

 /* night lights: bare bulbs and tube lights */
 const T2={col:TUBE,i:7};
 [['front',2.2,2.0],['ver',7.0,2.2],['store',2.0,5.0],['bath0',2.0,6.6],['hall',7.0,6.7],['bed1',7.0,11.3],['bed2',2.1,11.3]].forEach(([r,x,dd])=>anchor(0,r,x,L[0]+2.6,dd,T2));
 [['bed3',2.1,2.0],['pooja',7.5,2.0],['kit',2.1,5.6],['uhall',7.5,5.6],['land',4.75,7.0],['bath1',7.5,8.3],['bed4',2.1,11.3],['bed5',7.0,11.3],['pass',4.75,2.0]].forEach(([r,x,dd])=>anchor(1,r,x,L[1]+2.6,dd,T2));
 anchor(2,'terr',5.5,L[2]+2.2,8.0,{i:6,col:WARM});
 anchor(0,'ext',7.0,3.0,1.5,{i:6,col:WARM});
 const bulb=lantern(G(0),9.4,L[0]+2.3,3.7);
 d.EXT=[{p:hp(7.0,3.0,1.5),i:7},{p:new THREE.Vector3(20.7,4.6,.7),i:14,col:'#e8f0ff'},{p:hp(6.0,L[2]+1.8,5),i:4},{p:new THREE.Vector3(6.2,2.2,-19.2),i:4}];

 d.TRAIL=[
  {n:'At the gate',f:'g',x:7.4,d:-2.7,yaw:-12},
  {n:'Verandah',room:'ver',f:0,x:7.2,d:1.8,yaw:-60,via:[P('g',7.4,-2.4),P('g',7.4,-1.0),P(0,7.4,.1)]},
  {n:'Front room',room:'front',f:0,x:2.3,d:2.2,yaw:-90,via:[P(0,5.0,3.35),P(0,4.25,3.35),P(0,3.4,3.0)]},
  {n:'Living hall',room:'hall',f:0,x:6.8,d:6.4,yaw:20,via:[P(0,3.4,3.0),P(0,4.25,3.35),P(0,5.2,3.3),P(0,9.05,3.3),P(0,9.05,4.6)]},
  {n:'Store room',room:'store',f:0,x:2.6,d:4.9,yaw:-90,via:[P(0,5.0,5.575),P(0,4.25,5.575),P(0,3.6,5.3)]},
  {n:'Bathroom',room:'bath0',f:0,x:2.4,d:6.6,yaw:-90,via:[P(0,3.6,5.3),P(0,4.25,5.575),P(0,5.0,6.0),P(0,5.0,6.6),P(0,4.25,6.6),P(0,3.6,6.6)]},
  {n:'Bedroom 1',room:'bed1',f:0,x:7.0,d:11.0,yaw:20,via:[P(0,3.6,6.6),P(0,4.25,6.6),P(0,4.9,7.5),P(0,4.9,9.4),P(0,5.2,10.2)]},
  {n:'Bedroom 2',room:'bed2',f:0,x:2.4,d:11.0,yaw:-30,via:[P(0,5.2,10.2),P(0,4.9,9.4),P(0,4.6,8.9),P(0,3.825,8.9),P(0,3.825,9.4),P(0,3.4,10.1)]},
  {n:'Staircase',room:'st0',f:0,x:.85,d:8.33,y:L[0]+1.55,yaw:90,via:[P(0,3.4,10.1),P(0,3.825,9.4),P(0,3.825,8.6),P(0,3.55,7.8),S(1.4,7.8,L[0]+1.55)]},
  {n:'First-floor landing',room:'land',f:1,x:4.4,d:8.4,yaw:90,via:[S(1.4,8.85,L[0]+1.55),S(3.4,8.85,L[1])]},
  {n:'Hall',room:'uhall',f:1,x:7.3,d:5.6,yaw:90,via:[P(1,4.75,7.0),P(1,5.6,6.0)]},
  {n:'Kitchen',room:'kit',f:1,x:2.2,d:5.6,yaw:-90,via:[P(1,5.6,6.0),P(1,4.75,6.65),P(1,4.25,6.65),P(1,3.5,6.3)]},
  {n:'Bathroom upstairs',room:'bath1',f:1,x:7.4,d:8.3,yaw:90,via:[P(1,3.5,6.3),P(1,4.25,6.65),P(1,4.75,7.2),P(1,4.75,8.55),P(1,5.25,8.55),P(1,6.0,8.4)]},
  {n:'Bedroom 4',room:'bed4',f:1,x:2.2,d:11.2,yaw:-30,via:[P(1,6.0,8.4),P(1,5.25,8.55),P(1,4.6,8.9),P(1,3.825,8.9),P(1,3.825,9.4),P(1,3.3,10.2)]},
  {n:'Bedroom 5',room:'bed5',f:1,x:7.0,d:11.2,yaw:30,via:[P(1,3.3,10.2),P(1,3.825,9.4),P(1,4.3,9.0),P(1,4.75,9.0),P(1,4.75,9.4),P(1,5.4,10.2)]},
  {n:'Pooja room',room:'pooja',f:1,x:7.4,d:1.8,yaw:0,via:[P(1,5.4,10.2),P(1,4.75,9.4),P(1,4.75,8.6),P(1,4.75,3.35),P(1,5.25,3.35),P(1,6.2,3.0)]},
  {n:'Bedroom 3',room:'bed3',f:1,x:2.4,d:1.8,yaw:-90,via:[P(1,6.2,3.0),P(1,5.25,3.35),P(1,4.75,3.35),P(1,4.25,3.35),P(1,3.4,3.0)]},
  {n:'Front balcony',room:'balc',f:1,x:4.75,d:-.7,yaw:180,via:[P(1,3.4,3.0),P(1,4.25,3.35),P(1,4.75,2.8),P(1,4.75,.1)]},
  {n:'Roof terrace',room:'terr',f:2,x:6.5,d:4.5,yaw:180,via:[P(1,4.75,.1),P(1,4.75,7.0),P(1,3.9,7.8),S(3.4,7.8,L[1]),S(1.4,7.8,L[1]+1.55),S(.85,8.33,L[1]+1.55),S(1.4,8.85,L[1]+1.55),S(3.4,8.85,L[2]),P(2,3.9,8.8),P(2,5.5,6.5)]},
  {n:'Courtyard and cow shed',f:'g',x:-1.8,d:10.6,yaw:-30,tp:1},
 ];
}
