// Shared building kit: textures, materials, walls, openings, furniture and light fixtures.
// Designs call target(d) first; every helper then builds into that design's floor groups.
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export {THREE};
export const mergeGeo=l=>mergeGeometries(l.map(g=>g.index?g.toNonIndexed():g),false);

export const HX=8.6, HD=3.5;            // house corner on the plot (metres)
export const L=[0.45,3.55,6.65];        // floor levels: ground, first, roof
export const SLAB=0.15, CUT=1.3;
export const EXT='#efe4d5', PLINTH='#cbbca8', CUTC='#d6ccbf', JAMB='#ebe2d3';
export const SITE=new THREE.Group();

let FL,FURN,HI,ROOMS,RM,ANCH,BP;
export function target(d){({FL,FURN,HI,ROOMS,RM,ANCH,BP}=d);}
const bp=o=>{if(BP)BP.push(o);};
export const G=f=>FL[f];
export function useRooms(d,list){d.ROOMS=list;d.RM={};for(const r of list){d.RM[r.id]=r;r.items=[];r.meshes=[];}target(d);}
export function roomAt(f,x,d,list){for(const r of (list||ROOMS))if(r.f===f)for(const q of r.r)if(x>q[0]&&x<q[2]&&d>q[1]&&d<q[3])return r;return null;}
export const items=(id,...a)=>RM[id].items.push(...a);
/* distance from a room rectangle edge to the wall face (rect edges sit on wall centre-lines, outer walls on their outer face) */
export function inset(v,side){
 if(side==='w')return(v===0||v===-4.6)?.23:.075;
 if(side==='e')return v===9.8?.23:v===0?0:.075;
 if(side==='s')return v===0?.23:v===13.4?0:.075;
 return(v===13.4||v===15.8)?.23:v===0?0:.075;
}

/* ---------- small helpers ---------- */
let seed=11;export const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const geoC={};export function BG(w,h,d){const k=w.toFixed(3)+'|'+h.toFixed(3)+'|'+d.toFixed(3);return geoC[k]||(geoC[k]=new THREE.BoxGeometry(w,h,d));}
const matC={};
export function M(c,o){if(c&&c.isMaterial)return c;const k=c+(o?JSON.stringify(o):'');return matC[k]||(matC[k]=new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.85},o||{})));}
export function TM(t,c='#ffffff',o){const k=t.uuid+c+(o?JSON.stringify(o):'');return matC[k]||(matC[k]=new THREE.MeshStandardMaterial(Object.assign({map:t,color:c,roughness:.85},o||{})));}
export function ctex(w,h,fn,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');fn(x,w,h);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;}
const repC={};export function rep(t,rx,ry){const k=t.uuid+'|'+rx.toFixed(2)+'|'+ry.toFixed(2);if(repC[k])return repC[k];const n=t.clone();n.repeat.set(rx,ry);n.needsUpdate=true;return repC[k]=n;}
export function wbox(x0,x1,y0,y1,d0,d1,m,par,arch){const me=new THREE.Mesh(BG(x1-x0,y1-y0,d1-d0),m);me.position.set((x0+x1)/2,(y0+y1)/2,-(d0+d1)/2);me.castShadow=me.receiveShadow=true;(par||SITE).add(me);if(arch)me.userData.cl={y0,y1,b:0,hide:arch===2};return me;}
export const hbox=(x0,x1,y0,y1,d0,d1,m,par,arch)=>wbox(HX+x0,HX+x1,y0,y1,HD+d0,HD+d1,m,par,arch);
export const hp=(x,y,d)=>new THREE.Vector3(HX+x,y,-(HD+d));
export function rod(par,A,B,r,m){const len=A.distanceTo(B);const me=new THREE.Mesh(new THREE.CylinderGeometry(r,r,len,8),m);me.position.copy(A).add(B).multiplyScalar(.5);me.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),B.clone().sub(A).normalize());me.castShadow=true;par.add(me);return me;}
export function vplane(x0,d0,x1,d1,y0,y1,m,par,arch){const len=Math.hypot(x1-x0,d1-d0);const me=new THREE.Mesh(new THREE.PlaneGeometry(len,y1-y0),m);me.position.set((x0+x1)/2,(y0+y1)/2,-(d0+d1)/2);me.rotation.y=Math.atan2(d1-d0,x1-x0);me.castShadow=true;par.add(me);if(arch)me.userData.cl={y0,y1,b:0};return me;}

/* ---------- textures ---------- */
export const T={};
T.concrete=ctex(256,256,(x,w,h)=>{x.fillStyle='#dcdcd8';x.fillRect(0,0,w,h);for(let i=0;i<14;i++){x.fillStyle='rgba(110,110,105,.07)';x.beginPath();x.arc(rnd()*w,rnd()*h,10+rnd()*40,0,7);x.fill();}for(let i=0;i<2600;i++){const v=150+rnd()*90|0;x.fillStyle=`rgba(${v},${v},${v-4},.35)`;x.fillRect(rnd()*w,rnd()*h,1+rnd()*2,1+rnd()*2);}},3,3);
T.oxide=ctex(256,256,(x,w,h)=>{x.fillStyle='#ececec';x.fillRect(0,0,w,h);for(let i=0;i<40;i++){x.fillStyle=`rgba(${rnd()>.5?255:180},${rnd()>.5?255:180},${rnd()>.5?255:180},.05)`;x.beginPath();x.ellipse(rnd()*w,rnd()*h,20+rnd()*60,8+rnd()*30,rnd()*3,0,7);x.fill();}},2,2);
T.brick=ctex(256,256,(x,w,h)=>{x.fillStyle='#b9a58f';x.fillRect(0,0,w,h);const bh=h/8,bw=w/4;for(let r=0;r<8;r++)for(let c=-1;c<5;c++){const off=(r%2)*bw/2,v=rnd();x.fillStyle=`rgb(${168+v*42|0},${72+v*26|0},${46+v*16|0})`;x.fillRect(c*bw+off+3,r*bh+3,bw-5,bh-5);}});
T.tile=ctex(256,128,(x,w,h)=>{const cols=8,rows=2;for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const g=x.createLinearGradient(c*w/cols,0,(c+1)*w/cols,0);g.addColorStop(0,'#7e301f');g.addColorStop(.5,'#cf6a4c');g.addColorStop(1,'#7e301f');x.fillStyle=g;x.fillRect(c*w/cols,r*h/rows,w/cols,h/rows);x.fillStyle='rgba(50,15,8,.5)';x.fillRect(c*w/cols,(r+1)*h/rows-6,w/cols,6);}});
T.pavers=ctex(256,256,(x,w,h)=>{x.fillStyle='#86776a';x.fillRect(0,0,w,h);const bw=64,bh=24;for(let r=0;r<h/bh+1;r++)for(let c=-1;c<w/bw+1;c++){const v=rnd();x.fillStyle=`rgb(${150+v*45|0},${100+v*30|0},${82+v*22|0})`;x.fillRect(c*bw+(r%2)*bw/2+2,r*bh+2,bw-4,bh-4);}},6,4);
T.lam=ctex(128,256,(x,w,h)=>{x.fillStyle='#5a3c26';x.fillRect(0,0,w,h);for(let i=0;i<70;i++){x.fillStyle=rnd()>.5?`rgba(30,18,10,${.2+rnd()*.4})`:`rgba(160,110,60,${.15+rnd()*.3})`;x.fillRect(rnd()*w,0,1+rnd()*3,h);}});
T.patch=ctex(256,256,(x,w,h)=>{const cs=['#2c4f82','#3e6da8','#1c3256','#9bb7d9','#d8e3f0','#25406b'];const n=8,s=w/n;for(let i=0;i<n;i++)for(let j=0;j<n;j++){x.fillStyle=cs[(rnd()*cs.length)|0];x.fillRect(i*s,j*s,s,s);x.strokeStyle='#eef2f7';x.lineWidth=3;x.strokeRect(i*s+5,j*s+5,s-10,s-10);}});
function floral(base,petal,core,n,size){return ctex(256,256,(x,w,h)=>{x.fillStyle=base;x.fillRect(0,0,w,h);for(let i=0;i<n;i++){const cx=rnd()*w,cy=rnd()*h,r=size*(.7+rnd()*.6);x.fillStyle=petal;for(let k=0;k<6;k++){const a=k*Math.PI/3;x.beginPath();x.arc(cx+Math.cos(a)*r*.6,cy+Math.sin(a)*r*.6,r*.5,0,7);x.fill();}x.fillStyle=core;x.beginPath();x.arc(cx,cy,r*.35,0,7);x.fill();}});}
T.pinkfl=floral('#d42f63','#f6e9ea','#e7a9b6',28,14);
T.orange=floral('#f2a13a','#f7d0c6','#e98e6c',22,12);
T.redfl=floral('#c9243b','#f3e4dc','#f0b14a',26,12);
T.sofa=floral('#6e5649','#87705f','#5a443a',40,9);
T.almirah=floral('#f1ece7','#b51f2f','#7a1520',9,26);
T.block=floral('#f3ead8','#2f4f7a','#c0533a',16,16);
T.ikat=ctex(256,256,(x,w,h)=>{x.fillStyle='#e9dcc4';x.fillRect(0,0,w,h);for(let r=0;r<8;r++){x.fillStyle=r%2?'#9b3b2a':'#2d4766';for(let c=0;c<8;c++){x.beginPath();x.moveTo(c*32+16,r*32+4);x.lineTo(c*32+30,r*32+16);x.lineTo(c*32+16,r*32+28);x.lineTo(c*32+2,r*32+16);x.closePath();x.fill();}}});
T.woven=ctex(128,128,(x,w,h)=>{x.fillStyle='#e9ecef';x.fillRect(0,0,w,h);for(let i=0;i<8;i++)for(let j=0;j<8;j++){x.fillStyle=(i+j)%2?'#c8ced6':'#f6f7f8';x.fillRect(i*16+1,j*16+1,14,14);}x.strokeStyle='#4a6a9a';x.lineWidth=2;for(let i=0;i<=8;i++){x.beginPath();x.moveTo(i*16,0);x.lineTo(i*16,h);x.stroke();}},3,6);
T.rope=ctex(128,128,(x,w,h)=>{x.fillStyle='#d9cba9';x.fillRect(0,0,w,h);x.strokeStyle='#9c845e';x.lineWidth=3;for(let i=-w;i<w*2;i+=12){x.beginPath();x.moveTo(i,0);x.lineTo(i+h,h);x.stroke();x.beginPath();x.moveTo(i,h);x.lineTo(i+h,0);x.stroke();}},3,6);
T.sheet=ctex(128,64,(x,w,h)=>{for(let i=0;i<16;i++){x.fillStyle=i%2?'#4f86c6':'#3a6aa3';x.fillRect(i*w/16,0,w/16,h);}},6,1);
T.sheetG=ctex(128,64,(x,w,h)=>{for(let i=0;i<16;i++){x.fillStyle=i%2?'#6f8a6a':'#59735a';x.fillRect(i*w/16,0,w/16,h);}},6,1);
T.photo=ctex(64,80,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#5f86b8');g.addColorStop(1,'#203a62');x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle='#c79a7c';x.beginPath();x.ellipse(w/2,h*.42,w*.2,h*.17,0,0,7);x.fill();x.fillStyle='#efe7dc';x.fillRect(w*.22,h*.62,w*.56,h*.38);});
T.slats=ctex(256,256,(x,w,h)=>{for(let i=0;i<16;i++){const v=rnd();x.fillStyle=`rgb(${120+v*30|0},${78+v*20|0},${46+v*12|0})`;x.fillRect(i*16,0,13,h);x.fillStyle='#2b1d14';x.fillRect(i*16+13,0,3,h);}});
T.btile=ctex(256,256,(x,w,h)=>{x.fillStyle='#c9cfd2';x.fillRect(0,0,w,h);for(let r=0;r<4;r++)for(let c=0;c<4;c++){x.fillStyle=(r+c)%2?'#e9edee':'#dfe5e7';x.fillRect(c*64+2,r*64+2,60,60);}});
T.ktile=ctex(256,256,(x,w,h)=>{x.fillStyle='#e8e4da';x.fillRect(0,0,w,h);for(let r=0;r<8;r++)for(let c=0;c<4;c++){x.fillStyle=(r+c)%3?'#f4f1ea':'#3f6f9a';x.fillRect(c*64+(r%2)*32+2,r*32+2,60,28);}});
T.solar=ctex(128,256,(x,w,h)=>{x.fillStyle='#c9d1d8';x.fillRect(0,0,w,h);for(let r=0;r<10;r++)for(let c=0;c<6;c++){x.fillStyle='#1d2f55';x.fillRect(c*21+2,r*25+2,18,22);}});
T.rug=ctex(256,256,(x,w,h)=>{x.fillStyle='#8f2f2a';x.fillRect(0,0,w,h);x.fillStyle='#e7c98a';x.fillRect(14,14,w-28,h-28);x.fillStyle='#24436b';x.fillRect(26,26,w-52,h-52);x.strokeStyle='#e7c98a';x.lineWidth=4;for(let i=0;i<6;i++){x.beginPath();x.arc(w/2,h/2,20+i*14,0,7);x.stroke();}});
T.rug2=ctex(256,256,(x,w,h)=>{x.fillStyle='#d8c7a6';x.fillRect(0,0,w,h);x.strokeStyle='#7a5a3a';x.lineWidth=6;x.strokeRect(14,14,w-28,h-28);for(let i=0;i<8;i++){x.fillStyle=i%2?'#a8573a':'#4f6b5a';x.fillRect(30+i*25,40,12,h-80);}});
/* grills: transparent canvases */
function grill(kind){return ctex(256,256,(x,w,h)=>{x.clearRect(0,0,w,h);x.lineCap='round';
 if(kind==='deco'||kind==='decob'||kind==='decow'){x.strokeStyle=kind==='deco'?'#efe8dc':kind==='decob'?'#2f6e9f':'#4a3424';x.lineWidth=8;x.strokeRect(6,6,w-12,h-12);for(const f of[.25,.5,.75]){x.beginPath();x.moveTo(w*f,0);x.lineTo(w*f,h);x.stroke();}x.lineWidth=6;x.beginPath();x.moveTo(w/2,h*.12);x.lineTo(w*.85,h/2);x.lineTo(w/2,h*.88);x.lineTo(w*.15,h/2);x.closePath();x.stroke();x.beginPath();x.arc(w/2,h/2,w*.12,0,7);x.stroke();x.beginPath();x.moveTo(0,h/2);x.lineTo(w,h/2);x.stroke();}
 if(kind==='bars'){x.strokeStyle='#3d3b38';x.lineWidth=30;x.beginPath();x.moveTo(w/2,0);x.lineTo(w/2,h);x.stroke();x.lineWidth=12;for(const f of[.04,.5,.96]){x.beginPath();x.moveTo(0,h*f);x.lineTo(w,h*f);x.stroke();}}
 if(kind==='lattice'||kind==='jaali'){x.strokeStyle=kind==='lattice'?'#ebdfbb':'#6b4a33';x.lineWidth=9;for(let i=-w;i<=w*2;i+=64){x.beginPath();x.moveTo(i,0);x.lineTo(i+h,h);x.stroke();x.beginPath();x.moveTo(i,h);x.lineTo(i+h,0);x.stroke();}x.lineWidth=7;for(let i=32;i<w;i+=64)for(let j=32;j<h;j+=64){x.beginPath();x.arc(i,j,9,0,7);x.stroke();}}
 if(kind==='gate'){x.strokeStyle='#e9dccb';x.lineWidth=34;x.beginPath();x.moveTo(w/2,0);x.lineTo(w/2,h);x.stroke();x.lineWidth=12;for(const f of[.03,.34,.66,.97]){x.beginPath();x.moveTo(0,h*f);x.lineTo(w,h*f);x.stroke();}}
 if(kind==='mesh'){x.strokeStyle='#a9aeb1';x.lineWidth=3;for(let i=-w;i<=w*2;i+=22){x.beginPath();x.moveTo(i,0);x.lineTo(i+h,h);x.stroke();x.beginPath();x.moveTo(i,h);x.lineTo(i+h,0);x.stroke();}}
 if(kind==='fan'){x.strokeStyle='#efe8dc';x.lineWidth=9;for(let k=0;k<=6;k++){const a=Math.PI+k*Math.PI/6;x.beginPath();x.moveTo(w/2,h);x.lineTo(w/2+Math.cos(a)*w,h+Math.sin(a)*h);x.stroke();}x.beginPath();x.arc(w/2,h,w*.22,Math.PI,0);x.stroke();x.beginPath();x.arc(w/2,h,w*.47,Math.PI,0);x.stroke();}
 if(kind==='rail'){x.strokeStyle='#3a3a3a';x.lineWidth=10;x.beginPath();x.moveTo(w/2,0);x.lineTo(w/2,h);x.stroke();x.lineWidth=14;for(const f of[.05,.95]){x.beginPath();x.moveTo(0,h*f);x.lineTo(w,h*f);x.stroke();}}
});}
export const GT={};['deco','decob','decow','bars','lattice','jaali','gate','mesh','fan','rail'].forEach(k=>GT[k]=grill(k));
const GCELL={deco:[0,0],decob:[0,0],decow:[0,0],bars:[.13,0],lattice:[.5,.5],jaali:[.35,.35],gate:[.16,0],mesh:[.12,.12],fan:[0,0],rail:[.12,0]};
export function grillMat(kind,w,h){const c=GCELL[kind];const t=rep(GT[kind],c[0]?Math.max(1,Math.round(w/c[0])):1,c[1]?Math.max(1,Math.round(h/c[1])):1);const k='g'+t.uuid;return matC[k]||(matC[k]=new THREE.MeshStandardMaterial({map:t,alphaTest:.5,side:THREE.DoubleSide,roughness:.6,metalness:.15}));}

/* ---------- procedural surface textures for realistic materials (made once, at start) ---------- */
function cnv(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function asTex(c,rx=1,ry=1,srgb=true){const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;}
/* faint soft blobs, drawn wrapped so the texture tiles */
function blobs(x,w,h,n,rmin,rmax,col,amin,amax){for(let i=0;i<n;i++){const cx=rnd()*w,cy=rnd()*h,r=rmin+rnd()*(rmax-rmin),a=amin+rnd()*(amax-amin);for(const dx of[-w,0,w])for(const dy of[-h,0,h]){const X=cx+dx,Y=cy+dy;if(X+r<0||X-r>w||Y+r<0||Y-r>h)continue;const g=x.createRadialGradient(X,Y,0,X,Y,r);g.addColorStop(0,`rgba(${col},${a})`);g.addColorStop(1,`rgba(${col},0)`);x.fillStyle=g;x.fillRect(X-r,Y-r,2*r,2*r);}}}
/* height (grey) canvas -> tangent-space normal map */
function normalFrom(c,str){const w=c.width,h=c.height,s=c.getContext('2d').getImageData(0,0,w,h).data,o=cnv(w,h),ox=o.getContext('2d'),im=ox.createImageData(w,h),d=im.data;const H=(i,j)=>s[(((j+h)%h)*w+((i+w)%w))*4];
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const dx=(H(i+1,j)-H(i-1,j))/255*str,dy=(H(i,j+1)-H(i,j-1))/255*str,l=Math.hypot(dx,dy,1),k=(j*w+i)*4;d[k]=128-dx/l*127;d[k+1]=128+dy/l*127;d[k+2]=128+127/l;d[k+3]=255;}
 ox.putImageData(im,0,0);return asTex(o,1,1,false);}
/* wood grain, neutral so any wood colour can tint it; grain runs along v */
function grainCanvas(){const w=256,h=1024,c=cnv(w,h),x=c.getContext('2d');x.fillStyle='#f3ede5';x.fillRect(0,0,w,h);blobs(x,w,h,26,30,120,'95,70,50',.05,.14);const P=k=>2*Math.PI*k/h;
 for(let i=0;i<230;i++){const x0=rnd()*w,a1=2+rnd()*12,k1=1+(rnd()*3|0),p1=rnd()*6.3,a2=rnd()*3,k2=3+(rnd()*6|0),p2=rnd()*6.3,al=.05+rnd()*.22,dark=rnd()<.8;x.strokeStyle=dark?`rgba(70,46,30,${al})`:`rgba(255,240,222,${al*.7})`;x.lineWidth=.4+rnd()*rnd()*3;
  for(const off of[-w,0,w]){x.beginPath();for(let y=0;y<=h;y+=8){const X=x0+off+a1*Math.sin(y*P(k1)+p1)+a2*Math.sin(y*P(k2)+p2);y?x.lineTo(X,y):x.moveTo(X,y);}x.stroke();}}
 for(let i=0;i<1000;i++){x.fillStyle=`rgba(60,40,28,${.08+rnd()*.15})`;x.fillRect(rnd()*w,rnd()*h,1,2+rnd()*6);}return c;}
function weaveCanvas(){const n=128,s=8,c=cnv(n,n),x=c.getContext('2d');x.fillStyle='#707070';x.fillRect(0,0,n,n);for(let j=0;j<n/s;j++)for(let i=0;i<n/s;i++){const o=(i+j)%2,g=x.createLinearGradient(i*s,j*s,o?i*s+s:i*s,o?j*s:j*s+s);g.addColorStop(0,'#555');g.addColorStop(.5,'#d8d8d8');g.addColorStop(1,'#555');x.fillStyle=g;x.fillRect(i*s+.5,j*s+.5,s-1,s-1);}return c;}
function softNoiseCanvas(n,base,dark,light,dots){const c=cnv(n,n),x=c.getContext('2d');x.fillStyle=base;x.fillRect(0,0,n,n);blobs(x,n,n,50,8,n/5,dark,.03,.09);blobs(x,n,n,50,8,n/5,light,.03,.09);for(let i=0;i<dots;i++){const v=rnd()<.5?0:255;x.fillStyle=`rgba(${v},${v},${v},.06)`;x.fillRect(rnd()*n,rnd()*n,1,1);}return c;}
function plasterCanvas(){const n=256,c=cnv(n,n),x=c.getContext('2d');x.fillStyle='#808080';x.fillRect(0,0,n,n);blobs(x,n,n,110,3,22,'255,255,255',.05,.16);blobs(x,n,n,110,3,22,'0,0,0',.05,.16);return c;}
function speckCanvas(){const n=256,c=cnv(n,n),x=c.getContext('2d');x.fillStyle='#e9e9e9';x.fillRect(0,0,n,n);blobs(x,n,n,30,10,40,'0,0,0',.03,.08);for(let i=0;i<2600;i++){const v=rnd();x.fillStyle=v<.5?`rgba(30,30,30,${.2+rnd()*.4})`:`rgba(255,255,255,${.3+rnd()*.5})`;const s=.6+rnd()*1.8;x.fillRect(rnd()*n,rnd()*n,s,s);}return c;}
function juteCanvas(){const n=128,c=cnv(n,n),x=c.getContext('2d');x.fillStyle='#d9c9a3';x.fillRect(0,0,n,n);for(let i=0;i<n;i+=4){x.fillStyle=`rgba(120,95,60,${.15+rnd()*.15})`;x.fillRect(0,i,n,1.5);x.fillStyle=`rgba(120,95,60,${.12+rnd()*.12})`;x.fillRect(i,0,1.5,n);}for(let i=0;i<600;i++){x.fillStyle=`rgba(90,70,40,${rnd()*.25})`;x.fillRect(rnd()*n,rnd()*n,2+rnd()*4,1);}return c;}
function barkCanvas(){const w=128,h=256,c=cnv(w,h),x=c.getContext('2d');x.fillStyle='#8a7a66';x.fillRect(0,0,w,h);for(let i=0;i<120;i++){const X=rnd()*w;x.strokeStyle=`rgba(${rnd()<.6?'40,32,25':'190,175,150'},${.15+rnd()*.35})`;x.lineWidth=1+rnd()*3;x.beginPath();x.moveTo(X,0);for(let y=0;y<=h;y+=16)x.lineTo(X+(rnd()-.5)*5,y);x.stroke();}return c;}
/* alpha leaf textures */
function clusterCanvas(){const n=256,c=cnv(n,n),x=c.getContext('2d');x.strokeStyle='rgba(80,60,40,.8)';x.lineWidth=2;for(let i=0;i<7;i++){const a=rnd()*6.28;x.beginPath();x.moveTo(n/2,n/2);x.lineTo(n/2+Math.cos(a)*n*.4,n/2+Math.sin(a)*n*.4);x.stroke();}
 for(let i=0;i<300;i++){const a=rnd()*6.283,r=Math.sqrt(rnd())*n*.45,cx=n/2+Math.cos(a)*r,cy=n/2+Math.sin(a)*r,s=5+rnd()*8,g=85+rnd()*80|0;x.save();x.translate(cx,cy);x.rotate(rnd()*6.283);x.fillStyle=`rgb(${30+rnd()*45|0},${g},${22+rnd()*35|0})`;x.beginPath();x.ellipse(0,0,s,s*.42,0,0,7);x.fill();x.strokeStyle='rgba(15,45,12,.45)';x.lineWidth=.8;x.beginPath();x.moveTo(-s,0);x.lineTo(s,0);x.stroke();x.restore();}return c;}
function leafCanvas(){const w=128,h=256,c=cnv(w,h),x=c.getContext('2d');const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,'#24481d');g.addColorStop(.5,'#3f7a31');g.addColorStop(1,'#24481d');x.fillStyle=g;x.beginPath();x.moveTo(w/2,h*.02);x.bezierCurveTo(w*1.02,h*.28,w*.95,h*.78,w/2,h*.99);x.bezierCurveTo(w*.05,h*.78,-w*.02,h*.28,w/2,h*.02);x.fill();
 x.strokeStyle='rgba(205,230,170,.5)';x.lineWidth=2.5;x.beginPath();x.moveTo(w/2,h*.03);x.lineTo(w/2,h*.98);x.stroke();x.lineWidth=1.1;for(let i=1;i<9;i++){const y=h*i/10;x.beginPath();x.moveTo(w/2,y+8);x.quadraticCurveTo(w*.3,y,w*.14,y-14);x.moveTo(w/2,y+8);x.quadraticCurveTo(w*.7,y,w*.86,y-14);x.stroke();}return c;}
