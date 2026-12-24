// Real human bodies: skinned on the GPU, any number per type in one draw call.
// People and their recorded walks: Microsoft Rocketbox (MIT, see people-LICENSE.txt).
const People=(()=>{
const N=22,W=N*3+4,B={hips:0,sp:1,sp1:2,sp2:3,neck:4,head:5,ls:6,la:7,lf:8,lh:9,lu:10,ll:11,lft:12,lt:13,rs:14,ra:15,rf:16,rh:17,ru:18,rl:19,rft:20,rt:21};
const CROWD=['p1','p2','p3','p4','p5','p6','p7','p8'],MAX=14;let T,scene,ty={},tx={},M=[],Q=[],clips={},ma,mb,V,E,helm,helmN=0,CC;
const raw=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer};
const pad=(a,n,C,f)=>{const o=new C(n*4);for(let i=0;i<n;i++){o[i*4]=a[i*3];o[i*4+1]=a[i*3+1];o[i*4+2]=a[i*3+2];if(f)o[i*4+3]=f[i]}return o};
function geom(g){const G=new T.BufferGeometry,n=g.n,q=new Uint16Array(raw(g.p)),p=new Float32Array(n*3);for(let i=0;i<n*3;i++)p[i]=g.lo[i%3]+q[i]*g.sc[i%3];const A=(k,a,s,z)=>G.setAttribute(k,new T.BufferAttribute(a,s,z));
  A('position',p,3);A('normal',pad(new Int8Array(raw(g.nr)),n,Int8Array),4,true);A('uv',new Uint16Array(raw(g.uv)),2,true);A('aJ',new Uint8Array(raw(g.j)),4);A('aW',new Uint8Array(raw(g.w)),4,true);
  const k=new Uint8Array(raw(g.k));A('aC',pad(g.c?new Uint8Array(raw(g.c)):new Uint8Array(n*3).fill(255),n,Uint8Array,k),4,true);A('aB',g.bl?pad(new Int8Array(raw(g.bl)),n,Int8Array):new Int8Array(n*4),4);G.userData.bs=g.bs||0;G.setIndex(new T.BufferAttribute(new Uint16Array(raw(g.ix)),1));return G}
const SK=`attribute vec4 aJ;attribute vec4 aW;attribute vec4 aC;attribute vec4 aB;uniform sampler2D tB;uniform float uB;varying vec3 vT;varying float vK;
vec4 bt(int c){return texelFetch(tB,ivec2(c,gl_InstanceID),0);}
mat4 bn(float j){int c=int(j+.5)*3;vec4 a=bt(c),b=bt(c+1),d=bt(c+2);return mat4(a.x,b.x,d.x,0.,a.y,b.y,d.y,0.,a.z,b.z,d.z,0.,a.w,b.w,d.w,1.);}
mat4 sk;void doSk(){sk=bn(aJ.x)*aW.x+bn(aJ.y)*aW.y+bn(aJ.z)*aW.z+bn(aJ.w)*aW.w;}`;
const VM=`transformed=(sk*vec4(transformed+aB.xyz*uB*bt(${N*3+2}).w,1.)).xyz;{vK=floor(aC.w*255.+.5);vec3 q=vec3(1.);if(vK<.5)q=bt(${N*3+2}).rgb;else if(vK<1.5)q=bt(${N*3}).rgb;else if(vK<2.5)q=bt(${N*3+1}).rgb;else if(vK<3.5&&bt(${N*3+3}).x>.5)transformed=(sk*vec4(0.,1.3,0.,1.)).xyz;vT=aC.rgb*q;}`;
function patch(m,tb,bs,depth,soft){m.onBeforeCompile=s=>{s.uniforms.tB={value:tb};s.uniforms.uB={value:bs};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+SK).replace('#include <begin_vertex>','#include <begin_vertex>\n'+(depth?'doSk();':'')+VM);
   if(!depth){s.vertexShader=s.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\ndoSk();objectNormal=mat3(sk)*objectNormal;');
     s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vT;varying float vK;').replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb*=vT;')
      .replace('#include <roughnessmap_fragment>','if(vK>5.5&&vK<7.5&&SOFTP==0)discard;float roughnessFactor=vK<.5?.52:vK<2.5?.9:vK<3.5?.45:vK<4.5?.85:vK<5.5?.07:vK<7.5?.8:.25;')
      // light bleeding softly round skin
      .replace('#include <aomap_fragment>',`#include <aomap_fragment>
#if NUM_DIR_LIGHTS>0
if(vK<.5){float nl=dot(normal,directionalLights[0].direction);float w=smoothstep(-.45,.1,nl)*(1.-smoothstep(.05,.55,nl));reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(.055,.016,.009)*w*directionalLights[0].color;}
#endif`)}};m.defines={...m.defines,SOFTP:soft?1:0};m.customProgramCacheKey=()=>'ppl'+(depth?1:0)+(soft?1:0);return m}
function make(k,parts,max){const J=PEOPLE[k],d=new Float32Array(W*max*4),tb=new T.DataTexture(d,W,max,T.RGBAFormat,T.FloatType);tb.needsUpdate=true;const o={k,J:J.J,par:J.par,h:J.h,d,tb,n:0,max,mesh:[]},I=new T.Matrix4;
  for(const[g,opt,soft]of parts){const G=geom(J.g[g]),bs=G.userData.bs,m=new T.InstancedMesh(G,patch(new T.MeshStandardMaterial({envMapIntensity:.85,...opt}),tb,bs,false,soft),max);for(let i=0;i<max;i++)m.setMatrixAt(i,I);m.customDepthMaterial=patch(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:opt.alphaTest?opt.map:null,alphaTest:opt.alphaTest?.4:0,side:opt.side||T.FrontSide}),tb,bs,true);
    m.count=0;m.frustumCulled=false;m.castShadow=soft!==1;m.receiveShadow=true;if(soft===1)m.renderOrder=3;scene.add(m);o.mesh.push(m)}return o}
