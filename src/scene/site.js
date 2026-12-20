// Plot, roads, compound wall, gate, courtyard props, trees and neighbours (shared by both versions).
import * as K from './kit.js';
const {THREE,HD,SITE,wbox,M,TM,T,TX,rep,rnd,Gp,B,Cy,S,legs,BG,brickMat,grillMat,charpai,pchair,stool,bin,drum,BLACK,STEEL,WM,bake}=K;

function bwall(x0,d0,x1,d1,h,t=.23,y0=0){const len=Math.hypot(x1-x0,d1-d0);const me=new THREE.Mesh(BG(len,h,t),brickMat(len,h));me.position.set((x0+x1)/2,y0+h/2,-(d0+d1)/2);me.rotation.y=Math.atan2(d1-d0,x1-x0);me.castShadow=me.receiveShadow=true;SITE.add(me);const cap=new THREE.Mesh(BG(len,.05,t+.04),M('#a7553c'));cap.position.set(me.position.x,y0+h+.025,me.position.z);cap.rotation.y=me.rotation.y;SITE.add(cap);}
function sput(g,x,d,rot){g=bake(g);g.position.set(x,0,-d);g.rotation.y=(rot||0)*Math.PI/180;SITE.add(g);return g;}
/* Indian (zebu) cow: soft barrel body, hump, long face, horns, tapered legs */
export function cow(c){const g=Gp(),m=M(c,{roughness:.75}),dark='#2a2420';S(g,.62,.66,1.42,0,.6,0,m,.6,.7,.62);S(g,.34,.28,.4,0,1.06,.4,m,.6,.8,.7);
 const nk=S(g,.3,.44,.46,0,.86,.72,m,.7,.8,.8);nk.rotation.x=.55;const hd=S(g,.22,.26,.5,0,.86,1.02,m,.7,.8,.65);hd.rotation.x=.6;S(g,.17,.14,.14,0,.72,1.25,M('#d9c7ad',{roughness:.6}),.8,.8,.8);
 for(const s2 of[-1,1]){const e=S(g,.17,.05,.08,s2*.16,1.0,.98,m,.6,.6,.6);e.rotation.z=s2*.45;const h2=Cy(g,.012,.026,.2,s2*.07,1.08,.95,M('#e8dcc4',{roughness:.45}),8);h2.rotation.z=-s2*.55;h2.rotation.x=-.3;}
 for(const sx of[-1,1])for(const sz of[-1,1]){Cy(g,.065,.05,.36,sx*.18,.3,sz*.5,m,10);Cy(g,.045,.04,.31,sx*.18,0,sz*.5,m,10);Cy(g,.05,.052,.04,sx*.18,0,sz*.5,dark,10);}
 const t=Cy(g,.02,.012,.72,0,.3,-.72,m,6);t.rotation.x=.1;S(g,.07,.13,.07,0,.25,-.75,dark,.6,.8,.6);return g;}