function snakeCanvas(){const w=64,h=512,c=cnv(w,h),x=c.getContext('2d');x.fillStyle='#c9c25a';x.beginPath();x.moveTo(w/2,0);x.quadraticCurveTo(w,h*.35,w*.92,h);x.lineTo(w*.08,h);x.quadraticCurveTo(0,h*.35,w/2,0);x.fill();x.save();x.clip();x.fillStyle='#2f5a2a';x.fillRect(w*.14,0,w*.72,h);for(let y=0;y<h;y+=9){x.fillStyle=`rgba(${rnd()<.5?'170,190,120':'20,45,22'},.5)`;x.beginPath();x.ellipse(w/2,y,w*.36,2+rnd()*2,0,0,7);x.fill();}x.restore();return c;}
function leafletCanvas(){const w=32,h=256,c=cnv(w,h),x=c.getContext('2d');x.fillStyle='#4a7d34';x.beginPath();x.moveTo(w/2,0);x.quadraticCurveTo(w,h*.5,w/2,h);x.quadraticCurveTo(0,h*.5,w/2,0);x.fill();x.strokeStyle='rgba(200,220,150,.5)';x.lineWidth=1;x.beginPath();x.moveTo(w/2,0);x.lineTo(w/2,h);x.stroke();return c;}
function groundCanvas(){const n=512,c=cnv(n,n),x=c.getContext('2d');x.fillStyle='#a6957a';x.fillRect(0,0,n,n);blobs(x,n,n,70,30,130,'115,135,70',.08,.25);blobs(x,n,n,70,20,90,'90,74,55',.06,.18);
 for(let i=0;i<9000;i++){const v=rnd();x.fillStyle=v<.5?`rgba(60,50,35,${.15+rnd()*.2})`:`rgba(222,207,178,${.1+rnd()*.2})`;x.fillRect(rnd()*n,rnd()*n,1+rnd()*1.5,1+rnd()*1.5);}
 for(let i=0;i<1600;i++){x.strokeStyle=`rgba(${70+rnd()*40|0},${100+rnd()*50|0},${40+rnd()*20|0},.5)`;x.lineWidth=1;const X=rnd()*n,Y=rnd()*n;x.beginPath();x.moveTo(X,Y);x.lineTo(X+(rnd()-.5)*4,Y-3-rnd()*5);x.stroke();}return c;}
function asphaltCanvas(){const n=256,c=cnv(n,n),x=c.getContext('2d');x.fillStyle='#6f6d69';x.fillRect(0,0,n,n);blobs(x,n,n,40,10,60,'40,40,40',.05,.15);for(let i=0;i<7000;i++){const v=40+rnd()*150|0;x.fillStyle=`rgba(${v},${v},${v-3},.35)`;x.fillRect(rnd()*n,rnd()*n,1+rnd(),1+rnd());}return c;}

export const TX={grain:asTex(grainCanvas()),fabric:asTex(softNoiseCanvas(256,'#f4f4f4','0,0,0','255,255,255',3000)),weaveN:normalFrom(weaveCanvas(),2.2),speck:asTex(speckCanvas()),clay:asTex(softNoiseCanvas(256,'#f0ece6','90,50,30','255,240,220',2500)),
 plasterN:normalFrom(plasterCanvas(),1.6),cluster:asTex(clusterCanvas()),leaf:asTex(leafCanvas()),snake:asTex(snakeCanvas()),leaflet:asTex(leafletCanvas()),bark:asTex(barkCanvas(),1,2),ground:asTex(groundCanvas(),30,30),asphalt:asTex(asphaltCanvas(),40,4)};
TX.weaveN.repeat.set(8,8);TX.fabric.repeat.set(2,2);TX.plasterN.repeat.set(2,2);
T.jute=asTex(juteCanvas(),2,2);
/* bedsheet / upholstery prints: repeat so the pattern is life-size */
['pinkfl','orange','redfl','block','ikat','patch'].forEach(k=>T[k].repeat.set(2.6,2.6));T.sofa.repeat.set(2,2);
TX.brickN=normalFrom(T.brick.image,2.5);TX.btileN=normalFrom(T.btile.image,3);TX.ktileN=normalFrom(T.ktile.image,3);TX.paverN=normalFrom(T.pavers.image,2.5);
[TX.cluster,TX.leaf,TX.snake,TX.leaflet].forEach(t=>{t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;});

