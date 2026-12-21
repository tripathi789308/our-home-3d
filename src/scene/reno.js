// Renovation plan, drawn from the family's own notes.
import * as K from './kit.js';
const {THREE,HX,HD,L,SLAB,EXT,G,useRooms,buildWall,floors,slabHole,SLABM,HOLE,stairs,awning,rail,porchGrill,plinth,mumtyRoof,hbox,wbox,hp,M,TM,T,rep,rnd,Gp,B,Cy,put,onWall,line,anchor,items,BG,brickMat,grillMat,
 bedR,wardrobe,desk,rack,sofaM,armM,diwanT,coffee,tvUnit,jhoola,diningSet,baseRun,wallCab,tallUnit,hob,chimney,fridgeD,breakfast,brassRail,matka,vanity,wcWall,shower,towel,kothi,pallet,sackStack,rug,plant,display,shoeRack,console1,dressingT,cushionSet,solarPanel,ladder,washerF,
 mandir,lampStand,floorMat,pic,frame,memorial,drum,stool,splitAC,geyser,cove,downlight,pendant,chandelier,sconce,lantern,bollard,stringLights,lamp,WARM,NEUTRAL,TEAK,BRASS,STEEL,WHITE,CLEAR,GLASS}=K;

const AW='#f4efe6',TERRA='#c46e4f',SAGE='#a8b79a',INDIGO='#56688f',OCHRE='#d8ae62',TEAL='#6f9a96',ROSEA='#d9a199',SAFFRON='#f0c36a';
const RED='#8e3b2c',GREEN='#4f6a4c',OCH='#b98a3a',CHAR='#3f3f3e',YELO='#c99a32',TERF='#9b5a3c',BATH='#a3a9aa';
const P=(f,x,d)=>({x,d,y:f==='g'?0:L[f]}),S=(x,d,y)=>({x,d,y});
const fin=(fl,wa,ce)=>`Floor: ${fl} · Walls: ${wa} · Ceiling: ${ce}`;

export const ROOMS_NEW=()=>[
 {f:0,id:'guest',name:'Guest sitting room',r:[[0,0,4.25,4.0]],w:{def:AW,w:TERRA},ox:1,fl:RED,bd:CHAR,seen:1,
  fin:fin('red oxide, charcoal border','warm white, terracotta wall behind the sofa','false ceiling with cove'),lt:'Warm cove (2700 K) + downlights + small chandelier on a dimmer; display-cabinet strip'},
 {f:0,id:'ver',name:'Verandah',r:[[4.25,0,9.8,4.0]],w:{def:AW},ox:1,fl:TERF,seen:1,fin:fin('terracotta oxide','warm white, wooden jaali on the lane side','painted slab'),lt:'Two wall lanterns + downlights; jhoola'},
 {f:0,id:'crop',name:'Crop & grain store',r:[[0,4.0,4.25,7.25]],w:{def:'#ece6d8'},fl:'#7d7f80',seen:1,fin:fin('damp-proof concrete','washable distemper','painted slab'),lt:'Two sealed LED battens (dust-proof)'},
 {f:0,id:'st0',name:'Staircase',r:[[0,7.25,4.25,9.4]],w:{def:'#f0dcc6'},nolabel:1,seen:1},
 {f:0,id:'hall',name:'Family sitting hall',sub:'close relatives',r:[[4.25,4.0,9.8,9.4]],w:{def:AW},ox:1,fl:RED,bd:CHAR,seen:1,
  fin:fin('red oxide, charcoal border','warm white, wooden slat TV wall','false ceiling with cove'),lt:'Cove + downlights, TV-wall strip, table lamp; dimmable "evening" scene'},
 {f:0,id:'bed2',name:'Bedroom 2',r:[[0,9.4,4.25,13.4]],w:{def:AW,w:OCHRE},ox:1,fl:OCH,fin:fin('yellow oxide','warm white, ochre wall behind the bed','cove'),lt:'Cove + 2 bedside lamps + wardrobe light; 2-way switch at bed'},
 {f:0,id:'bath2',name:'Bathroom 2',sub:'attached to bedroom 2',r:[[0,13.4,2.2,15.8]],w:{def:'TILE'},fl:BATH,fin:fin('anti-skid tiles','tiles to 2.1 m','moisture-proof board'),lt:'Mirror light + downlight; exhaust fan'},
 {f:0,id:'bpor',name:'Back wash area',sub:'open at the back',r:[[2.2,13.4,5.6,15.8]],w:{def:EXT},ox:1,fl:TERF,fin:fin('terracotta oxide','exterior paint','painted slab'),lt:'Sealed bulkhead light'},
 {f:0,id:'bed1',name:'Bedroom 1',r:[[4.25,9.4,9.8,13.4]],w:{def:AW,n:SAGE},ox:1,fl:GREEN,seen:1,fin:fin('green oxide','warm white, sage wall behind the bed','cove'),lt:'Cove + 2 bedside lamps + desk lamp; 2-way switch at bed'},
 {f:0,id:'bath1',name:'Bathroom 1',sub:'attached to bedroom 1, larger',r:[[5.6,13.4,9.8,15.8]],w:{def:'TILE'},fl:BATH,fin:fin('anti-skid tiles','tiles to 2.1 m','moisture-proof board'),lt:'Mirror light + downlight; exhaust fan'},
 {f:0,id:'under',name:'Covered courtyard',sub:'under the new wing, pillars only',r:[[-4.6,-1.25,-0.05,13.4]],w:{def:EXT},nofloor:1,seen:1,lp:[-2.3,7.0]},
 {f:1,id:'bed6',name:'Bedroom 6 (new)',r:[[-4.6,2.0,0,5.4]],w:{def:AW,e:INDIGO},ox:1,fl:RED,fin:fin('red oxide','warm white, indigo wall behind the bed','cove'),lt:'Cove + bedside lamps + desk lamp'},
 {f:1,id:'bath6',name:'Bathroom 6',sub:'attached to bedroom 6',r:[[-4.6,0,-2.3,2.0]],w:{def:'TILE'},fl:BATH,fin:fin('anti-skid tiles','tiles to 2.1 m','moisture-proof board'),lt:'Mirror light + downlight; exhaust fan'},
 {f:1,id:'kit',name:'Kitchen (new)',r:[[-4.6,5.4,-1.2,9.4]],w:{def:AW,w:'KTILE'},ox:1,fl:CHAR,fin:fin('charcoal oxide','blue-white tiles on the cooking wall','painted slab'),lt:'Bright neutral downlights (4000 K) + under-cabinet strips + pendants over the breakfast counter'},
 {f:1,id:'dining',name:'Open hall',sub:'kept empty for gatherings',r:[[0,4.0,4.25,7.25],[-1.2,5.4,0,9.4]],w:{def:AW},ox:1,fl:RED,bd:CHAR,seen:1,lp:[2.0,5.6],fin:fin('red oxide, charcoal border','warm white','cove + skylight'),lt:'Cove + downlights; skylight by day'},
 {f:1,id:'bed7',name:'Bedroom 7 (new)',r:[[-4.6,9.4,0,11.6],[-2.6,11.6,0,13.4]],w:{def:AW,e:TEAL},ox:1,fl:GREEN,fin:fin('green oxide','warm white, teal wall behind the bed','cove'),lt:'Cove + bedside lamps + desk lamp'},
 {f:1,id:'bath7',name:'Bathroom 7',r:[[-4.6,11.6,-2.6,13.4]],w:{def:'TILE'},fl:BATH,fin:fin('anti-skid tiles','tiles to 2.1 m','moisture-proof board'),lt:'Mirror light + downlight; exhaust fan'},
 {f:1,id:'bed3',name:'Bedroom 3',sub:'moved forward over the old balcony',r:[[0,-1.25,4.25,4.0]],w:{def:AW,w:ROSEA},ox:1,fl:OCH,seen:1,fin:fin('yellow oxide','warm white, dusty-rose wall','cove'),lt:'Cove + reading light + desk lamp'},
 {f:1,id:'bath3',name:'Bathroom 3',sub:'attached to bedroom 3, in the new wing',r:[[-2.3,0,0,2.0]],w:{def:'TILE'},fl:BATH,fin:fin('anti-skid tiles','tiles to 2.1 m','moisture-proof board'),lt:'Mirror light + downlight; exhaust fan'},
 {f:1,id:'pass',name:'Passage',sub:'to the balcony',r:[[4.25,0,5.25,4.0]],w:{def:AW},ox:1,fl:RED,seen:1,fin:fin('red oxide','warm white','painted slab'),lt:'Two downlights; motion-sensor night light'},
 {f:1,id:'pooja',name:'Pooja room',r:[[5.25,1.3,9.8,4.0]],w:{def:'#f7e7c4',n:SAFFRON},ox:1,fl:YELO,bd:RED,fin:fin('yellow oxide, red border','cream, saffron wall behind the mandir','cove'),lt:'Warm cove + lit mandir + brass diya stands; soft "puja" scene'},
 {f:1,id:'pstore',name:'Store room',sub:'in front of the pooja room',r:[[5.25,0,9.8,1.3]],w:{def:'#ece6d8'},ox:1,fl:'#a89c84',fin:fin('tiles','washable distemper','painted slab'),lt:'One LED batten'},
 {f:1,id:'sit',name:'Sitting and dining hall',sub:'big first-floor hall',r:[[5.25,4.0,9.8,9.4]],w:{def:AW,s:TERRA},ox:1,fl:RED,bd:CHAR,seen:1,fin:fin('red oxide, charcoal border','warm white, terracotta wall behind the crockery cabinet','cove'),lt:'Three pendants over the table + cove; windows on both sides for cross-breeze'},
 {f:1,id:'land',name:'Landing',r:[[4.25,4.0,5.25,9.4],[3.4,7.25,4.25,9.4]],w:{def:AW},ox:1,fl:RED,seen:1,lp:[4.75,8.6],fin:fin('red oxide','warm white','painted slab'),lt:'Downlights + stair wall lights'},
 {f:1,id:'st1',name:'Staircase',r:[[0,7.25,3.4,9.4]],w:{def:'#f0dcc6'},nofloor:1,nolabel:1,seen:1},
 {f:1,id:'bed4',name:'Bedroom 4',r:[[0,9.4,4.25,13.4]],w:{def:AW,w:INDIGO},ox:1,fl:RED,fin:fin('red oxide','warm white, indigo wall behind the bed','cove'),lt:'Cove + bedside lamps'},
 {f:1,id:'bath4',name:'Bathroom 4',r:[[0,13.4,2.2,15.8]],w:{def:'TILE'},fl:BATH,fin:fin('anti-skid tiles','tiles to 2.1 m','moisture-proof board'),lt:'Mirror light + downlight; exhaust fan'},
 {f:1,id:'bbal',name:'Back balcony',sub:'bedroom 4',r:[[2.2,13.4,4.25,15.8]],w:{def:EXT},ox:1,fl:TERF,fin:fin('terracotta oxide','exterior paint, wooden jaali','—'),lt:'One wall lantern'},
 {f:1,id:'bbal5',name:'Back balcony',sub:'bedroom 5',r:[[4.25,13.4,5.6,15.8]],w:{def:EXT},ox:1,fl:TERF,fin:fin('terracotta oxide','exterior paint, wooden jaali','—'),lt:'One wall light'},
 {f:1,id:'bed5',name:'Bedroom 5',r:[[4.25,9.4,9.8,13.4]],w:{def:AW,n:SAGE},ox:1,fl:GREEN,fin:fin('green oxide','warm white, sage wall behind the bed','cove'),lt:'Cove + bedside lamps + reading chair lamp'},
 {f:1,id:'bath5',name:'Bathroom 5',sub:'attached to bedroom 5, larger',r:[[5.6,13.4,9.8,15.8]],w:{def:'TILE'},fl:BATH,fin:fin('anti-skid tiles','tiles to 2.1 m','moisture-proof board'),lt:'Mirror light + downlight; exhaust fan'},
 {f:1,id:'balc',name:'Front balcony',sub:'off the passage',r:[[4.25,-1.25,9.8,0]],w:{def:EXT},ox:1,fl:TERF,seen:1,fin:fin('terracotta oxide','exterior paint','—'),lt:'Wall lanterns along the facade'},
 {f:1,id:'balcL',name:'Front balcony',sub:'off bedroom 3',r:[[-4.6,-1.25,0,0]],w:{def:EXT},ox:1,fl:TERF,fin:fin('terracotta oxide','exterior paint','—'),lt:'Two wall lanterns'},
 {f:2,id:'stT',name:'Stair cabin',r:[[0,7.17,3.65,9.48]],w:{def:'#dcc2a8',n:'#dcc2a8'},nofloor:1,nolabel:1,seen:1},
 {f:2,id:'terr',name:'Roof terrace',r:[[-.25,-1.5,4.5,-.5],[-4.85,-0.5,10.05,7.33],[-4.85,9.32,10.05,13.55],[-0.25,13.55,10.05,15.95],[-4.85,7.33,0.23,9.32],[3.4,7.33,10.05,9.32]],w:{def:'BRICK'},fl:'#b9b3a6',seen:1,lp:[6.5,4],fin:'Floor: heat-reflective tiles · Water tanks on top of the stair cabin · Solar panels over the new wing',lt:'String lights along the parapet + utility light'},
];