function takht(){const g=Gp();B(g,1.8,.06,1.0,0,.4,0,'#8a5a3a');legs(g,1.75,.95,.4,.08,'#6b4530');return g;}
function bike(){const g=Gp();for(const s of[-1,1]){const w=new THREE.Mesh(new THREE.TorusGeometry(.29,.07,8,20),BLACK);w.position.set(s*.66,.36,0);w.castShadow=true;g.add(w);}B(g,.5,.24,.26,.12,.66,0,'#1f3f8a');B(g,.72,.1,.26,-.32,.78,0,BLACK);B(g,.5,.3,.22,0,.32,0,'#55585c');B(g,.04,.5,.04,.62,.45,0,STEEL);B(g,.04,.04,.6,.55,.98,0,BLACK);B(g,.12,.12,.12,.68,.86,0,'#d9dde0');B(g,.5,.08,.14,-.55,.55,0,'#55585c');return g;}
/* tree: tapered trunk and branches, crown of alpha leaf-cluster cards (instanced) */
const LEAFM=new THREE.MeshStandardMaterial({map:TX.cluster,alphaTest:.45,side:THREE.DoubleSide,roughness:.75});
const CARD=(()=>{const a=new THREE.PlaneGeometry(1,1),b2=a.clone();b2.rotateY(Math.PI/2);const c2=a.clone();c2.rotateX(Math.PI/2);return K.mergeGeo([a,b2,c2]);})();
function limb(g,A,Bv,r0,r1,m){const len=A.distanceTo(Bv),me=new THREE.Mesh(new THREE.CylinderGeometry(r1,r0,len,9),m);me.position.copy(A).add(Bv).multiplyScalar(.5);me.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),Bv.clone().sub(A).normalize());me.castShadow=true;g.add(me);}
function tree(x,d,h,r){const g=Gp(),bark=new THREE.MeshStandardMaterial({map:TX.bark,color:'#7a6a58',roughness:.95});const top=new THREE.Vector3((rnd()-.5)*.5,h*.42,(rnd()-.5)*.5);limb(g,new THREE.Vector3(0,0,0),top,.3,.2,bark);
 const nb=4+(rnd()*3|0),tips=[];for(let i=0;i<nb;i++){const a=i/nb*6.28+rnd()*.5,tip=new THREE.Vector3(top.x+Math.cos(a)*r*.55,top.y+h*(.18+rnd()*.22),top.z+Math.sin(a)*r*.55);limb(g,top,tip,.16,.06,bark);tips.push(tip);}
 const N=Math.round(60+r*28),im=new THREE.InstancedMesh(CARD,LEAFM,N),o=new THREE.Object3D(),col=new THREE.Color();const cy=top.y+h*.26;
 for(let i=0;i<N;i++){const u=rnd()*6.28,v=Math.acos(2*rnd()-1),rr=.55+.45*Math.cbrt(rnd());o.position.set(Math.sin(v)*Math.cos(u)*r*rr,Math.cos(v)*h*.3*rr,Math.sin(v)*Math.sin(u)*r*rr).add(new THREE.Vector3(top.x,cy,top.z));
  if(o.position.y<top.y)o.position.y=top.y+rnd()*.5;const sc=1.3+rnd()*1.1;o.scale.set(sc,sc,sc);o.rotation.set(rnd()*6.28,rnd()*6.28,rnd()*6.28);o.updateMatrix();im.setMatrixAt(i,o.matrix);col.setHSL(.24+rnd()*.06,.35+rnd()*.2,.42+rnd()*.2);im.setColorAt(i,col);}
 im.castShadow=im.receiveShadow=true;g.add(im);g.position.set(x,0,-d);SITE.add(g);}