const img=f=>new Promise((ok,no)=>new T.TextureLoader().load(f,t=>{t.flipY=false;t.anisotropy=8;if(!/n2?\.webp$/.test(f))t.encoding=T.sRGBEncoding;tx[f]=t;ok(t)},undefined,()=>no(new Error('net'))));
const js=f=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=f;s.onload=ok;s.onerror=()=>no(new Error('net'));document.head.append(s)});
const hero=(k,h,c)=>make(k,[['head',{map:tx[h+'.webp'],normalMap:tx[h.replace('_head','_headn')+'.webp'],normalScale:new T.Vector2(.8,.8)}],['cut',{map:tx[c+'_cut.webp'],alphaTest:.5,alphaToCoverage:true,side:T.DoubleSide}],['cut',{map:tx[c+'_cut.webp'],alphaTest:.03,transparent:true,depthWrite:false,side:T.DoubleSide},1],['body',{map:tx[k+'_body.webp'],normalMap:tx[k+'_bodyn.webp']}]],1);
async function load(tick,two){T=THREE;await js('bodies.js');const f=['him_head2','him_headn2','him_cut','him_body','him_bodyn',...CROWD];if(two)f.push('her_head','her_headn','her_cut','her_body','her_bodyn');let i=0;await Promise.all(f.map(x=>img(x+'.webp').then(()=>tick(++i/f.length))))}
function init(t,s,two){T=t;scene=s;ma=new T.Matrix4;mb=new T.Matrix4;V=new T.Vector3;q1=new T.Quaternion;q2=new T.Quaternion;m0=new T.Matrix4;E=new T.Euler;CC=new T.Color;for(let i=0;i<N;i++){M.push(new T.Matrix4);Q.push(new T.Quaternion)}for(const k in PEOPLE.clips){const c=PEOPLE.clips[k];clips[k]={n:c.n,len:c.len,dur:c.dur,o:c.o,q:new Int16Array(raw(c.q))}}
  ty.him=hero('him','him_head2','him');if(two)ty.her=hero('her','her_head','her');for(const k of CROWD){const o={map:tx[k+'.webp'],alphaTest:.32,defines:{}}; delete o.defines;Object.assign(o,{alphaTest:.32,alphaToCoverage:true,side:T.DoubleSide});ty[k]=make(k,[['l0',o,2]],MAX);ty[k+'f']=make(k,[['l1',o,2]],MAX*2)}
  // open-face helmet
  const G=new T.SphereGeometry(.148,36,24,0,Math.PI*2,0,2.05).toNonIndexed(),p=G.attributes.position.array,n=G.attributes.normal.array,P=[],P2=[];for(let i=0;i<p.length;i+=9){const z=(p[i+2]+p[i+5]+p[i+8])/3,y=(p[i+1]+p[i+4]+p[i+7])/3;if(z>.055&&y<.05)continue;for(let j=0;j<9;j++){P.push(p[i+j]);P2.push(n[i+j])}}
  const H=new T.BufferGeometry;H.setAttribute('position',new T.Float32BufferAttribute(P,3));H.setAttribute('normal',new T.Float32BufferAttribute(P2,3));H.scale(.93,1,1.08);helm=new T.InstancedMesh(H,new T.MeshStandardMaterial({roughness:.22,side:T.DoubleSide}),2);helm.frustumCulled=false;helm.castShadow=true;helm.count=0;scene.add(helm)}