const WALLS=[
 // ---- ground floor
 {f:0,a:'x',c:.115,s:.23,e:9.57,o:[{k:'win',at:2.6,w:1.8,g:'deco',cur:'#b0643c',cs:1},{k:'open',at:6.98,w:5.16}]},
 {f:0,a:'x',c:13.285,s:.23,e:9.57,o:[{k:'door',at:1.2,w:.75,side:1,hinge:'s',open:70,lc:'#e9e4da'},{k:'win',at:3.2,w:1.1},{k:'win',at:4.95,w:.9},{k:'door',at:6.3,w:.75,side:1,hinge:'s',open:70,lc:'#e9e4da'}]},
 {f:0,a:'x',c:15.685,s:.23,e:2.2,o:[{k:'vent',at:1.2,w:.8,sill:1.7,h:.6}]},
 {f:0,a:'x',c:15.685,s:5.6,e:9.57,o:[{k:'vent',at:6.9,w:.8,sill:1.6,h:.6},{k:'vent',at:8.3,w:1.0,sill:1.5,h:.7}]},
 {f:0,a:'d',c:2.2,s:13.4,e:15.8,t:.115},
 {f:0,a:'d',c:5.6,s:13.4,e:15.8,t:.115},
 {f:0,a:'d',c:.115,s:0,e:15.8,o:[{k:'win',at:1.9,w:1.2},{k:'vent',at:4.4,w:.7},{k:'door',at:5.6,w:1.2,side:1,hinge:'e',open:80,lc:'#6b4a33'},{k:'vent',at:6.8,w:.7},{k:'vent',at:8.3,w:.7,sill:2.2,h:.6},{k:'win',at:11.4,w:1.2},{k:'vent',at:14.6,w:.7,sill:1.8,h:.5}]},
 {f:0,a:'d',c:9.685,s:0,e:15.8,o:[{k:'grill',at:2.0,w:2.4,g:'jaali',sill:.9,h:1.6},{k:'win',at:6.7,w:1.5},{k:'win',at:11.4,w:1.5},{k:'vent',at:14.6,w:.7,sill:1.8,h:.5}]},
 {f:0,a:'d',c:4.25,s:.23,e:4.0,t:.15,o:[{k:'door',at:3.35,w:.9,side:-1,hinge:'s',open:75,lc:'#7a4f2e'}]},
 {f:0,a:'x',c:4.0,s:.23,e:9.57,o:[{k:'win',at:6.2,w:1.4,g:'decow',cur:'#c9a27a',cs:1},{k:'door',at:9.05,w:1.0,side:1,hinge:'e',open:85,lc:'#6b4528'}]},
 {f:0,a:'d',c:4.25,s:4.0,e:7.25,t:.15},
 {f:0,a:'x',c:7.25,s:.23,e:4.25,t:.15},
 {f:0,a:'x',c:9.4,s:.23,e:9.57,t:.15,o:[{k:'door',at:3.825,w:.65,side:1,hinge:'e',open:70,lc:'#7a4f2e'},{k:'door',at:4.9,w:.9,side:1,hinge:'s',open:80,lc:'#7a4f2e'},{k:'win',at:8.7,w:.8,g:'decow',fc:'#6b4528'}]},
 {f:0,a:'d',c:4.25,s:9.4,e:13.4,t:.15},
 // ---- first floor
 {f:1,a:'x',c:.115,s:4.25,e:9.57,o:[{k:'door',at:4.75,w:.8,side:1,hinge:'s',open:75,lc:'#7a4f2e'},{k:'win',at:7.5,w:1.4,sill:.8,h:1.1,arch:1,cur:'#e0a040',cs:1}]},
 {f:1,a:'x',c:-1.135,s:-.06,e:4.37,o:[{k:'win',at:2.125,w:1.5,sill:.8,h:1.2,arch:1,cur:'#c98a6a',cs:1}]},
 {f:1,a:'x',c:.115,s:-4.6,e:0,o:[{k:'grill',at:-3.6,w:.8,sill:1.5,h:.75,g:'jaali'},{k:'grill',at:-1.85,w:.8,sill:1.5,h:.75,g:'jaali'}]},
 {f:1,a:'x',c:15.685,s:.23,e:9.57,o:[{k:'vent',at:1.2,w:.8,sill:1.7,h:.6},{k:'grill',at:3.225,w:1.85,sill:.9,h:1.9,g:'jaali'},{k:'grill',at:4.925,w:1.1,sill:.9,h:1.9,g:'jaali'},{k:'vent',at:6.9,w:.8,sill:1.6,h:.6},{k:'win',at:8.3,w:1.0,sill:1.5,h:.7}]},
 {f:1,a:'x',c:13.285,s:-4.37,e:0,o:[{k:'win',at:-1.4,w:1.2},{k:'vent',at:-3.5,w:.7,sill:1.8,h:.5}]},
 {f:1,a:'d',c:-4.485,s:0,e:13.4,o:[{k:'vent',at:1.45,w:.6,sill:1.8,h:.5},{k:'win',at:3.7,w:1.2,sill:1.2,h:1.0},{k:'win',at:4.85,w:.8},{k:'win',at:6.3,w:1.2},{k:'win',at:8.45,w:1.2},{k:'win',at:10.5,w:1.2},{k:'vent',at:12.5,w:.7,sill:1.8,h:.5}]},
 {f:1,a:'d',c:.115,s:.23,e:15.8,o:[{k:'door',at:1.25,w:.7,side:-1,hinge:'s',open:70,lc:'#e9e4da'},{k:'open',at:6.35,w:1.7,h:2.4},{k:'vent',at:14.6,w:.7,sill:1.8,h:.5}]},
 {f:1,a:'d',c:9.685,s:0,e:15.8,o:[{k:'win',at:1.9,w:1.0},{k:'win',at:5.6,w:1.5},{k:'win',at:8.3,w:1.5},{k:'win',at:11.4,w:1.2},{k:'vent',at:14.6,w:.7,sill:1.7,h:.6}]},
 {f:1,a:'d',c:-1.2,s:5.4,e:9.4,t:.115,o:[{k:'open',at:6.95,w:2.3,h:2.3}]},
 {f:1,a:'x',c:5.4,s:-4.37,e:0,t:.15,o:[{k:'door',at:-.65,w:.8,side:-1,hinge:'e',open:80,lc:'#7a4f2e'}]},
 {f:1,a:'x',c:9.4,s:-4.37,e:0,t:.15,o:[{k:'door',at:-.65,w:.8,side:1,hinge:'e',open:60,lc:'#7a4f2e'}]},
 {f:1,a:'d',c:-2.3,s:.23,e:2.0,t:.115},
 {f:1,a:'x',c:2.0,s:-4.37,e:0,t:.115,o:[{k:'door',at:-2.9,w:.7,side:-1,hinge:'e',open:70,lc:'#e9e4da'}]},
 {f:1,a:'d',c:.115,s:-1.25,e:.23,o:[{k:'door',at:-.6,w:.8,side:1,hinge:'e',open:25,lc:'#7a4f2e'}]},
 {f:1,a:'d',c:4.25,s:-1.135,e:.23,t:.15},
 {f:1,a:'d',c:-2.6,s:11.6,e:13.4,t:.115,o:[{k:'door',at:12.2,w:.7,side:-1,hinge:'e',open:70,lc:'#e9e4da'}]},
 {f:1,a:'x',c:11.6,s:-4.37,e:-2.6,t:.115},
 {f:1,a:'x',c:4.0,s:.23,e:4.25,t:.15},
 {f:1,a:'d',c:4.25,s:.23,e:4.0,t:.115,o:[{k:'door',at:3.35,w:.75,side:-1,hinge:'e',open:80,lc:'#7a4f2e'}]},
 {f:1,a:'d',c:5.25,s:.23,e:4.0,t:.115,o:[{k:'door',at:.7,w:.75,side:1,hinge:'s',open:70,lc:'#7a4f2e'},{k:'door',at:3.35,w:.75,side:1,hinge:'e',open:80,lc:'#7a4f2e'}]},
 {f:1,a:'x',c:1.3,s:5.25,e:9.57,t:.115},
 {f:1,a:'x',c:4.0,s:5.25,e:9.57,t:.15},
 {f:1,a:'x',c:7.25,s:.23,e:3.4,t:.15},
 {f:1,a:'x',c:9.4,s:.23,e:9.57,t:.15,o:[{k:'door',at:3.825,w:.65,side:1,hinge:'e',open:75,lc:'#7a4f2e'},{k:'door',at:4.75,w:.75,side:1,hinge:'s',open:75,lc:'#7a4f2e'}]},
 {f:1,a:'d',c:4.25,s:9.4,e:13.4,t:.15},
 {f:1,a:'x',c:13.285,s:.23,e:9.57,o:[{k:'door',at:1.2,w:.75,side:1,hinge:'s',open:70,lc:'#e9e4da'},{k:'door',at:3.2,w:1.0,side:1,hinge:'e',open:80,lc:'#c9b38a'},{k:'door',at:4.95,w:.75,side:1,hinge:'s',open:80,lc:'#c9b38a'},{k:'door',at:6.3,w:.75,side:1,hinge:'e',open:70,lc:'#e9e4da'}]},
 {f:1,a:'d',c:2.2,s:13.4,e:15.8,t:.115},
 {f:1,a:'d',c:4.25,s:13.4,e:15.8,t:.115},
 {f:1,a:'d',c:5.6,s:13.4,e:15.8,t:.115},
 // ---- stair cabin on the roof (high window for stack ventilation)
 {f:2,a:'d',c:.115,s:7.17,e:9.48,h:2.45},
 {f:2,a:'d',c:3.535,s:7.17,e:9.48,h:2.45,o:[{k:'door',at:8.8,w:.75,side:1,hinge:'e',open:55,lc:'#6b4b33'}]},
 {f:2,a:'x',c:7.285,s:.23,e:3.42,h:2.45,o:[{k:'win',at:1.8,w:1.0,sill:1.5,h:.6}]},
 {f:2,a:'x',c:9.365,s:.23,e:3.42,h:2.45,o:[{k:'win',at:1.8,w:1.0,sill:1.5,h:.6}]},
];