/* ---------- shared materials ---------- */
export const WOOD=WM('#6b4a33',.5),WOODL=WM('#9a6b43',.5),DARKW=WM('#3a2820',.45),TEAK=WM('#7a4f2e',.42),WHITE=M('#f4f3ef',{roughness:.1}),STEEL=M('#ccd0d3',{metalness:1,roughness:.28}),BLACK=M('#1d1d1f',{roughness:.4}),BRASS=M('#c9a04a',{metalness:1,roughness:.3});
export const GLASS=new THREE.MeshPhysicalMaterial({color:'#cfe2ea',transparent:true,opacity:.22,roughness:.02,metalness:0,envMapIntensity:1.6,depthWrite:false});
export const CLEAR=new THREE.MeshPhysicalMaterial({color:'#e4f0f3',transparent:true,opacity:.14,roughness:.02,metalness:0,envMapIntensity:1.6,depthWrite:false});
export const MIRROR=M('#e3eaec',{metalness:1,roughness:.04});
export const LAMM=WM('#5a3c26',.45),PILLOW=FM('#f3efe6');
const OXR=new THREE.MeshPhysicalMaterial({color:'#8c3b2b',map:T.oxide,roughness:.35,clearcoat:.6,clearcoatRoughness:.15});export const STEP=[OXR,OXR,new THREE.MeshPhysicalMaterial({color:'#9c3f2e',map:T.oxide,roughness:.35,clearcoat:.7,clearcoatRoughness:.12}),OXR,OXR,OXR];
export const RAIL=M('#cfd3d6',{metalness:.8,roughness:.25}),IRON=M('#2b2a2a',{metalness:.4,roughness:.6});

/* ---------- lamps (emissive) and night-light anchors ---------- */
export const LAMPS=[];
/* emissive lamp material: body colour by day, glowing (above 1, so bloom picks it up) at night */
export function lamp(c='#ffd9a0',base=1,body,dbl){const m=new THREE.MeshStandardMaterial({color:body||c,emissive:c,emissiveIntensity:.0,roughness:.4,side:dbl?THREE.DoubleSide:THREE.FrontSide});m.userData.base=base;LAMPS.push(m);return m;}
export function setLamps(night){LAMPS.forEach(m=>m.emissiveIntensity=(night?3.2:.04)*m.userData.base);}
export const WARM='#ffcf8f',NEUTRAL='#ffe8c8',TUBE='#eef3ff';
export function anchor(f,room,x,y,d,o={}){ANCH.push({f,room,p:hp(x,y,d),col:o.col||WARM,i:o.i||9,dist:o.dist||7.5});}

/* ---------- walls & openings ---------- */
const OD={door:[0,2.1],curtain:[0,2.1],steel:[0,2.5],archdoor:[0,2.5],win:[.9,1.2],vent:[2.25,.5],grill:[1,1.2],open:[0,2.75]};
function isExt(w){return w.f<2&&(w.c<.2||w.c>13.2||(w.a==='d'&&w.c>9.6));}
function extSide(w){return w.c<.2?-1:1;}
export function brickMat(len,h){const rx=Math.max(1,len/.96),ry=Math.max(1,h/.64),k='brk'+rx.toFixed(2)+ry.toFixed(2);return matC[k]||(matC[k]=new THREE.MeshStandardMaterial({map:rep(T.brick,rx,ry),normalMap:rep(TX.brickN,rx,ry),normalScale:new THREE.Vector2(1.2,1.2),roughness:.92}));}
export function wallMat(c){const k='wall'+c;return matC[k]||(matC[k]=new THREE.MeshStandardMaterial({color:c,normalMap:TX.plasterN,normalScale:new THREE.Vector2(.25,.25),roughness:.9}));}
function tileMat(t,n,rx,ry){const k='tile'+t.uuid+rx.toFixed(2)+ry.toFixed(2);return matC[k]||(matC[k]=new THREE.MeshStandardMaterial({map:rep(t,rx,ry),normalMap:rep(n,rx,ry),normalScale:new THREE.Vector2(.8,.8),roughness:.18}));}
function faceMat(f,x,d,side,len,h){const r=roomAt(f,x,d);const v=r?(r.w[side]||r.w.def):(f===2?'BRICK':EXT);if(v==='BRICK')return brickMat(len,h);if(v==='TILE')return tileMat(T.btile,TX.btileN,Math.max(1,len/.9),Math.max(1,h/.9));if(v==='KTILE')return tileMat(T.ktile,TX.ktileN,Math.max(1,len/1.0),Math.max(1,h/.5));return wallMat(v);}
function wallPiece(f,w,s,e,y0,y1){
 const lv=L[f],t=w.t,c=w.c,cut=M(CUTC),j=M(JAMB),m=(s+e)/2,len=e-s,h=y1-y0;
 if(w.a==='x'){const A=faceMat(f,m,c-t/2-.05,'n',len,h),B=faceMat(f,m,c+t/2+.05,'s',len,h);return hbox(s,e,lv+y0,lv+y1,c-t/2,c+t/2,[j,j,cut,cut,A,B],FL[f],true);}
 const A=faceMat(f,c+t/2+.05,m,'w',len,h),B=faceMat(f,c-t/2-.05,m,'e',len,h);return hbox(c-t/2,c+t/2,lv+y0,lv+y1,s,e,[A,B,cut,cut,j,j],FL[f],true);
}
export function buildWall(w){
 const f=w.f,lv=L[f],H=w.h||(L[f+1]-SLAB-lv);w.t=w.t||.23;
 const ops=(w.o||[]).map(o=>Object.assign({sill:OD[o.k][0],h:OD[o.k][1]},o)).sort((a,b)=>a.at-b.at);
 const pcs=[];let cur=w.s;
 for(const o of ops){const a=o.at-o.w/2,b=o.at+o.w/2;if(a>cur+.001)pcs.push([cur,a,0,H]);if(o.sill>.001)pcs.push([a,b,0,o.sill]);if(o.sill+o.h<H-.001)pcs.push([a,b,o.sill+o.h,H]);cur=b;}
 if(w.e>cur+.001)pcs.push([cur,w.e,0,H]);
 const bp=new Set();for(const r of ROOMS)if(r.f===f)for(const q of r.r)(w.a==='x'?[q[0],q[2]]:[q[1],q[3]]).forEach(v=>bp.add(+v.toFixed(3)));
 const bps=[...bp].sort((a,b)=>a-b);
 for(const p of pcs){let a=p[0];for(const v of bps)if(v>a+.02&&v<p[1]-.02){wallPiece(f,w,a,v,p[2],p[3]);a=v;}wallPiece(f,w,a,p[1],p[2],p[3]);}
 for(const o of ops)opening(w,o);
}
function opening(w,o){
 const f=w.f,par=FL[f],lv=L[f],t=w.t,c=w.c,a=o.at-o.w/2,b=o.at+o.w/2,y0=lv+o.sill,y1=lv+o.sill+o.h,k=o.k;
 if(k==='open')return;
 const wb=(p0,p1,q0,q1,Y0,Y1,m)=>w.a==='x'?hbox(p0,p1,Y0,Y1,c+q0,c+q1,m,par,true):hbox(c+q0,c+q1,Y0,Y1,p0,p1,m,par,true);
 const plane=(p0,p1,Y0,Y1,q,m,hideOnly)=>{const me=new THREE.Mesh(new THREE.PlaneGeometry(p1-p0,Y1-Y0),m);const pm=(p0+p1)/2;if(w.a==='x')me.position.set(HX+pm,(Y0+Y1)/2,-(HD+c+q));else{me.position.set(HX+c+q,(Y0+Y1)/2,-(HD+pm));me.rotation.y=Math.PI/2;}me.castShadow=true;me.userData.cl={y0:Y0,y1:Y1,b:0,hide:hideOnly};par.add(me);return me;};
 const fc=M(o.fc||(k==='door'?'#4e3324':(k==='steel'||k==='archdoor')?'#2f6e9f':'#efe9de'));
 const ft=.05,fd=Math.min(t,.12);
 wb(a,a+ft,-fd/2,fd/2,y0,y1,fc);wb(b-ft,b,-fd/2,fd/2,y0,y1,fc);wb(a,b,-fd/2,fd/2,y1-ft,y1,fc);
 if(o.sill>0)wb(a,b,-fd/2-.02,fd/2+.02,y0,y0+ft,fc);
 const xs=w.xs??(isExt(w)?extSide(w):0);
 if(k==='win'||k==='vent'||k==='grill'){
  if(k!=='grill')wb(a+ft,b-ft,-.006,.006,y0+ft,y1-ft,GLASS);
  const kind=o.g||(k==='vent'?'bars':'deco');
  plane(a+ft,b-ft,y0+ft,y1-ft,(o.gs??xs)*(t/2+.012)||.03,grillMat(kind,b-a,y1-y0));
  if(o.arch&&xs){const r=(b-a)/2,q=xs*(t/2+.014);const g=new THREE.CircleGeometry(r,24,0,Math.PI);const me=new THREE.Mesh(g,grillMat('fan',1,1));const back=new THREE.Mesh(g,M('#4a5358',{roughness:.3}));const ring=new THREE.Mesh(new THREE.TorusGeometry(r,.045,6,24,Math.PI),M('#e6dcc8'));[me,ring,back].forEach(o2=>{const qq=o2===back?q-xs*.006:q;if(w.a==='x')o2.position.set(HX+o.at,y1,-(HD+c+qq));else{o2.position.set(HX+c+qq,y1,-(HD+o.at));o2.rotation.y=Math.PI/2;}o2.userData.cl={y0:y1,y1:y1+r,b:0,hide:1};par.add(o2);});}
  if(o.cur){const cs=o.cs??-xs;curtain(o.cur,a-.12,b+.12,y0-.15,y1+.12,cs*(t/2+.04),false);}
 }
 if(k==='curtain')curtain(o.cc,a+.02,b-.02,lv+.03,y1-.04,(o.cs||1)*(t/2+.035),true);
 if(k==='steel'){wb(a+ft,b-ft,-.02,.02,lv,lv+2.1,M('#b9bdc0',{metalness:.35,roughness:.5}));wb(a,b,-fd/2,fd/2,lv+2.1,lv+2.15,fc);plane(a+ft,b-ft,lv+2.15,y1-ft,0,grillMat('mesh',b-a,.3));}
 if(k==='archdoor'){wb(a,b,-fd/2,fd/2,lv+2.1,lv+2.16,fc);plane(a+ft,b-ft,lv+2.16,y1-ft,0,grillMat('decob',1,1));}
 if(k==='door'||k==='archdoor'){
  const lw=(b-a)-2*ft,lh=2.1-ft-.01,th=.04,th0=(o.open??75)*Math.PI/180,side=o.side||1,hs=o.hinge!=='e';
  const piv=new THREE.Group();const hpnt=hs?a+ft:b-ft;
  const mat=o.lc?WM(o.lc,.5):LAMM;const leaf=doorLeaf(lw,lh,th,mat,hs?1:-1);
  if(w.a==='x'){piv.position.copy(hp(hpnt,lv,c));leaf.position.set(hs?lw/2:-lw/2,lh/2+.005,0);piv.rotation.y=(hs?1:-1)*side*th0;}
  else{piv.position.copy(hp(c,lv,hpnt));leaf.rotation.y=Math.PI/2;leaf.position.set(0,lh/2+.005,hs?-lw/2:lw/2);piv.rotation.y=(hs?-1:1)*side*th0;}
  leaf.userData.cl={y0:lv+.005,y1:lv+lh+.005,b:lv};piv.add(leaf);par.add(piv);
 }
 /* fabric with real folds: drawn to the sides on windows, closed across a doorway */
 function curtain(col,p0,p1,Y0,Y1,q,full){const h=Y1-Y0,mk=(a,b,amp,per)=>{const l=b-a,segs=Math.max(8,Math.round(l/.02)),geo=new THREE.PlaneGeometry(l,h,segs,1),pos=geo.attributes.position,k=2*Math.PI/per;for(let i=0;i<pos.count;i++){const x=pos.getX(i);pos.setZ(i,Math.sin((x+l/2)*k)*amp);}geo.computeVertexNormals();
   const me=new THREE.Mesh(geo,FM(col,{side:THREE.DoubleSide}));const pm=(a+b)/2;if(w.a==='x')me.position.set(HX+pm,(Y0+Y1)/2,-(HD+c+q));else{me.position.set(HX+c+q,(Y0+Y1)/2,-(HD+pm));me.rotation.y=Math.PI/2;}me.castShadow=me.receiveShadow=true;me.userData.cl={y0:Y0,y1:Y1,b:0};par.add(me);};
  if(full)mk(p0,p1,.03,.14);else{const pw=Math.max(.25,(p1-p0)*.28);mk(p0,p0+pw,.045,.11);mk(p1-pw,p1,.045,.11);}
  wb(p0-.05,p1+.05,q-.012,q+.012,Y1,Y1+.025,STEEL);}
}

/* door leaf with raised panels on both faces and lever handles at the free edge */
function doorLeaf(lw,lh,th,mat,free){const g=Gp();B(g,lw,lh,th,0,-lh/2,0,mat,.006);const st=.1,cols=lw>.8?2:1,rows=3,pw=(lw-st*(cols+1))/cols,ph=(lh-st*(rows+1))/rows;
 for(let i=0;i<cols;i++)for(let j=0;j<rows;j++)B(g,pw,ph,th+.014,-lw/2+st+pw/2+i*(pw+st),-lh/2+st+j*(ph+st),0,mat,.008);
 for(const s of[-1,1]){B(g,.04,.16,.012,free*(lw/2-.07),-lh/2+.92,s*(th/2+.006),BRASS,.005);const lv=B(g,.12,.018,.02,free*(lw/2-.1),-lh/2+1.0,s*(th/2+.03),BRASS,.008);}
 return bake(g);}
/* floors: one thin slab per room rectangle (oxide floors are glossier) */
export function floors(){for(const r of ROOMS){if(r.nofloor)continue;const base=r.base??L[r.f];
 const q0=r.r[0],rx=Math.max(1,(q0[2]-q0[0])/2.2),ry=Math.max(1,(q0[3]-q0[1])/2.2);
 const fm=r.ox?new THREE.MeshPhysicalMaterial({color:r.fl,map:rep(T.oxide,rx,ry),roughness:.32,clearcoat:.75,clearcoatRoughness:.1}):(r.w&&r.w.def==='TILE')?new THREE.MeshStandardMaterial({color:r.fl||'#a3a9aa',map:rep(T.btile,rx*3,ry*3),normalMap:rep(TX.btileN,rx*3,ry*3),roughness:.5}):TM(T.concrete,r.fl||(r.f===0?'#8f9293':r.f===1?'#8d8b87':'#b9b3a6')).clone();r.fmat=fm;
 for(const q of r.r){const me=hbox(q[0]+.001,q[2]-.001,base,base+.012,q[1]+.001,q[3]-.001,fm,FL[r.f]);me.castShadow=false;r.meshes.push(me);
  if(r.bd){const bm=hbox(q[0]+.001,q[2]-.001,base,base+.008,q[1]+.001,q[3]-.001,M(r.bd,{roughness:.3}),FL[r.f]);bm.castShadow=false;me.scale.set(1-.5/(q[2]-q[0]),1,1-.5/(q[3]-q[1]));me.position.y+=.004;}}}}
export function slabHole(f,x0,x1,d0,d1,y0,y1,m,hole){const[hx0,hd0,hx1,hd1]=hole;hbox(x0,x1,y0,y1,d0,hd0,m,FL[f]);hbox(x0,x1,y0,y1,hd1,d1,m,FL[f]);hbox(x0,hx0,y0,y1,hd0,hd1,m,FL[f]);hbox(hx1,x1,y0,y1,hd0,hd1,m,FL[f]);}
export const SLABM=M('#e9e4dc');
export const HOLE=[.23,7.33,3.4,9.32];

