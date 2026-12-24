import * as T from 'three';import {rng,noise} from './env.js';
const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const n=(x,z)=>noise(x/128,z/128);
export const ISL=[[78,-92,66,40,1],[-128,-190,40,22,2],[196,46,34,17,3],[-108,96,30,13,4]];
export const LH=[17,-79];                                                    // lighthouse cape
export function land(x,z){let H=-14;for(const[cx,cz,r,h,s]of ISL){const dx=x-cx,dz=z-cz,d=Math.hypot(dx,dz)/r;if(d>1.9)continue;
  const w=(n(x/13+s*9,z/13)-.5)*.62+(n(x/5,z/5+s*5)-.5)*.16;let e=1-d+w*Math.min(1,d*1.6);
  let y;if(e<0)y=Math.max(-14,e*30);else{const p1=Math.pow(sm(.05,1.05,e),1.25),rg=1-Math.abs(n(x/17+s,z/17+3)-.5)*2;y=1.1*sm(0,.09,e)+h*(p1*(.55+.6*rg*rg))+h*.16*sm(.20,.29,e)+(n(x/3,z/3)-.5)*2.2*sm(.12,.4,e)}
  H=Math.max(H,y)}
  const l=Math.hypot(x-LH[0],z-LH[1]);if(l<15){const k=1-sm(6,15,l);H=Math.max(H,-14+17.6*k+(n(x/2.5,z/2.5)-.5)*1.6*k)}
  return H}