let suit=0;async function wear(on){if(on&&!ty.suit&&!suit){suit=1;try{await Promise.all([js('suit.js'),img('suit_body.webp'),img('suit_bodyn.webp'),img('him_head.webp'),img('him_headn.webp')]);ty.suit=hero('suit','him_head','him')}catch{suit=0}}}
const C2=Math.PI*2;
const R=new Float32Array(N*3);const set=(b,x=0,y=0,z=0)=>{R[b*3]=x;R[b*3+1]=y;R[b*3+2]=z};
// blend of the recorded standing, walking and running loops
const SC={him:.972,suit:.972,her:.95,p1:.93,p2:.93,p8:.93,p6:.95},off=[0,0,0];let q1,q2,m0;
function samp(c,t,w,first){const f=t*c.n,a=Math.floor(f)%c.n,b=(a+1)%c.n,k=f-Math.floor(f),q=c.q;for(let i=0;i<N;i++){const x=(a*N+i)*4,y=(b*N+i)*4;let s=q[x]*q[y]+q[x+1]*q[y+1]+q[x+2]*q[y+2]+q[x+3]*q[y+3]<0?-1:1;q2.set(q[x]*(1-k)+q[y]*k*s,q[x+1]*(1-k)+q[y+1]*k*s,q[x+2]*(1-k)+q[y+2]*k*s,q[x+3]*(1-k)+q[y+3]*k*s).normalize();const Z=Q[i];if(first)Z.copy(q2);else{s=Z.dot(q2)<0?-1:1;Z.set(Z.x+(q2.x*s-Z.x)*w,Z.y+(q2.y*s-Z.y)*w,Z.z+(q2.z*s-Z.z)*w,Z.w+(q2.w*s-Z.w)*w).normalize()}}
  for(let j=0;j<3;j++){const v=c.o[a*3+j]*(1-k)+c.o[b*3+j]*k;off[j]=first?v:off[j]+(v-off[j])*w}}