/* ---------- stairs (dog-leg, same in both versions) ---------- */
function flight(f,xs,xe,d0,d1,ya,yb,solid){const n=9,g=(xe-xs)/n,r=(yb-ya)/n;for(let i=0;i<n;i++){const xa=xs+i*g,xb=xs+(i+1)*g,top=ya+(i+1)*r;hbox(Math.min(xa,xb),Math.max(xa,xb),solid?ya:top-.3,top,d0,d1,STEP,FL[f]);}}
export const XS=3.4,XL=1.4;
export function stairs(){for(const f of[0,1]){const y0=L[f],ym=L[f]+1.55,y1=L[f+1];
 flight(f,XS,XL,7.33,8.28,y0,ym,f===0);hbox(.23,XL,ym-.3,ym,7.33,9.32,STEP,FL[f]);flight(f,XL,XS,8.38,9.32,ym,y1,false);
 const ra=hp(XS,y0+1.05,8.33),rb=hp(XL,ym+.9,8.33),rc=hp(XS,y1+.9,8.33);rod(FL[f],ra,rb,.025,RAIL);rod(FL[f],rb,rc,.025,RAIL);
 for(let i=0;i<=8;i++){const x=XS-i*.25;if(x<=XL+.02)break;const yb=y0+Math.min(9,Math.ceil((XS-x)/(2/9)+.001))*(1.55/9);const yt=y0+1.05+(XS-x)/2*(ym+.9-y0-1.05);rod(FL[f],hp(x,yb,8.32),hp(x,yt,8.32),.009,IRON);}
 for(let i=1;i<=8;i++){const x=XL+i*.25;if(x>XS-.05)break;const yb=ym+Math.min(9,Math.ceil((x-XL)/(2/9)-.001))*(1.55/9);const yt=ym+.9+(x-XL)/2*(y1-ym);rod(FL[f],hp(x,yb,8.34),hp(x,yt,8.34),.009,IRON);}
}}

/* ---------- facade pieces ---------- */
const TILEM=TM(rep(T.tile,7,1));
export function awning(x0,x1,dt,yt,db,yb,par){const len=Math.hypot(dt-db,yt-yb),mid=[(x0+x1)/2,(yt+yb)/2,(dt+db)/2];const me=new THREE.Mesh(BG(x1-x0,.05,len),[M(EXT),M(EXT),TM(rep(T.tile,Math.max(1,(x1-x0)/1.6),1)),M('#e9e1d3'),M('#b85a40'),M(EXT)]);me.position.copy(hp(mid[0],mid[1],mid[2]));me.rotation.x=Math.atan2(yt-yb,dt-db);me.castShadow=me.receiveShadow=true;par.add(me);return me;}
export function rail(f,x0,d0,x1,d1,yb,lat=true,kind='lattice'){const par=FL[f],t=.13,len=Math.hypot(x1-x0,d1-d0),n=Math.max(1,Math.round(len/2.6));
 const solidH=lat?.3:1.0;
 const g=new THREE.Mesh(BG(len,solidH,t),M(EXT));g.position.copy(hp((x0+x1)/2,yb+solidH/2,(d0+d1)/2));g.rotation.y=Math.atan2(d1-d0,x1-x0);g.castShadow=g.receiveShadow=true;par.add(g);
 if(lat){vplane(HX+x0,HD+d0,HX+x1,HD+d1,yb+.3,yb+.98,grillMat(kind,len,.68),par);const top=new THREE.Mesh(BG(len,.07,t+.03),M('#e8dcb6'));top.position.copy(hp((x0+x1)/2,yb+1.015,(d0+d1)/2));top.rotation.y=g.rotation.y;top.castShadow=true;par.add(top);}
 for(let i=0;i<=n;i++){const u=i/n,x=x0+(x1-x0)*u,d=d0+(d1-d0)*u;hbox(x-.15,x+.15,yb,yb+1.12,d-.15,d+.15,M('#efe5d2'),par);}
}
export function porchGrill(x1){const f=0,gm=grillMat('gate',x1-.1,2.5);vplane(HX+.1,HD-.72,HX+x1,HD-.72,L[0],L[0]+2.5,gm,FL[0],true);vplane(HX+.1,HD-.72,HX+.1,HD,L[0],L[0]+2.5,grillMat('gate',.7,2.5),FL[0],true);vplane(HX+x1,HD-.72,HX+x1,HD,L[0],L[0]+2.5,grillMat('gate',.7,2.5),FL[0],true);hbox(.05,x1+.05,L[0]+2.5,L[0]+2.58,-.76,-.68,M('#e3d4c1'),FL[0],true);}
export function plinth(porchTo){hbox(0,9.8,0,L[0],0,13.4,M(PLINTH),FL[0]);hbox(0,porchTo,0,L[0]-.02,-.75,0,M(PLINTH),FL[0]);
 [[-.9,-.6,.15],[-.6,-.3,.3],[-.3,0,.45]].forEach(s=>hbox(6.0,9.0,0,s[2],s[0],s[1],[M(PLINTH),M(PLINTH),M('#a6a29b'),M(PLINTH),M(PLINTH),M(PLINTH)],FL[0]));}
export function mumtyRoof(){hbox(-.1,3.8,L[2]+2.45,L[2]+2.57,7.0,9.65,M('#bdb6aa'),FL[2]);const me=new THREE.Mesh(BG(.9,.03,1.3),TM(rep(T.sheet,3,1)));me.position.copy(hp(3.95,L[2]+2.25,8.8));me.rotation.z=-.25;me.castShadow=true;FL[2].add(me);}

/* ---------- furniture kit (local metres, origin at floor centre, front = +z) ----------
   Pieces are modelled with rounded boxes, soft upholstered shapes (superellipsoids), turned (lathe) parts and
   tapered legs, then merged per material when placed, so a room stays light to draw. */
export const Gp=()=>new THREE.Group();
const rbC={};export function RBG(w,h,d,r,s){r=Math.max(.0005,Math.min(r,w/2-.0002,h/2-.0002,d/2-.0002));s=s??(r>.025?3:1);const k=w.toFixed(3)+'|'+h.toFixed(3)+'|'+d.toFixed(3)+'|'+r.toFixed(4)+'|'+s;return rbC[k]||(rbC[k]=new RoundedBoxGeometry(w,h,d,s,r));}
function mesh(geo,m,g){const me=new THREE.Mesh(geo,M(m));me.castShadow=me.receiveShadow=true;g.add(me);return me;}
export function B(g,w,h,d,x,y,z,m,r){const mn=Math.min(w,h,d),rr=r??(mn>=.02?Math.min(.012,mn*.25):0);const me=mesh(rr>0?RBG(w,h,d,rr):BG(w,h,d),m,g);me.position.set(x,y+h/2,z);return me;}
const gC={};function cylG(rt,rb,h,seg,open){const k='c'+[rt,rb,h,seg,open?1:0].map(v=>(+v).toFixed(4)).join('|');return gC[k]||(gC[k]=new THREE.CylinderGeometry(rt,rb,h,seg,1,!!open));}
export function Cy(g,rt,rb,h,x,y,z,m,seg=20){const me=mesh(cylG(rt,rb,h,seg),m,g);me.position.set(x,y+h/2,z);return me;}
/* soft shape: superellipsoid with an exponent per axis (small = boxy, 1 = round) and exact normals */
export function SFG(w,h,d,px=.25,py=.5,pz,seg=18){pz=pz??px;const k='s'+[w,h,d,px,py,pz,seg].map(v=>(+v).toFixed(3)).join('|');if(gC[k])return gC[k];
 const g=new THREE.SphereGeometry(1,seg*2,seg),p=g.attributes.position,n=g.attributes.normal,a=w/2,b=h/2,c=d/2,sp=(v,e)=>Math.sign(v)*Math.pow(Math.abs(v),e);
 for(let i=0;i<p.count;i++){const x=sp(p.getX(i),px),y=sp(p.getY(i),py),z=sp(p.getZ(i),pz);p.setXYZ(i,x*a,y*b,z*c);
  const gx=Math.sign(x)*Math.pow(Math.abs(x),2/px-1)/a,gy=Math.sign(y)*Math.pow(Math.abs(y),2/py-1)/b,gz=Math.sign(z)*Math.pow(Math.abs(z),2/pz-1)/c,l=Math.hypot(gx,gy,gz)||1;n.setXYZ(i,gx/l,gy/l,gz/l);}
 g.computeBoundingSphere();return gC[k]=g;}
export function S(g,w,h,d,x,y,z,m,px,py,pz){const me=mesh(SFG(w,h,d,px,py,pz),m,g);me.position.set(x,y+h/2,z);return me;}
export function lathe(g,pts,m,x=0,y=0,z=0,seg=28){const k='l'+JSON.stringify(pts)+seg;const geo=gC[k]||(gC[k]=new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),seg));const me=mesh(geo,m,g);me.position.set(x,y,z);return me;}
export function tubeP(g,pts,r,m,seg=32,rs=8){const c=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(p[0],p[1],p[2])));return mesh(new THREE.TubeGeometry(c,seg,r,rs,false),m,g);}
export function taper(g,top,bot,h,x,y,z,m){const me=mesh(cylG(top*.7071,bot*.7071,h,4),m,g);me.rotation.y=Math.PI/4;me.position.set(x,y+h/2,z);return me;}
export function legs(g,w,d,h,s,m){for(const sx of[-1,1])for(const sz of[-1,1])taper(g,s,s*.65,h,sx*(w/2-s/2),0,sz*(d/2-s/2),m);}
const torusC={};function torG(r,t){const k=r+'|'+t;return torusC[k]||(torusC[k]=new THREE.TorusGeometry(r,t,6,14));}
function ring(g,r,t,x,y,z,m,rx=Math.PI/2){const me=mesh(torG(r,t),m,g);me.position.set(x,y,z);me.rotation.x=rx;return me;}

/* merge a finished piece into one mesh per material (keeps lamp materials shared, so day/night still switches) */
export function bake(g){g.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(g.matrixWorld).invert(),buckets=new Map(),keep=[];
 g.traverse(o=>{if(!o.isMesh||o===g)return;if(o.userData.keep||o.isInstancedMesh){keep.push(o);return;}let geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();for(const a of Object.keys(geo.attributes))if(!['position','normal','uv'].includes(a))geo.deleteAttribute(a);if(!geo.attributes.uv)geo.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count*2),2));
  geo.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld));const k=o.material.uuid;if(!buckets.has(k))buckets.set(k,{m:o.material,list:[],shadow:o.castShadow});buckets.get(k).list.push(geo);});
 const out=Gp();out.position.copy(g.position);out.rotation.copy(g.rotation);out.scale.copy(g.scale);
 for(const {m,list,shadow} of buckets.values()){const merged=mergeGeometries(list,false);if(!merged)continue;const me=new THREE.Mesh(merged,m);me.castShadow=shadow&&!m.transparent;me.receiveShadow=true;out.add(me);}
 for(const o of keep){const wm=new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld);o.parent.remove(o);wm.decompose(o.position,o.quaternion,o.scale);out.add(o);}
 return out;}

/* ---------- materials ---------- */
export function WM(c,rough=.55,o){const k='W'+c+rough+(o?JSON.stringify(o):'');return matC[k]||(matC[k]=new THREE.MeshStandardMaterial(Object.assign({color:c,map:TX.grain,roughness:rough},o||{})));}
export function FM(c,o){const k='F'+c+(o?JSON.stringify(o):'');return matC[k]||(matC[k]=new THREE.MeshStandardMaterial(Object.assign({color:c,map:TX.fabric,normalMap:TX.weaveN,normalScale:new THREE.Vector2(.7,.7),roughness:.95},o||{})));}
/* velvety upholstery: physical sheen */
export function FMs(c){const k='Fs'+c;if(matC[k])return matC[k];const col=new THREE.Color(c);return matC[k]=new THREE.MeshPhysicalMaterial({color:col,map:TX.fabric,normalMap:TX.weaveN,normalScale:new THREE.Vector2(.6,.6),roughness:.9,sheen:.7,sheenRoughness:.5,sheenColor:col.clone().lerp(new THREE.Color('#ffffff'),.35)});}
function quartz(c){return M(c,{roughness:.16,map:TX.speck});}
const CER=()=>M('#f6f5f1',{roughness:.06});
const SS=()=>M('#bcc0c3',{metalness:1,roughness:.3});

export function bed(w,l,sheet){const g=Gp(),F=WOOD;
 B(g,w,.24,l,0,.08,0,F,.015);legs(g,w-.02,l-.02,.08,.07,F);
 B(g,w+.04,.95,.06,0,0,-l/2-.01,F,.02);B(g,w-.14,.42,.025,0,.42,-l/2+.025,WM('#5a3c28'),.008);B(g,w+.06,.06,.09,0,.95,-l/2-.01,F,.025);
 S(g,w-.04,.18,l-.08,0,.31,0,FM('#f2eee6'),.12,.35);
 const L2=l*.86;B(g,w+.02,.04,L2,0,.46,l/2-L2/2,M(sheet),.015);for(const s of[-1,1])B(g,.012,.17,L2,s*(w/2+.008),.3,l/2-L2/2,M(sheet),.004);
 const n=w>1.2?2:1;for(let i=0;i<n;i++){const p=S(g,n>1?w*.42:w*.7,.14,.4,n>1?(i?1:-1)*w*.23:0,.47,-l/2+.3,FM('#f7f3ea'),.3,.85);p.rotation.x=-.28;}return g;}
export function cot(){const g=Gp();for(const sx of[-1,1])for(const sz of[-1,1])Cy(g,.014,.014,.37,sx*.36,0,sz*.88,STEEL,8);B(g,.78,.04,1.88,0,.35,0,M('#5a5f63',{metalness:.6,roughness:.4}),.01);B(g,.72,.02,1.82,0,.39,0,TM(T.woven),.005);return g;}
export function charpai(){const g=Gp();for(const sx of[-1,1])for(const sz of[-1,1])lathe(g,[[0,0],[.045,0],[.05,.06],[.035,.15],[.045,.3],[.035,.44],[0,.44]],WOODL,sx*.42,0,sz*.94);for(const s of[-1,1]){B(g,.06,.07,1.95,s*.42,.33,0,WOODL,.015);B(g,.9,.07,.06,0,.33,s*.94,WOODL,.015);}B(g,.78,.025,1.82,0,.37,0,TM(T.rope),.006);return g;}
export function sofa(len,fab){const g=Gp(),Wd=WOODL,F=fab||FM('#8a6a55');B(g,len,.07,.72,0,.3,0,Wd,.012);for(const sx of[-1,1])for(const sz of[-1,1])taper(g,.06,.045,.3,sx*(len/2-.05),0,sz*(.72/2-.05),Wd);
 for(const s of[-1,1]){B(g,.06,.34,.06,s*(len/2-.04),.37,.3,Wd,.012);B(g,.08,.04,.72,s*(len/2-.04),.69,0,Wd,.015);B(g,.06,.62,.06,s*(len/2-.04),.37,-.33,Wd,.012);}
 B(g,len-.08,.06,.05,0,.9,-.33,Wd,.015);const ns=Math.max(4,Math.round(len/.12));for(let i=0;i<ns;i++)B(g,.03,.48,.018,-len/2+.1+i*(len-.2)/(ns-1),.42,-.335,Wd,.006);
 const n=Math.max(1,Math.round(len/.65)),cw=(len-.14)/n;for(let i=0;i<n;i++){const x=-len/2+.07+cw*(i+.5);B(g,cw-.02,.12,.62,x,.37,.03,F,.045);const b=B(g,cw-.03,.42,.1,x,.46,-.27,F,.045);b.rotation.x=-.1;}return g;}
export function pchair(col,arms){const g=Gp(),m=M(col,{roughness:.32}),m2=M(col,{roughness:.32,side:THREE.DoubleSide});S(g,.46,.05,.44,0,.41,0,m,.25,.6);
 const bk=new THREE.Mesh(gC.chairBack||(gC.chairBack=new THREE.CylinderGeometry(.42,.42,.42,18,1,true,Math.PI-.55,1.1)),m2);bk.position.set(0,.68,.24);bk.rotation.x=-.1;bk.castShadow=true;g.add(bk);
 for(const sx of[-1,1])for(const sz of[-1,1]){const l=Cy(g,.02,.015,.44,sx*.2,0,sz*.19,m,10);l.rotation.z=sx*.07;l.rotation.x=-sz*.07;}
 if(arms)for(const s of[-1,1])tubeP(g,[[s*.22,.44,.2],[s*.24,.6,.16],[s*.24,.63,-.04],[s*.22,.62,-.17]],.017,m,16,8);return g;}