function bw(par,x0,d0,x1,d1,h,t=.2){const len=Math.hypot(x1-x0,d1-d0);const me=new THREE.Mesh(BG(len,h,t),brickMat(len,h));me.position.set((x0+x1)/2,h/2,-(d0+d1)/2);me.rotation.y=Math.atan2(d1-d0,x1-x0);me.castShadow=me.receiveShadow=true;par.add(me);}

export function buildReno(d){
 useRooms(d,ROOMS_NEW());
 const yc0=L[1]-SLAB,yc1=L[2]-SLAB;
 plinth(4.25);hbox(0,9.8,0,L[0],13.4,15.8,M(K.PLINTH),G(0));hbox(2.2,5.6,0,.22,15.8,16.15,M(K.PLINTH),G(0));hbox(0,4.25,0,L[0],-1.25,0,M(K.PLINTH),G(0));hbox(.6,3.6,0,.22,-1.6,-1.25,M(K.PLINTH),G(0));
 // slabs: original + wing + back strip + balcony; roof over all
 slabHole(1,0,9.8,0,13.4,yc0,L[1],SLABM,HOLE);hbox(-4.6,0,yc0,L[1],0,13.4,SLABM,G(1));hbox(0,9.8,yc0,L[1],13.4,15.8,SLABM,G(1));hbox(-4.6,9.8,yc0,L[1],-1.25,0,SLABM,G(1));
 slabHole(2,-.25,10.05,-.5,15.95,yc1,L[2],SLABM,HOLE);hbox(-4.85,-.25,yc1,L[2],-.5,13.55,SLABM,G(2));hbox(-.25,4.5,yc1,L[2],-1.5,-.5,SLABM,G(2));
 floors();WALLS.forEach(w=>buildWall({...w}));stairs();
 // pillars and beams under the new parts (ground stays open)
 const PIL=M('#efe5d2'),BEAM=M('#e6dccb');
 for(const dd of[0,3.85,6.55,9.25,13.1])hbox(-4.6,-4.3,0,yc0,dd,dd+.3,PIL,G(0),true);
 for(const x of[2.05,4.1])hbox(x,x+.3,L[0],yc0,15.5,15.8,PIL,G(0),true);
 hbox(-.2,.2,0,yc0,-1.37,-.97,brickMat(.4,yc0),G(0),true);hbox(3.97,4.37,L[0],yc0,-1.37,-.97,brickMat(.4,yc0),G(0),true);hbox(-.2,4.37,yc0-.4,yc0,-1.25,-.95,BEAM,G(0),2);
 hbox(-4.6,-4.3,yc0-.4,yc0,0,13.4,BEAM,G(0),2);hbox(-4.6,0,yc0-.4,yc0,0,.25,BEAM,G(0),2);hbox(-4.6,0,yc0-.4,yc0,13.15,13.4,BEAM,G(0),2);
 hbox(0,9.8,yc0-.4,yc0,15.55,15.8,BEAM,G(0),2);hbox(0,.25,yc0-.4,yc0,13.4,15.8,BEAM,G(0),2);hbox(9.55,9.8,yc0-.4,yc0,13.4,15.8,BEAM,G(0),2);
 // facade
 awning(-4.9,10.1,-1.25,L[1]-.12,-1.75,L[1]-.48,G(1));awning(-5.1,-.2,-.5,L[2]-.12,-.98,L[2]-.46,G(2));awning(-.45,4.7,-1.5,L[2]-.12,-1.98,L[2]-.46,G(2));awning(4.45,10.25,-.5,L[2]-.12,-.98,L[2]-.46,G(2));
 rail(1,-4.52,-1.18,-.3,-1.18,L[1]);rail(1,-4.52,-1.18,-4.52,-.05,L[1]);rail(1,4.45,-1.18,9.72,-1.18,L[1]);rail(1,9.72,-1.18,9.72,-.05,L[1]);
 for(const x0 of[4.52,-.76]){hbox(x0,x0+.46,L[1],L[1]+1.2,-1.33,-1.03,M('#efe5d2'),G(1));hbox(x0+.08,x0+.38,L[1]+.55,L[1]+.95,-1.335,-1.33,M('#d9a93a'),G(1));}
 rail(2,-4.78,-.43,-.23,-.43,L[2]);rail(2,-.23,-.43,-.23,-1.43,L[2]);rail(2,-.23,-1.43,4.43,-1.43,L[2]);rail(2,4.43,-1.43,4.43,-.43,L[2]);rail(2,4.43,-.43,9.98,-.43,L[2]);rail(2,-4.78,-.43,-4.78,13.48,L[2]);rail(2,-4.78,13.48,-.18,13.48,L[2],false);rail(2,-.18,13.48,-.18,15.88,L[2],false);rail(2,-.18,15.88,9.98,15.88,L[2],false);rail(2,9.98,-.43,9.98,15.88,L[2]);
 hbox(4.52,4.98,L[2],L[2]+1.25,-.58,-.28,M('#efe5d2'),G(2));hbox(-.76,-.3,L[2],L[2]+1.25,-.58,-.28,M('#efe5d2'),G(2));
 for(const [x,f,dd] of[[9.72,1,-1.18],[-4.52,1,-1.18],[9.72,2,-.43],[-4.52,2,-.43],[-.23,2,-1.43],[4.43,2,-1.43]])hbox(x-.09,x+.09,L[f]+.55,L[f]+.75,dd-.152,dd-.15,M('#c8402e'),G(f));
 {const clad=(x0,x1,y0,y1,dd,f)=>{const me=new THREE.Mesh(BG(x1-x0,y1-y0,.05),brickMat(x1-x0,y1-y0));me.position.copy(hp((x0+x1)/2,(y0+y1)/2,dd));me.castShadow=me.receiveShadow=true;G(f).add(me);};
  // centre piece: bedroom 3's front, one arched window framed in carved stone between brick panels
  const SAND=M('#e6d2a8',{roughness:.7}),GOLD=M('#b8925a',{roughness:.5,metalness:.2}),g1=G(1),add=(me,x,y,dd)=>{me.position.copy(hp(x,y,dd));me.castShadow=true;g1.add(me);return me;};
  hbox(-.2,.2,L[1],L[2],-1.37,-1.25,brickMat(.4,3.1),g1,true);hbox(3.97,4.37,L[1],L[2],-1.37,-1.25,brickMat(.4,3.1),g1,true);
  clad(.2,1.2,L[1],L[2]-.15,-1.28,1);clad(3.05,3.97,L[1],L[2]-.15,-1.28,1);clad(-.2,4.37,yc0-.4,L[1]+.02,-1.4,0);
  hbox(1.22,3.03,L[1]+.7,L[1]+.8,-1.45,-1.25,SAND,g1,true);hbox(1.29,1.375,L[1]+.8,L[1]+2.0,-1.33,-1.25,SAND,g1);hbox(2.875,2.96,L[1]+.8,L[1]+2.0,-1.33,-1.25,SAND,g1);
  add(new THREE.Mesh(new THREE.TorusGeometry(.79,.05,10,40,Math.PI),SAND),2.125,L[1]+2.0,-1.3);hbox(2.05,2.2,L[1]+2.7,L[1]+2.92,-1.35,-1.25,SAND,g1,true);
  for(const x of[1.25,3.0]){add(new THREE.Mesh(new THREE.CylinderGeometry(.07,.09,.12,16),SAND),x,L[1]+1.98,-1.33);}
  {const jp=new THREE.Mesh(new THREE.PlaneGeometry(1.6,.42),grillMat('jaali',1.6,.42));jp.position.copy(hp(2.125,L[1]+.42,-1.265));g1.add(jp);hbox(1.3,2.95,L[1]+.16,L[1]+.2,-1.3,-1.25,SAND,g1);}
  for(const x of[.7,3.51]){const d1=add(new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,.04,40),SAND),x,L[1]+1.2,-1.31);d1.rotation.x=Math.PI/2;
   add(new THREE.Mesh(new THREE.TorusGeometry(.15,.018,8,40),GOLD),x,L[1]+1.2,-1.335);const c1=add(new THREE.Mesh(new THREE.CylinderGeometry(.055,.055,.05,20),GOLD),x,L[1]+1.2,-1.34);c1.rotation.x=Math.PI/2;}
  add(new THREE.Mesh(BG(3.6,.035,.05),lamp('#ffc47a',1.6)),2.125,L[2]-.2,-1.31);
  for(const x of[0,4.17]){add(new THREE.Mesh(new THREE.CylinderGeometry(.07,.08,.08,16),M('#2b2b2b')),x,.04,-1.5);add(new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.01,16),lamp('#ffd7a0',2.0)),x,.085,-1.5);}
  hbox(.55,3.7,L[1]+2.98,L[1]+3.0,-1.36,-1.25,SAND,g1);}
 porchGrill(4.15);mumtyRoof();

 /* ===== ground floor ===== */
 // guest sitting room
 put(rug(2.6,2.0),0,1.95,1.95,0);put(sofaM(2.2,'#8e5a3c'),0,.66,1.95,90,'guest','Formal 3-seat sofa in rust fabric');
 put(armM('#c9b08a'),0,3.45,1.0,-90,'guest','Two armchairs');put(armM('#c9b08a'),0,3.45,2.2,-90);
 put(coffee(1.1,.6),0,1.95,1.95,90,'guest','Teak coffee table');put(display(2.4),0,1.5,3.715,0,'guest','Display cabinet for brass, books and family photos');
 put(memorial(),0,2.1,3.75,0,null,null,{y:.77});put(plant(1.1),0,3.85,.5,0,'guest','Indoor plants');
 onWall(pic(.7,.5,'#3f6f9a'),0,'guest','w',1.4,1.6,'Framed art above the sofa');onWall(pic(.7,.5,'#a8402e'),0,'guest','w',2.5,1.6);
 cove(0,'guest',[0,0,4.25,4.0]);chandelier(0,1.95,1.95,yc0-.24,'guest');items('guest','Door straight from the verandah, so guests do not pass through the family rooms');
 // verandah
 put(jhoola(yc0-L[0],1.4),0,6.2,2.1,0,'ver','Teak jhoola (swing)');put(armM('#b58a5a'),0,8.6,1.2,-120,'ver','Two cane chairs');put(armM('#b58a5a'),0,8.95,2.45,-80);put(coffee(.6,.6),0,8.0,1.9,0);
 [[4.6,.4],[5.7,.35],[9.3,.4]].forEach(([x,dd],i)=>put(plant(.9+i*.15),0,x,dd,0,i?null:'ver',i?null:'Potted plants along the edge'));put(shoeRack(1.0),0,7.6,3.7,0,'ver','Shoe cabinet by the main door');
 lantern(G(0),5.3,L[0]+2.0,3.84);lantern(G(0),8.1,L[0]+2.0,3.84);[5.6,8.4].forEach(x=>downlight(0,x,1.8,yc0,'ver'));anchor(0,'ver',7.0,yc0-.3,1.8,{i:7});
 items('ver','Wooden jaali on the lane side for privacy and breeze');
 // crop & grain store
 put(kothi(),0,.9,4.6,0,'crop','Two metal grain bins (kothi), rodent-proof');put(kothi(),0,1.9,4.6,0);
 put(pallet(1.6,1.6),0,3.25,4.95,0,'crop','Raised wooden pallets: sacks 15 cm off the floor, kept off the walls');put(sackStack(3,2,4),0,3.25,4.95,0,null,null,{y:.1});
 put(pallet(2.2,1.0),0,1.4,6.55,0);put(sackStack(4,1,3),0,1.4,6.55,0,null,null,{y:.1});put(pallet(1.5,1.0),0,3.35,6.55,0);put(sackStack(3,1,3),0,3.35,6.55,0,null,null,{y:.1});
 {const g=Gp();B(g,.6,.08,.5,0,0,0,'#5a5f63');B(g,.06,.9,.06,0,.08,-.2,'#5a5f63');B(g,.3,.2,.06,0,.95,-.2,'#e9e4da');put(g,0,2.6,5.9,90,'crop','Platform weighing scale');}
 [[1.4,5.6],[3.0,5.6]].forEach(([x,dd])=>{const g=Gp();const me=new THREE.Mesh(BG(1.2,.05,.1),lamp(NEUTRAL,1.1));me.position.y=0;g.add(me);put(g,0,x,dd,90,null,null,{y:yc0-L[0]-.05,hi:1});});anchor(0,'crop',2.1,yc0-.3,5.6,{i:7,col:NEUTRAL});
 items('crop','Wide door straight from the courtyard for loading','High ventilators on both sides for cross-air','Damp-proof concrete floor; no door into the family hall, so dust and pests stay out');
 // family sitting hall
 put(rug(2.8,2.2,T.rug2),0,7.2,7.5,0);put(tvUnit(2.0),0,7.0,9.075,0,'hall','TV unit with wooden slat wall');
 put(sofaM(2.2,'#c7b49a'),0,7.0,6.3,180,'hall','3-seat sofa');put(diwanT(1.9,'#a8402e'),0,9.12,7.2,-90,'hall','Traditional diwan with bolsters');put(armM('#56688f'),0,5.4,7.3,90,'hall','Armchair');
 put(coffee(1.1,.6),0,7.0,7.5,0,'hall','Coffee table');put(vanity(.9),0,4.565,4.6,90,'hall','Wash basin vanity');put(console1(1.2),0,6.2,4.32,180,'hall','Console with table lamp under the window');put(plant(1.2),0,9.3,5.2,0);
 cove(0,'hall',[4.25,4.0,9.8,9.4]);sconce(0,5.6,L[0]+1.9,9.3,0);sconce(0,8.4,L[0]+1.9,9.3,0);
 // bedroom 1
 put(bedR(1.8,2.0,TM(T.block),'#b99a7a'),0,7.7,12.15,0,'bed1','King bed with upholstered headboard and side lamps');put(wardrobe(2.0),0,4.625,11.45,90,'bed1','Built-in wardrobe on the side wall');put(desk(1.2),0,9.27,11.4,-90,'bed1','Study desk under the window');put(armM('#56688f'),0,9.0,10.2,-135,'bed1','Reading chair by the window');
 onWall(splitAC(),0,'bed1','n',7.7,2.4,'Split AC',.22);put(rug(2.0,1.4,T.rug2),0,7.7,10.6,0);cove(0,'bed1',[4.25,9.4,9.8,13.4]);items('bed1','Door at the back into its larger attached bathroom');
 put(vanity(1.2),0,7.4,13.77,180,'bath1','Wide vanity with lit mirror');put(wcWall(),0,9.27,14.4,-90,'bath1','Wall-hung WC');put(shower(1.1,.75),0,8.95,15.18,0,'bath1','Walk-in shower with glass');put(towel(),0,6.75,15.5,0,'bath1','Towel rail');put(geyser(),0,6.3,15.45,0,'bath1','Geyser',{y:1.9,hi:1});downlight(0,7.6,14.6,yc0,'bath1');anchor(0,'bath1',7.6,yc0-.3,14.6,{i:5,col:NEUTRAL});
 // bedroom 2
 put(bedR(1.6,2.0,TM(T.ikat),'#8e5a3c'),0,1.25,11.3,90,'bed2','Queen bed with side lamps');put(wardrobe(2.3),0,3.875,11.55,-90,'bed2','Built-in wardrobe');
 put(dressingT(),0,1.5,9.7,180,'bed2','Dressing table');onWall(splitAC(),0,'bed2','s',2.6,2.4,'Split AC',.22);put(rug(1.8,1.4,T.rug2),0,2.6,11.3,0);cove(0,'bed2',[0,9.4,4.25,13.4]);items('bed2','Door at the back into the attached bathroom');
 put(wcWall(),0,.53,15.1,90,'bath2','Wall-hung WC');put(vanity(.8),0,1.9,14.3,-90,'bath2','Vanity with lit mirror');put(shower(.8,.75),0,1.7,15.18,0,'bath2','Glass shower');put(geyser(),0,.42,14.0,90,'bath2','Geyser',{y:1.9,hi:1});downlight(0,1.2,14.6,yc0,'bath2');anchor(0,'bath2',1.2,yc0-.3,14.6,{i:5,col:NEUTRAL});
 put(K.counter(1.5),0,3.2,15.37,0,'bpor','Washing counter with a deep steel sink, for vessels and clothes');put(K.sink(),0,3.0,15.37,0,null,null,{y:.82});put(K.bucket('#3f6fb3'),0,2.55,14.0,0,'bpor','Buckets and a washing stone');put(K.bucket('#c9342f'),0,2.55,14.4,0);line(0,[2.4,13.6],[5.4,13.6],2.15,['#e9c543','#c43d3d','#ecd9c6']);downlight(0,3.2,14.5,yc0,'bpor');anchor(0,'bpor',3.2,yc0-.3,14.5,{i:4});
 // covered courtyard under the wing + outdoor lights
 [2.0,5.2,8.2,11.2].forEach(dd=>downlight(0,-2.3,dd,yc0,'under'));
 [[6.0,6.0],[6.0,10.5],[7.0,3.3],[8.0,17.4]].forEach(([x,dd])=>bollard(G(0),x,dd));
 [[5.975,-3.35],[8.925,-3.35]].forEach(([x,dd])=>lantern(G(0),x,2.6,dd));
 items('under','Shaded space for drying crops, the takhts, parking and the cows in summer','Ceiling lights and bollards for the evening');

 /* ===== first floor ===== */
 // bedroom 6
 put(bedR(1.5,2.0,TM(T.block),'#56688f'),1,-3.37,3.7,90,'bed6','Queen bed with side lamps');put(wardrobe(2.0),1,-.36,3.3,-90,'bed6','Built-in wardrobe');
 put(desk(.8),1,-1.25,2.36,180,'bed6','Study desk');cove(1,'bed6',[-4.6,2.0,0,5.4]);items('bed6','Behind the two front bathrooms, next to the kitchen');
 put(wcWall(),1,-4.07,1.45,90,'bath6','WC');put(vanity(.6),1,-2.9,.47,180,'bath6','Wash basin with mirror');put(shower(.8,.8),1,-3.97,.63,90,'bath6','Shower corner');downlight(1,-3.3,1.1,yc1,'bath6');anchor(1,'bath6',-3.3,yc1-.3,1.1,{i:5,col:NEUTRAL});
 items('bath6','At the front of the wing, jaali window onto the left balcony');
 // kitchen
 put(baseRun(3.22),1,-4.07,7.11,90,'kit','Modular counter with sage shutters and black granite top');put(baseRun(1.45),1,-3.05,9.025,0);
 put(K.sink(),1,-4.05,6.3,90,null,null,{y:.88});put(hob(),1,-4.05,7.45,90,'kit','Hob with chimney (ducted outside)',{y:.88});put(chimney(),1,-4.1,7.45,90,null,null,{y:1.6,hi:1});
 put(fridgeD(),1,-1.75,8.97,0,'kit','Double-door fridge');put(wallCab(1.45),1,-3.05,9.15,0,'kit','Wall cabinets with under-cabinet lights',{y:1.5,hi:1});
 put(breakfast(1.4),1,-1.2,7.1,90,'kit','Breakfast counter opening onto the open hall');put(matka(),1,-2.4,5.75,0,'kit','Matka water pot on a teak stand');
 put(brassRail(1.6),1,-3.3,5.5,180,'kit','Brass utensil rail',{y:1.7});
 {const g=Gp();B(g,.5,.3,.38,0,0,0,'#2b2b2b');put(g,1,-3.5,9.05,0,'kit','Microwave on the counter',{y:.88});}
 [[-3.0,6.2],[-3.0,8.3],[-2.0,7.3]].forEach(([x,dd])=>downlight(1,x,dd,yc1,'kit'));pendant(1,-1.2,6.75,yc1,.85,'kit');pendant(1,-1.2,7.45,yc1,.85,'kit');anchor(1,'kit',-2.8,yc1-.3,7.4,{i:11,col:NEUTRAL});
 items('kit','Cross-ventilation: kitchen windows face the sitting-area windows across the hall');
 // dining area
  [[1.2,5.0],[2.8,5.0],[2.0,6.5]].forEach(([x,dd])=>downlight(1,x,dd,yc1,'dining'));cove(1,'dining',[0,4.0,4.25,7.25],{inset:.2});
 {const sk=new THREE.Mesh(BG(1.0,.02,.8),lamp('#eaf4ff',.6));sk.position.copy(hp(2.0,yc1-.01,5.65));G(1).add(sk);K.hbox(1.45,2.55,L[2],L[2]+.35,5.2,6.1,CLEAR,G(2));items('dining','Kept empty for family gatherings, pujas and children to play','Skylight with an openable vent');}
 // bedroom 7
 put(bedR(1.5,2.0,TM(T.ikat),'#6f9a96'),1,-1.04,11.35,-90,'bed7','Queen bed with side lamps');put(wardrobe(1.6),1,-3.48,11.24,180,'bed7','Built-in wardrobe');
 put(desk(1.0),1,-4.09,10.2,90,'bed7','Study desk by the window');onWall(splitAC(),1,'bed7','n',-1.4,2.4,'Split AC',.22);cove(1,'bed7',[-2.6,9.4,0,13.4]);
 put(wcWall(),1,-4.07,12.9,90,'bath7','Wall-hung WC');put(vanity(.8),1,-3.8,11.9,180,'bath7','Vanity with lit mirror');put(shower(.7,.7),1,-3.05,12.95,0,'bath7','Glass shower corner');downlight(1,-3.5,12.5,yc1,'bath7');anchor(1,'bath7',-3.5,yc1-.3,12.5,{i:5,col:NEUTRAL});
 // bedroom 3 + bath
 put(bedR(1.5,2.0,TM(T.redfl),'#d9a199'),1,2.2,2.9,0,'bed3','Queen bed with side lamps');put(wardrobe(1.3),1,.36,2.85,90,'bed3','Built-in wardrobe');
 put(desk(1.0),1,3.91,1.2,-90,'bed3','Study desk');onWall(splitAC(),1,'bed3','e',1.4,2.4,'Split AC',.22);cove(1,'bed3',[0,-1.25,4.25,4.0]);
 put(armM('#b58a5a'),1,1.0,-.55,90,'bed3','Two cane chairs by the big window');put(armM('#b58a5a'),1,3.25,-.55,-90);put(coffee(.55,.55),1,2.125,-.55,0);
 items('bed3','Moved forward over the old balcony: one big arched window, a door to the left balcony, and its own bathroom through the side wall');
 put(wcWall(),1,-1.6,1.64,0,'bath3','WC');put(vanity(.6),1,-.9,.47,180,'bath3','Wash basin with mirror');put(shower(.8,.8),1,-1.84,.63,90,'bath3','Shower corner');downlight(1,-1.1,1.1,yc1,'bath3');anchor(1,'bath3',-1.1,yc1-.3,1.1,{i:5,col:NEUTRAL});
 items('bath3','In the new wing, entered straight from bedroom 3; jaali window onto the left balcony');
 // passage, pooja
 put(plant(1.0),1,4.75,.4,0,'pass','Plant by the balcony door');[1.2,2.8].forEach(dd=>downlight(1,4.75,dd,yc1,'pass'));anchor(1,'pass',4.75,yc1-.3,2.0,{i:4});
 put(mandir(false),1,7.525,3.675,0,'pooja','Simple wooden mandir with a lit shrine');put(floorMat(2.0,1.2,'#9a2b33'),1,7.525,2.4,0,'pooja','Floor mat');put(stool(TEAK),1,7.525,2.95,0,'pooja','Low chowki with puja thali');put(drum('#c99a3a',.16,.02),1,7.525,2.95,0,null,null,{y:.2});
 put(lampStand(),1,6.55,3.4,0,'pooja','Brass diya stands');put(lampStand(),1,8.5,3.4,0);put(cushionSet(),1,7.2,1.85,0,'pooja','Floor cushions');
 onWall(pic(.4,.5,'#e0752e'),1,'pooja','n',6.4,1.5,'Framed pictures');onWall(pic(.4,.5,'#3f6fb3'),1,'pooja','n',8.65,1.5);cove(1,'pooja',[5.25,1.3,9.8,4.0],{c:'#ffc477'});
 items('pooja','Half-brick partition across the front makes the store room; the pooja keeps the east window');
 put(rack(1.2),1,6.4,1.04,0,'pstore','Steel racks for puja items, grain tins and household stores');put(rack(1.2),1,8.75,1.04,0);
 {const g=Gp();B(g,.9,.5,.5,0,0,0,M('#4a6a8a',{metalness:.5,roughness:.4}),.02);B(g,.92,.04,.52,0,.5,0,M('#3d5a76',{metalness:.5,roughness:.35}),.01);put(g,1,7.55,.52,0,'pstore','Steel trunk for bedding');}
 downlight(1,7.5,.75,yc1,'pstore');anchor(1,'pstore',7.5,yc1-.3,.75,{i:3,col:NEUTRAL});items('pstore','Door from the passage, so you need not walk through the pooja room; front window keeps it aired');
 // sitting area (big hall)
 put(diningSet(2.9,1.0,5),1,7.4,6.0,90,'sit','Ten-seat dining table');put(display(1.4,2.0),1,5.95,4.3,180,'sit','Crockery cabinet');
 [5.2,6.0,6.8].forEach(dd=>pendant(1,7.4,dd,yc1-.24,.75,'sit'));
