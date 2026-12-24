import * as T from 'three';
import {sky,water,uni,height,gust,WIND,SUN} from './env.js';
import {makeBoat} from './boat.js';import {land,landTex,makeLand} from './land.js';
import {streaks,wake,gulls,smoke,beam,buoy,spray} from './life.js';import * as snd from './audio.js';
const q=new URLSearchParams(location.search),cap=q.has('cap'),$=i=>document.getElementById(i);
const R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:cap,powerPreference:'high-performance'});document.body.prepend(R.domElement);
R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.05;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
let dpr=cap?1:Math.min(1.75,devicePixelRatio||1);
const S=new T.Scene(),cam=new T.PerspectiveCamera(52,1,.2,3200);S.fog=new T.FogExp2('#c4735a',.0024);
S.add(new T.HemisphereLight('#a79fd6','#8a5a48',2.3));const fillL=new T.DirectionalLight('#c39ac0',.9);fillL.position.set(40,30,70);S.add(fillL);
const sun=new T.DirectionalLight('#ff9a4d',5.4);S.add(sun,sun.target);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);Object.assign(sun.shadow.camera,{left:-90,right:90,top:60,bottom:-60,near:1,far:420});sun.shadow.bias=-.0006;sun.shadow.normalBias=.04;
const dome=sky(),isl=makeLand(),boat=makeBoat(),sea=water(R,S,cam,landTex()),str=streaks(),wk=wake(),gl=gulls(),sm=smoke(isl.userData.chim),bm=beam(isl.userData.lamp),sp=spray();
const buoys=[[-34,-72],[70,-212],[172,-34]].map(p=>buoy(...p));dome.renderOrder=2;S.add(dome,isl,boat,sea,str,wk,gl,sm,bm,sp,...buoys);
const st={x:-2,z:62,h:.12,v:3,t:0,n:0,run:false,done:false,clock:0,ch:.12,fov:52,steer:0},K={};
let best=null;try{best=+localStorage.getItem('windward-best')||null}catch{}
const fmt=s=>`${Math.floor(s/60)}:${(s%60).toFixed(1).padStart(4,'0')}`;
addEventListener('keydown',e=>{K[e.code]=1;if(e.code.startsWith('Arrow')||e.code==='Space')e.preventDefault();if((e.code==='Enter'||e.code==='Space')&&!st.run)go()});addEventListener('keyup',e=>K[e.code]=0);addEventListener('blur',()=>{for(const k in K)K[k]=0});
let drag=null;const cv=R.domElement;cv.addEventListener('pointerdown',e=>{drag=[e.clientX,0]});addEventListener('pointermove',e=>{if(drag)drag[1]=Math.max(-1,Math.min(1,(e.clientX-drag[0])/90))});for(const n of['pointerup','pointercancel'])addEventListener(n,()=>drag=null);
function go(){if(st.done){Object.assign(st,{x:-2,z:62,h:.12,ch:.12,v:3,n:0,done:false,clock:0});buoys.forEach(b=>b.done=false)}st.run=true;snd.start();$('card').classList.add('off');$('go').blur();$('hud').classList.remove('off');$('best').textContent=best?`Best ${fmt(best)}`:'';dots()}
$('go').onclick=go;const dots=()=>[...$('dots').children].forEach((d,i)=>d.classList.toggle('on',i<st.n));
function step(dt){st.t+=dt;if(!st.run&&!st.demo){st.v+=(2.5-st.v)*dt;return}if(!st.done)st.clock+=dt;
 const k=(K.ArrowLeft||K.KeyA?1:0)-(K.ArrowRight||K.KeyD?1:0)-(drag?drag[1]:0)+(st.auto||0);st.steer+=(k-st.steer)*Math.min(1,dt*6);st.h+=st.steer*dt*(.55+.05*st.v);
 const d=[-Math.sin(st.h),-Math.cos(st.h)],c=d[0]*WIND.x+d[1]*WIND.y,g=gust(st.x,st.z,st.t);const polar=c<-.45?Math.max(.18,1-(-.45-c)*2.4):1-.18*Math.max(0,c-.5);const tv=8.2*polar*(1+.95*g);st.v+=(tv-st.v)*dt*(tv>st.v?1.1:.45);
 st.x+=d[0]*st.v*dt;st.z+=d[1]*st.v*dt;const y=land(st.x+d[0]*2.5,st.z+d[1]*2.5);if(y>-1.3){const e=2,gx=land(st.x+e,st.z)-land(st.x-e,st.z),gz=land(st.x,st.z+e)-land(st.x,st.z-e),l=Math.hypot(gx,gz)||1;st.x-=gx/l*dt*9;st.z-=gz/l*dt*9;st.v*=1-2.2*dt}
 const far=Math.hypot(st.x-40,st.z+80);if(far>330){st.x+=(40-st.x)/far*dt*14;st.z+=(-80-st.z)/far*dt*14}
 st.g=g;const b=buoys[st.n];if(b&&Math.hypot(b.position.x-st.x,b.position.z-st.z)<11){b.done=true;snd.bell(st.n);st.n++;dots();if(st.n===3)finish()}
 sp.tick(dt,st.x,st.z,d,[-d[1],d[0]],st.v,st.t);snd.tick(g,st.v)}