export function table(w,d,h,m){const g=Gp();B(g,w,.04,d,0,h-.04,0,m,.01);B(g,w-.1,.08,d-.1,0,h-.12,0,m,.006);legs(g,w-.02,d-.02,h-.04,.05,m);return g;}
export function diwan(w,l,top){const g=Gp();B(g,w,.36,l,0,.04,0,WOOD,.015);legs(g,w-.04,l-.04,.06,.07,WOOD);B(g,w-.02,.1,l-.02,0,.4,0,M(top),.035);return g;}
export function almirah(w,h,d,front,body){const g=Gp(),bd=body||M('#8d9196',{metalness:.35,roughness:.45}),fr=front||M('#9aa0a5',{metalness:.35,roughness:.4});
 B(g,w,h,d,0,0,0,bd,.015);for(const s of[-1,1])B(g,w/2-.014,h-.12,.014,s*w/4,.06,d/2+.005,fr,.006);for(const s of[-1,1])B(g,.022,.24,.03,s*.035,h*.5,d/2+.022,STEEL,.008);Cy(g,.012,.012,.012,0,h*.5+.27,d/2+.016,STEEL,10);B(g,w+.03,.04,d+.03,0,h-.04,0,bd,.012);B(g,w,.05,d,0,0,0,'#2b2b2b',.008);return g;}
export function fridge(){const g=Gp(),body=M('#a2a7aa',{metalness:.55,roughness:.35});B(g,.58,1.4,.62,0,.02,0,body,.02);B(g,.56,.006,.01,0,1.05,.312,'#4b4f52',.002);B(g,.022,.32,.03,.24,.62,.33,STEEL,.008);B(g,.022,.16,.03,.24,1.15,.33,STEEL,.008);B(g,.2,.08,.15,-.1,1.42,0,M('#e9d9b5'),.02);B(g,.12,.18,.08,.15,1.42,.05,M('#b74b6a'),.02);return g;}
export function basin(){const g=Gp();lathe(g,[[0,0],[.1,0],[.07,.1],[.06,.6],[.09,.68],[0,.68]],CER(),0,0,-.08);S(g,.52,.16,.42,0,.66,0,CER(),.3,.5,.3);B(g,.4,.012,.28,0,.815,.02,M('#d9dcdc',{roughness:.2}),.004);tubeP(g,[[0,.82,-.16],[0,.92,-.15],[0,.93,-.08],[0,.89,-.04]],.01,STEEL);return g;}
export function lpg(){const g=Gp(),red=M('#b32b22',{roughness:.35});lathe(g,[[0,0],[.14,0],[.155,.03],[.155,.46],[.12,.56],[.05,.6],[0,.6]],red,0,0,0);ring(g,.12,.012,0,.04,0,red);Cy(g,.05,.05,.1,0,.6,0,red,14);Cy(g,.02,.02,.06,0,.68,0,STEEL,10);return g;}
export function bin(){const g=Gp();lathe(g,[[0,0],[.15,0],[.17,.42],[.165,.42],[.145,.02],[0,.02]],SS(),0,0,0);ring(g,.168,.008,0,.42,0,SS());return g;}
export function bucket(c){const g=Gp(),m=M(c,{roughness:.35,side:THREE.DoubleSide});lathe(g,[[0,0],[.12,0],[.15,.3],[.145,.3],[.115,.01],[0,.01]],m,0,0,0);ring(g,.15,.008,0,.3,0,m);const h=new THREE.Mesh(new THREE.TorusGeometry(.15,.004,4,20,Math.PI),STEEL);h.position.y=.3;g.add(h);return g;}
export function wc(){const g=Gp();S(g,.38,.36,.52,0,0,.04,CER(),.5,.5,.55);S(g,.39,.035,.48,0,.36,.05,CER(),.4,.5,.55);B(g,.4,.36,.18,0,.36,-.21,CER(),.03);B(g,.42,.03,.2,0,.72,-.21,CER(),.012);Cy(g,.02,.02,.015,.12,.75,-.21,STEEL,10);return g;}
export function geyser(){const g=Gp();const b=S(g,.55,.36,.36,0,0,0,M('#f5f3ee',{roughness:.25}),.3,1,1);b.position.y=.18;B(g,.12,.06,.01,0,.2,.18,'#c9342f',.004);for(const s of[-1,1])Cy(g,.012,.012,.12,s*.1,-.1,0,STEEL,8);g.userData.k='geyser';g.userData.a=Array.from(arguments);return g;}
export function acUnit(){const g=Gp();B(g,.66,.42,.62,0,0,0,'#e7e8e3',.02);B(g,.6,.3,.012,0,.06,.31,M('#9aa0a4',{roughness:.6}),.004);for(let i=0;i<8;i++)B(g,.58,.008,.02,0,.08+i*.035,.316,'#7d8387',.002);return g;}
export function splitAC(){const g=Gp();B(g,.95,.3,.22,0,0,0,M('#f3f4f1',{roughness:.3}),.05);B(g,.82,.035,.012,0,.03,.105,'#5a6064',.006);B(g,.06,.02,.01,.38,.24,.112,'#7fd0ff',.004);g.userData.k='ac';g.userData.a=Array.from(arguments);return g;}
export function fan(){const g=Gp(),C=M('#5a3c2c',{roughness:.35});Cy(g,.012,.012,.32,0,.1,0,C,8);lathe(g,[[0,0],[.07,0],[.045,.06],[0,.07]],C,0,.38,0);lathe(g,[[0,0],[.1,0],[.115,.04],[.1,.09],[.05,.12],[0,.12]],C,0,0,0);
 for(let i=0;i<3;i++){const p=Gp();const m=new THREE.Mesh(bladeG(),WM('#4c3428',.45));m.castShadow=true;p.add(m);B(p,.14,.018,.05,.12,.035,0,C,.006);p.rotation.y=i*Math.PI*2/3;g.add(p);}g.userData.k='fan';g.userData.a=Array.from(arguments);return g;}
function bladeG(){if(gC.blade)return gC.blade;const s=new THREE.Shape();s.moveTo(.15,-.045);s.lineTo(.6,-.065);s.quadraticCurveTo(.68,0,.6,.065);s.lineTo(.15,.045);s.closePath();const geo=new THREE.ExtrudeGeometry(s,{depth:.007,bevelEnabled:false});geo.rotateX(-Math.PI/2);geo.rotateX(.08);geo.translate(0,.05,0);return gC.blade=geo;}
export function tube(){const g=Gp();B(g,1.24,.035,.05,0,-.035,0,'#e9e9e6',.008);const me=new THREE.Mesh(cylG(.016,.016,1.18,12),lamp(TUBE,1.2,'#f4f6f8'));me.rotation.z=Math.PI/2;me.position.y=-.02;me.position.z=.012;g.add(me);return g;}
export function frame(w,h){const g=Gp();B(g,w,h,.03,0,0,0,DARKW,.006);B(g,w-.06,h-.06,.006,0,.03,.016,'#efe8da',.001);B(g,w-.12,h-.12,.004,0,.06,.02,TM(T.photo),.001);return g;}
export function pic(w,h,c,fc='#c99a3a'){const g=Gp();B(g,w,h,.035,0,0,0,M(fc,{metalness:fc==='#c99a3a'?.8:0,roughness:.35}),.006);B(g,w-.06,h-.06,.006,0,.03,.018,'#f2ece0',.001);B(g,w-.12,h-.12,.004,0,.06,.022,c,.001);return g;}
export function suitcase(w,h,d,c){const g=Gp();B(g,w,h,d,0,.03,0,M(c,{roughness:.4}),.03);for(let i=1;i<4;i++)B(g,w+.004,.01,d+.004,0,.03+h*i/4,0,M(c,{roughness:.3}),.004);B(g,.16,.04,.03,0,h+.03,0,BLACK,.01);for(const s of[-1,1])Cy(g,.02,.02,.03,s*(w/2-.04),0,d/2-.04,BLACK,10);return g;}
export function washer(){const g=Gp();B(g,.56,.8,.54,0,0,0,CER(),.025);B(g,.56,.06,.54,0,.8,0,M('#6f4f35',{roughness:.4}),.02);B(g,.56,.12,.1,0,.86,-.22,M('#4a3324',{roughness:.4}),.02);for(let i=0;i<4;i++)Cy(g,.022,.022,.02,.18-i*.09,.98,-.17,'#e9d8c0',10);return g;}
export function washerF(){const g=Gp();B(g,.6,.85,.58,0,0,0,CER(),.03);ring(g,.2,.025,0,.45,.3,M('#c9cdd0',{metalness:.8,roughness:.25}),0);const d=new THREE.Mesh(new THREE.CircleGeometry(.19,32),M('#2b3a46',{roughness:.05,transparent:true,opacity:.85}));d.position.set(0,.45,.296);g.add(d);B(g,.6,.08,.02,0,.75,.29,'#d9dcdc',.006);Cy(g,.03,.03,.02,.2,.79,.3,STEEL,14).rotation.x=Math.PI/2;g.userData.k='washer';g.userData.a=Array.from(arguments);return g;}
export function sack(){const g=Gp();S(g,.46,.72,.32,0,0,0,TM(T.jute,'#efe9dc'),.45,.4,.45);B(g,.47,.22,.33,0,.22,0,M('#e3912a',{roughness:.8}),.08);return g;}
export function bottles(){const g=Gp();const m=M('#8fc3e8',{transparent:true,opacity:.7,roughness:.15});for(let i=0;i<3;i++)lathe(g,[[0,0],[.12,0],[.13,.03],[.13,.2],[.07,.26],[.04,.28],[0,.28]],m,0,i*.28,0,18);return g;}
export function dresser(){const g=Gp();B(g,.9,1.7,.45,0,0,0,DARKW,.012);B(g,.006,1.5,.46,0,.1,0,'#251a14',.002);for(const s of[-1,1])B(g,.02,.18,.02,s*.04,.85,.235,BRASS,.006);return g;}
export function mirrorStand(){const g=Gp();B(g,.5,.7,.35,0,0,0,WOODL,.012);B(g,.42,1.0,.04,0,.7,-.14,WOODL,.012);B(g,.34,.86,.01,0,.77,-.115,MIRROR,.003);return g;}
export function mirror(w,h,fc){const g=Gp();B(g,w,h,.03,0,0,0,fc||'#d7c9a8',.008);B(g,w-.06,h-.06,.005,0,.03,.017,MIRROR,.002);return g;}
export function loft(len,dep){const g=Gp();B(g,len,.07,dep,0,0,0,'#ebe4d8',.01);return g;}
export function counter(len){const g=Gp();B(g,len,.78,.6,0,0,0,M('#cfc6b8',{roughness:.6}),.01);B(g,len,.04,.62,0,.78,0,quartz('#2e2b29'),.008);g.userData.k='counter';g.userData.a=Array.from(arguments);return g;}
export function stove(){const g=Gp();B(g,.62,.07,.36,0,0,0,BLACK,.01);for(const s of[-1,1]){Cy(g,.07,.075,.02,s*.16,.07,0,'#2e2e2e',16);ring(g,.06,.006,s*.16,.1,0,'#1a1a1a');}return g;}
export function drum(c,r=.28,h=.85){const g=Gp(),m=M(c,{roughness:.4});lathe(g,[[0,0],[r*.95,0],[r,.03],[r,h-.03],[r*.95,h],[0,h]],m,0,0,0);for(const f of[.3,.7])ring(g,r+.006,.012,0,h*f,0,m);Cy(g,r*.3,r*.3,.03,r*.35,h,0,m,14);return g;}
export function tvSet(){const g=Gp();B(g,1.02,.6,.04,0,0,0,'#151618',.008);B(g,.98,.56,.004,0,.02,.021,M('#0b0e13',{roughness:.12,metalness:.2}),.001);return g;}
export function meter(){const g=Gp();B(g,.55,.38,.08,0,0,0,'#e5e2da',.01);B(g,.16,.26,.1,-.15,.06,0,'#cfcac0',.01);B(g,.3,.3,.1,.1,.04,0,'#f1efe9',.01);return g;}
export function trunk(c){const g=Gp();B(g,.9,.45,.55,0,0,0,M(c,{metalness:.3,roughness:.5}),.02);B(g,.92,.04,.57,0,.45,0,'#55585b',.01);for(const s of[-1,1])B(g,.04,.45,.565,s*.3,0,0,'#55585b',.006);return g;}
export function clothesPile(){const g=Gp();['#e9c543','#c43d3d','#7a5c9e','#ecd9c6'].forEach((c,i)=>{const s=S(g,.5-i*.06,.07,.4-i*.04,(rnd()-.5)*.1,i*.06,(rnd()-.5)*.1,FM(c),.25,.5);s.rotation.y=(rnd()-.5)*.3;});return g;}
export function memorial(){const g=Gp();B(g,.62,.86,.04,0,0,0,DARKW,.008);B(g,.52,.76,.005,0,.05,.023,TM(T.photo),.001);const m=M('#f08a1c',{roughness:.8});for(let i=0;i<14;i++){const a=i/13;const s=new THREE.Mesh(new THREE.SphereGeometry(.035,8,6),m);s.position.set(-.31+a*.62,.86-Math.sin(a*Math.PI)*.18,.05);g.add(s);}g.children.forEach(c=>{c.rotation.x=-.18;});return g;}
export function stool(c){const g=Gp(),m=M(c,{roughness:.35});S(g,.32,.04,.26,0,.16,0,m,.3,.6);for(const sx of[-1,1])for(const sz of[-1,1]){const l=Cy(g,.018,.014,.17,sx*.12,0,sz*.09,m,8);l.rotation.z=sx*.1;}return g;}
export function flame(g,x,y,z){const fl=new THREE.Mesh(new THREE.SphereGeometry(.018,10,8),lamp('#ffb020',1.6));fl.scale.set(1,1.9,1);fl.position.set(x,y,z);fl.userData.keep=1;g.add(fl);}
export function mandir(jaali){const g=Gp(),GOLD=M('#d9a640',{metalness:1,roughness:.3}),Wd=WM('#7a4a2a',.45);B(g,1.0,.8,.5,0,0,0,Wd,.012);for(const s of[-1,1])B(g,.47,.7,.012,s*.245,.05,.255,WM('#8a5a36',.4),.004);B(g,.94,.85,.44,0,.8,0,M('#e9d6a8',{roughness:.6}),.01);B(g,.78,.66,.02,0,.88,.21,'#5a2418',.004);
 [[-.22,'#e0752e'],[0,'#c9342f'],[.22,'#3f6fb3']].forEach(([x,c])=>{B(g,.18,.26,.02,x,1.06,.215,c,.004);B(g,.2,.28,.012,x,1.05,.208,GOLD,.003);});
 if(jaali){for(const s of[-1,1]){const p=new THREE.Mesh(new THREE.PlaneGeometry(.4,.62),grillMat('jaali',.4,.62));p.position.set(s*.42,1.21,.3);p.rotation.y=s*1.1;p.userData.keep=1;g.add(p);}const sp=new THREE.Mesh(BG(.6,.02,.3),lamp(WARM,.8));sp.position.set(0,1.52,.05);g.add(sp);}
 B(g,1.0,.06,.5,0,1.65,0,GOLD,.012);lathe(g,[[0,0],[.42,0],[.36,.12],[.22,.3],[.08,.44],[.03,.5],[0,.5]],GOLD,0,1.71,0,4).rotation.y=Math.PI/4;lathe(g,[[0,0],[.03,0],[.02,.12],[.035,.16],[0,.22]],GOLD,0,2.2,0,10);
 lathe(g,[[0,0],[.06,0],[.055,.02],[.03,.035],[.05,.05],[0,.05]],BRASS,-.3,.8,.18,16);flame(g,-.3,.88,.18);
 const gar=M('#f08a1c',{roughness:.8});for(let i=0;i<22;i++){const a=i/21;const s=new THREE.Mesh(new THREE.SphereGeometry(.03,8,6),gar);s.position.set(-.47+a*.94,1.62-Math.sin(a*Math.PI)*.22,.26);g.add(s);}return g;}
