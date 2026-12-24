// Builds one circuit: road, kerbs, walls, land, buildings, trees, water and light.
const MOOD={
 beach:{sky:'dusk',s:'#ffbd85',i:3.5,a:'#b4c0e2',b:'#8a7060',h:.55,fog:'#dfae8a',near:120,far:900,x:1.15,em:1,l:.5,beam:.12},
 hills:{sky:'day',s:'#fff0d8',i:3.5,a:'#d5e4f7',b:'#7f8a60',h:.7,fog:'#c9d7dd',near:70,far:760,x:.95,em:.1,l:0,beam:0},
 city:{sky:'night',car:3.4,s:'#a9bdf0',i:.75,a:'#7484c0',b:'#5a4a4a',h:1.15,fog:'#2c2a40',near:60,far:620,x:1.32,em:1.5,l:1,beam:.5}};
const SUN=[-150,75,95];
const hsh=(a,b)=>{let n=Math.imul(a|0,374761393)+Math.imul(b|0,668265263);n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967295};
const vns=(x,y)=>{const X=Math.floor(x),Y=Math.floor(y),f=x-X,g=y-Y,u=f*f*(3-2*f),v=g*g*(3-2*g),a=hsh(X,Y),b=hsh(X+1,Y),c=hsh(X,Y+1),d=hsh(X+1,Y+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v};
const fb=(x,y,o=4)=>{let s=0,a=.5,n=0;for(let i=0;i<o;i++){s+=a*vns(x,y);n+=a;a*=.5;x=x*2+17.3;y=y*2+9.1}return s/n};

/* soft camera-facing glows and smoke, any number in one draw */
class Puffs{
  constructor(n,o={}){this.n=n;this.c=0;const g=new THREE.InstancedBufferGeometry,q=new THREE.PlaneGeometry(1,1);g.index=q.index;g.setAttribute('position',q.attributes.position);
    for(const[k,s]of[['iP',3],['iS',2],['iC',4]]){const a=new THREE.InstancedBufferAttribute(new Float32Array(n*s),s);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,a);this[k]=a}g.instanceCount=0;
    this.m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{fc:{value:new THREE.Color},fn:{value:1},ff:{value:2}},transparent:!o.mirror,depthWrite:false,depthTest:!o.mirror,blending:o.add?THREE.AdditiveBlending:THREE.NormalBlending,
      vertexShader:'attribute vec3 iP;attribute vec2 iS;attribute vec4 iC;varying vec4 vC;varying vec2 vU;varying float vF;uniform float fn,ff;void main(){vec4 m=viewMatrix*vec4(iP,1.);vF=smoothstep(fn,ff,-m.z);m.xy+=position.xy*iS;vC=iC;vU=position.xy*2.;gl_Position=projectionMatrix*m;}',
      fragmentShader:`varying vec4 vC;varying vec2 vU;varying float vF;uniform vec3 fc;void main(){float r=max(0.,1.-dot(vU,vU));float a=${o.mirror?'exp(-vU.x*vU.x*7.)*exp(-vU.y*vU.y*4.5)*r*(.86+.14*sin(vU.y*23.+vU.x*3.)*sin(vU.y*9.1))':o.hot?'r*r*r*.7+pow(r,14.)':'r*r'}*vC.a;${o.add?'gl_FragColor=vec4(vC.rgb*a*(1.-vF),1.);':'gl_FragColor=vec4(mix(vC.rgb,fc,vF),a);'}
      #include <tonemapping_fragment>
      #include <encodings_fragment>
      }`}));this.m.frustumCulled=false;if(o.mirror){this.m.renderOrder=-2;Object.assign(this.m.material,{stencilWrite:true,stencilRef:1,stencilFunc:THREE.EqualStencilFunc})}else this.m.renderOrder=o.add?6:5}
  fog(M){const u=this.m.material.uniforms;u.fc.value.set(M.fog);u.fn.value=M.near;u.ff.value=M.far}
  set(i,x,y,z,w,h,r,g,b,a){this.iP.setXYZ(i,x,y,z);this.iS.setXY(i,w,h);this.iC.setXYZW(i,r,g,b,a)}
  add(...v){if(this.c<this.n)this.set(this.c++,...v)}
  done(c=this.c){this.m.geometry.instanceCount=c;this.iP.needsUpdate=this.iS.needsUpdate=this.iC.needsUpdate=true}}

const Shared={}; // textures and materials survive a change of circuit
const once=(k,f)=>Shared[k]||(Shared[k]=f());
const px2=(n,f)=>canvas(n,n,c=>{const im=c.createImageData(n,n),d=im.data;for(let y=0,i=0;y<n;y++)for(let x=0;x<n;x++,i+=4){const r=f(x,y);d[i]=r[0];d[i+1]=r[1];d[i+2]=r[2];d[i+3]=255}c.putImageData(im,0,0)});
const raster=(k,srgb)=>{const t=tex(k,1);if(!srgb)t.encoding=THREE.LinearEncoding;t.anisotropy=16;return t};
function roadMat(wet){return once('road'+wet,()=>{const N=1024,W=(x,y)=>sst(.5,.64,fbp(x/N,y/N,5)),fbp=(u,v,p)=>{let s=0,a=.5,n=0;for(let o=0;o<4;o++){const X=u*p,Y=v*p,i=Math.floor(X),j=Math.floor(Y),f=X-i,g=Y-j,q=f*f*(3-2*f),w=g*g*(3-2*g),h=(a,b)=>hsh(mod(a,p),mod(b,p)+o*77);s+=a*(h(i,j)+(h(i+1,j)-h(i,j))*q+(h(i,j+1)-h(i,j))*w+(h(i,j)-h(i+1,j)-h(i,j+1)+h(i+1,j+1))*q*w);n+=a;a*=.5;p*=2}return s/n};
    const low=px2(256,(x,y)=>{const b=fbp(x/256,y/256,6),w=wet?W(x*4,y*4):0,k=(66+b*34)*(1-w*.42);return[k*1.01,k,k*1.04]});
    const map=canvas(N,N,c=>{c.drawImage(low,0,0,N,N);const im=c.getImageData(0,0,N,N),d=im.data;for(let i=0,p=0;i<d.length;i+=4,p++){const g=hsh(p%N,p/N|0),q=(g-.5)*26+(g>.965?34:0);d[i]+=q;d[i+1]+=q;d[i+2]+=q}c.putImageData(im,0,0);
      for(const[a,w]of[[.22,.2],[.6,.2]]){const g=c.createLinearGradient(a*N,0,(a+w)*N,0);g.addColorStop(0,'#0b0b0e00');g.addColorStop(.5,'#0b0b0e5c');g.addColorStop(1,'#0b0b0e00');c.fillStyle=g;c.fillRect(a*N,0,w*N,N)}
      c.strokeStyle='#15151a88';c.lineWidth=3;c.beginPath();c.moveTo(0,300);c.lineTo(N,304);c.moveTo(N*.5,304);c.bezierCurveTo(N*.52,520,N*.47,700,N*.5,N);c.stroke();
      c.fillStyle='#e9e7dfe0';c.fillRect(N*.022,0,N*.014,N);c.fillRect(N*.964,0,N*.014,N);c.fillStyle='#e9e7dfb0';c.fillRect(N*.496,0,N*.009,N*.36);
      c.globalCompositeOperation='multiply';for(let i=0;i<700;i++){c.fillStyle=`rgba(70,68,72,${hsh(i,3)*.4})`;c.fillRect(hsh(i,1)*N,hsh(i,2)*N,2+hsh(i,4)*16,1+hsh(i,5)*5)}});
    const rm=px2(512,(x,y)=>{const w=wet?W(x*2,y*2):0,g=hsh(x,y);return[0,wet?(1-w)*(118+g*46)+w*22:196+g*44,0]}),bm=px2(512,(x,y)=>{const w=wet?W(x*2,y*2):0,k=hsh(x,y)*190*(1-w)+30;return[k,k,k]});
    const m=new THREE.MeshStandardMaterial({map:raster(map,1),roughnessMap:raster(rm),bumpMap:raster(bm),bumpScale:.01,roughness:1,envMapIntensity:wet?1.7:1.05});m.map.repeat.set(1,1);
    Object.assign(m,{stencilWrite:true,stencilRef:1,stencilZPass:THREE.ReplaceStencilOp});return Look.weather(m,{macro:.6})})}