put(diwanT(1.9,'#2f4f7a'),1,8.3,8.9,0,'sit','Diwan corner where the old bathroom was');put(jhoola(yc1-L[1],1.3),1,6.5,8.6,0,'sit','Jhoola (swing)');
 put(plant(1.3),1,9.3,9.0,0);cove(1,'sit',[5.25,4.0,9.8,9.4]);items('sit','Dining for ten in front, with the swing and diwan kept at the back for sitting');
 // landing
 [[4.75,5.0],[4.75,7.0],[3.9,8.4]].forEach(([x,dd])=>downlight(1,x,dd,yc1,'land'));anchor(1,'land',4.5,yc1-.3,7.5,{i:5});sconce(1,.3,L[1]+1.9,8.3,Math.PI/2);put(plant(1.0),1,4.0,7.5,0,'land','Plant at the stair head');
 // bedroom 4 suite
 put(bedR(1.6,2.0,TM(T.ikat),'#56688f'),1,1.25,11.3,90,'bed4','Queen bed with side lamps');put(wardrobe(2.3),1,3.875,11.55,-90,'bed4','Built-in wardrobe');
 onWall(splitAC(),1,'bed4','s',1.8,2.4,'Split AC',.22);put(rug(1.8,1.4,T.rug2),1,2.6,11.3,0);cove(1,'bed4',[0,9.4,4.25,13.4]);
 put(wcWall(),1,.53,15.1,90,'bath4','Wall-hung WC');put(vanity(.8),1,1.9,14.3,-90,'bath4','Vanity with lit mirror');put(shower(.8,.75),1,1.7,15.18,0,'bath4','Glass shower');downlight(1,1.2,14.6,yc1,'bath4');anchor(1,'bath4',1.2,yc1-.3,14.6,{i:5,col:NEUTRAL});
 put(armM('#b58a5a'),1,2.8,15.0,150,'bbal','Cane chair and plants');put(plant(1.1),1,3.9,15.2,0);put(plant(.9),1,3.9,13.8,0);lantern(G(1),4.1,L[1]+2.0,14.6);anchor(1,'bbal',3.2,L[1]+2.2,14.6,{i:4});
 // bedroom 5 suite
 put(bedR(1.8,2.0,TM(T.block),'#a8b79a'),1,7.7,12.15,0,'bed5','King bed with side lamps');put(wardrobe(2.0),1,4.625,11.45,90,'bed5','Built-in wardrobe on the side wall');put(desk(1.2),1,9.27,11.4,-90,'bed5','Desk under the window');put(armM('#a8402e'),1,9.0,10.2,-135,'bed5','Reading chair');
 onWall(splitAC(),1,'bed5','n',7.7,2.4,'Split AC',.22);put(rug(2.0,1.4),1,7.7,10.6,0);cove(1,'bed5',[4.25,9.4,9.8,13.4]);
 put(plant(1.0),1,5.1,15.35,0,'bbal5','Plants and a stool');put(stool(TEAK),1,4.85,14.6,0);anchor(1,'bbal5',4.9,L[1]+2.2,14.6,{i:3});
 put(vanity(1.2),1,7.4,13.77,180,'bath5','Wide vanity with lit mirror');put(wcWall(),1,9.27,14.4,-90,'bath5','Wall-hung WC');put(shower(1.1,.75),1,8.95,15.18,0,'bath5','Walk-in shower with glass');put(towel(),1,6.75,15.5,0,'bath5','Towel rail');downlight(1,7.6,14.6,yc1,'bath5');anchor(1,'bath5',7.6,yc1-.3,14.6,{i:5,col:NEUTRAL});
 // front balcony
 [[6.2,-.6],[9.3,-.6]].forEach(([x,dd],i)=>put(plant(.9),1,x,dd,0,i?null:'balc',i?null:'Plants along the balcony'));put(armM('#b58a5a'),1,7.3,-.65,180,'balc','Two cane chairs');put(armM('#b58a5a'),1,8.2,-.65,180);
 [[-4.1,-.6],[-1.4,-1.0]].forEach(([x,dd],i)=>put(plant(.9),1,x,dd,0,i?null:'balcL',i?null:'Plants along the balcony'));put(armM('#b58a5a'),1,-3.2,-.65,180,'balcL','Two cane chairs');put(armM('#b58a5a'),1,-2.3,-.65,180);
 [-2.75,-.75,6.0,9.0].forEach(x=>lantern(G(1),x,L[1]+2.1,-.08));[.7,3.51].forEach(x=>lantern(G(1),x,L[1]+2.15,-1.33));

 /* ===== terrace ===== */
 // water tanks moved to the top of the stair cabin, with a ladder
 const yt=L[2]+2.57;put(drum('#f2f2ee',.56,1.25),2,.95,8.3,0,'terr','Two 1000 L water tanks on top of the stair cabin',{y:yt-L[2]});put(drum('#f2f2ee',.56,1.25),2,2.35,8.3,0,null,null,{y:yt-L[2]});
 put(ladder(2.65),2,3.0,6.98,0,'terr','Steel ladder up to the tanks');
 for(const x of[-3.6,-2.45,-1.3])for(const dd of[1.6,4.2,6.8,9.4,12.0])put(solarPanel(),2,x,dd,0,null,null);items('terr','Solar panels over the new wing (about 4–5 kW)');
 {const g=Gp();B(g,2.3,.04,1.5,0,2.2,0,TM(rep(T.sheetG,3,1)));for(const s of[-1,1])B(g,.06,2.2,.06,s*1.1,0,.7,STEEL);put(g,2,4.85,10.2,0,'terr','Covered utility corner: washing machine, utility sink, drying lines');}
 put(washerF(),2,4.3,10.35,180,null,null);{const g=Gp();B(g,.7,.85,.55,0,0,0,'#cfc6b8');B(g,.5,.08,.4,0,.82,0,STEEL);put(g,2,5.3,10.35,180,null,null);}
 line(2,[6.2,10.0],[9.6,10.0],1.9,['#3b3f6b','#6c8f7a','#c03050','#e9a0c0','#d8d2c4']);line(2,[6.2,11.6],[9.6,11.6],1.9,['#2a6a5a','#7b4b8a','#e9c543','#d8d2c4']);
 {const g=Gp();Cy(g,.03,.04,4.2,0,0,0,'#b08a52',6);const s=new THREE.Shape();s.moveTo(0,0);s.lineTo(.9,-.32);s.lineTo(0,-.62);const fl=new THREE.Mesh(new THREE.ShapeGeometry(s),M('#e2461f',{side:THREE.DoubleSide}));fl.position.set(.03,4.15,0);g.add(fl);put(g,2,4.1,.1,-20,'terr','Saffron flag');}
 stringLights(G(2),hp(-4.7,L[2]+1.2,-.43),hp(9.9,L[2]+1.2,-.43),40);anchor(2,'terr',5.0,L[2]+2.0,4.0,{i:6});anchor(2,'terr',4.85,L[2]+2.0,10.2,{i:4,col:NEUTRAL});

 /* ===== rebuilt cow shed + fodder store (plot coordinates) ===== */
 const sh=G(0),CON=M('#9c9790');
 wbox(4.0,8.45,0,.1,18.0,21.77,CON,sh);wbox(5.45,8.3,.1,.12,18.25,18.45,M('#5b5f61'),sh);
 bw(sh,4.0,18.1,4.35,18.1,2.7);bw(sh,5.15,18.1,5.35,18.1,2.7);bw(sh,5.35,18.1,5.35,21.77,2.7);bw(sh,8.35,18.1,8.35,21.77,2.7);
 wbox(4.35,5.15,.1,2.2,18.06,18.12,M('#6b4528'),sh);wbox(4.35,5.15,2.2,2.7,18.05,18.15,brickMat(.8,.5),sh);
 wbox(5.5,8.2,.1,.7,20.9,21.6,CON,sh);wbox(5.6,8.1,.45,.7,21.0,21.5,M('#4a4642'),sh);
 wbox(7.7,8.25,.1,.6,18.4,18.95,CON,sh);wbox(7.76,8.19,.5,.56,18.46,18.89,M('#4b86b4',{roughness:.2}),sh);
 for(const y of[.55,1.05])K.rod(sh,new THREE.Vector3(5.35,y,-18.0),new THREE.Vector3(7.5,y,-18.0),.03,STEEL);
 for(const x of[5.35,6.8,8.35])wbox(x-.08,x+.08,0,2.65,17.92,18.08,M('#5a5f63',{metalness:.5}),sh);
 {const me=new THREE.Mesh(BG(4.75,.05,4.2),[M('#6f8a6a'),M('#6f8a6a'),TM(rep(T.sheetG,12,1)),M('#b9c3b5'),M('#6f8a6a'),M('#6f8a6a')]);me.position.set(6.2,2.85,-19.85);me.rotation.x=-.08;me.castShadow=me.receiveShadow=true;sh.add(me);}
 for(let i=0;i<4;i++)wbox(4.1+(i%2)*.55,4.6+(i%2)*.55,.1+Math.floor(i/2)*.45,.55+Math.floor(i/2)*.45,20.8,21.6,M('#d8c06a'),sh);
 for(let i=0;i<3;i++)wbox(4.12,4.62,.1,.75,18.9+i*.42,19.25+i*.42,M('#efe9dc'),sh);
 {const l=lantern(sh,0,0,0);l.position.set(6.8,2.45,-18.05);}
 d.EXT=[{p:hp(7.0,3.0,1.6),i:8},{p:hp(2.125,L[1]-.15,-2.5),i:7,col:'#ffc98a'},{p:new THREE.Vector3(16.5,2.6,-.6),i:8},{p:hp(-2.3,2.6,6.0),i:9},{p:new THREE.Vector3(6.8,2.3,-18.6),i:6},{p:hp(5.0,L[2]+1.6,3.0),i:6}];
 d.SHED=['Cow shed rebuilt: higher roof with insulated sheets, raised floor with a drain channel, concrete manger along the back, water trough, pipe railing at the front','Fodder & feed store at the left end with its own door: hay stacked on pallets, feed sacks off the floor'];

 d.TRAIL=[
  {n:'At the gate',f:'g',x:7.4,d:-2.7,yaw:-12},
  {n:'Verandah',room:'ver',f:0,x:8.7,d:3.0,yaw:-115,via:[P('g',7.4,-2.4),P('g',7.4,-1.0),P(0,7.4,.1)]},
  {n:'Guest sitting room',room:'guest',f:0,x:3.5,d:3.3,yaw:-125,via:[P(0,8.7,3.0),P(0,5.0,3.35),P(0,4.25,3.35),P(0,3.4,3.0)]},
  {n:'Family sitting hall',room:'hall',f:0,x:5.6,d:5.3,yaw:35,via:[P(0,3.4,3.0),P(0,4.25,3.35),P(0,5.2,3.3),P(0,9.05,3.3),P(0,9.05,4.6)]},
  {n:'Bedroom 1',room:'bed1',f:0,x:7.0,d:10.6,yaw:10,via:[P(0,5.6,8.4),P(0,4.9,9.0),P(0,4.9,9.4),P(0,5.4,10.2)]},
  {n:'Bathroom 1',room:'bath1',f:0,x:6.5,d:14.35,yaw:75,via:[P(0,5.9,11.2),P(0,6.2,12.6),P(0,6.3,13.285),P(0,6.45,13.9)]},
  {n:'Bedroom 2',room:'bed2',f:0,x:3.0,d:10.2,yaw:-58,via:[P(0,6.45,13.9),P(0,6.3,13.285),P(0,6.2,12.6),P(0,5.9,11.0),P(0,5.4,10.2),P(0,4.9,9.4),P(0,4.6,8.9),P(0,3.825,8.9),P(0,3.825,9.4),P(0,3.5,9.9)]},
  {n:'Bathroom 2',room:'bath2',f:0,x:1.2,d:13.95,yaw:10,via:[P(0,2.8,12.5),P(0,1.3,12.75),P(0,1.2,13.285),P(0,1.1,13.9)]},
  {n:'Staircase',room:'st0',f:0,x:.85,d:8.33,y:L[0]+1.55,yaw:90,via:[P(0,1.1,13.9),P(0,1.2,13.285),P(0,1.3,12.75),P(0,2.8,12.5),P(0,3.4,10.1),P(0,3.825,9.4),P(0,3.825,8.6),P(0,3.55,7.8),S(1.4,7.8,L[0]+1.55)]},
  {n:'First-floor landing',room:'land',f:1,x:4.4,d:8.4,yaw:120,via:[S(1.4,8.85,L[0]+1.55),S(3.4,8.85,L[1])]},
  {n:'Sitting and dining hall',room:'sit',f:1,x:5.55,d:8.3,yaw:135,via:[P(1,4.75,7.6),P(1,5.4,8.0)]},
  {n:'Open hall',room:'dining',f:1,x:3.85,d:4.4,yaw:-70,via:[P(1,5.0,7.0),P(1,5.0,5.0),P(1,4.4,4.6)]},
  {n:'Kitchen',room:'kit',f:1,x:-1.8,d:8.4,yaw:-135,via:[P(1,2.0,5.2),P(1,.6,6.3),P(1,-.5,6.3),P(1,-1.2,6.1),P(1,-1.9,6.1),P(1,-1.85,7.6)]},
  {n:'Bedroom 7',room:'bed7',f:1,x:-2.4,d:10.2,yaw:70,via:[P(1,-1.85,7.6),P(1,-1.9,6.1),P(1,-1.2,6.1),P(1,-.6,6.2),P(1,-.6,7.5),P(1,-.65,9.0),P(1,-.65,9.4),P(1,-.9,9.9)]},
  {n:'Bathroom 7',room:'bath7',f:1,x:-3.4,d:12.5,yaw:-90,via:[P(1,-2.0,11.8),P(1,-2.0,12.2),P(1,-2.6,12.2),P(1,-3.1,12.3)]},
  {n:'Bedroom 6',room:'bed6',f:1,x:-.95,d:4.75,yaw:-112,via:[P(1,-3.1,12.3),P(1,-2.6,12.2),P(1,-2.0,12.2),P(1,-.65,10.2),P(1,-.65,9.4),P(1,-.6,7.5),P(1,-.6,6.0),P(1,-.65,5.4),P(1,-.8,5.0)]},
  {n:'Bathroom 6',room:'bath6',f:1,x:-3.05,d:1.5,yaw:-135,via:[P(1,-1.4,4.0),P(1,-1.9,2.55),P(1,-2.9,2.35),P(1,-2.95,2.0)]},
  {n:'Bedroom 3',room:'bed3',f:1,x:3.55,d:3.0,yaw:-150,via:[P(1,-2.95,2.0),P(1,-2.9,2.4),P(1,-1.9,2.6),P(1,-1.3,4.2),P(1,-.65,5.4),P(1,-.6,6.3),P(1,.6,6.3),P(1,2.0,5.2),P(1,4.4,4.5),P(1,4.75,3.35),P(1,4.25,3.35),P(1,3.7,3.1)]},
  {n:'Bathroom 3',room:'bath3',f:1,x:-.45,d:1.65,yaw:-128,via:[P(1,3.1,1.85),P(1,2.2,1.4),P(1,1.0,1.3),P(1,.4,1.25),P(1,-.2,1.3)]},
  {n:'Pooja room',room:'pooja',f:1,x:7.5,d:1.9,yaw:0,via:[P(1,-.2,1.3),P(1,.4,1.25),P(1,1.2,1.25),P(1,2.2,1.5),P(1,3.2,2.0),P(1,3.45,2.9),P(1,4.25,3.35),P(1,4.75,3.35),P(1,5.25,3.35),P(1,6.0,3.0)]},
  {n:'Front balcony',room:'balc',f:1,x:5.0,d:-.7,yaw:170,via:[P(1,6.0,3.0),P(1,5.25,3.35),P(1,4.75,3.0),P(1,4.75,.1)]},
  {n:'Bedroom 4',room:'bed4',f:1,x:2.6,d:10.4,yaw:-20,via:[P(1,4.75,.1),P(1,4.75,8.9),P(1,3.825,8.9),P(1,3.825,9.4),P(1,3.3,10.2)]},
  {n:'Bathroom 4',room:'bath4',f:1,x:1.2,d:13.95,yaw:10,via:[P(1,1.6,12.6),P(1,1.2,13.285),P(1,1.1,13.9)]},
  {n:'Back balcony',room:'bbal',f:1,x:3.2,d:14.6,yaw:10,via:[P(1,1.1,13.9),P(1,1.2,13.285),P(1,2.2,12.7),P(1,3.2,12.7),P(1,3.2,13.285),P(1,3.2,14.0)]},
  {n:'Bedroom 5',room:'bed5',f:1,x:6.4,d:10.6,yaw:30,via:[P(1,3.2,14.0),P(1,3.2,13.285),P(1,3.2,12.5),P(1,3.0,10.3),P(1,3.825,9.4),P(1,4.3,9.0),P(1,4.75,9.0),P(1,4.75,9.4),P(1,5.4,10.2)]},
  {n:'Bathroom 5',room:'bath5',f:1,x:6.5,d:14.35,yaw:75,via:[P(1,5.9,11.2),P(1,6.2,12.6),P(1,6.3,13.285),P(1,6.45,13.9)]},
  {n:'Roof terrace',room:'terr',f:2,x:6.5,d:4.5,yaw:-150,via:[P(1,6.45,13.9),P(1,6.3,13.285),P(1,6.2,12.6),P(1,5.9,11.0),P(1,5.4,10.2),P(1,4.75,9.4),P(1,4.4,8.4),P(1,3.9,7.8),S(3.4,7.8,L[1]),S(1.4,7.8,L[1]+1.55),S(.85,8.33,L[1]+1.55),S(1.4,8.85,L[1]+1.55),S(3.4,8.85,L[2]),P(2,3.9,8.8),P(2,5.5,6.5)]},
  {n:'Covered courtyard',room:'under',f:'g',x:-2.3,d:8.0,yaw:-120,tp:1},
  {n:'Crop & grain store',room:'crop',f:0,x:2.4,d:7.0,yaw:-172,via:[P('g',-1.0,5.6),P('g',-.3,5.6),P(0,.3,5.6)]},
  {n:'Cow shed & fodder store',f:'g',x:-1.0,d:13.1,yaw:-17,via:[P(0,.3,5.6),P('g',-.6,5.6),P('g',-1.4,9.0),P('g',-1.1,12.6)]},
 ];
}