function blend(D,p,k,time,sd,w,run){const x=k==='her'||PEOPLE[k.replace(/f$/,'')]?.f?'f':'m',ph=((p.ph/C2)%1+1)%1,I=clips[x+'idle'];samp(I,(time/I.dur+sd)%1,1,1);if(w>0)samp(clips[x+'walk'],ph,w);if(w>0&&run>0)samp(clips[x+'run'],ph,run);const h=D.J[0][1];for(let j=0;j<3;j++)off[j]*=h}
// radians of stride per metre at a given speed
const pace=v=>{const r=Math.max(0,Math.min(1,(v-2.2)/1.8));return C2/(1.45+r*1.05+Math.max(0,v-4)*.12)};
// draw one person. o: root{x,y,z,h,rx,rol}, sit, pose, a dive flag and colours
function put(p,o,time){const k=o.kind,far=o.far,D=ty[far?k+'f':k];if(!D||D.n>=D.max)return;const J=D.J,sd=p.sd??(p.sd=Math.random()*100),po=o.pose,w=Math.min(1,p.sp/1.1)*(o.sit||po||o.dive?0:1),run=Math.max(0,Math.min(1,(p.sp-2.2)/1.8)),sc=SC[k]||.96;R.fill(0);let play=0;off[0]=off[1]=off[2]=0;
  const br=Math.sin(time*1.6+sd),sw=Math.sin(time*.45+sd),lk=Math.sin(time*.31+sd*2)*Math.sin(time*.17+sd),i=1-w;
  if(o.dive){set(B.lu,-.5);set(B.ll,.8);set(B.ru,.1);set(B.rl,.5);set(B.la,-2.6,0,.25);set(B.ra,-2.6,0,-.25);set(B.lf,-.3);set(B.rf,-.3);set(B.head,-.5);}
  else if(o.sit){for(const[u,l,e]of[[B.lu,B.ll,1],[B.ru,B.rl,-1]]){set(u,-1.38,e*.12,e*(o.back?.34:.2));set(l,1.42)}set(B.lft,.05);set(B.rft,.05);set(B.sp,.10);set(B.sp1,.08);set(B.neck,-.12);set(B.head,-.18);
    for(const[a,f,h,e]of[[B.la,B.lf,B.lh,1],[B.ra,B.rf,B.rh,-1]]){if(o.back){set(a,-.72,0,e*.1);set(f,-.85,e*-.45,0)}else{set(a,-.92,e*.05,e*.12);set(f,-.42,0,0);set(h,.25)}}}
  else if(po){const up=e=>(po.up||0)+Math.sin(time*(po.f||1.3)+e)*(po.a||.02);for(const[u,l,f,e]of[[B.lu,B.ll,B.lft,1],[B.ru,B.rl,B.rft,-1]]){set(u,po.hip||0,0,po.hip<-1?e*.06:0);set(l,po.kn||.03);set(f,po.hip<-1?Math.max(-.5,-(po.hip+po.kn)):po.rx?.45:0)}
    set(B.la,up(1),0,po.el<-1&&po.up>-2?-.16:0);set(B.ra,up(-1),0,po.el<-1&&po.up>-2?.16:0);set(B.lf,po.el??-.12);set(B.rf,po.el??-.12);set(B.sp2,br*.012);set(B.head,po.rx?.05:.04,lk*.12)}
  else{play=1;blend(D,p,k,time,sd,w,run);if(i>.01){E.set(i*.02*sw,i*lk*.45,i*.02*sw,'YXZ');Q[5].multiply(q1.setFromEuler(E));E.set(0,i*lk*.12,0);Q[3].multiply(q1.setFromEuler(E))}
    if(o.wave){E.set(-2.45+Math.sin(time*16)*.12,0,-.1);Q[15].setFromEuler(E);E.set(-.5+Math.sin(time*16)*.35,0,0);Q[16].setFromEuler(E)}}
  ma.makeScale(sc,sc,sc);E.set(o.rx||0,o.h,o.rol||0,'YXZ');mb.makeRotationFromEuler(E);mb.setPosition(o.x,o.y,o.z);const root=mb.multiply(ma).multiply(m0.makeTranslation(off[0],off[1],off[2])).clone();
  for(let b=0;b<N;b++){const q=J[b],x=q[0],y=q[1],z=q[2];if(play)ma.makeRotationFromQuaternion(Q[b]);else{E.set(R[b*3],R[b*3+1],R[b*3+2],'YXZ');ma.makeRotationFromEuler(E)}const e=ma.elements;e[12]=x-(e[0]*x+e[4]*y+e[8]*z);e[13]=y-(e[1]*x+e[5]*y+e[9]*z);e[14]=z-(e[2]*x+e[6]*y+e[10]*z);M[b].multiplyMatrices(D.par[b]<0?root:M[D.par[b]],ma)}
  const d=D.d,r=D.n++*W*4;for(let b=0;b<N;b++){const e=M[b].elements,a=r+b*12;d[a]=e[0];d[a+1]=e[4];d[a+2]=e[8];d[a+3]=e[12];d[a+4]=e[1];d[a+5]=e[5];d[a+6]=e[9];d[a+7]=e[13];d[a+8]=e[2];d[a+9]=e[6];d[a+10]=e[10];d[a+11]=e[14]}
  const a=r+N*12,cl=(j,v,m=1)=>{CC.set(v||'#ffffff');d[a+j]=CC.r*m;d[a+j+1]=CC.g*m;d[a+j+2]=CC.b*m};cl(0,o.top);cl(4,o.bot);cl(8,'#ffffff',o.tone||1);const bk=(time+sd)%(3.1+sd%1.9);d[a+11]=po?.rx&&po.rx<-1?1:bk<.16?1-Math.abs(bk/.08-1):0;d[a+12]=o.helm&&k!=='her'?1:0;
  if(o.helm&&helmN<2){ma.makeTranslation(0,J[5][1]+.105,J[5][2]+.012);mb.copy(M[5]);if(k==='her')ma.scale(V.setScalar(1.05));mb.multiply(ma);helm.setMatrixAt(helmN,mb);helm.setColorAt(helmN++,CC.set(k==='her'?'#e8d9d2':'#23262b'))}}
const begin=()=>{for(const k in ty)ty[k].n=0;helmN=0},end=()=>{for(const k in ty){const D=ty[k];for(const m of D.mesh)m.count=D.n;if(D.n)D.tb.needsUpdate=true}helm.count=helmN;helm.instanceMatrix.needsUpdate=true;if(helm.instanceColor)helm.instanceColor.needsUpdate=true};
return{load,js,init,pace,put,begin,end,wear,CROWD,has:k=>!!ty[k],hipY:k=>(ty[k]?.J[10][1]||.9)*(SC[k]||.96)}})();
