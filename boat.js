import * as T from 'three';
const lam=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.85,...o});
function loft(st,ny,f,cols){const v=[],c=[],ix=[];st.forEach((s,i)=>{for(let j=0;j<=ny;j++){const a=j/ny;const p=f(s,a);v.push(...p);const k=cols(a,i);c.push(k.r,k.g,k.b)}});for(let i=0;i<st.length-1;i++)for(let j=0;j<ny;j++){const a=i*(ny+1)+j;ix.push(a,a+1,a+ny+1,a+1,a+ny+2,a+ny+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();return g}
export function makeBoat(){const B=new T.Group(),W=lam('#ffffff',{vertexColors:true,side:T.DoubleSide,flatShading:true});
 // hull: stations bow(-3.6) to stern(2.8)
 const st=[];for(let i=0;i<=14;i++)st.push(i/14);const wd=s=>1.12*Math.pow(Math.sin(Math.PI*Math.min(1,s*.62+.02)),.8)*(s<.03?.15:1),kl=s=>-.55*Math.sin(Math.PI*Math.min(1,s*.75+.12)),top=s=>.62+.55*Math.pow(1-s,3)+.16*s*s;
 const p1=new T.Color('#7c3f22'),p2=new T.Color('#8f4d2b'),wh=new T.Color('#efe2cb'),red=new T.Color('#a8321d');
 const hull=loft(st,16,(s,a)=>{const th=(a-.5)*2,u=Math.abs(th);const x=wd(s)*Math.sign(th)*Math.pow(u,.62),y=kl(s)+(top(s)-kl(s))*Math.pow(u,1.9);return[x,y,-3.6+6.4*s]},(a)=>{const u=Math.abs(a-.5)*2;return u>.90?wh:u<.42?red:(Math.floor(u*16)%2?p1:p2)});
 B.add(new T.Mesh(hull,W));
 const rail=side=>{const pts=st.map(s=>new T.Vector3(side*wd(s),top(s)+.03,-3.6+6.4*s));return new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),28,.055,5),lam('#5a2d18'))};B.add(rail(1),rail(-1));
 const floor=loft(st.slice(1),2,(s,a)=>[(a-.5)*2*wd(s)*.86,.18,-3.6+6.4*s],(a,i)=>i%2?new T.Color('#b07a4a'):new T.Color('#a56f41'));B.add(new T.Mesh(floor,W));
 const tr=new T.Mesh(new T.BoxGeometry(wd(1)*1.9,.75,.1),lam('#7c3f22'));tr.position.set(0,.42,2.8);B.add(tr);
 const box=(w,h,d,x,y,z,c,rx=0)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),lam(c));m.position.set(x,y,z);m.rotation.x=rx;B.add(m);return m};
 box(2.0,.08,.42,0,.5,-.2,'#b98553');box(1.9,.08,.42,0,.5,1.5,'#b98553');box(.07,.9,.4,0,.1,3.0,'#5a2d18');
 const rig=new T.Group();B.add(rig);const mast=new T.Mesh(new T.CylinderGeometry(.05,.085,8.4,8),lam('#6b4226'));mast.position.set(0,4.4,-.9);B.add(mast);
 rig.position.set(0,1.25,-.9);const boom=new T.Mesh(new T.CylinderGeometry(.045,.045,3.7,6),lam('#6b4226'));boom.rotation.x=Math.PI/2;boom.position.z=1.85;rig.add(boom);
 const sailMat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.95,});
 sailMat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n#if NUM_DIR_LIGHTS>0\ntotalEmissiveRadiance+=vColor.rgb*vec3(1.55,.72,.27)*(.12+max(0.,-dot(normal,directionalLights[0].direction)));\n#endif')};
 const grid=(nu,nv,f)=>{const g=new T.BufferGeometry(),n=(nu+1)*(nv+1),c=[],ix=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const k=f(i/nu,j/nv);c.push(k.r,k.g,k.b)}for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i;ix.push(a,a+1,a+nu+1,a+1,a+nu+2,a+nu+1)}g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);return g};
 const cr=new T.Color('#f3e3c3'),cs=new T.Color('#dcc59c'),ac=new T.Color('#e2512f');
 const mg=grid(12,18,(u,v)=>v>.60&&v<.72?ac:(Math.abs((v*9)%1-.0)<.12?cs:cr)),main=new T.Mesh(mg,sailMat);rig.add(main);const jg=grid(8,14,(u,v)=>Math.abs((v*7)%1)<.12?cs:cr),jib=new T.Mesh(jg,sailMat);B.add(jib);
 const flag=new T.Mesh(new T.PlaneGeometry(.9,.3,6,1).translate(.45,0,0),lam('#e2512f',{side:T.DoubleSide}));flag.position.set(0,8.55,-.9);B.add(flag);
 // sailor
 const P=new T.Group();const bd=new T.Mesh(new T.CapsuleGeometry(.24,.42,4,8),lam('#2b4a63'));bd.position.y=.95;const hd=new T.Mesh(new T.SphereGeometry(.19,10,8),lam('#c98f66'));hd.position.y=1.48;const ht=new T.Mesh(new T.CylinderGeometry(.13,.34,.17,10),lam('#e9cf96'));ht.position.y=1.63;P.add(bd,hd,ht);P.position.set(.25,-.05,2.0);B.add(P);
 const stay=(a,b)=>{const l=new T.Line(new T.BufferGeometry().setFromPoints([a,b]),new T.LineBasicMaterial({color:'#3a2418'}));B.add(l)};stay(new T.Vector3(0,8.4,-.9),new T.Vector3(0,1.25,-3.7));stay(new T.Vector3(0,8.4,-.9),new T.Vector3(1.05,.75,0));stay(new T.Vector3(0,8.4,-.9),new T.Vector3(-1.05,.75,0));stay(new T.Vector3(0,8.4,-.9),new T.Vector3(0,.8,2.8));
 // one mesh for everything that never moves
 {const P=[],K=[],rm=[],w=new T.Color();B.updateMatrixWorld(true);B.traverse(o=>{if(!o.isMesh||o===main||o===jib||o===flag||rig.getObjectById(o.id))return;const g=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(o.matrixWorld);P.push(...g.attributes.position.array);const c=g.attributes.color;for(let i=0;i<g.attributes.position.count;i++){w.copy(o.material.color);if(c)w.setRGB(c.getX(i),c.getY(i),c.getZ(i));K.push(w.r,w.g,w.b)}rm.push(o)});rm.forEach(o=>o.removeFromParent());P2:{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(K,3));g.computeVertexNormals();B.add(new T.Mesh(g,W))}}
 B.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});main.receiveShadow=jib.receiveShadow=false;
 B.trim=(lx,fill,t)=>{const s=Math.sign(lx)||1,a=Math.atan2(Math.abs(lx),.75)*.82;rig.rotation.y=s*a;const pm=mg.attributes.position,H=6.9;
  for(let j=0,k=0;j<=18;j++)for(let i=0;i<=12;i++,k++){const u=i/12,v=j/18,w=(3.55*(1-Math.pow(v,1.25))+.12);const bel=Math.sin(Math.PI*Math.pow(u,.75))*Math.sin(Math.PI*(.12+.80*v))*(.35+.65*fill)*.95+Math.sin(u*9-t*8)*.03*(1-fill)*u;pm.setXYZ(k,s*bel*(1.0-v*.2),.12+H*v,w*u)}pm.needsUpdate=true;mg.computeVertexNormals();
  const pj=jg.attributes.position,A=new T.Vector3(0,1.3,-3.6),C=new T.Vector3(0,7.6,-.98),E=new T.Vector3(s*.75,1.2,.25);for(let j=0,k=0;j<=14;j++)for(let i=0;i<=8;i++,k++){const u=i/8,v=j/14;const x0=A.x+(C.x-A.x)*v,y0=A.y+(C.y-A.y)*v,z0=A.z+(C.z-A.z)*v,x1=E.x+(C.x-E.x)*v,y1=E.y+(C.y-E.y)*v,z1=E.z+(C.z-E.z)*v;const b=Math.sin(Math.PI*u)*Math.sin(Math.PI*(.1+.8*v))*(.3+.7*fill)*.6*s;pj.setXYZ(k,x0+(x1-x0)*u+b,y0+(y1-y0)*u,z0+(z1-z0)*u)}pj.needsUpdate=true;jg.computeVertexNormals()};
 B.flag=flag;return B}