export function landTex(){const N=400,a=new Float32Array(N*N);for(let j=0;j<N;j++)for(let i=0;i<N;i++)a[j*N+i]=land((i+.5)/N*800-400,(j+.5)/N*800-400);const h=new Uint16Array(N*N);for(let i=0;i<a.length;i++)h[i]=T.DataUtils.toHalfFloat(a[i]);const t=new T.DataTexture(h,N,N,T.RedFormat,T.HalfFloatType);t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;return t}
export function makeLand(){const G=new T.Group(),C=c=>new T.Color(c),col={sand:C('#e2c48d'),wet:C('#9c7f5c'),gr:C('#74823f'),gr2:C('#5d7038'),gr3:C('#8d8a45'),rk:C('#8b7464'),rk2:C('#6f5d55')};
 const mat=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.95});
 for(const[cx,cz,r]of ISL){const s=r*3.1,seg=Math.round(r*1.75);let g=new T.PlaneGeometry(s,s,seg,seg);g.rotateX(-Math.PI/2);const p=g.attributes.position,q=s/seg;for(let i=0;i<p.count;i++){const x=cx+p.getX(i)+(rng()-.5)*q*.7,z=cz+p.getZ(i)+(rng()-.5)*q*.7;p.setXYZ(i,x,land(x,z),z)}
  g=g.toNonIndexed();const v=g.attributes.position,keep=[],cc=[];const A=new T.Vector3(),B=new T.Vector3(),D=new T.Vector3();
  for(let i=0;i<v.count;i+=3){A.fromBufferAttribute(v,i);B.fromBufferAttribute(v,i+1);D.fromBufferAttribute(v,i+2);const y=(A.y+B.y+D.y)/3;if(Math.max(A.y,B.y,D.y)<-3)continue;const nr=B.clone().sub(A).cross(D.clone().sub(A)).normalize(),mx=(A.x+B.x+D.x)/3,mz=(A.z+B.z+D.z)/3;
   let c;if(y<.25)c=col.wet.clone();else if(y<1.7+n(mx/4,mz/4)*1.2)c=col.sand.clone();else if(nr.y<.76)c=(rng()<.5?col.rk:col.rk2).clone();else c=col.gr.clone().lerp(n(mx/9,mz/9)>.52?col.gr3:col.gr2,n(mx/6+3,mz/6));c.multiplyScalar(.92+rng()*.16);
   for(const w of[A,B,D]){keep.push(w.x,w.y,w.z);cc.push(c.r,c.g,c.b)}}
  const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(keep,3));o.setAttribute('color',new T.Float32BufferAttribute(cc,3));o.computeVertexNormals();const m=new T.Mesh(o,mat);m.receiveShadow=m.castShadow=true;G.add(m)}
 // merge helper with vertex colours
 const merge=l=>{const P=[],K=[];for(const[g0,c,mx]of l){const g=g0.index?g0.toNonIndexed():g0.clone();if(mx)g.applyMatrix4(mx);const k=new T.Color(c);P.push(...g.attributes.position.array);for(let i=0;i<g.attributes.position.count;i++)K.push(k.r,k.g,k.b)}const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(P,3));o.setAttribute('color',new T.Float32BufferAttribute(K,3));o.computeVertexNormals();return o};
 const Mx=(x,y,z,sx=1,sy=sx,sz=sx,ry=0,rx=0,rz=0)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(sx,sy,sz));
 const pine=merge([[new T.CylinderGeometry(.16,.24,1.6,5),'#5b3b27',Mx(0,.7,0)],[new T.ConeGeometry(1.5,2.6,7),'#3e5434',Mx(0,2.4,0)],[new T.ConeGeometry(1.18,2.3,7),'#48613a',Mx(0,3.8,0,1,1,1,.5)],[new T.ConeGeometry(.8,2,7),'#557043',Mx(0,5.1,0,1,1,1,.9)]]);
 const bush=merge([[new T.IcosahedronGeometry(1,1),'#6d7c3b',Mx(0,.5,0,1,.75,1)],[new T.IcosahedronGeometry(.7,1),'#828a45',Mx(.8,.35,.3)]]);const rock=merge([[new T.IcosahedronGeometry(1,0),'#86746a',Mx(0,.1,0,1,.7,.8)]]);
 const spots=(k,f)=>{const o=[];let g=0;while(o.length<k&&g++<k*60){const I=ISL[rng()<.62?0:1+Math.floor(rng()*3)],a=rng()*6.283,d=Math.sqrt(rng())*I[2]*1.15,x=I[0]+Math.cos(a)*d,z=I[1]+Math.sin(a)*d,y=land(x,z),sl=Math.abs(land(x+1.2,z)-y)+Math.abs(land(x,z+1.2)-y);if(f(x,y,z,sl))o.push([x,y,z])}return o};
 const inst=(g,l,s0,s1)=>{const m=new T.InstancedMesh(g,mat,l.length);l.forEach(([x,y,z],i)=>{const s=s0+rng()*(s1-s0);m.setMatrixAt(i,Mx(x,y-.15,z,s,s*(.85+rng()*.35),s,rng()*6))});m.castShadow=true;m.receiveShadow=true;m.frustumCulled=false;G.add(m)};
 const vill=(x,z)=>Math.hypot(x-52,z+40)<17;
 inst(pine,spots(420,(x,y,z,s)=>y>3&&s<2.4&&n(x/7,z/7)>.47&&!vill(x,z)),.75,1.5);inst(bush,spots(240,(x,y,z,s)=>y>2&&s<2.6&&!vill(x,z)),.5,1.2);inst(rock,spots(170,(x,y,z)=>y>-.9&&y<1.6),.4,1.9);
 // village
 const H=[],win=[];const walls=['#ead9bd','#dcc3a0','#e8d2b4','#cfb596'],roofs=['#a5482c','#8e3d28','#b5573a'];let c=0,tries=0;const used=[];
 while(c<13&&tries++<900){const x=52+(rng()-.5)*34,z=-40+(rng()-.5)*30,y=land(x,z);if(y<1.5||y>11||Math.abs(land(x+2,z)-y)+Math.abs(land(x,z+2)-y)>2.6||used.some(u=>Math.hypot(u[0]-x,u[1]-z)<5.6))continue;used.push([x,z]);c++;const w=2.6+rng()*1.3,d=2.4+rng()*.8,h=2.1+rng()*1.3,r=Math.atan2(-30-x,40-z)+(rng()-.5)*.5,M=(m)=>Mx(x,y-.4,z,1,1,1,r).multiply(m);
  H.push([new T.BoxGeometry(w,h+.8,d),walls[c%4],M(Mx(0,h/2,0))]);const rf=new T.CylinderGeometry(.001,1,1,4,1);H.push([rf,roofs[c%3],M(Mx(0,h+.4+.65,0,w*.80,1.3,d*.80,Math.PI/4))]);H.push([new T.BoxGeometry(.4,1.2,.4),'#7d5a48',M(Mx(w*.25,h+1.2,0))]);H.push([new T.BoxGeometry(.6,1.2,.08),'#5b3524',M(Mx(-w*.22,.9,d/2+.02))]);
  win.push([new T.BoxGeometry(.5,.55,.08),'#ffffff',M(Mx(w*.22,h*.62+.1,d/2+.02))],[new T.BoxGeometry(.08,.55,.5),'#ffffff',M(Mx(w/2+.02,h*.62+.1,0))]);if(c===4)G.userData.chim=[x,y+h+1.6,z]}
 // pier
 {const px=34,pz=-28;for(let i=0;i<13;i++){H.push([new T.BoxGeometry(2,.14,1.2),i%2?'#9b7650':'#8a6846',Mx(px-i*.95,1.35,pz+i*.95,1,1,1,-Math.PI/4)]);if(i%3==0)for(const s of[-1,1])H.push([new T.CylinderGeometry(.13,.13,4.4,5),'#6a4c33',Mx(px-i*.95+s*.62,-.2,pz+i*.95+s*.62)])}}
 // lighthouse
 {const[x,z]=LH,y=land(x,z)-.3;H.push([new T.CylinderGeometry(1.25,1.9,10,14),'#efe3cf',Mx(x,y+5,z)],[new T.CylinderGeometry(1.63,1.77,2.2,14),'#c8452a',Mx(x,y+4.6,z)],[new T.CylinderGeometry(1.75,1.75,.25,14),'#5a4a44',Mx(x,y+10.1,z)],[new T.ConeGeometry(1.35,1.3,12),'#a5381f',Mx(x,y+12.5,z)],[new T.BoxGeometry(3,2.2,2.4),'#e6d6ba',Mx(x+2.6,y+1.2,z+.6)],[new T.CylinderGeometry(.001,1,1,4),'#a5482c',Mx(x+2.6,y+2.95,z+.6,2.4,1.2,1.9,Math.PI/4)]);win.push([new T.CylinderGeometry(.85,.85,1.5,10),'#ffffff',Mx(x,y+11.1,z)]);G.userData.lamp=[x,y+11.1,z]}
 const hm=new T.Mesh(merge(H),mat);hm.castShadow=hm.receiveShadow=true;G.add(hm);const wm=new T.Mesh(merge(win),new T.MeshBasicMaterial({color:new T.Color(3.2,1.7,.6)}));G.add(wm);return G}