export function lampStand(){const g=Gp();lathe(g,[[0,0],[.15,0],[.15,.02],[.08,.05],[.03,.08],[.022,.3],[.035,.32],[.02,.35],[.02,.8],[.04,.83],[.02,.86],[.02,.95],[.12,1.0],[.13,1.03],[.04,1.03],[0,1.02]],BRASS,0,0,0,24);for(let i=0;i<5;i++){const a=i/5*Math.PI*2;flame(g,Math.cos(a)*.1,1.06,Math.sin(a)*.1);}return g;}
export function floorMat(w,l,c){const g=Gp();B(g,w,.012,l,0,0,0,FM(c),.004);B(g,w-.2,.013,l-.2,0,0,0,FM('#e3b34c'),.004);B(g,w-.3,.014,l-.3,0,0,0,FM(c),.004);return g;}
export function rack(len){const g=Gp();for(const s of[-1,1])for(const z of[-1,1])B(g,.035,1.8,.035,s*(len/2-.02),0,z*.18,STEEL,.006);[.05,.6,1.15,1.7].forEach(y=>B(g,len,.025,.4,0,y,0,STEEL,.006));['#c9342f','#e2b43a','#3f6fb3','#e9e2d2','#6a9a4a'].forEach((c,i)=>lathe(g,[[0,0],[.08,0],[.085,.18],[.05,.21],[.05,.24],[0,.24]],M(c,{roughness:.3}),-len/2+.2+i*(len-.4)/4,.625,0,16));[0,1,2].forEach(i=>B(g,.3,.3,.3,-len/2+.3+i*(len-.6)/2,1.175,0,i%2?'#d7c9a8':'#b9895a',.02));return g;}
export function sink(){const g=Gp();B(g,.5,.02,.4,0,0,0,SS(),.006);B(g,.42,.006,.32,0,.016,0,'#4a4e51',.002);tubeP(g,[[0,0,-.17],[0,.22,-.16],[0,.24,-.06],[0,.19,-.02]],.012,STEEL);g.userData.k='sink';g.userData.a=Array.from(arguments);return g;}

/* ---------- renovation furniture ---------- */
function shadeLamp(g,x,y,z,r=.13,c=WARM){lathe(g,[[0,0],[.06,0],[.075,.03],[.055,.1],[.07,.18],[.03,.26],[.012,.3],[0,.3]],M('#e9e2d6',{roughness:.18}),x,y,z);const s=new THREE.Mesh(cylG(r*.8,r,.2,28,true),lamp(c,.9,'#efe5d3',true));s.position.set(x,y+.4,z);g.add(s);const b=new THREE.Mesh(new THREE.SphereGeometry(.03,10,8),lamp(c,1.4));b.position.set(x,y+.34,z);g.add(b);}
function sideTable(g,x,z,F){B(g,.46,.42,.4,x,.06,z,F,.015);B(g,.42,.06,.36,x,0,z,'#1d1a17',.004);B(g,.44,.004,.006,x,.3,z+.2,'#2a1d14',.001);B(g,.08,.012,.012,x,.37,z+.205,BRASS,.004);}
export function bedR(w,l,sheet,head,frameC='#5b3a26',sides=2){const g=Gp(),F=WM(frameC,.45);
 B(g,w+.1,.24,l+.06,0,.06,0,F,.02);B(g,w,.06,l-.04,0,0,0,'#1d1a17',.004);
 S(g,w-.02,.22,l-.06,0,.28,.01,FM('#f4f1ea'),.1,.3);
 const D=M(sheet),L2=l*.74,zc=l/2-L2/2;B(g,w+.06,.06,L2,0,.46,zc,D,.025);for(const s of[-1,1])B(g,.014,.22,L2,s*(w/2+.024),.29,zc,D,.005);B(g,w+.06,.22,.014,0,.29,l/2+.02,D,.005);
 B(g,w+.065,.07,.28,0,.465,zc-L2/2+.14,FM('#f4f1ea'),.03);
 B(g,w+.4,1.12,.07,0,0,-l/2-.05,F,.02);S(g,w+.16,.66,.1,0,.36,-l/2+.005,FMs(head||'#b99a7a'),.1,.12);
 for(const s of[-1,1]){const p=S(g,w*.42,.15,.42,s*w*.23,.5,-l/2+.3,FM('#f8f5ef'),.3,.85);p.rotation.x=-.32;}
 const ac=w>1.7?['#c0533a','#d9a441']:['#2f4f7a','#c9a06a'];for(const s of[-1,1]){const c=S(g,.4,.36,.11,s*.22,.55,-l/2+.53,FMs(ac[s>0?1:0]),.35,.35);c.rotation.x=-.32;}
 const TH=FM('#8e3b2c');B(g,w+.08,.025,.45,0,.51,l/2-.34,TH,.012);for(const s of[-1,1])B(g,.012,.2,.45,s*(w/2+.035),.32,l/2-.34,TH,.004);
 if(sides)for(const s of[-1,1]){sideTable(g,s*(w/2+.37),-l/2+.22,F);shadeLamp(g,s*(w/2+.37),.48,-l/2+.2);}g.userData.k='bed';g.userData.a=Array.from(arguments);return g;}
export function wardrobe(len,c='#c9b79c',h=2.4,dep=.6){const g=Gp(),Wsh=WM(c,.38),body=WM(c,.45);
 B(g,len,.1,dep-.06,0,0,-.03,'#26221e',.004);B(g,len,h-.1,dep-.02,0,.1,-.01,body,.006);
 const n=Math.max(2,Math.round(len/.5)),sw=len/n,h1=Math.min(2.05,h-.4)-.1;
 for(let i=0;i<n;i++){const x=-len/2+sw*(i+.5);B(g,sw-.004,h1-.004,.02,x,.102,dep/2-.01,Wsh,.004);B(g,sw-.004,h-.1-h1-.006,.02,x,.104+h1,dep/2-.01,Wsh,.004);}
 for(let i=0;i<n-1;i+=2){const x=-len/2+sw*(i+1);for(const s of[-1,1])B(g,.014,.55,.022,x+s*.035,.78,dep/2+.01,BRASS,.006);}return g;}
function officeChair(){const c=Gp(),F=FM('#3f4a5a');S(c,.48,.09,.46,0,.45,0,F,.25,.5);const bk=S(c,.44,.52,.08,0,.58,-.24,F,.25,.4);bk.rotation.x=.12;Cy(c,.025,.025,.36,0,.09,0,STEEL,10);Cy(c,.035,.035,.08,0,.38,0,BLACK,10);
 for(let i=0;i<5;i++){const a=i*Math.PI*2/5;const arm=B(c,.04,.03,.3,Math.sin(a)*.15,.06,Math.cos(a)*.15,BLACK,.01);arm.rotation.y=a;const w=new THREE.Mesh(new THREE.SphereGeometry(.028,10,8),M(BLACK));w.position.set(Math.sin(a)*.29,.028,Math.cos(a)*.29);c.add(w);}
 for(const s of[-1,1]){B(c,.035,.18,.035,s*.23,.52,0,BLACK,.01);B(c,.06,.025,.26,s*.23,.7,.02,BLACK,.01);}return c;}
export function desk(len=1.1){const g=Gp(),tk=WM('#8a5832',.42);B(g,len,.035,.55,0,.715,0,tk,.008);B(g,.42,.665,.5,len/2-.21,.05,0,tk,.008);B(g,.4,.04,.48,len/2-.21,0,0,'#1d1a17',.004);for(const y of[.3,.5])B(g,.4,.004,.008,len/2-.21,y,.25,'#2a1d14',.001);for(const y of[.4,.6])B(g,.1,.012,.014,len/2-.21,y,.255,BRASS,.005);
 taper(g,.04,.03,.715,-len/2+.04,0,-.22,tk);taper(g,.04,.03,.715,-len/2+.04,0,.22,tk);B(g,.03,.04,.44,-len/2+.04,.15,0,tk,.006);
 const c=officeChair();c.position.set(-.1,0,.6);c.rotation.y=Math.PI+.25;g.add(c);shadeLamp(g,-len/2+.18,.75,-.15,.1,NEUTRAL);
 B(g,.33,.014,.23,.08,.75,-.02,'#2a2d31',.004);const scr=B(g,.33,.22,.008,.08,.764,-.13,M('#2a2d31',{roughness:.3}),.003);scr.rotation.x=-.25;B(g,.22,.03,.16,-len/2+.4,.75,.1,'#8e3b2c',.004);g.userData.k='desk';g.userData.a=Array.from(arguments);return g;}
export function sofaM(len,fab='#c7b49a',wood='#6b4528'){const g=Gp(),F=FMs(fab),Wd=WM(wood,.45),D=.88,arm=.16;
 B(g,len,.2,D-.06,0,.12,-.02,F,.04);B(g,len,.62,.16,0,.12,-D/2+.08,F,.05);
 for(const s of[-1,1])S(g,arm,.5,D,s*(len/2-arm/2),.12,0,F,.18,.35,.12);
 const n=Math.max(1,Math.round((len-2*arm)/.62)),cw=(len-2*arm)/n;
 for(let i=0;i<n;i++){const x=-len/2+arm+cw*(i+.5);S(g,cw-.015,.17,.64,x,.3,.08,F,.12,.4);const b=S(g,cw-.02,.48,.2,x,.4,-.27,F,.15,.5,.4);b.rotation.x=-.12;}
 for(const sx of[-1,1])for(const sz of[-1,1])Cy(g,.022,.014,.12,sx*(len/2-.07),0,sz*(D/2-.08),Wd,10);
 if(len>1.2)[[-1,'#c0533a'],[1,'#d9a441']].forEach(([s,c])=>{const k=S(g,.42,.4,.12,s*(len/2-arm-.25),.45,-.12,FMs(c),.35,.35);k.rotation.set(-.25,s*-.25,s*.12);});return g;}
export function armM(fab='#c7b49a'){return sofaM(.85,fab);}
export function diwanT(len,fab){const g=Gp(),Wd=WM('#6b4528',.45);B(g,len,.08,.85,0,.28,0,Wd,.015);
 for(const sx of[-1,1])for(const sz of[-1,1])lathe(g,[[0,0],[.035,0],[.045,.05],[.03,.1],[.04,.17],[.028,.24],[.04,.28],[0,.28]],Wd,sx*(len/2-.06),0,sz*(.85/2-.06),16);
 B(g,len-.04,.13,.8,0,.36,0,FM(fab||'#a8402e'),.04);for(const s of[-1,1])S(g,.24,.24,.62,s*(len/2-.18),.49,-.02,FM('#d9a441'),1,1,.2);S(g,len-.55,.26,.26,0,.49,-.29,FM('#2f4f7a'),.2,1,1);return g;}
export function coffee(w=1.1,d=.6){const g=Gp(),tk=WM('#7a4f2e',.38);B(g,w,.045,d,0,.38,0,tk,.012);B(g,w-.12,.02,d-.12,0,.12,0,TM(T.rope,'#e6d3a8'),.006);for(const sx of[-1,1])for(const sz of[-1,1])taper(g,.05,.032,.38,sx*(w/2-.05),0,sz*(d/2-.05),tk);
 lathe(g,[[0,0],[.05,0],[.1,.03],[.13,.07],[.125,.07],[.095,.035],[.045,.012],[0,.012]],BRASS,.24,.425,0);B(g,.22,.03,.16,-.25,.425,.05,'#8e3b2c',.004);B(g,.2,.025,.15,-.25,.455,.05,'#2f4f7a',.004);return g;}
export function tvUnit(len,panel){const g=Gp(),Wd=WM('#3b2a20',.4),FL=WM('#8a5a36',.5);B(g,len,.4,.42,0,.18,0,Wd,.01);const n=Math.max(2,Math.round(len/.5));for(let i=0;i<n;i++)B(g,len/n-.006,.36,.012,-len/2+len/n*(i+.5),.2,.214,WM('#4a3426',.35),.003);
 const PW=len+.6,nb=Math.round(PW/.045);B(g,PW,2.0,.02,0,0,-.235,'#2a1f18',.002);for(let i=0;i<nb;i++)Cy(g,.017,.017,1.98,-PW/2+.0225+i*PW/nb,.01,-.222,FL,8);
 const tv=Gp();B(tv,1.3,.75,.035,0,0,0,'#151618',.006);B(tv,1.26,.71,.004,0,.02,.018,M('#0b0e13',{roughness:.12,metalness:.2}),.001);tv.position.set(0,.95,-.2);g.add(tv);
 B(g,.8,.06,.08,0,.6,.05,'#1b1c1e',.02);const st=new THREE.Mesh(BG(PW-.05,.015,.03),lamp(WARM,.7));st.position.set(0,2.0,-.21);g.add(st);
 lathe(g,[[0,0],[.06,0],[.08,.08],[.05,.22],[.03,.26],[.035,.28],[0,.28]],M('#c46e4f',{roughness:.6}),len/2-.15,.58,0);g.userData.k='tv';g.userData.a=Array.from(arguments);return g;}
function chain(g,A,Bv){const n=Math.max(4,Math.round(A.distanceTo(Bv)/.03));for(let i=0;i<n;i++){const p=A.clone().lerp(Bv,(i+.5)/n);const t=mesh(torG(.012,.0035),BRASS,g);t.position.copy(p);t.scale.set(1,1.5,1);t.rotation.y=i%2?Math.PI/2:0;}}
export function jhoola(h,w=1.3){const g=Gp(),tk=WM('#7a4f2e',.42);B(g,w,.06,.58,0,.42,0,tk,.015);B(g,w,.05,.05,0,.37,.27,tk,.012);
 for(let i=0;i<7;i++)Cy(g,.013,.013,.32,-w/2+.12+i*(w-.24)/6,.48,-.26,tk,8);B(g,w,.05,.06,0,.8,-.26,tk,.015);
 for(const s of[-1,1]){B(g,.05,.4,.05,s*(w/2-.025),.48,-.26,tk,.012);B(g,.05,.22,.05,s*(w/2-.025),.48,.25,tk,.012);B(g,.06,.04,.56,s*(w/2-.025),.7,0,tk,.012);}
 S(g,w-.14,.09,.5,0,.48,.02,FM('#c0533a'),.15,.45);const bc=S(g,w-.2,.32,.1,0,.52,-.2,FMs('#d9a441'),.2,.35);bc.rotation.x=-.2;
 for(const s of[-1,1])for(const z of[-.24,.24])chain(g,new THREE.Vector3(s*(w/2-.025),.74,z),new THREE.Vector3(s*(w/2-.025)*.92,h,z*.4));return g;}
function dChair(tk){const c=Gp();S(c,.46,.07,.44,0,.45,.01,FM('#c0533a'),.18,.5);B(c,.46,.04,.44,0,.42,0,tk,.01);for(const sx of[-1,1]){taper(c,.04,.03,.42,sx*.2,0,.19,tk);const b=B(c,.035,.92,.035,sx*.2,0,-.2,tk,.008);b.rotation.x=-.08;}
 const top=B(c,.44,.07,.03,0,.84,-.27,tk,.012);top.rotation.x=-.08;for(let i=0;i<3;i++){const sl=B(c,.03,.3,.02,-.1+i*.1,.53,-.245,tk,.006);sl.rotation.x=-.08;}return c;}