export const COWS=[];
/* where the cows stand: today in the yard, after the renovation inside the new shed, facing the manger */
export const COW_AT={now:[[5.6,17.2,170],[5.0,15.0,190]],new:[[6.05,19.75,178],[7.3,19.8,184]]};
export function buildSite(){
 const ground=new THREE.Mesh(new THREE.PlaneGeometry(220,220),new THREE.MeshStandardMaterial({map:TX.ground,roughness:.97}));ground.rotation.x=-Math.PI/2;ground.position.set(10,0,-10);ground.receiveShadow=true;SITE.add(ground);
 wbox(-40,60,0,.01,-9,0,new THREE.MeshStandardMaterial({map:TX.asphalt,roughness:.9}));wbox(18.63,24.6,0,.012,-9,50,M('#a99577'));wbox(24.6,48,0,.014,0,34,M('#8ea25c'));
 wbox(4.0,8.6,0,.03,.23,21.77,TM(T.concrete,'#a39e95'));wbox(8.6,18.4,0,.035,.23,HD,TM(T.pavers));wbox(8.6,18.4,0,.025,HD+13.4,21.77,M('#a8977c'));
 /* compound wall: the left wall runs along the wing's pillars; on the right the house wall itself is the boundary */
 {const R=4,cx=7.885,cd=4.115;let prev=[cx,.115];for(let i=1;i<=8;i++){const a=i/8*Math.PI/2,p=[cx-Math.sin(a)*R,cd-Math.cos(a)*R];bwall(prev[0],prev[1],p[0],p[1],1.65);prev=p;}}
 bwall(7.885,.115,14.4,.115,1.65);bwall(17.7,.115,18.4,.115,1.75);
 bwall(3.885,4.115,3.885,21.77,1.95);
 bwall(3.77,21.885,18.4,21.885,2.0);bwall(18.285,.23,18.285,HD,1.75);bwall(18.285,19.3,18.285,21.77,1.75);
 [[14.4,14.75],[17.35,17.7]].forEach(([a,b])=>wbox(a,b,0,2.55,0,.3,M('#e4d89d')));
 wbox(14.75,17.35,0,1.85,.1,.16,grillMat('gate',2.6,1.85));
 wbox(14.2,18.4,2.55,2.7,-.35,1.15,M('#aaa499'));
 // courtyard life
 COWS.push(sput(cow('#7a4a2c'),5.6,17.2,170),sput(cow('#2b2523'),5.0,15.0,190));
 sput(takht(),6.7,10.8,90);sput(takht(),7.6,13.3,0);
 {const g=Gp();B(g,.4,.3,.3,0,0,0,'#d4262b');sput(g,7.4,13.3,10).position.y=.46;}
 sput(drum('#c3c7ca',.25,.8),8.15,14.6);{const g=Gp();B(g,.5,.75,.45,0,0,0,'#f0f0ee');B(g,.5,.06,.45,0,.75,0,'#5d6fa0');sput(g,8.15,15.6,90);}
 sput(drum('#3a3a3a',.28,.3),7.8,16.2);sput(drum('#c3c7ca',.22,.2),7.4,15.0);{const g=Gp();Cy(g,.3,.25,.3,0,0,0,'#a0643a');Cy(g,.35,.2,.3,0,.3,0,'#6aa84f',10);sput(g,8.1,4.8);}
 {const g=Gp();Cy(g,.55,.55,.08,0,0,0,'#6a4a30');g.children[0].rotation.x=1.35;g.children[0].position.y=.5;sput(g,4.3,11.2);}
 for(let i=0;i<7;i++){const g=Gp();B(g,1.1,.09,.09,0,0,0,'#6b4a33');g.children[0].rotation.y=rnd()*2;sput(g,5.4+rnd()*.6,2.6+rnd()*.6).position.y=.03+i*.05;}
 sput(bike(),5.6,1.15,0);
 sput(charpai(),15.3,2.2,100);[[13.5,2.7,40],[14.4,1.35,-10],[16.8,1.5,15],[17.6,2.7,-60]].forEach(([x,d,r])=>sput(pchair('#e3262a'),x,d,r));
 for(let i=0;i<3;i++)sput(pchair('#e3262a'),17.95,1.0,-90).position.y=i*.05;
 sput(stool('#2fa35a'),11.3,2.8);sput(bin(),9.0,2.75);
 {const g=Gp();Cy(g,.05,.07,5.2,0,0,0,'#c2c6c9',8);B(g,1.05,.04,.62,0,5.2,0,'#1d2c4a');g.children[1].rotation.x=-.4;const h=new THREE.Mesh(BG(.5,.08,.15),K.lamp('#e8f0ff',1.2));h.position.set(.3,4.64,0);g.add(h);sput(g,20.7,-.7);}
 wbox(27,46,0,3.1,5,15,M('#eceae4'));wbox(27,46,3.1,3.2,5,15,M('#b9b2a6'));bwall(27.1,5.1,45.9,5.1,.8,.2,3.2);bwall(27.1,14.9,45.9,14.9,.8,.2,3.2);bwall(27.1,5.1,27.1,14.9,.8,.2,3.2);bwall(45.9,5.1,45.9,14.9,.8,.2,3.2);
 for(let x=28.5;x<45;x+=3)wbox(x,x+.7,1.7,2.1,4.97,5.0,M('#3b3b3b'));
 [[-1.5,2,8,3.4],[-2.5,9,10,4.0],[-1.8,16,8,3.2],[-1.0,23,9,3.6],[5,25.5,8,3.6],[13,26.5,9,4],[22,25,7,3.2],[33,22,8,3.6],[-10,-22,8,4],[10,-24,7,3.4]].forEach(a=>tree(...a));
}
