import * as T from 'three';
export const rng=(s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296})(7);
export const WIND=new T.Vector2(Math.sin(.75),-Math.cos(.75));                 // blows toward
export const SUN=new T.Vector3(-.50,.135,-.86).normalize();
// one seeded noise texture, read by both the shaders and the physics
const N=128,data=new Uint8Array(N*N*4);for(let i=0;i<data.length;i++)data[i]=rng()*255;
export const noiseTex=new T.DataTexture(data,N,N);noiseTex.wrapS=noiseTex.wrapT=T.RepeatWrapping;noiseTex.magFilter=T.LinearFilter;noiseTex.minFilter=T.LinearMipmapLinearFilter;noiseTex.generateMipmaps=true;noiseTex.needsUpdate=true;
export function noise(u,v){u=u*N-.5;v=v*N-.5;const x=Math.floor(u),y=Math.floor(v),a=u-x,b=v-y,g=(i,j)=>data[(((y+j)%N+N)%N*N+((x+i)%N+N)%N)*4]/255;return (g(0,0)*(1-a)+g(1,0)*a)*(1-b)+(g(0,1)*(1-a)+g(1,1)*a)*b}
const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
export function gust(x,z,t){const u=(x-WIND.x*9*t),v=(z-WIND.y*9*t);return sm(.515,.62,noise(u/N/34,v/N/34)*.75+noise(u/N/13+.3,v/N/13)*.25)}
export const WAVES=[[.8,-.6,34,.42],[.35,-.94,21,.24],[.98,-.2,13,.12],[-.3,-.95,8.5,.06]]; // dir, length, amp
export function height(x,z,t){let y=0;for(const[a,b,l,A]of WAVES){const k=6.2832/l;y+=A*Math.sin(k*(a*x+b*z)-Math.sqrt(9.8*k)*t*.8)}return y}
export const GLSL=`
uniform vec3 uSun;uniform float uT;uniform sampler2D uNoise;uniform vec2 uWind;uniform float uLook,uFog;
float n2(vec2 p){return texture2D(uNoise,p/128.).r;}
float fbm(vec2 p){return n2(p)*.5+n2(p*2.03+7.)*.27+n2(p*4.1+3.)*.15+n2(p*8.3)*.08;}
float gustAt(vec2 p){vec2 q=p-uWind*9.*uT;return smoothstep(.515,.62,n2(q/34.)*.75+n2(q/13.+.3*128.*vec2(1.,0.))*.25);}
vec3 skyCol(vec3 d){float h=clamp(d.y,0.,1.),s=max(dot(d,uSun),0.);if(uLook>.5)return mix(vec3(.42,.60,.78),vec3(.10,.28,.62),smoothstep(0.,.6,h));float side=smoothstep(-1.,1.,dot(normalize(d.xz+1e-5),normalize(uSun.xz)));
 vec3 hor=mix(vec3(.42,.25,.36),vec3(.98,.37,.11),side*side);vec3 mid=mix(vec3(.24,.20,.38),vec3(.70,.24,.17),side*side);vec3 up=vec3(.06,.10,.25);
 vec3 c=mix(hor,mid,smoothstep(0.,.16,h));c=mix(c,vec3(.20,.17,.34),smoothstep(.10,.38,h));c=mix(c,up,smoothstep(.3,.85,h));
 c+=vec3(1.,.46,.13)*(pow(s,6.)*.14+pow(s,40.)*.34+pow(s,300.)*.5);return c;}
`;
export const uni={uSun:{value:SUN},uT:{value:0},uNoise:{value:noiseTex},uWind:{value:WIND},uLook:{value:0},uFog:{value:1}};
export function sky(){return new T.Mesh(new T.SphereGeometry(1500,48,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:uni,vertexShader:`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);gl_Position.z=gl_Position.w*.99999;}`,
 fragmentShader:GLSL+`varying vec3 d;void main(){vec3 D=normalize(d);vec3 c=skyCol(D);float s=max(dot(D,uSun),0.);
 if(D.y>.01){vec2 p=D.xz/(D.y+.16);p=mat2(.86,.5,-.5,.86)*p;float big=fbm(p*3.1+uT*.012+20.);float w=fbm(p*vec2(7.,16.)+uT*.04)*.62+big*.62;float f=smoothstep(.63,.80,w)*smoothstep(.015,.10,D.y)*(1.-smoothstep(.55,.95,D.y)*.7);float e=smoothstep(.82,.62,w);
 vec3 lit=mix(vec3(.55,.27,.33),vec3(1.65,.62,.22),pow(s,2.5)*.85+e*.28);if(uLook>.5)lit=vec3(1.05);c=mix(c,lit,f*.80);}
 c+=vec3(4.,2.1,.8)*smoothstep(.9992,.99955,s);gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}))}
// planar reflection + water
export function water(R,S,cam,land){const rt=new T.WebGLRenderTarget(448,448,{type:T.HalfFloatType}),mc=new T.PerspectiveCamera();
 const g=new T.PlaneGeometry(1,1,132,132);g.rotateX(-Math.PI/2);{const p=g.attributes.position;for(let i=0;i<p.count;i++){const f=v=>Math.sign(v)*(Math.abs(v*2)**2.6)*1100;p.setX(i,f(p.getX(i)));p.setZ(i,f(p.getZ(i)))}}
 const wv=WAVES.map(([a,b,l,A])=>{const k=6.2832/l;return `w(vec2(${a.toFixed(3)},${b.toFixed(3)}),${k.toFixed(4)},${A.toFixed(3)},${(Math.sqrt(9.8*k)*.8).toFixed(4)},p,y,s);`}).join('');
 const WV=`void w(vec2 d,float k,float A,float o,vec2 p,inout float y,inout vec2 s){float f=k*dot(d,p)-o*uT;y+=A*sin(f);s+=d*k*A*cos(f);}`;
 const u={...uni,uRef:{value:rt.texture},uC:{value:new T.Vector2()},uLand:{value:land||null},uHasLand:{value:land?1:0},uHalf:{value:1}};
 const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:u,vertexShader:GLSL+WV+`uniform vec2 uC;varying vec3 P;varying vec4 C;varying float Y;void main(){vec2 p=position.xz+uC;float y=0.;vec2 s=vec2(0.);${wv}float far=1.-smoothstep(180.,500.,length(position.xz));P=vec3(p.x,y*far,p.y);Y=y;C=projectionMatrix*viewMatrix*vec4(P,1.);gl_Position=C;}`,
 fragmentShader:GLSL+WV+`uniform sampler2D uRef,uLand;uniform float uHasLand;varying vec3 P;varying vec4 C;varying float Y;
 void main(){vec2 p=P.xz;vec3 V=cameraPosition-P;float D=length(V);V/=D;float y=0.;vec2 s=vec2(0.);${wv}
 float g=gustAt(p),near=1./(1.+D*.012);vec2 a=p*3.2-uWind*uT*5.,b=p*7.1+uWind.yx*uT*3.;
 vec2 r=vec2(n2(a)-n2(a+vec2(1.3,0.)),n2(a+40.)-n2(a+40.+vec2(0.,1.3)))+.6*vec2(n2(b)-n2(b+vec2(1.1,0.)),n2(b+9.)-n2(b+9.+vec2(0.,1.1)));
 s+=r*(.17+.80*g)*near;vec3 N=normalize(vec3(-s.x,1.,-s.y));
 float F=.03+.97*pow(1.-max(dot(N,V),0.),5.);vec3 Rf=reflect(-V,N);Rf.y=abs(Rf.y);
 vec2 uv=C.xy/C.w*.5+.5;uv.x=1.-uv.x;uv+=N.xz*vec2(.055,.10)*(.35+.65*near);vec4 rr=texture2D(uRef,clamp(uv,.002,.998));vec3 ref=mix(skyCol(Rf),rr.rgb,rr.a);
 float shore=0.;vec3 deep=vec3(.010,.045,.075),shal=vec3(.035,.23,.23);
 if(uHasLand>.5){float h=texture2D(uLand,p/800.+.5).r;shore=smoothstep(-9.,-.3,h);}
 vec3 c=mix(deep,shal,shore*.85);c+=vec3(.02,.16,.15)*max(Y+.25,0.)*pow(max(dot(-V,uSun),0.),2.)*1.4;c*=1.-g*.62;
 c=mix(c,ref,clamp(F*(1.-g*.58),0.,1.));
 float sp=pow(max(dot(Rf,uSun),0.),260.);c+=vec3(3.2,1.7,.75)*sp*(1.+2.*g)*(1.-rr.a);
 if(uHasLand>.5){float h=texture2D(uLand,p/800.+.5).r;float q=fbm(p*1.6+uT*.4);float band=smoothstep(-2.4,-.1,h+sin(uT*.8+q*6.)*.35);c=mix(c,vec3(.95,.72,.55),smoothstep(.52,.62,band*.62+q*.42)*band*.85);}
 float cr=smoothstep(.55,.95,Y+fbm(p*2.)*.5-.15)*smoothstep(.50,.66,fbm(p*5.+uT*.6))*near;c=mix(c,vec3(1.,.78,.6),cr*(.06+.75*g));
 float fog=uFog*(1.-exp(-pow(D/620.,1.6)));c=mix(c,skyCol(normalize(vec3(-V.x,.012,-V.z))),fog);gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}));m.frustumCulled=false;
 m.pre=(hide)=>{u.uC.value.set(Math.round(cam.position.x/4)*4,Math.round(cam.position.z/4)*4);mc.copy(cam);
  const d=new T.Vector3();cam.getWorldDirection(d);mc.position.set(cam.position.x,-cam.position.y,cam.position.z);mc.up.set(0,-1,0);mc.lookAt(mc.position.x+d.x,mc.position.y-d.y,mc.position.z+d.z);mc.projectionMatrix.copy(cam.projectionMatrix);mc.updateMatrixWorld();
  hide.forEach(o=>o.visible=false);m.visible=false;const tm=R.toneMapping;R.toneMapping=T.NoToneMapping;R.clippingPlanes=[new T.Plane(new T.Vector3(0,1,0),.15)];const bg=S.background;S.background=null;R.setRenderTarget(rt);R.setClearColor(0,0);R.clear();const sa=R.shadowMap.needsUpdate;R.shadowMap.needsUpdate=false;R.render(S,mc);R.shadowMap.needsUpdate=sa;R.setRenderTarget(null);R.clippingPlanes=[];S.background=bg;R.toneMapping=tm;m.visible=true;hide.forEach(o=>o.visible=true)};
 m.u=u;return m}
