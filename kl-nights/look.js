// How things look: textures drawn in code, materials, car bodies, people, trees, sky.
const Look=(()=>{
const TAU=Math.PI*2,mod=(a,b)=>((a%b)+b)%b;
/* ---------- tiling noise ---------- */
const H=new Float32Array(65536);{let s=1234567;for(let i=0;i<65536;i++){s=(s*16807)%2147483647;H[i]=s/2147483647}}
const vn=(x,y,p)=>{const X=Math.floor(x),Y=Math.floor(y),f=x-X,g=y-Y,u=f*f*(3-2*f),v=g*g*(3-2*g),h=(a,b)=>H[(mod(a,p)*157+mod(b,p)*313+p*71)&65535],a=h(X,Y),b=h(X+1,Y),c=h(X,Y+1),d=h(X+1,Y+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v};
const fbm=(u,v,p,o=4)=>{let s=0,a=.5,n=0;for(let i=0;i<o;i++){s+=a*vn(u*p,v*p,p);n+=a;a*=.5;p*=2}return s/n};
const cv=(w,h,f)=>{const k=document.createElement('canvas');k.width=w;k.height=h;f(k.getContext('2d'),w,h);return k};
const px=(n,f)=>cv(n,n,c=>{const im=c.createImageData(n,n),d=im.data;for(let y=0,i=0;y<n;y++)for(let x=0;x<n;x++,i+=4){const r=f(x/n,y/n,x,y);d[i]=r[0];d[i+1]=r[1];d[i+2]=r[2];d[i+3]=r[3]??255}c.putImageData(im,0,0)});
const tex=(k,srgb=1,rep=1)=>{const t=new THREE.CanvasTexture(k);t.anisotropy=8;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;if(srgb)t.encoding=THREE.sRGBEncoding;return t};
let detail,uT={value:0};
/* grime, streaks and soft contact shade, added in world space to anything static */
function weather(m,o={}){const{ao=1,streak=1,macro=1}=o;m.onBeforeCompile=s=>{s.uniforms.dT={value:detail};
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 wP;varying vec3 wN;').replace('#include <begin_vertex>','#include <begin_vertex>\nwP=position;wN=normal;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 wP;varying vec3 wN;uniform sampler2D dT;').replace('#include <color_fragment>',`#include <color_fragment>
  {vec3 an=abs(wN);bool flr=an.y>.6;vec2 q=flr?wP.xz:(an.x>an.z?wP.zy:wP.xy);
   float fine=texture2D(dT,q*.42).r,big=texture2D(dT,q*.031).g;
   float k=mix(1.,.72+fine*.5,.55)*mix(1.,.62+big*.72,${macro.toFixed(2)}*.6);
   if(!flr){float st=texture2D(dT,vec2(q.x*.13,q.y*.012+.3)).b;k*=mix(1.,.55+st*.7,${streak.toFixed(2)}*.5);k*=mix(1.,.5+.5*smoothstep(-.3,2.6,wP.y),${ao.toFixed(2)});}
   diffuseColor.rgb*=k;}`)};m.customProgramCacheKey=()=>'w'+ao+streak+macro;return m}

function init(){
  detail=tex(px(256,(u,v)=>[fbm(u,v,32,3)*255,fbm(u+.3,v+.1,4,5)*255,vn(u*64,v*4,64)*.6*255+fbm(u,v,8,3)*.4*255]),0);
}
/* ---------- ground ---------- */
function asphalt(){const n=512,wet=(u,v)=>{const w=fbm(u+.2,v+.7,3,4);return Math.min(1,Math.max(0,(w-.585)*7))};
  const crack=(u,v)=>{const a=Math.abs(fbm(u,v,5,5)-.5);return a<.0028?1:0};
  const map=px(n,(u,v,x,y)=>{const g=H[(x*7919+y*104729)&65535],b=fbm(u,v,6,4),w=wet(u,v);let k=54+b*26+(g-.5)*34+(g>.965?36:0);k*=1-w*.38;if(crack(u,v))k*=.62;return[k*1.02,k,k*1.03]});
  const rm=px(n,(u,v,x,y)=>{const w=wet(u,v),g=H[(x*7919+y*104729)&65535];return[0,(1-w)*(205+g*40)+w*58,0]});
  const bm=px(n,(u,v,x,y)=>{const k=H[(x*7919+y*104729)&65535]*200*(1-wet(u,v))+30-(crack(u,v)?30:0);return[k,k,k]});
  return weather(new THREE.MeshStandardMaterial({map:tex(map),roughnessMap:tex(rm,0),bumpMap:tex(bm,0),bumpScale:.012,roughness:1,envMapIntensity:1.15}),{macro:.8})}
function pavers(){const n=256,g=(x,y)=>{const r=y>>5,o=(r&1)*32,X=(x+o)%64,Y=y%32;return[X<2||Y<2,((((x+o)%256)>>6)*17+r*31)&255]};
  return weather(new THREE.MeshStandardMaterial({vertexColors:true,map:tex(px(n,(u,v,x,y)=>{const[e,id]=g(x,y),k=e?120:196+H[id*77]*46+(H[(x*7919+y*104729)&65535]-.5)*26;return[k,k*.985,k*.96]})),bumpMap:tex(px(n,(u,v,x,y)=>{const k=g(x,y)[0]?0:220;return[k,k,k]}),0),bumpScale:.02,roughness:.88}))}
function grass(){return weather(new THREE.MeshStandardMaterial({vertexColors:true,map:tex(px(256,(u,v,x,y)=>{const g=H[(x*7919+y*104729)&65535],b=fbm(u,v,10,4),k=.55+b*.5+g*.35;return[118*k,138*k,66*k]})),roughness:1}))}
function rooftiles(){return weather(new THREE.MeshStandardMaterial({vertexColors:true,map:tex(px(256,(u,v,x,y)=>{const X=x%32,Y=y%32,r=(y>>5)*13+(x>>5)*7,s=Math.sin(X/32*Math.PI),k=(105+s*105+H[r*91&65535]*42)*(Y<5?.55:1);return[k,k*.94,k*.9]})),bumpMap:tex(px(256,(u,v,x,y)=>{const k=Math.sin(x%32/32*Math.PI)*180*(y%32<5?.5:1);return[k,k,k]}),0),bumpScale:.05,roughness:.8}),{ao:0})}
const plain=()=>weather(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.82}));

/* ---------- facades: 8 x 8 windows ---------- */
function facade(style,R,pick){
  const N=1024,c0=128,cells=[];for(let i=0;i<64;i++){const lit=R()<(style===2?.42:.33);cells.push({lit:lit?pick(['#ffd79a','#ffc987','#fff0cf','#ffe2b0','#cfe6ea']):0,cur:R(),dim:.55+R()*.45,ppl:R()<.22,gl:R()})}
  const rect=style===0?[5,5,118,118]:style===1?[0,34,128,74]:[24,20,80,86];
  const [a,b,W,HH]=rect;
  const map=cv(N,N,c=>{c.fillStyle='#fff';c.fillRect(0,0,N,N);for(let y=0;y<N;y+=2){c.fillStyle=`rgba(40,30,20,${H[y*3]*.05})`;c.fillRect(0,y,N,2)}
    cells.forEach((w,i)=>{const x=i%8*c0,y=(i>>3)*c0;c.save();c.translate(x,y);
      if(style!==0){c.fillStyle='#0002';c.fillRect(a,b+HH,W,6);c.fillStyle='#0004';c.fillRect(a-3,b-5,W+6,5)}
      c.beginPath();c.rect(a,b,W,HH);c.clip();
      if(w.lit){const g=c.createLinearGradient(0,b,0,b+HH);g.addColorStop(0,w.lit);g.addColorStop(1,'#a8763f');c.fillStyle=g}else{const g=c.createLinearGradient(0,b,0,b+HH);g.addColorStop(0,style===0?'#8fb0bd':'#5f7686');g.addColorStop(1,style===0?'#56707e':'#33424e');c.fillStyle=g}
      c.fillRect(a,b,W,HH);
      if(w.lit){c.fillStyle='#fff6';c.fillRect(a,b+4,W,5);if(w.ppl){c.fillStyle='#4a2a16aa';const q=a+W*(.25+w.gl*.4);c.beginPath();c.arc(q,b+HH*.45,8,0,7);c.fill();c.fillRect(q-12,b+HH*.52,24,HH)}c.fillStyle='#5a361d66';c.fillRect(a,b+HH*.78,W*(.3+w.gl*.4),HH)}
      if(w.cur<.55&&style){c.fillStyle=w.lit?'#d9a86b99':'#8f8a80aa';const q=W*(.18+w.cur*.3);c.fillRect(a,b,q,HH);c.fillRect(a+W-q,b,q,HH);c.fillStyle='#0002';for(let k=0;k<q;k+=6){c.fillRect(a+k,b,2,HH);c.fillRect(a+W-k,b,2,HH)}}
      c.restore();c.save();c.translate(x,y);c.strokeStyle=style===0?'#c4ccd0':'#6d6a66';c.lineWidth=style===0?4:5;c.strokeRect(a,b,W,HH);c.beginPath();if(style!==1){c.moveTo(a+W/2,b);c.lineTo(a+W/2,b+HH)}else for(let k=32;k<128;k+=32){c.moveTo(k,b);c.lineTo(k,b+HH)}c.moveTo(a,b+HH*.3);if(style===0)c.lineTo(a+W,b+HH*.3);c.stroke();
      if(style===2&&i%2){c.fillStyle='#b9bcbc';c.fillRect(a+W-34,b+HH+4,30,17);c.fillStyle='#666';c.beginPath();c.arc(a+W-22,b+HH+12,6,0,7);c.fill()}
      c.restore()})});
  const em=cv(N/2,N/2,c=>{c.scale(.5,.5);c.fillStyle='#000';c.fillRect(0,0,N,N);cells.forEach((w,i)=>{if(!w.lit)return;const x=i%8*c0+a,y=(i>>3)*c0+b;c.globalAlpha=w.dim;const g=c.createLinearGradient(0,y,0,y+HH);g.addColorStop(0,w.lit);g.addColorStop(1,'#6b3f1a');c.fillStyle=g;c.fillRect(x+2,y+2,W-4,HH-4);c.globalAlpha=1;if(w.cur<.55&&style){c.fillStyle='#0007';const q=W*(.18+w.cur*.3);c.fillRect(x,y,q,HH);c.fillRect(x+W-q,y,q,HH)}})});
  const rm=cv(N/2,N/2,c=>{c.scale(.5,.5);c.fillStyle='#00d900';c.fillRect(0,0,N,N);cells.forEach((w,i)=>{c.fillStyle=w.lit?'#004030':'#0018d8';c.fillRect(i%8*c0+a+2,(i>>3)*c0+b+2,W-4,HH-4)})});
  const bm=cv(N/2,N/2,c=>{c.scale(.5,.5);c.fillStyle='#ccc';c.fillRect(0,0,N,N);cells.forEach((w,i)=>{c.fillStyle='#333';c.fillRect(i%8*c0+a,(i>>3)*c0+b,W,HH)});if(style===1){c.fillStyle='#777';for(let y=0;y<N;y+=128)c.fillRect(0,y,N,5)}});
  const r=tex(rm,0);return weather(new THREE.MeshStandardMaterial({vertexColors:true,map:tex(map),emissiveMap:tex(em),emissive:0xffffff,emissiveIntensity:.95,roughnessMap:r,metalnessMap:r,roughness:1,metalness:1,bumpMap:tex(bm,0),bumpScale:.12,envMapIntensity:1.25}),{ao:.3,streak:.8})}

/* wear painted over the shop fronts */
function age(c,w,h,R){for(let i=0;i<260;i++){const x=R()*w,y=R()*h*.5,l=20+R()*150,g=c.createLinearGradient(0,y,0,y+l);g.addColorStop(0,`rgba(50,36,24,${.05+R()*.13})`);g.addColorStop(1,'rgba(50,36,24,0)');c.fillStyle=g;c.fillRect(x,y,2+R()*9,l)}
  for(let i=0;i<900;i++){c.fillStyle=`rgba(${R()<.5?'255,250,235':'40,30,22'},${R()*.07})`;c.fillRect(R()*w,R()*h,4+R()*26,3+R()*14)}
  const g=c.createLinearGradient(0,324,0,372);g.addColorStop(0,'#000b');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(0,324,w,48);const b=c.createLinearGradient(0,h-60,0,h);b.addColorStop(0,'#0000');b.addColorStop(1,'#000a');c.fillStyle=b;c.fillRect(0,h-60,w,60)}

/* ---------- one material for every vehicle; uv picks the finish ---------- */
let fin;const FIN={paint:.125,glass:.375,rubber:.625,chrome:.875};
function carMat(){if(fin)return fin;const k=cv(4,1,c=>[['0','70','58'],['0','12','b8'],['0','d8','0'],['0','30','f0']].forEach((v,i)=>{c.fillStyle=`rgb(0,${parseInt(v[1],16)},${parseInt(v[2],16)})`;c.fillRect(i,0,1,1)})),t=tex(k,0,0);t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;t.anisotropy=1;return fin=new THREE.MeshStandardMaterial({vertexColors:true,roughnessMap:t,metalnessMap:t,roughness:1,metalness:1,envMapIntensity:1.5})}
/* smooth normals, but keep edges sharper than the angle */
function smooth(g,deg=38){const p=g.p,n=p.length/3,lim=Math.cos(deg*Math.PI/180),fn=[],m=new Map;for(let i=0;i<n;i+=3){const a=[0,1,2].map(k=>[p[(i+k)*3],p[(i+k)*3+1],p[(i+k)*3+2]]),u=a[1].map((v,k)=>v-a[0][k]),w=a[2].map((v,k)=>v-a[0][k]),c=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=Math.hypot(...c)||1;fn.push([c[0]/l,c[1]/l,c[2]/l,l]);for(const v of a){const k=v.map(q=>Math.round(q*500)).join();(m.get(k)||m.set(k,[]).get(k)).push(i/3)}}
  for(let i=0;i<n;i++){const f=fn[i/3|0],k=[p[i*3],p[i*3+1],p[i*3+2]].map(q=>Math.round(q*500)).join();let x=0,y=0,z=0;for(const j of m.get(k)){const o=fn[j];if(o[0]*f[0]+o[1]*f[1]+o[2]*f[2]>=lim){x+=o[0]*o[3];y+=o[1]*o[3];z+=o[2]*o[3]}}const l=Math.hypot(x,y,z)||1;g.n[i*3]=x/l;g.n[i*3+1]=y/l;g.n[i*3+2]=z/l}}
// stations from tail to nose: [z -1..1, half width share, sill y, belt y, roof y (0 = none), roof half-width share]
const BODY={
 taxi:[[-1,.78,.36,.8],[-.985,.9,.27,.88],[-.94,.96,.2,.94],[-.8,.99,.18,.97],[-.63,1,.18,.98],[-.36,1,.18,.98,1.4,.68],[-.075,1,.18,.97,1.46,.7],[-.045,1,.18,.97,1.46,.7],[.14,1,.18,.96,1.42,.68],[.44,1,.18,.93],[.62,.99,.18,.89],[.8,.97,.19,.82],[.92,.92,.21,.73],[.98,.83,.26,.63],[1,.72,.34,.53]],
 hatch:[[-1,.8,.36,.84],[-.985,.91,.27,.93],[-.93,.97,.2,.98],[-.86,.99,.18,.99],[-.62,1,.18,.99,1.45,.68],[-.13,1,.18,.98,1.5,.71],[-.095,1,.18,.98,1.5,.71],[.14,1,.18,.96,1.46,.69],[.5,.99,.18,.94],[.68,.98,.18,.9],[.84,.94,.2,.82],[.94,.88,.23,.7],[.985,.8,.28,.6],[1,.7,.36,.5]],
 sport:[[-1,.82,.36,.72],[-.985,.93,.24,.82],[-.93,.98,.17,.87],[-.8,1,.15,.88],[-.62,1.01,.15,.87],[-.24,1,.15,.85,1.18,.6],[-.06,1,.15,.84,1.21,.62],[-.03,1,.15,.84,1.21,.62],[.06,1,.15,.83,1.19,.61],[.4,1,.15,.8],[.6,1.01,.15,.77],[.8,.99,.16,.68],[.92,.94,.18,.57],[.98,.84,.22,.48],[1,.7,.28,.4]],
 van:[[-1,.9,.3,1.02],[-.99,.96,.24,1.04],[-.965,.99,.2,1.05,1.86,.84],[-.4,1,.2,1.05,1.92,.86],[-.37,1,.2,1.05,1.92,.86],[.1,1,.2,1.05,1.92,.86],[.13,1,.2,1.05,1.92,.86],[.42,1,.2,1.04,1.86,.84],[.76,.99,.2,1],[.88,.96,.21,.9],[.96,.9,.24,.74],[1,.76,.32,.56]]};
BODY.police=BODY.ev=BODY.taxi;
BODY.tow=[[-1,.9,.4,.62],[-.98,.95,.34,.66],[-.02,.98,.34,.66],[0,.98,.3,1.15],[.06,.99,.3,1.18,1.95,.84],[.26,1,.3,1.18,2,.86],[.29,1,.3,1.18,2,.86],[.44,1,.3,1.16,1.96,.84],[.72,.99,.3,1.12],[.88,.96,.31,1.04],[.97,.9,.34,.84],[1,.78,.42,.62]];
function carBody(k,K,col,Geo){
  const g=new Geo,l=new Geo,W=K.W/2,Lh=K.L/2,dk='#17181c',gl='#5d7380',F=FIN,S=BODY[k],uv=m=>[F[m],.5,F[m],.5];
  const ring=([z,w,y0,yb,yr,rw])=>{const x=w*W,Z=z*Lh,ym=y0+(yb-y0)*.55,q=[[x*.84,y0],[x*.97,y0+.09],[x,ym],[x*.975,yb-.07],[x*.92,yb-.005]];if(yr)q.push([x*.87,yb+.015],[rw*W,yr-.05],[rw*W*.82,yr],[0,yr+.025]);else q.push([x*.84,yb+.012],[x*.8,yb+.025],[x*.5,yb+.05],[0,yb+.06]);return q.map(([a,b])=>[a,b,Z])};
  const rs=S.map(ring),flip=v=>[-v[0],v[1],v[2]];
  for(let i=0;i<rs.length-1;i++){const a=rs[i],b=rs[i+1],ra=S[i][4],rb=S[i+1][4],bp=ra&&rb&&(S[i+1][0]-S[i][0])<.05;for(let j=0;j<8;j++){let c=col,m='paint';if(j===0){c=dk;m='rubber'}
      if(j===5&&ra&&rb&&!bp&&!(k==='van'&&i<5)){c=gl;m='glass'}if((ra?1:0)!==(rb?1:0)&&j>=6){c=gl;m='glass'}
      const P=[a[j],b[j],b[j+1],a[j+1]];g.quad(P[1],P[0],P[3],P[2],c,uv(m));const M=P.map(flip);g.quad(M[0],M[1],M[2],M[3],c,uv(m))}}
  for(const[r,s]of[[rs[0],-1],[rs[rs.length-1],1]])for(let j=0;j<8;j++){const a=r[j],b=r[j+1],A=flip(a),B=flip(b),c=j<1?dk:col,m=j<1?'rubber':'paint';if(s>0)g.quad(A,a,b,B,c,uv(m));else g.quad(a,A,B,b,c,uv(m))}
  smooth(g);
  const bx=(x,y,z,w,h,d,c,m,o)=>{const n=g.u.length;g.box(x,y,z,w,h,d,c,o);for(let i=n;i<g.u.length;i+=2){g.u[i]=F[m];g.u[i+1]=.5}},ad=(geo,mt,c,m)=>{const n=g.u.length;g.add(geo,mt,c);for(let i=n;i<g.u.length;i+=2){g.u[i]=F[m];g.u[i+1]=.5}},M4=()=>new THREE.Matrix4;
  // wheel arches, seams, mirrors, handles, grille, plates
  const arch=new THREE.CircleGeometry(.43,20,-.38,Math.PI+.76);for(const s of[-1,1])for(const z of[K.L*.31,-K.L*.3])ad(arch,M4().compose(new THREE.Vector3(s*W*1.012,.34,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,s*Math.PI/2,0)),new THREE.Vector3(1,1,1)),'#0b0b0d','rubber');
  const belt=S[6][3],door=k==='tow'?[.05,.5]:k==='van'?[.1,.44]:[-.42,-.06,.33];
  for(const s of[-1,1]){for(const z of door)bx(s*W*1.001,.3,z*Lh,.012,belt-.36,.014,'#050506','rubber');bx(s*W*1.0,.27,-.02*Lh,.03,.05,K.L*.42,dk,'rubber');for(const z of door.slice(1))bx(s*W*1.005,belt-.16,(z-.09)*Lh,.03,.035,.16,'#c8ccd0','chrome');
    const mz=k==='van'?.56:k==='tow'?.5:k==='hatch'?.3:.26;ad(new THREE.SphereGeometry(1,10,8),M4().makeTranslation(s*(W*1.04+.06),belt+.1,mz*Lh).scale(new THREE.Vector3(.13,.085,.07)),col,'paint')}
  const ny=S[S.length-1],fy=ny[2]+.02,E=Lh+.004;bx(0,fy,E-.03,W*1.05,.13,.05,'#0c0d10','rubber');for(let i=0;i<3;i++)bx(0,fy+.03+i*.035,E+.0,W*.98,.008,.03,'#aab0b5','chrome');bx(0,.24,Lh*.985,W*1.4,.05,.08,dk,'rubber');bx(0,.3,-Lh*.99,W*1.45,.16,.05,dk,'rubber');
  const plate=(y,z,s)=>{bx(0,y,z,.5,.12,.02,'#08080a','rubber');for(let i=0;i<6;i++)if(i!==3)bx(-.19+i*.076,y+.03,z+s*.012,.045,.06,.006,'#f2f2ee','rubber')};plate(fy-.02,E+.03,1);plate(k==='tow'?.42:S[0][2]+.14,-Lh-.012,-1);
  // lamps wrap the corners
  const lz=Lh*.955,ly=S[S.length-3][3]-.13,lw=S[S.length-3][1]*W;for(const s of[-1,1]){bx(s*lw*.74,ly-.015,lz-.01,lw*.42,.17,.09,'#0e1013','glass',{ry:s*.34});l.box(s*lw*.8,ly+.03,lz+.022,.13,.1,.05,'#fff4d6',{ry:s*.34});l.box(s*lw*.6,ly+.055,lz+.062,.18,.025,.03,'#ffffff',{ry:s*.34});
    const ty=S[2][3]-.2,tw=S[1][1]*W;l.box(s*tw*.8,ty,-Lh*.978,tw*.3,.12,.07,'#e0140c',{ry:-s*.2});l.box(s*tw*.55,ty+.03,-Lh*.99,tw*.14,.05,.05,'#ff5a30')}
  for(const s of[-1,1])ad(new THREE.CylinderGeometry(.04,.04,.12,10),M4().makeRotationX(Math.PI/2).setPosition(s*W*.6,.25,-Lh-.01),'#b9bec2','chrome');
  // dark seats and a dashboard behind the glass read as an interior
  if(k==='sport'){bx(0,.98,-Lh+.2,W*1.75,.03,.3,'#101114','paint');for(const s of[-1,1])bx(s*W*.7,.84,-Lh+.2,.04,.15,.16,'#101114','rubber')}
  if(k==='taxi'){bx(0,1.49,-.1,.62,.05,.24,'#222','rubber');l.box(0,1.54,-.1,.56,.17,.18,'#fff2b8')}
  if(k==='police'){for(const s of[-1,1]){bx(s*W*1.003,.5,-.05*Lh,.012,.17,K.L*.6,'#1b4aa8','paint');bx(s*W*1.004,.69,-.05*Lh,.012,.03,K.L*.6,'#f2b81f','paint')}bx(0,1.485,-.18,1.15,.05,.26,'#15161a','rubber')}
  if(k==='tow'){bx(0,.66,-1.45,W*1.8,.1,2.75,'#3a3c40','rubber');for(const s of[-1,1])bx(s*W*.9,.76,-1.45,.06,.24,2.7,col,'paint');ad(new THREE.CylinderGeometry(.09,.13,2.7,8),M4().makeRotationX(1.12).setPosition(0,1.4,-1.55),'#f2b01f','paint');ad(new THREE.CylinderGeometry(.03,.03,1,6),M4().makeTranslation(0,1.5,-2.75),'#888','chrome');bx(0,1.96,1.05,1.2,.06,.3,'#222','rubber')}
  if(k==='van')bx(0,1.0,-Lh*.99,W*1.5,.5,.03,gl,'glass');
  return[g.geo(),l.geo()]}
function bikeBody(K,col,Geo){const g=new Geo,l=new Geo,F=FIN,E=(x=0,y=0,z=0)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z)),add=(geo,p,r,s,c,m)=>{const n=g.u.length;g.add(geo,new THREE.Matrix4().compose(new THREE.Vector3(...p),E(...r),new THREE.Vector3(...s)),c);for(let i=n;i<g.u.length;i+=2){g.u[i]=F[m];g.u[i+1]=.5}},sp=new THREE.SphereGeometry(1,14,10),cy=new THREE.CylinderGeometry(1,1,1,10);
  add(sp,[0,.66,-.42],[.1,0,0],[.15,.17,.52],col,'paint');add(sp,[0,.84,-.35],[.03,0,0],[.15,.07,.42],'#121216','rubber');add(sp,[0,.6,.38],[-.35,0,0],[.21,.36,.09],col,'paint');add(sp,[0,.98,.52],[0,0,0],[.15,.13,.15],col,'paint');add(cy,[0,.5,.02],[1.35,0,0],[.07,.75,.07],'#1a1b1f','rubber');add(sp,[0,.38,-.08],[0,0,0],[.15,.14,.22],'#8d9296','chrome');add(cy,[.16,.36,-.5],[1.45,0,0],[.045,.62,.045],'#b8bdc2','chrome');
  for(const s of[-1,1]){add(cy,[s*.09,.62,.57],[-.32,0,0],[.022,.66,.022],'#c4c9cd','chrome');add(cy,[s*.24,1.08,.46],[0,0,1.45],[.02,.3,.02],'#151518','rubber');add(cy,[s*.27,1.2,.5],[0,0,-s*.3],[.008,.2,.008],'#222','rubber');add(sp,[s*.31,1.31,.5],[0,0,0],[.07,.045,.015],'#1b1d20','glass');add(cy,[s*.17,.36,-.02],[0,0,1.57],[.02,.16,.02],'#222','rubber')}
  add(sp,[0,.36,.65],[0,0,0],[.07,.36,.36],'#17181b','rubber');add(sp,[0,.44,-.62],[0,0,0],[.075,.34,.36],'#17181b','rubber');
  const bx=(x,y,z,w,h,d,c,m)=>{const n=g.u.length;g.box(x,y,z,w,h,d,c);for(let i=n;i<g.u.length;i+=2){g.u[i]=F[m];g.u[i+1]=.5}};bx(0,.92,-.83,.46,.42,.42,'#d9641c','rubber');bx(0,1.34,-.83,.48,.04,.44,'#8f3d0c','rubber');bx(0,.62,-1.02,.18,.12,.02,'#08080a','rubber');
  l.add(sp,new THREE.Matrix4().compose(new THREE.Vector3(0,.98,.655),E(),new THREE.Vector3(.09,.075,.03)),'#fff4d6');l.box(0,.76,-.97,.18,.07,.05,'#e0140c');return[g.geo(),l.geo()]}
function wheel(Geo){const g=new Geo,F=FIN,ad=(geo,m,c,k)=>{const n=g.u.length;g.add(geo,m,c);for(let i=n;i<g.u.length;i+=2){g.u[i]=F[k];g.u[i+1]=.5}},Z=new THREE.Matrix4().makeRotationZ(Math.PI/2);
  ad(new THREE.LatheGeometry([[.21,-.115],[.3,-.115],[.33,-.095],[.34,-.05],[.34,.05],[.33,.095],[.3,.115],[.21,.115]].map(p=>new THREE.Vector2(...p)),22),Z,'#141416','rubber');ad(new THREE.CylinderGeometry(.215,.215,.13,18),Z,'#1d1e21','rubber');
  for(const s of[-1,1]){ad(new THREE.TorusGeometry(.215,.016,5,20),new THREE.Matrix4().makeRotationY(Math.PI/2).setPosition(s*.1,0,0),'#d5d9dc','chrome');ad(new THREE.CylinderGeometry(.05,.05,.03,10),new THREE.Matrix4().makeRotationZ(Math.PI/2).setPosition(s*.1,0,0),'#c8ccd0','chrome');for(let i=0;i<5;i++)ad(new THREE.BoxGeometry(.03,.2,.052),new THREE.Matrix4().makeRotationX(i/5*TAU).multiply(new THREE.Matrix4().makeTranslation(s*.085,.115,0)),'#c3c8cc','chrome')}
  return g.geo()}

/* ---------- people: jointed, with real proportions (1.72 m) ---------- */
function bodyParts(Geo){const mk=f=>{const g=new Geo;f((geo,p,s=[1,1,1],c='#ffffff',r=[0,0,0])=>g.add(geo,new THREE.Matrix4().compose(new THREE.Vector3(...p),new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)),new THREE.Vector3(...s)),c));return g.geo()},cap=(r,l)=>new THREE.CapsuleGeometry(r,l,4,10),sp=new THREE.SphereGeometry(1,14,12),cone=(a,b,h)=>new THREE.CylinderGeometry(a,b,h,12);
  return{
   thigh:mk(a=>{a(cone(.088,.066,.42),[0,-.21,0]);a(sp,[0,0,0],[.09,.09,.09]);a(sp,[0,-.42,0],[.066,.066,.066])}),
   shin:mk(a=>{a(cone(.066,.05,.4),[0,-.2,0]);a(sp,[0,-.43,.045],[.055,.045,.13],'#2a2624');a(sp,[0,-.462,.045],[.058,.016,.135],'#8d8880')}),
   body:mk(a=>{a(new THREE.LatheGeometry([[0,-.1],[.168,-.1],[.162,0],[.138,.14],[.15,.28],[.168,.38],[.168,.44],[.14,.495],[.08,.535],[.05,.55],[0,.55]].map(p=>new THREE.Vector2(...p)),16),[0,0,0],[1.1,1,.76])}),
   arm:mk(a=>{a(sp,[0,-.005,0],[.056,.058,.056]);a(cone(.054,.05,.2),[0,-.1,0]);a(cone(.043,.04,.1),[0,-.24,0],[1,1,1],'#e8d8cc')}),
   fore:mk(a=>{a(cone(.041,.031,.24),[0,-.12,0]);a(sp,[0,0,0],[.042,.042,.042]);a(sp,[0,-.28,.008],[.034,.055,.024])}),
   head:mk(a=>{a(cone(.05,.056,.12),[0,.03,0]);a(sp,[0,.185,.008],[.088,.118,.102]);a(sp,[0,.115,.03],[.062,.06,.07]);a(sp,[0,.17,.108],[.014,.022,.02]);for(const s of[-1,1]){a(sp,[s*.034,.196,.094],[.016,.009,.01],'#ffffff');a(sp,[s*.034,.196,.103],[.007,.008,.005],'#1a1210');a(sp,[s*.034,.218,.098],[.02,.004,.008],'#4a3428');a(sp,[s*.088,.18,.0],[.012,.028,.018])}a(sp,[0,.125,.096],[.024,.006,.01],'#c4857a')}),
   long:mk(a=>{a(new THREE.SphereGeometry(1,16,12,0,TAU,0,1.8),[0,.2,-.014],[.106,.122,.12]);a(new THREE.CylinderGeometry(.098,.135,.42,18,3,true,Math.PI/2+.35,Math.PI-.7+Math.PI*0+0),[0,0,-.012],[1,1,.95],'#ffffff',[0,Math.PI/2,0]);a(cap(.028,.3),[.098,.02,.02],[1,1,.8]);a(cap(.028,.3),[-.098,.02,.02],[1,1,.8]);a(sp,[0,-.02,-.075],[.105,.22,.05])}),
   hair:mk(a=>{a(new THREE.SphereGeometry(1,14,10,0,TAU,0,1.75),[0,.2,-.012],[.098,.115,.112]);a(sp,[0,.17,-.05],[.09,.09,.07]);a(sp,[0,.275,.058],[.075,.035,.045])})}}

/* ---------- trees ---------- */
function leafTex(R){return tex(cv(512,256,c=>{for(let i=0;i<360;i++){const a=R()*TAU,d=Math.sqrt(R())*106,x=128+Math.cos(a)*d,y=128+Math.sin(a)*d,k=.45+R()*.7;c.save();c.translate(x,y);c.rotate(R()*TAU);c.fillStyle=`rgb(${(62+R()*34)*k|0},${(104+R()*34)*k|0},${(36+R()*18)*k|0})`;c.beginPath();c.ellipse(0,0,13+R()*8,5+R()*3,0,0,TAU);c.fill();c.strokeStyle='#d4e29a33';c.beginPath();c.moveTo(-14,0);c.lineTo(14,0);c.stroke();c.restore()}
   c.translate(256,128);c.strokeStyle='#8a8a4a';c.lineWidth=5;c.beginPath();c.moveTo(0,0);c.lineTo(250,0);c.stroke();for(let i=0;i<54;i++){const x=10+i*4.5,l=Math.sin(Math.min(1,(i+8)/40)*Math.PI*.85)*92+14;for(const s of[-1,1]){c.strokeStyle=`rgb(${66+R()*36|0},${108+R()*40|0},${40+R()*18|0})`;c.lineWidth=2.7;c.beginPath();c.moveTo(x,0);c.quadraticCurveTo(x+l*.3,s*l*.6,x+l*.55,s*l);c.stroke()}}}),1,0)}
function leafMat(R){const t=leafTex(R);t.generateMipmaps=true;const m=new THREE.MeshStandardMaterial({map:t,vertexColors:true,alphaTest:.42,side:THREE.DoubleSide,roughness:.75,envMapIntensity:.6});m.onBeforeCompile=s=>{s.uniforms.uT=uT;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uT;').replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat ph=instanceMatrix[3].x*.3+instanceMatrix[3].z*.2;transformed.x+=sin(uT*1.3+ph+position.y)*.035*max(0.,position.y-2.);transformed.z+=cos(uT*1.1+ph+position.x)*.03*max(0.,position.y-2.);\n#endif');
   s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',THREE.ShaderChunk.normal_fragment_begin.replace(/gl_FrontFacing \? 1\.0 : - ?1\.0/,'1.0'))};return m}
function treeGeo(R,Geo){const w=new Geo,g=new Geo,M=()=>new THREE.Matrix4,cy=(a,b,h,p,r)=>w.add(new THREE.CylinderGeometry(a,b,h,8),M().compose(new THREE.Vector3(...p),new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)),new THREE.Vector3(1,1,1)),'#6b5442');
  cy(.17,.3,3,[0,1.5,0],[0,0,0]);cy(.07,.14,2,[.55,3.4,.1],[.1,0,-.6]);cy(.07,.13,1.9,[-.5,3.3,-.2],[-.2,0,.55]);cy(.06,.13,1.9,[0,3.6,.4],[.35,0,0]);
  for(let i=0;i<34;i++){const a=R()*TAU,e=R()*1.9-.7,q=.55+R()*.45,x=Math.cos(a)*Math.cos(e)*2.35*q,z=Math.sin(a)*Math.cos(e)*2.35*q,y=4.7+Math.sin(e)*1.75*q,s=1.05+R()*.55,o=new THREE.Euler(R()*3,R()*6,R()*3),v=[[-s,-s],[s,-s],[s,s],[-s,s]].map(([A,B])=>new THREE.Vector3(A,B,0).applyEuler(o).add(new THREE.Vector3(x,y,z))),k=.6+.55*Math.max(0,Math.min(1,(y-3.2)/3)),c='#'+new THREE.Color(k,k,k*.95).getHexString(),n=g.n.length;g.quad(...v.map(t=>[t.x,t.y,t.z]),c,[0,0,.5,1]);for(let j=n;j<g.n.length;j+=3){const p=g.p,X=p[j],Y=p[j+1]-4,Z=p[j+2],l=Math.hypot(X,Y,Z)||1;g.n[j]=X/l;g.n[j+1]=Y/l;g.n[j+2]=Z/l}}return[w.geo(),g.geo()]}
function palmGeo(R,Geo){const w=new Geo,g=new Geo;let x=0;for(let i=0;i<8;i++){const r=.19-i*.009;w.add(new THREE.CylinderGeometry(r*.92,r*1.08,.92,9),new THREE.Matrix4().makeTranslation(x,.45+i*.88,0),i%2?'#8a7660':'#75634f');x+=i*.018}
  for(let i=0;i<13;i++){const a=i/13*TAU+R()*.3,up=i%3===0?.85:i%3===1?.35:-.05,L=2.9;let p=[x,7.1,0],d=up;for(let k=0;k<4;k++){const s=L/4,q=[p[0]+Math.cos(a)*Math.cos(d)*s,p[1]+Math.sin(d)*s,p[2]+Math.sin(a)*Math.cos(d)*s],W=1.02,sx=-Math.sin(a)*W,sz=Math.cos(a)*W,n=g.n.length;g.quad([p[0]-sx,p[1]-.12,p[2]-sz],[q[0]-sx,q[1]-.12,q[2]-sz],[q[0]+sx,q[1]-.12,q[2]+sz],[p[0]+sx,p[1]-.12,p[2]+sz],'#f4f4e8',[.5+k/8,0,.5+(k+1)/8,1]);for(let j=n;j<g.n.length;j+=3){g.n[j]=Math.cos(a)*.35;g.n[j+1]=.9;g.n[j+2]=Math.sin(a)*.35}p=q;d-=.42}}return[w.geo(),g.geo()]}

/* ---------- sky ---------- */
const SKY={day:[[0,[206,216,222]],[.06,[190,210,224]],[.2,[142,182,216]],[.5,[88,142,200]],[1,[46,96,166]]],night:[[0,[58,52,70]],[.06,[46,46,72]],[.2,[26,32,58]],[.5,[12,18,38]],[1,[5,9,22]]]};
function skyTex(kind){const w=1536,h=640,DAY=kind==='day',NI=kind==='night',S=SKY[kind]||[[0,[230,178,140]],[.04,[250,200,146]],[.13,[236,160,122]],[.27,[182,132,138]],[.45,[112,114,146]],[.7,[62,88,126]],[1,[30,52,88]]];
  return tex(cv(w,h,c=>{const im=c.createImageData(w,h),d=im.data;for(let y=0,i=0;y<h;y++){const e=1-y/h,k=S.findIndex(s=>s[0]>=e)||1,[a,A]=S[Math.max(0,k-1)],[b,B]=S[Math.max(1,k)],t=(e-a)/((b-a)||1);for(let x=0;x<w;x++,i+=4){const u=x/w,da=Math.min(Math.abs(u-SUNU),1-Math.abs(u-SUNU))*TAU,de=(e-.12)*Math.PI/2,sd=Math.hypot(da*Math.cos(e*1.5),de);
      let r=A[0]+(B[0]-A[0])*t,g=A[1]+(B[1]-A[1])*t,bl=A[2]+(B[2]-A[2])*t;const gl=(Math.exp(-sd*2.3)*.62+Math.exp(-sd*9)*.6)*(NI?.16:DAY?.45:1);r+=(255-r)*gl;g+=(205-g)*gl*.9;bl+=(130-bl)*gl*.7;
      const pr=1/(e+.16),n=fbm(u,Math.min(.999,pr*.085),8,6),n2=fbm(u+.02,Math.min(.999,pr*.085+.012),8,4);let cl=Math.min(1,Math.max(0,(n-.47)*5.5))*Math.min(1,e*7);const li=Math.max(0,Math.min(1,(n-n2)*4+.5))*(.45+.55*Math.exp(-sd*1.1));cl*=.92;const L=DAY?[176+li*79,186+li*69,198+li*57]:NI?[20+li*26,22+li*24,38+li*26]:[84+li*178,74+li*128,104+li*62];r+=(L[0]-r)*cl;g+=(L[1]-g)*cl;bl+=(L[2]-bl)*cl;
      if(NI&&cl<.2&&e>.08&&H[(x*7919+y*104729)&65535]>.9992){const q=150+H[(x*31+y)&65535]*105;r=g=q;bl=q+10}if(sd<(NI?.032:.045)){r=NI?232:255;g=NI?234:246;bl=NI?226:214}d[i]=r;d[i+1]=g;d[i+2]=bl;d[i+3]=255}}c.putImageData(im,0,0)}),1,0)}
const SUNU=.0;
function sky(ren,scene){let t=skyTex('dusk');t.wrapS=THREE.RepeatWrapping;
  // dome: u follows the compass, v the height; turned so the painted sun sits where the light comes from
  const g=new THREE.SphereGeometry(700,48,24,0,TAU,0,Math.PI/2),p=g.attributes.position,uv=g.attributes.uv,sa=Math.atan2(95,-150);for(let i=0;i<p.count;i++){const seg=i%49/48,ro=(i/49|0)/24;uv.setXY(i,seg,1-ro);const a=sa+seg*TAU,e=(1-ro)*Math.PI/2;p.setXYZ(i,Math.cos(a)*Math.cos(e)*700,Math.sin(e)*700,Math.sin(a)*Math.cos(e)*700)}
  const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide,fog:false,depthWrite:false,toneMapped:false}));m.renderOrder=-1;scene.add(m);const low=new THREE.Mesh(new THREE.CylinderGeometry(700,700,160,40,1,true).translate(0,-79,0),new THREE.MeshBasicMaterial({color:'#dfae8a',side:THREE.DoubleSide,fog:false,depthWrite:false,toneMapped:false}));low.renderOrder=-1;m.add(low);
  // reflections and soft light come from the same sky, plus a hot sun and a dark street
  const e=new THREE.Scene,b=new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide});e.add(new THREE.Mesh(g,b));const su=new THREE.Mesh(new THREE.SphereGeometry(60,16,12),new THREE.MeshBasicMaterial({color:new THREE.Color(26,15,7)}));su.position.set(-150,75,95).setLength(560);e.add(su);e.add(new THREE.Mesh(new THREE.CircleGeometry(690,32).rotateX(-Math.PI/2).translate(0,-6,0),new THREE.MeshBasicMaterial({color:'#4a3f42'})));
  for(let i=0;i<34;i++){const a=i/34*TAU,k=new THREE.Mesh(new THREE.BoxGeometry(46,60+H[i*7]*170,30),new THREE.MeshBasicMaterial({color:i%3?'#3b3038':'#7a5a45'}));k.position.set(Math.cos(a)*420,0,Math.sin(a)*420);k.lookAt(0,0,0);e.add(k)}
  const pm=new THREE.PMREMGenerator(ren);const env={},maps={dusk:t};env.dusk=scene.environment=pm.fromScene(e,.01,1,1500).texture;
  m.userData.set=(k,hz)=>{if(!env[k]){const n=maps[k]=skyTex(k);n.wrapS=THREE.RepeatWrapping;b.map=n;su.material.color.setRGB(...(k==='day'?[34,31,26]:[.5,.6,.9]));e.children[2].material.color.set(k==='day'?'#7d7a74':'#1b1a22');for(let i=3;i<e.children.length;i++)e.children[i].material.color.set(k==='day'?(i%3?'#8d8d8c':'#b3aca0'):(i%3?'#12131c':'#6a4a2a'));env[k]=pm.fromScene(e,.01,1,1500).texture}m.material.map=maps[k];scene.environment=env[k];low.material.color.set(hz)};return m}
/* soft round glow used for lamps and headlights */
function halos(n){const g=new THREE.BufferGeometry;for(const[k,s]of[['position',3],['color',3]]){const a=new THREE.Float32BufferAttribute(new Float32Array(n*s),s);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,a)}const t=tex(cv(64,64,c=>{const r=c.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'#ffff');r.addColorStop(.12,'#fff9');r.addColorStop(.4,'#fff2');r.addColorStop(1,'#fff0');c.fillStyle=r;c.fillRect(0,0,64,64)}),1,0);const p=new THREE.Points(g,new THREE.PointsMaterial({map:t,size:3.4,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));p.frustumCulled=false;return p}
return{init,weather,asphalt,pavers,grass,rooftiles,plain,facade,age,carMat,carBody,bikeBody,wheel,bodyParts,leafMat,treeGeo,palmGeo,sky,halos,tex,uT}})();