function finish(){st.done=true;st.run=false;st.demo=true;const rec=!best||st.clock<best;if(rec){best=st.clock;try{localStorage.setItem('windward-best',best)}catch{}}$('ttl').textContent=fmt(st.clock);$('msg').textContent=rec?'That’s your best time in this bay.':`Your best is ${fmt(best)}. The gusts move, so try another line.`;$('go').textContent='Sail again';setTimeout(()=>{$('card').classList.remove('off');$('hud').classList.add('off')},cap?0:1400)}
window.pilot=()=>{const b=buoys[st.n];if(!b)return 0;const W=[[[-34,-72]],[[-52,-120],[-10,-196],[70,-212]],[[128,-214],[182,-120],[172,-34]]][st.n];st.wp=st.wn===st.n?st.wp:0;st.wn=st.n;let w=W[Math.min(st.wp,W.length-1)];if(Math.hypot(w[0]-st.x,w[1]-st.z)<16&&st.wp<W.length-1)w=W[++st.wp];const want=Math.atan2(-(w[0]-st.x),-(w[1]-st.z));st.auto=Math.max(-1,Math.min(1,wr(want-st.h)*2.5))};let fr=0;R.shadowMap.autoUpdate=false;const L=new T.Vector3(),wr=a=>Math.atan2(Math.sin(a),Math.cos(a));
function draw(dt=.016){const t=st.t;uni.uT.value=t;const f=[-Math.sin(st.h),-Math.cos(st.h)],r=[Math.cos(st.h),-Math.sin(st.h)],g=gust(st.x,st.z,t),lx=WIND.x*r[0]+WIND.y*r[1];const H=(a,b)=>height(st.x+f[0]*a+r[0]*b,st.z+f[1]*a+r[1]*b,t);
 boat.position.set(st.x,(H(2.5,0)+H(-2.5,0)+H(0,1)+H(0,-1))/4+.04,st.z);boat.rotation.set(Math.atan2(H(2.5,0)-H(-2.5,0),5)*.8+g*.03,st.h,-lx*(.09+.17*g)*Math.min(1,st.v/6)+Math.atan2(H(0,1)-H(0,-1),2)*.5,'YXZ');boat.trim(lx,.55+.45*g,t);boat.flag.rotation.y=Math.atan2(-WIND.y,WIND.x)-st.h+Math.sin(t*6)*.12;
 if(!st.free){st.ch+=wr(st.h-st.ch)*Math.min(1,dt*1.5);const pt=innerWidth<innerHeight,D=pt?21:16.5,a=st.ch+.24;const cx=st.x+Math.sin(a)*D,cz=st.z+Math.cos(a)*D;cam.position.set(cx,Math.max(pt?7.4:5.9,land(cx,cz)+3,height(cx,cz,t)+2.2),cz);L.set(st.x-Math.sin(st.ch)*9,3.9,st.z-Math.cos(st.ch)*9);cam.lookAt(L);st.fov+=((pt?62:52)+g*7-st.fov)*Math.min(1,dt*2);cam.fov=st.fov;cam.updateProjectionMatrix()}
 cam.updateMatrixWorld();sun.target.position.set(st.x+f[0]*38,0,st.z+f[1]*38);sun.position.copy(sun.target.position).addScaledVector(SUN,220);
 wk.tick(st.x,st.z,f,st.v,t);gl.tick(t,st.x,st.z);sm.tick(t);bm.tick(t);buoys.forEach((b,i)=>b.tick(t,i===st.n));
 const pl=buoys[st.n]&&buoys[st.n].pil,hd=[dome,str,wk,sp,bm,gl,sm];if(pl&&pl.visible)hd.push(pl);if(fr++%3===0||cap)R.shadowMap.needsUpdate=true;sea.pre(hd);R.render(S,cam);
 if(st.run){$('tm').textContent=fmt(st.clock);$('arr').setAttribute('transform',`rotate(${(-Math.atan2(WIND.x*r[0]+WIND.y*r[1],WIND.x*f[0]+WIND.y*f[1])*-57.3).toFixed(0)})`);$('kn').textContent=`${(st.v*.9).toFixed(0)} knots`;$('gust').style.opacity=g>.55?1:0}}
function size(){R.setPixelRatio(dpr);R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}size();addEventListener('resize',size);
if(cap){const y=document.createElement('style');y.textContent='*{transition:none!important}'+(q.has('clean')?'#hud,#card{display:none!important}':'');document.head.append(y)}
addEventListener('keydown',e=>{if(e.code==='KeyF'){let d=$('fps');if(!d){d=document.createElement('div');d.id='fps';d.style.cssText='position:fixed;right:14px;top:12px;font:600 15px ui-monospace,monospace;color:#fff6e6';document.body.append(d);setInterval(()=>d.textContent=window.__fps?`${__fps.v.toFixed(0)} fps`:'',500)}else d.remove()}});
window.G={SUN,T,land,isl,cam,sun,sea,st,step,draw,R,K,S,go,buoys,uni,gust,fillL,str,gl,sm,bm,dome,boat,wk};
if(!cap){let l=0,acc=0,n=0;const F=window.__fps={v:0,dpr};R.setAnimationLoop(now=>{const dt=Math.min(.05,(now-l)/1000||0);l=now;step(dt);draw(dt);acc+=dt;n++;if(acc>1.5){F.v=n/acc;F.dpr=dpr;if(F.v<48&&dpr>.7){dpr=Math.max(.7,dpr*.82);size()}acc=n=0}})}