const soil=()=>once('soil',()=>Look.weather(new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,map:raster(px2(256,(x,y)=>{const u=x/256,v=y/256,g=hsh(x,y),b=vns(u*24,v*24)*.5+vns(x*.5,y*.5)*.5,k=150+b*62+(g-.5)*58;return[k,k,k]}),1)}),{ao:0,streak:0}));
/* tea: rows of clipped bushes that follow the contours, worked out in the shader */
const tea=()=>once('tea',()=>{const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,map:soil().map});const T0=soil();m.onBeforeCompile=s=>{T0.onBeforeCompile(s);s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   {float slope=1.-abs(normalize(wN).y),q=(wP.y+ (texture2D(dT,wP.xz*.012).g-.5)*3.)*1.05,aa=fwidth(q);float f=abs(fract(q)-.5)*2.;float on=smoothstep(.004,.02,slope)*smoothstep(.36,.62,texture2D(dT,wP.xz*.0042+.31).g+.16);float vis=1.-smoothstep(.35,.9,aa);
    float bush=smoothstep(.08,.34,f);float cut=smoothstep(.0,.06,abs(fract(dot(wP.xz,vec2(.031,.047)))-.5)-.012);bush*=cut;vec3 t=mix(vec3(.052,.040,.018),mix(vec3(.052,.118,.018),vec3(.165,.27,.045),smoothstep(.3,.95,f)*(.55+.7*texture2D(dT,wP.xz*.9).r)),mix(.72,bush,vis));diffuseColor.rgb=mix(diffuseColor.rgb,t,on);}`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>')};m.customProgramCacheKey=()=>'tea';return m});
const signs=()=>once('signs',()=>tex(canvas(1024,512,c=>{const A=[['KOPI CLASH','Smack that egg tart','#d63d63','#fff8ee'],['SATAY DUEL','Slap it first','#f2a51a','#5d120c'],['TEH TARIK AIR','Pulled to new heights','#0d6b5e','#ffe3a0'],['LAJU GP','Flat out, slowly lah','#e8362b','#ffffff'],['KL NIGHTS','The city never sleeps','#1f2f6b','#ffd27a'],['DURIAN DROP','Mind your head','#2a7d3b','#fff3a0']];
  A.forEach(([a,b,bg,fg],i)=>{const x=i%2*512,y=(i>>1)*128;c.fillStyle=bg;c.fillRect(x,y,512,128);c.fillStyle=fg;c.textBaseline='middle';c.font='italic 800 62px "Saira Condensed",Impact,sans-serif';c.fillText(a,x+24,y+54,460);c.font='600 26px "Saira Condensed",sans-serif';c.fillText(b,x+26,y+102,460)});
  for(let i=0;i<2;i++){const x=i*512;c.fillStyle='#14161a';c.fillRect(x,384,512,128);c.fillStyle='#ffd21f';for(let k=0;k<4;k++){const a=x+20+k*124,s=i?1:-1,m=a+50;c.beginPath();c.moveTo(m-s*42,396);c.lineTo(m-s*2,396);c.lineTo(m+s*42,448);c.lineTo(m-s*2,500);c.lineTo(m-s*42,500);c.lineTo(m+s*2,448);c.fill()}}})));
const crowdTex=f=>once('crowd'+f,()=>{const t=tex(canvas(1024,128,c=>{for(let i=0;i<46;i++){const x=12+i*22+hsh(i,1)*8,up=hsh(i,f+5)<.5?14:0,y=58-up*.6+hsh(i,2)*8,sk=['#e0ab84','#c98f66','#9b6a48','#f0c6a4'][hsh(i,3)*4|0],to=['#e5312b','#ffffff','#2f6fd0','#f2b81f','#27a06a','#e86a9a','#2b2d33'][hsh(i,4)*7|0];c.fillStyle=to;c.beginPath();c.ellipse(x,y+44,12,32,0,0,7);c.fill();if(up){c.lineWidth=6;c.strokeStyle=sk;c.beginPath();c.moveTo(x-9,y+26);c.lineTo(x-13,y-12);c.moveTo(x+9,y+26);c.lineTo(x+13,y-12);c.stroke()}c.fillStyle=sk;c.beginPath();c.arc(x,y+6,8,0,7);c.fill();c.fillStyle=hsh(i,6)<.25?to:'#1b1512';c.beginPath();c.arc(x,y+3,8.6,Math.PI*.95,Math.PI*2.05);c.fill()}}));return t});

async function buildScene(C,scene,tick){
  const D=C.D,M=MOOD[D.k],K=D.k,G=new THREE.Group,T=THREE,N=C.N,ds=C.ds,HW=C.W/2,WL=C.wall,mats=[],lit=[],ups=[];seed=41;
  const RD=new Geo,GR=new Geo,PL=new Geo,LT=new Geo,AD=new Geo,WN=[new Geo,new Geo,new Geo],CR=new Geo;
  const lamps=[]; // x,y,z,size,colour
  const P=(i,lat,up=0)=>{i=mod(i,N);const h=C.h[i];return[C.x[i]-Math.cos(h)*lat,C.y[i]-lat*Math.tan(C.b[i])+up,C.z[i]+Math.sin(h)*lat]};
  /* land */
  const coast=z=>-92+13*Math.sin(z*.027)+6*Math.sin(z*.07+1);
  const land=(x,z,y,d)=>{
    if(K==='beach'){const e=x-coast(z);let h=e>0?1.1+Math.min(2.2,e*.05)+fb(x*.03,z*.03)*1.6:Math.max(-7,e*.13+.9);h+=sst(235,420,x)*(18+70*fb(x*.008,z*.008))+sst(250,430,z)*sst(-60,40,x)*(14+56*fb(x*.009+4,z*.009));return h}
    if(K==='hills'){const r=Math.hypot(x,z);return y*.92+34*(fb(x*.011,z*.011)-.46)*sst(16,80,d)+sst(210,470,r)*(12+110*fb(x*.0062+9,z*.0062,5))}
    return .2};
  const top=(x,z,n)=>{const[d,j]=n||C.near(x,z),h=land(x,z,C.y[j],d);if(K==='beach'&&h<-.6&&d<60)return h;return mixn(C.y[j]-.35,h,sst(WL+5,WL+(K==='city'?22:62),d))};
  const bridge=i=>K==='beach'&&land(C.x[mod(i,N)],C.z[mod(i,N)],0,0)<-.6;
  const col=(x,z,h,d)=>{const n=fb(x*.05,z*.05),m=fb(x*.2+3,z*.2);
    if(K==='beach'){const e=x-coast(z);const g=sst(16,44,e+n*22);const s=e<5?[.42,.33,.22]:[.74,.6,.42],a=[.16+m*.1,.24+m*.09,.07];return s.map((v,q)=>v*(.82+m*.3)*(1-g)+a[q]*g)}
    if(K==='hills')return[.13+m*.09,.24+m*.1,.055];return[.12+m*.05,.16+m*.05,.07]};
  {const S=K==='city'?900:1300,q=K==='city'?90:150,g=new T.PlaneGeometry(S,S,q,q).rotateX(-Math.PI/2),p=g.attributes.position,c=new Float32Array(p.count*3),u=g.attributes.uv;
    for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),n=C.near(x,z),cell=S/q;let h=top(x,z,n);if(n[0]<WL+cell*1.45&&!(K==='beach'&&h<-.6))h=Math.min(h,C.y[n[1]])-1.6;p.setY(i,h);c.set(col(x,z,h,n[0]),i*3);u.setXY(i,x/4,z/4)}
    g.setAttribute('color',new T.BufferAttribute(c,3));g.computeVertexNormals();const m=new T.Mesh(g,K==='hills'?tea():soil());m.receiveShadow=true;G.add(m)}
  await tick(.2,'Laying the tarmac');
  /* road, kerbs, shoulders, walls */
  const strip=(geo,a,b,f,c0,uv,step=1,skip)=>{for(let i=0;i<N;i+=step){if(skip&&skip(i))continue;const j=Math.min(i+step,N),c=typeof c0==='function'?c0(i):c0;if(!c)continue;const A=typeof a==='function'?a:()=>a,B=typeof b==='function'?b:()=>b;const q=[P(i,A(i),f(i,0)),P(i,B(i),f(i,1)),P(j,B(j),f(j,1)),P(j,A(j),f(j,0))];geo.quad(q[1],q[0],q[3],q[2],c,uv?uv(i,j):[0,0,1,1])}};
  const V=16;
  {const n=N+1,p=[],nr=[],uv=[],ix=[];for(let i=0;i<=N;i++)for(const e of[-1,1]){const q=P(i,e*HW),h=C.h[i%N],b=Math.atan(Math.tan(C.b[i%N]));p.push(...q);const sl=(C.y[(i+1)%N]-C.y[mod(i-1,N)])/(2*ds);nr.push(-Math.cos(h)*Math.sin(b)-Math.sin(h)*sl,1,Math.sin(h)*Math.sin(b)-Math.cos(h)*sl);uv.push(e*.5+.5,i*ds/V)}
    // keep the pattern whole over the lap
    const k=Math.round(C.L/V)/(C.L/V);for(let i=1;i<uv.length;i+=2)uv[i]*=k;for(let i=0;i<N;i++){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}
    const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(nr,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);
    const m=new T.Mesh(g,roadMat(K==='city'?1:0));m.receiveShadow=true;m.renderOrder=-3;G.add(m);C.roadMesh=m}
  const sand={beach:'#c9a877',hills:'#6f8f3c',city:'#8d8880'}[K],deck='#b9b1a4',bend=i=>{let m=0;for(let q=-7;q<=7;q++)m=Math.max(m,Math.abs(C.k[mod(i+q,N)]));return m>1/105};
  for(const e of[-1,1]){const o=x=>e>0?[x[0],x[1]]:[x[1],x[0]];
    const S=(geo,a,b,ha,hb,c,uv,st,sk)=>{const[A,B]=e>0?[a,b]:[b,a],[x,y]=e>0?[ha,hb]:[hb,ha];const g=v=>typeof v==='function'?i=>e*v(i):e*v;strip(geo,g(A),g(B),(i,q)=>q?y:x,c,uv,st,sk)};
    S(PL,HW,HW+1.15,.015,.11,i=>bend(i)?(i>>1)%2?'#d9281f':'#efece2':null);S(PL,HW+1.15,HW+1.16,.11,-.03,i=>bend(i)?'#8b8880':null);
    const uvm=(i,j)=>[HW/3,i*ds/3,(WL+1)/3,j*ds/3];
    S(GR,HW,WL+.9,-.012,-.012,i=>bridge(i)?null:sand,uvm);S(PL,HW,WL+.9,-.012,-.012,i=>bridge(i)?deck:null);
    // shoulder rolls into the land
    const lim=(i,L)=>{const k=C.k[mod(i,N)]*e;return k>0?Math.min(L,.86/k):L};
    for(let i=0;i<N;i++){if(bridge(i)||bridge(i+1))continue;const f=[WL+.9,WL+6,WL+15].map(L=>[i,i+1].map(q=>{const l=lim(q,L),p=P(q,e*l);if(L>WL+1)p[1]=Math.min(top(p[0],p[2])-(L>WL+10?.5:.0),P(q,e*WL)[1]+(L>WL+10?99:.4));else p[1]-=.012;return p}));
      for(let r=0;r<2;r++){const a=f[r],b=f[r+1],cc=K==='beach'?'#b89a6c':K==='hills'?'#5d7d33':'#4b5a38',uv=[r*3,i*ds/4,r*3+2,(i+1)*ds/4];if(e>0)GR.quad(b[0],a[0],a[1],b[1],cc,uv);else GR.quad(a[0],b[0],b[1],a[1],cc,uv)}}
    // walls
    for(let i=0;i<N;i++){const a=P(i,e*WL),b=P(i+1,e*WL),up=(p,h)=>[p[0],p[1]+h,p[2]],a2=P(i,e*(WL+.35)),b2=P(i+1,e*(WL+.35)),br=bridge(i),face=(h0,h1,c,g=PL,uv)=>e>0?g.quad(up(b,h0),up(a,h0),up(a,h1),up(b,h1),c,uv):g.quad(up(a,h0),up(b,h0),up(b,h1),up(a,h1),c,uv),cap=(h,c)=>e>0?PL.quad(up(b,h),up(a,h),up(a2,h),up(b2,h),c):PL.quad(up(a,h),up(b,h),up(b2,h),up(a2,h),c),back=(h0,h1,c)=>e>0?PL.quad(up(a2,h0),up(b2,h0),up(b2,h1),up(a2,h1),c):PL.quad(up(b2,h0),up(a2,h0),up(a2,h1),up(b2,h1),c);
      if(K==='hills'&&!bend(i)){if(i%2===0)PL.box(a[0],a[1]-.4,a[2],.14,1.15,.14,'#7f8589');face(.42,.56,'#b9bfc3');face(.56,.64,'#8f979c');face(.64,.8,'#c4cacd');back(.42,.8,'#8f979c');continue}
      if(br){face(-.05,.42,'#e9dfcd');cap(.42,'#f0eadc');back(-2.2,.42,'#a59d90');for(const h of[.72,1.02])face(h,h+.06,'#f2eee4');if(i%2===0)PL.box(a[0],a[1]+.4,a[2],.1,.68,.1,'#f2eee4');continue}
      const st=(i>>2)%2;face(-.05,.95,bend(i)?(st?'#cf2a20':'#ece8dd'):K==='beach'?'#e9dfcd':'#b3b0aa');cap(.95,'#d9d5ca');back(-1.2,.95,'#a9a399');
      if(K==='city'&&!bend(i)){face(.7,.78,e>0?'#38d6ff':'#ff4f9a',LT)}}
    // hoardings on the straights, chevrons outside the bends
    for(let i=8;i<N-6;i+=1){const k=C.k[i],sharp=Math.abs(k)>1/62;if(sharp&&Math.sign(k)!==e&&i%5===0&&Math.abs(C.k[mod(i-9,N)])>1/140){const a=P(i,e*(WL+.5),1.25),b=P(i+3,e*(WL+.5),1.25),r=k>0?1:0,uv=[r*.5,.0,r*.5+.5,.25],u=(p,h)=>[p[0],p[1]+h,p[2]];if(e>0)AD.quad(b,a,u(a,1.45),u(b,1.45),'#ffffff',uv);else AD.quad(a,b,u(b,1.45),u(a,1.45),'#ffffff',uv);for(const p of[a,b])PL.box(p[0],p[1]-2.2,p[2],.12,3.6,.12,'#55595d')}
      else if(!bend(i)&&!bend(i+4)&&i%14===(e>0?2:9)&&!bridge(i)){const q=(i/7|0)%6,a=P(i,e*(WL+.45),1.0),b=P(i+4,e*(WL+.45),1.0),u=(p,h)=>[p[0],p[1]+h,p[2]],x=q%2*.5,y=1-((q>>1)+1)*.25,uv=[x,y,x+.5,y+.25];if(e>0)AD.quad(b,a,u(a,2),u(b,2),'#ffffff',uv);else AD.quad(a,b,u(b,2),u(a,2),'#ffffff',uv);const bk=[a,b].map(p=>u(p,0));PL.quad(...(e>0?[a,b,u(b,2),u(a,2)]:[b,a,u(a,2),u(b,2)]).map(p=>p.slice()),'#4c4f54');for(const p of bk)PL.box(p[0],p[1]-2,p[2],.14,2.2,.14,'#55595d')}}}
  // bridge legs
  if(K==='beach')for(let i=0;i<N;i+=11)if(bridge(i)){for(const e of[-1,1]){const p=P(i,e*(HW-1));PL.box(p[0],-9,p[2],1.5,p[1]+7.4,1.5,'#a09888')}const a=P(i,0);PL.box(a[0],a[1]-2.6,a[2],C.W+3,1.2,1.7,'#958d7f',{ry:C.h[i]})}
  if(K==='beach')for(let i=0;i<N;i++)if(bridge(i)){const a=[P(i,-WL-.35,-.6),P(i,WL+.35,-.6),P(i+1,WL+.35,-.6),P(i+1,-WL-.35,-.6)];PL.quad(...a,'#8f8779')}
  /* boost strips */
  C.pads=D.pads.map((f,q)=>({s:f*C.L,lat:[-1,1,0,-1][q%4]*HW*.38}));const PD=new Geo;
  for(const p of C.pads)for(let k=0;k<5;k++){const f=(s,l)=>{const a=C.at(p.s+s,p.lat+l);return[a[0],a[1]+.035,a[2]]},s=k*2.1,w=1.7;for(const e of[-1,1]){const q=[f(s,e*w),f(s+1.1,e*w),f(s+2.4,0),f(s+1.3,0)];PD.quad(...(e>0?q:[q[3],q[2],q[1],q[0]]),'#ffffff')}}
  const padM=new T.MeshBasicMaterial({color:'#35e0ff',side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2});{const m=new T.Mesh(PD.geo(),padM);G.add(m)}
  /* start line, grid boxes and the gantry */
  {const f=(s,l,u=.02)=>{const a=C.at(s,l);return[a[0],a[1]+u,a[2]]};for(let r=0;r<3;r++)for(let c=0;c<20;c++){const w=C.W/20,l=-HW+c*w;PL.quad(f(r*.75,l),f(r*.75,l+w),f(r*.75+.75,l+w),f(r*.75+.75,l),(r+c)%2?'#f3f1ea':'#141416')}
    for(let k=0;k<6;k++){const s=-7-k*6.5,l=(k%2?1:-1)*2.7;PL.quad(f(s+2.7,l-1.5),f(s+2.7,l+1.5),f(s+2.95,l+1.5),f(s+2.95,l-1.5),'#e9e7df');for(const e of[-1.5,1.4])PL.quad(f(s+1.4,l+e),f(s+1.4,l+e+.1),f(s+2.7,l+e+.1),f(s+2.7,l+e),'#e9e7df')}
    const g0=C.at(3,0),h=g0[3],y=C.y[1];for(const e of[-1,1]){const p=C.at(3,e*(WL+.9));for(const q of[-.5,.5]){PL.box(p[0]+Math.sin(h)*q,y-.6,p[2]+Math.cos(h)*q,.28,7.6,.28,'#dfe2e4')}for(let k=0;k<6;k++)PL.box(p[0],y+k*1.15,p[2],.12,.12,1.1,'#c6cacd',{ry:h})}
    PL.box(g0[0],y+6.4,g0[2],2*WL+2.4,1.9,1.1,'#e8362b',{ry:h});PL.box(g0[0],y+8.3,g0[2],2*WL+2.6,.14,1.3,'#f3f1ea',{ry:h});PL.box(g0[0],y+6.3,g0[2],2*WL+2.6,.14,1.3,'#f3f1ea',{ry:h});
    const nm=once('name',()=>new T.MeshBasicMaterial({map:tex(canvas(1024,128,c=>{c.fillStyle='#e8362b';c.fillRect(0,0,1024,128);c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.font='italic 900 112px "Saira Condensed",Impact,sans-serif';c.fillText('LAJU GP',512,70);for(const e of[0,1])for(let r=0;r<4;r++)for(let k=0;k<8;k++){c.fillStyle=(r+k)%2?'#fff':'#141416';c.fillRect(e?1024-256+k*32:k*32,r*32,32,32)}})),fog:true}));
    const b=new T.Mesh(new T.PlaneGeometry(13.6,1.7),nm);b.position.set(g0[0]-Math.sin(h)*.57,y+7.35,g0[2]-Math.cos(h)*.57);b.rotation.y=h+Math.PI;G.add(b);
    C.bulbs=[];for(let k=0;k<5;k++){const m=new T.Mesh(once('bulb',()=>new T.CircleGeometry(.36,20)),new T.MeshBasicMaterial({color:'#2a0f0f',toneMapped:false})),o=(k-2)*1.05;PL.box(g0[0]-Math.cos(h)*o-Math.sin(h)*.62,y+5.28,g0[2]+Math.sin(h)*o-Math.cos(h)*.62,.95,1,.2,'#15161a',{ry:h});m.position.set(g0[0]-Math.cos(h)*o-Math.sin(h)*.76,y+5.78,g0[2]+Math.sin(h)*o-Math.cos(h)*.76);m.rotation.y=h+Math.PI;G.add(m);C.bulbs.push(m)}
    // stand on the outer side
    const out=C.near(...[0,2].map(q=>C.at(-20,60)[q]))[0]>C.near(...[0,2].map(q=>C.at(-20,-60)[q]))[0]?1:-1;C.out=out;
    for(let r=0;r<7;r++){const l0=out*(WL+4+r*1.15);for(let k=0;k<9;k++){const s=-58+k*7,a=C.at(s,l0),b=C.at(s+7,l0),yy=C.y[0]+.9+r*.62,A=[a[0],yy,a[2]],B=[b[0],yy,b[2]],c1=C.at(s,l0+out*1.15),d1=C.at(s+7,l0+out*1.15),E=[c1[0],yy,c1[2]],F=[d1[0],yy,d1[2]],dn=p=>[p[0],p[1]-(r?.62:2.4),p[2]],up=p=>[p[0],p[1]+1.18,p[2]],o=(r*3+k)%7/7;
        if(out>0){PL.quad(dn(B),dn(A),A,B,'#c9ccce');PL.quad(B,A,E,F,'#a9adb1');CR.quad(B,A,up(A),up(B),'#ffffff',[o,0,o+.33,1])}else{PL.quad(dn(A),dn(B),B,A,'#c9ccce');PL.quad(A,B,F,E,'#a9adb1');CR.quad(A,B,up(B),up(A),'#ffffff',[o,0,o+.33,1])}}}
    const c=C.at(-26.5,out*(WL+8.6));PL.box(c[0],C.y[0]+9.2,c[2],11,.25,65,'#e8362b',{ry:C.h[0]});PL.box(c[0],C.y[0]+9.45,c[2],11.3,.12,65.4,'#f3f1ea',{ry:C.h[0]});for(let k=0;k<5;k++){const p=C.at(-57+k*15.2,out*(WL+12.6));PL.box(p[0],C.y[0]-1,p[2],.3,10.3,.3,'#d5d8da')}
    // flags
    const F=['#e8362b','#ffd21f','#2f6fd0','#ffffff','#27a06a'];for(let k=0;k<16;k++){const p=C.at(14+k*7,out*(WL+2)),y=p[1];PL.box(p[0],y-1,p[2],.08,6.4,.08,'#d9dcde');const a=[p[0],y+5.3,p[2]],hh=p[3]+.5,b=[a[0]+Math.sin(hh)*1.7,y+5.1,a[2]+Math.cos(hh)*1.7],u=(q,v)=>[q[0],q[1]+v,q[2]];PL.quad(u(a,-1.9),u(b,-1.9),b,a,F[k%5]);PL.quad(u(b,-1.9),u(a,-1.9),a,b,F[k%5])}}
  await tick(.45,K==='city'?'Switching on the city':K==='beach'?'Planting coconut trees':'Growing the tea');
  /* scenery */
  const trees=[],palms=[],free=(x,z,p)=>C.near(x,z)[0]>WL+p,gy=(x,z)=>top(x,z);
  const lamp=(i,e,c=[1,.72,.4])=>{const a=P(i,e*(WL+.8)),h=C.h[mod(i,N)],dx=Math.cos(h)*e,dz=-Math.sin(h)*e,H=7.4;PL.tap(a[0],a[1]-1,a[2],.24,.24,.14,.14,H+1,'#8f959a');PL.box(a[0]+dx*1.4,a[1]+H-.1,a[2]+dz*1.4,3,.1,.12,'#8f959a',{ry:Math.atan2(-dz,dx)});LT.box(a[0]+dx*2.7,a[1]+H-.2,a[2]+dz*2.7,1,.1,.3,'#ffe2b0',{ry:Math.atan2(-dz,dx)});lamps.push([a[0]+dx*2.7,a[1]+H-.25,a[2]+dz*2.7,1,c,mod(i,N),e])};
  if(K==='city'){
    for(let i=0;i<N;i+=13)lamp(i,(i/13|0)%2?1:-1);
    const TN=['#b9afa0','#a3adb0','#b39a88','#99a39d','#ada392','#8b9aa4'],box=[],hit=(x,z,r)=>box.some(b=>Math.hypot(b[0]-x,b[1]-z)<b[2]+r);
    const tower=(x,z,w,d,h,st)=>{const t=pick(TN);box.push([x,z,Math.max(w,d)*.62]);WN[st].walls(x,0,z,w,h,d,t);PL.box(x,h,z,w+.8,1.1,d+.8,'#6f6a66');PL.box(x+w*.15,h+1,z,w*.4,3,d*.35,'#7d7873');for(const e of[-1,1])for(const f of[-1,1])PL.box(x+e*w/2,0,z+f*d/2,.7,h,.7,t);
      if(R()<.4){const c=pick(['#38d6ff','#ff4f9a','#ffb23e','#7dff9a']);for(const e of[-1,1]){LT.box(x+e*(w/2+.1),h-1.2,z,.18,.7,d+.4,c);LT.box(x,h-1.2,z+e*(d/2+.1),w+.4,.7,.18,c)}}if(h>50){PL.box(x,h+1,z,.5,12,.5,'#77706a');LT.box(x,h+13,z,1,1,1,'#ff3b30')}};
    // landmarks of my own: a pair of joined towers and a needle
    {const oct=new T.CylinderGeometry(1,1,1,12,1,true),X=78,Z=32;for(const s of[-1,1]){let y=0,r=9;for(const[h,k]of[[58,1],[24,.87],[15,.7],[9,.5]]){const rr=r*k,m=new T.Matrix4().compose(new T.Vector3(X+s*13,y+h/2,Z),new T.Quaternion,new T.Vector3(rr,h,rr)),g=oct.clone(),u=g.attributes.uv;for(let q=0;q<u.count;q++)u.setXY(q,Math.round(rr*TAU/24)*u.getX(q),u.getY(q)*h/24);WN[1].add(g,m,'#dff0f2');y+=h;PL.add(new T.CylinderGeometry(rr*1.05,rr*1.05,.9,12),new T.Matrix4().makeTranslation(X+s*13,y,Z),'#e8eef0');LT.add(new T.CylinderGeometry(rr*1.02,rr*1.02,.6,12),new T.Matrix4().makeTranslation(X+s*13,y+.7,Z),'#fff2c4')}PL.add(new T.CylinderGeometry(.15,1.8,20,8),new T.Matrix4().makeTranslation(X+s*13,y+10,Z),'#f2f6f7');lamps.push([X+s*13,y+20,Z,2.4,[1,1,1]]);box.push([X+s*13,Z,10])}PL.box(X,46,Z,11,3,3,'#cfdcdf');LT.box(X,47,Z,11,.9,3.05,'#fff2c4');
      const nx=-110,nz=-70;PL.add(new T.CylinderGeometry(2,3.8,78,12),new T.Matrix4().makeTranslation(nx,39,nz),'#d8cfc2');PL.add(new T.CylinderGeometry(9,3.4,8,18),new T.Matrix4().makeTranslation(nx,80,nz),'#cfc6b8');LT.add(new T.CylinderGeometry(9.1,9.1,1.8,18),new T.Matrix4().makeTranslation(nx,85,nz),'#ff7ec8');PL.add(new T.CylinderGeometry(3.4,8.6,6,18),new T.Matrix4().makeTranslation(nx,89,nz),'#d8cfc2');PL.add(new T.CylinderGeometry(.15,.9,22,8),new T.Matrix4().makeTranslation(nx,102,nz),'#e2ddd2');lamps.push([nx,113,nz,2,[1,.25,.2]]);box.push([nx,nz,8])}
    // blocks hug the circuit, then thin out
    for(let q=0;q<N;q+=6)for(const e of[-1,1]){const w=R(14,21),l=WL+5+w*.72+R(4),p=C.at(q*ds,e*l);if(!free(p[0],p[2],3+w*.7)||hit(p[0],p[2],w*.62)||(e===C.out&&(q<75||q>N-45)))continue;tower(p[0],p[2],w,w*R(.8,1.1),R(20,68),R(3)|0)}
    for(let q=0;q<520&&box.length<150;q++){const a=R(TAU),r=Math.sqrt(R())*410,x=Math.cos(a)*r,z=Math.sin(a)*r,w=R(16,28);if(!free(x,z,w*.8+8)||hit(x,z,w*.72))continue;tower(x,z,w,w,R(24,105),R(3)|0)}
    // lantern arches
    for(const f of[.02,.115,.32,.48,.6,.83]){const s=f*C.L,i=Math.round(s/ds)%N,h=C.h[i],n=15;for(const e of[-1,1]){const p=P(i,e*(WL+.7));PL.box(p[0],p[1]-1,p[2],.3,9,.3,'#3d4046')}for(let k=0;k<=n;k++){const u=k/n*2-1,p=P(i,u*(WL+.6)),y=C.y[i]+7.9-(1-u*u)*1.5;const c=k%2?'#ff5a3c':'#ffb23e';LT.add(once('lan',()=>new T.SphereGeometry(.32,10,8)),new T.Matrix4().makeTranslation(p[0],y,p[2]),c);if(k%3===1)lamps.push([p[0],y,p[2],.7,k%2?[1,.3,.16]:[1,.62,.2],i])}}
    // elevated rail
    {const z=-84;PL.box(0,13,z,760,1.2,5,'#8d867d');for(const s of[-1,1]){PL.box(0,14.2,z+s*2.4,760,.9,.25,'#a49c91');LT.box(0,14.1,z+s*2.56,760,.1,.05,'#ffd9a0')}for(let x=-370;x<370;x+=26)if(free(x,z,2))PL.box(x,-1,z,1.6,14,1.6,'#8d867d');const g=new Geo,l=new Geo;for(let i=0;i<4;i++){const x=i*14.4;g.box(x,0,0,13.8,3,2.9,'#e9edf0');g.box(x,.3,0,13.9,.4,2.95,'#e8362b');l.box(x,1.3,0,12.4,.95,2.98,'#fff0c0')}const o=new T.Group;o.add(new T.Mesh(g.geo(),once('plain',Look.plain)),new T.Mesh(l.geo(),once('light',()=>new T.MeshBasicMaterial({vertexColors:true}))));o.position.set(0,14.3,z);G.add(o);ups.push(t=>o.position.x=((t*22)%900)-450)}
    for(let q=0;q<70;q++){const s=R(C.L),e=R()<.5?-1:1,p=C.at(s,e*(WL+3.4));if(free(p[0],p[2],2.6))trees.push([p[0],gy(p[0],p[2]),p[2],R(.7,1.1)])}}
  if(K==='beach'){
    for(let i=4;i<N;i+=17)lamp(i,(i/17|0)%2?1:-1);
    for(let q=0;q<900&&palms.length<170;q++){const s=R(C.L),e=R()<.5?-1:1,l=WL+R(3,40),p=C.at(s,e*l),y=gy(p[0],p[2]);if(!free(p[0],p[2],2.6)||y<1.2||(e===C.out&&(s<130||s>C.L-75)&&l<WL+20))continue;palms.push([p[0],y-.2,p[2],R(.85,1.35)])}
    for(let q=0;q<260&&trees.length<110;q++){const x=R(-60,330),z=R(-260,330),y=gy(x,z);if(x-coast(z)<48||!free(x,z,9))continue;trees.push([x,y-.3,z,R(1,2)])}
    // chalets on stilts
    for(let q=0,n=0;q<300&&n<13;q++){const s=R(C.L),e=R()<.5?-1:1,p=C.at(s,e*(WL+R(12,20))),y=gy(p[0],p[2]);if(y<1||!free(p[0],p[2],9)||(e===C.out&&(s<130||s>C.L-75)))continue;n++;const h=p[3]+(e>0?Math.PI/2:-Math.PI/2),o={ry:h};PL.box(p[0],y-1,p[2],.01,.01,.01,'#000');for(const a of[-3,3])for(const b of[-2.4,2.4])PL.box(p[0]+Math.cos(h)*a+Math.sin(h)*b,y-1.5,p[2]-Math.sin(h)*a+Math.cos(h)*b,.25,3,.25,'#5a4634');PL.box(p[0],y+1.3,p[2],7.6,.25,6.4,'#8a6a4a',o);PL.box(p[0]-Math.sin(h)*.6,y+1.5,p[2]-Math.cos(h)*.6,6.4,2.7,4.6,pick(['#d8c3a0','#c9d3cb','#e0b48c']),o);PL.tap(p[0],y+4.1,p[2],8.6,7.6,2.4,.5,2.4,pick(['#7a4a2c','#8d5a35','#65432c']),o);for(const a of[-1.7,1.7])LT.box(p[0]+Math.cos(h)*a+Math.sin(h)*1.74,y+2.3,p[2]-Math.sin(h)*a+Math.cos(h)*1.74,1.1,1.1,.06,'#ffd48a',o)}
    // sea, limestone islands, boats
    const wn=once('waves',()=>raster(px2(256,(x,y)=>{let k=0;for(let i=0;i<9;i++){const a=(hsh(i,1)*5|0)-2,b=2+(hsh(i,2)*6|0);k+=Math.sin((x*a+y*b)/256*TAU+hsh(i,3)*6)*(1/(b*.6+1))}k=128+k*42;return[k,k,k]})));wn.repeat.set(46,46);
    const sea=new T.Mesh(new T.CircleGeometry(1500,40).rotateX(-Math.PI/2),once('sea',()=>new T.MeshStandardMaterial({color:'#0f5560',roughness:.16,metalness:.1,bumpMap:wn,bumpScale:.55,envMapIntensity:1.25})));sea.renderOrder=-1;G.add(sea);ups.push(t=>wn.offset.set(t*.006,t*.011));
    for(const[x,z,r,h]of[[-420,60,44,105],[-500,150,60,140],[-360,230,30,70],[-560,-70,70,120],[-400,-190,36,84],[-300,330,26,60],[-640,300,80,160]]){const g=new T.SphereGeometry(1,72,48),p=g.attributes.position,c=[];for(let i=0;i<p.count;i++){let X=p.getX(i),Y=p.getY(i),Zz=p.getZ(i);const a=1+.45*(fb(X*2.2+x,Zz*2.2+Y*1.2+z)-.5)+.2*(fb(X*7+Y*3+x,Zz*7)-.5)+.07*(fb(X*19+Y*9+x,Zz*19)-.5),u=Math.max(-.2,Y);const w=r*a*Math.pow(1-Math.min(.97,Math.max(0,u))**2.6,.5)*1.05;const l=Math.hypot(X,Zz)||1;X=X/l*w*Math.min(1,l*1.5+.02);Zz=Zz/l*w*Math.min(1,l*1.5+.02);p.setXYZ(i,x+X,Math.max(-3,u*h*a),z+Zz);const gk=fb(X*.12+Y*4,Zz*.12)+Math.max(0,Y)*.35>.52;c.push(...(gk?[.075+hsh(i,2)*.03,.13+hsh(i,1)*.05,.045]:[.32,.27,.23]))}g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();const m=new T.Mesh(g,once('rock',()=>new T.MeshStandardMaterial({vertexColors:true,roughness:1})));G.add(m)}
    for(const[x,z,h]of[[-255,30,.4],[-270,-60,1.2],[-240,120,-.3],[-320,10,2]]){const o={ry:h};PL.tap(x,-.3,z,1.6,6,2.2,7.4,1.2,'#e9e2d2',o);PL.box(x,.85,z,2.24,.14,7.4,'#2f6fd0',o);PL.box(x,1,z,1.5,1.3,2.2,'#f2ede0',o);PL.box(x,2.3,z,1.9,.1,3,'#e8362b',o)}}
  if(K==='hills'){
    for(let q=0;q<1500&&trees.length<230;q++){const a=R(TAU),r=30+R(330),x=Math.cos(a)*r,z=Math.sin(a)*r;if(!free(x,z,5)||fb(x*.014+7,z*.014)<.47)continue;trees.push([x,gy(x,z)-.4,z,R(1,2.1)])}
    for(let q=0,n=0;q<200&&n<9;q++){const s=R(C.L),e=R()<.5?-1:1,p=C.at(s,e*(WL+R(16,30))),y=gy(p[0],p[2]);if(!free(p[0],p[2],11)||(e===C.out&&(s<130||s>C.L-75)))continue;n++;const h=R(TAU),o={ry:h};PL.box(p[0],y-3,p[2],11,6.6,7,'#efe9dc',o);for(let k=-2;k<=2;k++)PL.box(p[0]+Math.cos(h)*k*2.1,y,p[2]-Math.sin(h)*k*2.1,.22,3.2,7.1,'#3a2d24',o);PL.tap(p[0],y+3.6,p[2],12.6,8.8,8.6,.5,3.4,'#9c3a28',o);PL.box(p[0]+Math.cos(h)*3.4,y+4,p[2]-Math.sin(h)*3.4,1.1,3.8,1.1,'#8b4a36',o);for(const k of[-1.05,1.05])LT.box(p[0]+Math.cos(h)*k+Math.sin(h)*3.55,y+1.2,p[2]-Math.sin(h)*k+Math.cos(h)*3.55,1.2,1.2,.06,'#6f8896',o)}
    // far ridges
    for(let r=0;r<3;r++){const g=new Geo,n=90,ra=620+r*120;for(let i=0;i<n;i++){const f=j=>{const a=j/n*TAU;return[Math.cos(a)*ra,46+r*34+120*fb(j*.16+r*20,r*7,4)*(1-.3*Math.cos(a*3)),Math.sin(a)*ra]},f2=j=>f(j%n),a=f2(i),b=f2(i+1);g.quad([b[0],-60,b[2]],[a[0],-60,a[2]],a,b,['#6d8a86','#87a0a5','#a3b6bf'][r])}const m=new T.Mesh(g.geo(),once('ridge',()=>new T.MeshBasicMaterial({vertexColors:true,fog:false,side:T.DoubleSide})));m.renderOrder=-1;G.add(m)}
    // morning mist lying in the dips
    const mist=new Puffs(60);mist.fog(M);for(let q=0;q<400&&mist.c<60;q++){const x=R(-330,330),z=R(-330,330);if(!free(x,z,45))continue;const y=gy(x,z);if(y>24)continue;mist.add(x,y+5,z,R(70,120),R(12,20),.86,.9,.92,.2)}mist.done();G.add(mist.m);mats.push(mist)}
  await tick(.7,'Letting the fans in');
  const mesh=(g,m,cast=1)=>{if(!g.p.length)return;const o=new T.Mesh(g.geo(),m);o.castShadow=!!cast;o.receiveShadow=true;G.add(o);return o};
  mesh(GR,soil(),0);mesh(PL,once('plain',Look.plain));mesh(LT,once('light',()=>new T.MeshBasicMaterial({vertexColors:true})),0);
  const ad=once('ad',()=>new T.MeshStandardMaterial({map:signs(),vertexColors:true,roughness:.7,emissiveMap:signs(),emissive:0xffffff}));ad.emissiveIntensity=K==='city'?.75:.12;mesh(AD,ad,0);
  WN.forEach((g,i)=>{if(!g.p.length)return;const m=once('win'+i,()=>Look.facade(i,()=>R(),pick));m.emissiveIntensity=M.em;const o=mesh(g,m,0)});
  const cm=once('crowdM',()=>new T.MeshStandardMaterial({map:crowdTex(0),alphaTest:.5,roughness:1,side:T.DoubleSide}));cm.emissive.set(K==='city'?'#3a3134':'#000000');mesh(CR,cm,0);ups.push(t=>{cm.map=crowdTex((t*2.6|0)%2)});
  {const inst=(L,[w,g],s0)=>{if(!L.length)return;for(const[ge,m]of[[w,once('plain',Look.plain)],[g,once('leaf',()=>Look.leafMat(()=>R()))]]){const o=new T.InstancedMesh(ge,m,L.length),Q=new T.Quaternion,A=new T.Matrix4;L.forEach(([x,y,z,s],i)=>{o.setMatrixAt(i,A.compose(new T.Vector3(x,y,z),Q.setFromEuler(new T.Euler(0,hsh(i,9)*TAU,0)),new T.Vector3(s,s*(.9+hsh(i,4)*.25),s)))});o.castShadow=o.receiveShadow=true;o.frustumCulled=false;G.add(o)}};
    inst(trees,once('tree',()=>Look.treeGeo(()=>R(),Geo)));inst(palms,once('palm',()=>Look.palmGeo(()=>R(),Geo)))}
  /* light from the lamps, and its reflection in the wet road */
  if(M.l){const g=new Puffs(lamps.length,{add:1,hot:1}),big=K==='city'?1:.7;for(const[x,y,z,s,c]of lamps)g.add(x,y,z,4.4*s*big,4.4*s*big,...c,M.l);g.done();g.fog(M);G.add(g.m);mats.push(g);
    if(K==='city'){const r=new Puffs(lamps.length*2,{add:1,mirror:1});for(const[x,y,z,s,c,i]of lamps){if(i===undefined)continue;const y0=C.y[i];r.add(x,2*y0-y,z,2.2*s,13*s,...c,.4);r.add(x,2*y0-y,z,.8*s,17*s,...c,.34)}r.done();r.fog(M);G.add(r.m);mats.push(r)}
    const pt=once('pool',()=>tex(canvas(128,128,c=>{const g=c.createRadialGradient(64,64,2,64,64,64);g.addColorStop(0,'#ffcf8acc');g.addColorStop(.35,'#ffb85e55');g.addColorStop(1,'#ffa84000');c.fillStyle=g;c.fillRect(0,0,128,128)}))),L=lamps.filter(l=>l[6]),o=new T.InstancedMesh(once('poolG',()=>new T.PlaneGeometry(17,17).rotateX(-Math.PI/2)),new T.MeshBasicMaterial({map:pt,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.62*M.l,polygonOffset:true,polygonOffsetFactor:-3}),L.length),A=new T.Matrix4;L.forEach((l,q)=>{const i=l[5],p=P(i,l[6]*(WL-2.4),.06);A.makeRotationFromEuler(new T.Euler(0,C.h[i],0)).multiply(new T.Matrix4().makeRotationZ(C.b[i])).setPosition(...p);o.setMatrixAt(q,A)});o.frustumCulled=false;G.add(o)}
  scene.add(G);
  return{C,M,G,update(t){for(const f of ups)f(t);padM.color.setRGB(.12+.1*Math.sin(t*9),.75+.25*Math.sin(t*9),1)},dispose(){scene.remove(G);const keep=new Set(Object.values(Shared).flat());G.traverse(o=>{if(o.geometry&&!keep.has(o.geometry))o.geometry.dispose()})}}}