export function diningSet(len=1.8,w=.95,n=3){const g=Gp(),tk=WM('#6b4528',.38);B(g,len,.045,w,0,.715,0,tk,.012);B(g,len-.16,.08,w-.16,0,.635,0,tk,.008);for(const sx of[-1,1])for(const sz of[-1,1])taper(g,.065,.045,.635,sx*(len/2-.09),0,sz*(w/2-.09),tk);
 B(g,.35,.004,w+.02,0,.76,0,FM('#8e3b2c'),.001);lathe(g,[[0,0],[.06,0],[.09,.05],[.06,.12],[.05,.2],[0,.2]],BRASS,0,.764,0);
 for(let i=0;i<n;i++)for(const s of[-1,1]){const x=-len/2+len/(n*2)*(2*i+1);const c=dChair(tk);c.position.set(x+(rnd()-.5)*.05,0,s*(w/2+.2+rnd()*.05));c.rotation.y=(s>0?Math.PI:0)+(rnd()-.5)*.12;g.add(c);Cy(g,.13,.11,.015,x,.76,s*(w/2-.22),CER(),28);}return g;}
export function baseRun(len,shut='#4f6f5e',top='#3c3c3a'){const g=Gp(),SH=M(shut,{roughness:.35});B(g,len,.1,.5,0,0,-.05,'#1f1d1b',.004);B(g,len,.74,.56,0,.1,-.01,M('#ebe6dc',{roughness:.5}),.004);
 const n=Math.max(1,Math.round(len/.6)),mw=len/n;for(let i=0;i<n;i++){const x=-len/2+mw*(i+.5),hw=Math.min(.3,mw*.5);B(g,mw-.004,.17,.018,x,.665,.278,SH,.004);B(g,mw-.004,.55,.018,x,.105,.278,SH,.004);B(g,hw,.012,.02,x,.735,.295,STEEL,.005);B(g,hw,.012,.02,x,.6,.295,STEEL,.005);}
 B(g,len+.02,.03,.62,0,.84,.01,quartz(top),.006);g.userData.k='baseRun';g.userData.a=Array.from(arguments);return g;}
export function wallCab(len,shut='#e8dcc2'){const g=Gp(),SH=M(shut,{roughness:.35});B(g,len,.7,.34,0,0,0,M('#ebe6dc',{roughness:.5}),.004);const n=Math.max(1,Math.round(len/.6));for(let i=0;i<n;i++){const x=-len/2+len/n*(i+.5);B(g,len/n-.004,.68,.018,x,.01,.178,SH,.004);B(g,.012,.12,.02,x+(i%2?-1:1)*(len/n/2-.05),.04,.19,STEEL,.005);}
 const st=new THREE.Mesh(BG(len-.05,.012,.025),lamp(NEUTRAL,.9));st.position.set(0,-.008,.12);g.add(st);return g;}
export function tallUnit(w=.9,h=2.2,shut='#4f6f5e'){const g=Gp();B(g,w,h,.6,0,0,0,M('#ebe6dc',{roughness:.5}),.004);B(g,w-.004,h-.04,.018,0,.02,.3,M(shut,{roughness:.35}),.004);B(g,.014,.5,.02,w/2-.08,1.0,.315,STEEL,.006);return g;}
export function hob(){const g=Gp();B(g,.72,.015,.46,0,0,0,M('#0d0d0f',{roughness:.05}),.006);for(const[x,z,r]of[[-.2,.05,.085],[.2,.05,.085],[0,-.1,.065]]){Cy(g,r*.55,r*.6,.025,x,.015,z,M('#2a2a2a',{metalness:.6,roughness:.4}),20);Cy(g,r*.35,r*.35,.012,x,.04,z,BRASS,16);for(let k=0;k<4;k++){const a=B(g,r*2.1,.008,.012,x,.045,z,'#1a1a1a',.003);a.rotation.y=k*Math.PI/4;}}for(let i=0;i<3;i++)Cy(g,.018,.018,.014,-.15+i*.15,.015,.19,STEEL,14);g.userData.k='hob';g.userData.a=Array.from(arguments);return g;}
export function chimney(){const g=Gp(),ss=SS();B(g,.75,.06,.48,0,0,0,ss,.01);const gl=B(g,.75,.012,.4,0,.1,.03,M('#151515',{roughness:.05}),.004);gl.rotation.x=.45;B(g,.26,.75,.24,0,.12,-.12,ss,.006);B(g,.3,.02,.06,0,.065,.22,'#2b2b2b',.005);g.userData.k='chimney';g.userData.a=Array.from(arguments);return g;}
export function fridgeD(){const g=Gp(),body=M('#b7bbbe',{metalness:.9,roughness:.32});B(g,.88,1.8,.68,0,.02,0,body,.02);B(g,.006,1.74,.01,0,.05,.342,'#2b2d2f',.002);for(const s of[-1,1])B(g,.022,.7,.035,s*.05,.75,.36,M('#d9dcdf',{metalness:1,roughness:.2}),.008);B(g,.2,.3,.01,-.22,1.05,.342,'#1b1d1f',.01);g.userData.k='fridge';g.userData.a=Array.from(arguments);return g;}
export function breakfast(len){const g=Gp();B(g,len,.04,.52,0,1.0,0,quartz('#3c3c3a'),.008);B(g,len,1.0,.12,0,0,-.19,M('#4f6f5e',{roughness:.35}),.006);
 for(let i=0;i<Math.max(1,Math.round(len/.6));i++){const x=-len/2+.3+i*.6;S(g,.36,.07,.36,x,.66,.38,FM('#c0533a'),.5,.5,.5);Cy(g,.022,.022,.62,x,.04,.38,STEEL,10);Cy(g,.2,.2,.03,x,0,.38,STEEL,24);ring(g,.15,.01,x,.3,.38,STEEL);}g.userData.k='breakfast';g.userData.a=Array.from(arguments);return g;}
export function brassRail(len){const g=Gp();rod(g,new THREE.Vector3(-len/2,0,0),new THREE.Vector3(len/2,0,0),.01,BRASS);for(let i=0;i<5;i++){const x=-len/2+.2+i*(len-.4)/4;const p=Gp();lathe(p,[[0,0],[.08,0],[.1,.015],[.1,.05],[.095,.05],[.09,.02],[0,.02]],i%2?BRASS:M('#a5532f',{metalness:.85,roughness:.32}),0,0,0);p.rotation.x=Math.PI/2;p.position.set(x,-.2,.03);g.add(p);Cy(g,.006,.006,.1,x,-.12,.02,BRASS,6);}return g;}
export function matka(){const g=Gp(),Wd=WM('#6b4528');for(let i=0;i<3;i++){const a=i*2.094;const l=B(g,.035,.45,.035,Math.sin(a)*.14,0,Math.cos(a)*.14,Wd,.01);l.rotation.set(Math.cos(a)*.12,0,-Math.sin(a)*.12);}Cy(g,.17,.17,.03,0,.42,0,Wd,24);
 lathe(g,[[0,0],[.08,0],[.15,.05],[.19,.15],[.18,.25],[.12,.33],[.07,.36],[.075,.4],[.06,.41],[0,.41]],M('#b4613a',{roughness:.85,map:TX.clay}),0,.45,0);Cy(g,.075,.075,.012,0,.86,0,BRASS,16);return g;}
export function vanity(w=.9){const g=Gp(),Wd=WM('#6b4528',.38);B(g,w,.45,.48,0,.38,0,Wd,.008);B(g,w-.01,.004,.008,0,.6,.24,'#2a1d14',.001);for(const y of[.5,.7])B(g,w*.3,.012,.014,0,y,.245,BRASS,.005);
 B(g,w,.03,.5,0,.83,0,M('#ece9e2',{roughness:.14,map:TX.speck}),.006);lathe(g,[[0,0],[.1,0],[.17,.03],[.2,.1],[.195,.12],[.17,.05],[.1,.015],[0,.015]],CER(),0,.86,.02);
 tubeP(g,[[0,1.0,-.22],[0,1.12,-.2],[0,1.13,-.12],[0,1.08,-.07]],.011,STEEL);B(g,w-.08,.8,.02,0,1.05,-.235,MIRROR,.006);const glow=new THREE.Mesh(BG(w-.02,.84,.005),lamp(NEUTRAL,.8));glow.position.set(0,1.45,-.248);g.add(glow);g.userData.k='basin';g.userData.a=Array.from(arguments);return g;}
export function wcWall(){const g=Gp();B(g,.6,1.05,.18,0,0,-.25,M('#d9dcdc',{roughness:.3}),.01);S(g,.37,.3,.55,0,.25,.04,CER(),.5,.45,.55);S(g,.38,.035,.5,0,.55,.03,CER(),.4,.5,.55);B(g,.22,.14,.012,0,.95,-.155,M('#eceeef',{roughness:.2}),.004);for(const s of[-1,1])B(g,.085,.1,.01,s*.05,.97,-.148,M('#c9cdd0',{metalness:.8,roughness:.25}),.004);g.userData.k='wc';g.userData.a=Array.from(arguments);return g;}
export function shower(w=1.0,d=1.0){const g=Gp();B(g,w,.03,d,0,0,0,M('#8e9496',{roughness:.6}),.006);B(g,.14,.004,.14,0,.03,0,STEEL,.002);
 const gl=new THREE.Mesh(BG(.008,1.95,d),CLEAR);gl.position.set(w/2,1.0,0);g.add(gl);const gl2=new THREE.Mesh(BG(w*.55,1.95,.008),CLEAR);gl2.position.set(w*.22,1.0,d/2);g.add(gl2);
 for(const p of[[w/2,d/2],[w/2,-d/2],[w*.22-w*.275,d/2]])B(g,.02,1.95,.02,p[0],.03,p[1],BLACK,.004);B(g,.02,.02,d,w/2,1.97,0,BLACK,.004);
 tubeP(g,[[-w/2+.04,1.2,-d/2+.06],[-w/2+.04,2.05,-d/2+.06],[-w/2+.12,2.12,-d/2+.12],[-w/2+.22,2.12,-d/2+.22]],.012,STEEL);Cy(g,.12,.12,.012,-w/2+.25,2.09,-d/2+.25,STEEL,28);Cy(g,.035,.035,.08,-w/2+.04,1.05,-d/2+.08,STEEL,14);g.userData.k='shower';g.userData.a=Array.from(arguments);return g;}
export function towel(){const g=Gp();B(g,.6,.02,.02,0,1.2,0,STEEL,.008);S(g,.42,.55,.03,0,.68,.03,FM('#e7d2b8'),.15,.2,.5);return g;}
export function kothi(r=.42,h=1.5){const g=Gp(),G2=M('#8b9196',{metalness:.7,roughness:.4});lathe(g,[[0,0],[r,0],[r,h],[r*.98,h],[.06,h+.28],[0,h+.28]],G2,0,.15,0,32);for(let k=1;k<5;k++)ring(g,r+.005,.012,0,.15+k*h/5,0,G2);
 for(let i=0;i<4;i++){const a=i*Math.PI/2+.78;Cy(g,.025,.025,.17,Math.sin(a)*r*.8,0,Math.cos(a)*r*.8,STEEL,8);}B(g,.18,.14,.05,0,.3,r,'#6c7073',.01);return g;}
export function pallet(w,l){const g=Gp(),pw=WM('#b88d5a',.8);for(let i=0;i<3;i++)B(g,.08,.08,l,-w/2+.04+i*(w-.08)/2,0,0,WM('#9a7348',.8),.008);for(let i=0;i<6;i++)B(g,w,.025,.1,0,.08,-l/2+.05+i*(l-.1)/5,pw,.006);return g;}
export function sackStack(cols,rows,layers){const g=Gp();for(let k=0;k<layers;k++)for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){const s=S(g,.5,.27,.76,-cols*.26+.26+i*.52,.11+k*.27,-rows*.39+.39+j*.78,TM(T.jute,k%2?'#efe6d2':'#e3d6b8'),.4,.55,.35);s.rotation.y=(rnd()-.5)*.1;}return g;}
export function rug(w,l,t){const g=Gp();B(g,w,.012,l,0,0,0,TM(t||T.rug,'#ffffff',{roughness:1}),.004);return g;}
/* plants: snake plant (short), rubber plant (medium), areca palm (tall) */
function leafM(tex){const k='leaf'+tex.uuid;return matC[k]||(matC[k]=new THREE.MeshStandardMaterial({map:tex,alphaTest:.5,side:THREE.DoubleSide,roughness:.55}));}
function bentPlane(w,l,bend,seg=5){const k='bp'+[w,l,bend,seg].join('|');if(gC[k])return gC[k];const g=new THREE.PlaneGeometry(w,l,2,seg);g.translate(0,l/2,0);const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)/l,x=p.getX(i)/(w/2);p.setZ(i,bend*y*y*l-Math.abs(x)*w*.12);}g.computeVertexNormals();return gC[k]=g;}
function leafAt(g,geo,mat,pos,yaw,tilt,roll=0){const me=new THREE.Mesh(geo,mat);me.position.copy(pos);me.rotation.set(0,yaw,0,'YXZ');me.rotateX(tilt);me.rotateZ(roll);me.castShadow=true;g.add(me);return me;}
export function plant(h=1.0,pot='#a5532f'){const g=Gp();lathe(g,[[0,0],[.13,0],[.15,.02],[.19,.3],[.205,.31],[.205,.34],[.19,.34],[.18,.32],[0,.32]],M(pot,{roughness:.7,map:TX.clay}),0,0,0,28);Cy(g,.18,.18,.01,0,.3,0,'#3b2a1f',24);
 const type=h>=1.15?0:h>=.95?1:2;
 if(type===2){const m=leafM(TX.snake);for(let i=0;i<11;i++){const a=rnd()*6.28,r=rnd()*.09,hh=h*(.5+rnd()*.5);leafAt(g,bentPlane(.075,hh,.05,4),m,new THREE.Vector3(Math.cos(a)*r,.3,Math.sin(a)*r),rnd()*6.28,-(rnd()*.25),(rnd()-.5)*.2);}}
 else if(type===1){const m=leafM(TX.leaf),st=M('#5a4a30',{roughness:.8});for(let s=0;s<3;s++){const top=new THREE.Vector3((rnd()-.5)*.25,.32+h*(.55+rnd()*.35),(rnd()-.5)*.25);rod(g,new THREE.Vector3(0,.32,0),top,.011,st);const nl=6+(rnd()*4|0);
   for(let i=0;i<nl;i++){const t=.3+.7*i/nl,p=new THREE.Vector3(0,.32,0).lerp(top,t);leafAt(g,bentPlane(.15,.28,-.25),m,p,rnd()*6.28,-(.6+rnd()*.6));}}}
 else{const m=leafM(TX.leaflet),st=M('#6b7a3a',{roughness:.7});for(let f=0;f<9;f++){const a=f/9*6.28+rnd()*.4,L=h*(.75+rnd()*.35),dir=new THREE.Vector3(Math.cos(a),0,Math.sin(a)),pts=[];
   for(let k=0;k<=6;k++){const t=k/6;pts.push(new THREE.Vector3(0,.32,0).addScaledVector(dir,t*L*.55).add(new THREE.Vector3(0,Math.sin(t*Math.PI*.75)*L*.85,0)));}
   const cur=new THREE.CatmullRomCurve3(pts);g.add(new THREE.Mesh(new THREE.TubeGeometry(cur,12,.006,5),st));
   for(let k=3;k<26;k++){const t=k/26,p=cur.getPoint(t),tg=cur.getTangent(t);for(const s of[-1,1]){const side=new THREE.Vector3().crossVectors(tg,new THREE.Vector3(0,1,0)).normalize().multiplyScalar(s);const yaw=Math.atan2(side.x,side.z);leafAt(g,bentPlane(.028,.22*(1-t*.5),.15,3),m,p,yaw,-1.1+t*.3,0);}}}}
 return g;}
export function display(len,h=2.1){const g=Gp(),Wd=WM('#6b4528',.4);B(g,len,.75,.44,0,0,.01,Wd,.008);const n=Math.max(2,Math.round(len/.5));
 for(let i=0;i<n;i++){B(g,len/n-.006,.68,.015,-len/2+len/n*(i+.5),.04,.235,WM('#7a4f2e',.35),.003);B(g,.012,.1,.016,-len/2+len/n*(i+.5)+(i%2?-1:1)*(len/n/2-.05),.32,.25,BRASS,.005);}
 B(g,len,h-.75,.36,0,.75,-.03,Wd,.008);B(g,len-.06,h-.85,.01,0,.8,-.2,M('#efe7da',{roughness:.6}),.002);
 for(let i=0;i<3;i++)B(g,len-.08,.012,.3,0,1.05+i*.35,-.02,M('#dfeef2',{transparent:true,opacity:.35,roughness:.05}),.003);
 for(let i=0;i<3;i++){const y=1.062+i*.35;for(let k=0;k<Math.round(len/.22);k++){const x=-len/2+.15+k*.22;if(x>len/2-.1)break;if((k+i)%3===0){const p=Cy(g,.09,.09,.012,x,y+.1,-.15,CER(),24);p.rotation.x=Math.PI/2-.2;}
   else if((k+i)%3===1)lathe(g,[[0,0],[.03,0],[.05,.05],[.035,.15],[.02,.2],[.03,.22],[0,.22]],[BRASS,M('#2f4f7a',{roughness:.2}),M('#a8402e',{roughness:.3})][k%3],x,y,-.12,18);else Cy(g,.035,.03,.09,x,y,-.1,M('#f4f1ea',{roughness:.1}),16);}}
 for(let i=0;i<n;i++){const x=-len/2+len/n*(i+.5),dw=len/n;const gd=new THREE.Mesh(BG(dw-.01,h-.8,.006),CLEAR);gd.position.set(x,.75+(h-.75)/2,.15);g.add(gd);B(g,dw-.006,.03,.02,x,.76,.15,Wd,.004);B(g,dw-.006,.03,.02,x,h-.06,.15,Wd,.004);B(g,.03,h-.8,.02,x-dw/2+.015,.77,.15,Wd,.004);}
 const st=new THREE.Mesh(BG(len-.1,.015,.015),lamp(WARM,.8));st.position.set(0,h-.07,.05);g.add(st);return g;}
export function shoeRack(len=1.0){const g=Gp();B(g,len,.9,.35,0,0,0,WM('#7a4f2e',.45),.008);for(const s of[-1,1])B(g,len/2-.012,.84,.012,s*len/4,.03,.178,WM('#6b4528',.38),.003);for(const s of[-1,1])B(g,.012,.1,.016,s*.05,.75,.19,BRASS,.005);return g;}
export function console1(len=1.2){const g=Gp(),tk=WM('#7a4f2e',.38);B(g,len,.04,.38,0,.78,0,tk,.01);B(g,len-.1,.14,.34,0,.64,0,tk,.008);for(const sx of[-1,1])for(const sz of[-1,1])taper(g,.045,.03,.64,sx*(len/2-.05),0,sz*(.38/2-.05),tk);
 lathe(g,[[0,0],[.05,0],[.09,.08],[.07,.22],[.04,.3],[.05,.34],[0,.34]],BRASS,len/2-.2,.82,0);shadeLamp(g,-len/2+.2,.82,0);B(g,.25,.04,.18,0,.82,.02,'#2f4f7a',.006);return g;}
export function dressingT(){const g=Gp(),tk=WM('#7a4f2e',.38);B(g,1.0,.06,.45,0,.72,0,tk,.01);for(const s of[-1,1]){B(g,.38,.66,.43,s*.3,.06,0,tk,.008);for(const y of[.3,.52])B(g,.12,.012,.014,s*.3,y,.222,BRASS,.005);}
 const fr=mesh(torG(.32,.022),M('#c9a04a',{metalness:1,roughness:.3}),g);fr.scale.set(.8,1.15,1);fr.position.set(0,1.25,-.2);const mr=new THREE.Mesh(new THREE.CircleGeometry(.31,40),MIRROR);mr.scale.set(.8,1.15,1);mr.position.set(0,1.25,-.205);g.add(mr);
 for(let i=0;i<8;i++){const a=i/8*Math.PI*2;const b=new THREE.Mesh(new THREE.SphereGeometry(.02,10,8),lamp(NEUTRAL,1.1));b.position.set(Math.cos(a)*.3*.8,1.25+Math.sin(a)*.3*1.15,-.175);g.add(b);}
 const s=Gp();S(s,.42,.12,.36,0,.36,0,FMs('#c0533a'),.3,.5);for(const sx of[-1,1])for(const sz of[-1,1])taper(s,.035,.025,.36,sx*.16,0,sz*.13,tk);s.position.z=.48;g.add(s);
 lathe(g,[[0,0],[.025,0],[.03,.06],[.012,.1],[0,.1]],M('#d9a8b8',{roughness:.1}),.25,.78,-.05,14);return g;}
export function cushionSet(){const g=Gp();['#c0533a','#d9a441','#2f4f7a'].forEach((c,i)=>S(g,.5,.12,.5,-.6+i*.6,0,0,FMs(c),.3,.5));return g;}
export function solarPanel(){const g=Gp();const p=new THREE.Mesh(RBG(1.0,.04,1.7,.008),[M('#9aa3ab'),M('#9aa3ab'),M('#9aa3ab'),M('#9aa3ab'),M('#9aa3ab'),M('#9aa3ab')]);p.material=TM(T.solar,'#ffffff',{roughness:.15,metalness:.3});p.rotation.x=-.32;p.position.y=.55;p.castShadow=true;g.add(p);B(g,.05,.55,.05,-.45,0,-.6,STEEL);B(g,.05,.55,.05,.45,0,-.6,STEEL);B(g,.05,.25,.05,-.45,0,.6,STEEL);B(g,.05,.25,.05,.45,0,.6,STEEL);return g;}
export function ladder(h){const g=Gp();for(const s of[-1,1])B(g,.04,h,.04,s*.22,0,0,STEEL,.008);for(let y=.3;y<h;y+=.3)Cy(g,.012,.012,.44,0,y,0,STEEL,8).rotation.z=Math.PI/2;return g;}

/* ---------- light fixtures ---------- */
export function downlight(f,x,d,y,room){bp({k:'light',f,x,d,room});const g=Gp();Cy(g,.075,.075,.01,0,-.01,0,M('#f1f0ec',{roughness:.3}),20);const me=new THREE.Mesh(cylG(.055,.055,.004,20),lamp(NEUTRAL,1));me.position.y=-.012;g.add(me);g.position.copy(hp(x,y,d));FL[f].add(g);HI[f].push(g);}
export function pendant(f,x,d,yTop,drop,room,c=WARM,r=.18){bp({k:'pendant',f,x,d,room});const g=Gp();Cy(g,.004,.004,drop,0,-drop,0,BLACK,4);const s=new THREE.Mesh(new THREE.LatheGeometry([[.02,0],[.05,-.02],[r*.7,-.1],[r,-.22],[r*1.02,-.23]].map(p=>new THREE.Vector2(p[0],p[1])),28),M('#c99a3a',{side:THREE.DoubleSide,metalness:1,roughness:.32}));s.position.y=-drop;s.castShadow=true;g.add(s);const b=new THREE.Mesh(new THREE.SphereGeometry(r*.32,14,10),lamp(c,1.3));b.position.y=-drop-.17;g.add(b);g.position.copy(hp(x,yTop,d));FL[f].add(g);HI[f].push(g);return g;}
export function chandelier(f,x,d,yTop,room){bp({k:'chandelier',f,x,d,room});const g=Gp();Cy(g,.006,.006,.5,0,-.5,0,BRASS,4);const ring2=new THREE.Mesh(new THREE.TorusGeometry(.38,.018,8,40),BRASS);ring2.rotation.x=Math.PI/2;ring2.position.y=-.62;g.add(ring2);const ring3=new THREE.Mesh(new THREE.TorusGeometry(.2,.012,8,32),BRASS);ring3.rotation.x=Math.PI/2;ring3.position.y=-.78;g.add(ring3);for(let i=0;i<8;i++){const a=i*Math.PI/4;const b=new THREE.Mesh(new THREE.SphereGeometry(.045,12,10),lamp(WARM,1.3));b.position.set(Math.cos(a)*.38,-.57,Math.sin(a)*.38);g.add(b);rod(g,new THREE.Vector3(0,-.5,0),new THREE.Vector3(Math.cos(a)*.38,-.62,Math.sin(a)*.38),.004,BRASS);}g.position.copy(hp(x,yTop,d));FL[f].add(g);HI[f].push(g);}
export function sconce(f,x,y,d,rotY){bp({k:'sconce',f,x,d});const g=Gp();B(g,.1,.16,.03,0,-.08,0,BRASS,.008);const s=new THREE.Mesh(cylG(.055,.075,.15,20,true),lamp(WARM,1.1,'#efe5d3',true));s.position.set(0,.04,.09);g.add(s);rod(g,new THREE.Vector3(0,0,.015),new THREE.Vector3(0,.0,.09),.006,BRASS);g.position.copy(hp(x,y,d));g.rotation.y=rotY||0;FL[f].add(g);return g;}
export function lantern(par,x,y,d){if(FL&&FL.indexOf(par)>=0)bp({k:'lantern',f:FL.indexOf(par),x,d});const g=Gp();B(g,.2,.04,.2,0,.3,0,'#2b2b2b',.01);B(g,.16,.03,.16,0,-.02,0,'#2b2b2b',.008);for(const sx of[-1,1])for(const sz of[-1,1])B(g,.015,.3,.015,sx*.075,0,sz*.075,'#2b2b2b',.003);const s=new THREE.Mesh(BG(.14,.26,.14),lamp(WARM,1.4,'#f3e7cf'));s.position.y=.15;g.add(s);lathe(g,[[0,0],[.13,0],[.05,.1],[0,.12]],'#2b2b2b',0,.34,0,4).rotation.y=Math.PI/4;g.position.copy(hp(x,y,d));par.add(g);return g;}
export function bollard(par,X,Dd){const g=Gp();Cy(g,.07,.08,.7,0,0,0,'#2b2b2b',16);const s=new THREE.Mesh(cylG(.066,.066,.1,16),lamp(WARM,1.3,'#f3e7cf'));s.position.y=.6;g.add(s);Cy(g,.085,.085,.03,0,.7,0,'#2b2b2b',16);g.position.set(X,0,-Dd);par.add(g);return g;}
export function stringLights(par,A,Bv,n=14){rod(par,A,Bv,.004,BLACK);for(let i=0;i<=n;i++){const u=i/n,p=A.clone().lerp(Bv,u);p.y-=Math.sin(u*Math.PI)*.18;const b=new THREE.Mesh(new THREE.SphereGeometry(.035,8,6),lamp('#ffd27a',1.5));b.position.copy(p);par.add(b);}}
/* false ceiling with a cove light strip, downlights and a night anchor */
export function cove(f,room,q,o={}){bp({k:'cove',f,room,q});const sv=BP;BP=null;try{cove0(f,room,q,o);}finally{BP=sv;}}
function cove0(f,room,q,o={}){const yc=L[f+1]-SLAB,ins=o.inset??.13,w=o.w??.5,drop=.24,x0=q[0]+ins,x1=q[2]-ins,d0=q[1]+ins,d1=q[3]-ins,yb=yc-drop,m=M('#f6f3ec',{roughness:.85});
 const parts=[[x0,x1,d0,d0+w],[x0,x1,d1-w,d1],[x0,x0+w,d0+w,d1-w],[x1-w,x1,d0+w,d1-w]];
 for(const p of parts)hbox(p[0],p[1],yb,yb+.1,p[2],p[3],m,FL[f],2);
 const cm=lamp(o.c||WARM,1);const ix0=x0+w,ix1=x1-w,id0=d0+w,id1=d1-w;
 for(const p of[[ix0,ix1,id0-.05,id0],[ix0,ix1,id1,id1+.05],[ix0-.05,ix0,id0,id1],[ix1,ix1+.05,id0,id1]])hbox(p[0],p[1],yb+.1,yb+.13,p[2],p[3],cm,FL[f],2);
 const nx=Math.max(1,Math.round((x1-x0)/1.4)),nd=Math.max(1,Math.round((d1-d0)/1.4));
 for(let i=0;i<nx;i++){const x=x0+(x1-x0)*(i+.5)/nx;downlight(f,x,d0+w/2,yb,room);downlight(f,x,d1-w/2,yb,room);}
 for(let j=0;j<nd;j++){const d=d0+(d1-d0)*(j+.5)/nd;downlight(f,x0+w/2,d,yb,room);downlight(f,x1-w/2,d,yb,room);}
 anchor(f,room,(x0+x1)/2,yb-.15,(d0+d1)/2,{i:o.i||(8+Math.min(10,(x1-x0)*(d1-d0)*.6)),dist:o.dist||8,col:o.c||WARM});
}

/* ---------- placing furniture ---------- */
export function put(g,f,x,d,rot,room,label,opt={}){const ud=g.userData||{};if(ud.k)bp({k:ud.k,a:ud.a,f,x,d,rot:rot||0,room});g=bake(g);g.position.copy(hp(x,L[f]+(opt.y||0),d));g.rotation.y=(rot||0)*Math.PI/180;FL[f].add(g);FURN[f].push(g);if(opt.hi)HI[f].push(g);if(room&&label)RM[room].items.push(label);return g;}
export function onWall(g,f,room,side,along,y,label,depth=0){const q=RM[room].r[0];let x,d,rot;
 if(side==='n'){d=q[3]-inset(q[3],'n')-depth/2;x=along;rot=0;} if(side==='s'){d=q[1]+inset(q[1],'s')+depth/2;x=along;rot=180;}
 if(side==='w'){x=q[0]+inset(q[0],'w')+depth/2;d=along;rot=90;} if(side==='e'){x=q[2]-inset(q[2],'e')-depth/2;d=along;rot=-90;}
 return put(g,f,x,d,rot,room,label,{y,hi:y>1.4});}
export function ceilingFan(f,room,x,d,yc){put(fan(),f,x,d,0,room,null,{y:(yc??(L[f+1]-SLAB-L[f]))-.45,hi:1});}
export function line(f,a,b,y,cols){const par=FL[f];const rr=rod(par,hp(a[0],L[f]+y,a[1]),hp(b[0],L[f]+y,b[1]),.006,M('#ddd'));if(f<2)HI[f].push(rr);const n=cols.length,dx=b[0]-a[0],dd=b[1]-a[1],len=Math.hypot(dx,dd);for(let i=0;i<n;i++){const u=(i+.6)/(n+.2),x=a[0]+dx*u,d=a[1]+dd*u,h=.35+rnd()*.35,w=.25+rnd()*.25;const me=vplane(HX+x-dx/len*w/2,HD+d-dd/len*w/2,HX+x+dx/len*w/2,HD+d+dd/len*w/2,L[f]+y-h,L[f]+y,M(cols[i],{side:THREE.DoubleSide,roughness:1}),par);if(f<2)HI[f].push(me);}}
