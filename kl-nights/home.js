// A house you can park at, and an upstairs room you can use.
const Home=(()=>{
let g0,X0,Z0,FY,I,city,parts={},lampsOn={value:1},tvOn=0,water=0,ring=0,lid=0,items=[],box=[],fanA=0;
const LAMPS=[[1,1.2],[3,1.2],[1,3.2],[3,3.2],[5.3,3.4],[5.3,2.6],[5.1,.95]],RH=2.9;
const W=(x,z)=>[X0+9.2+x,Z0+.2+z];
/* ---------- the plot, as one city block ---------- */
function block(x,z,t){ // t: {C,L,GR,PV,RD,solid,tree,spots,props}
  X0=x-20.5;Z0=z+.6;FY=KERB+3.87;const{C,L,solid}=t,wx=v=>X0+v,wz=v=>Z0+v,y=KERB;
  t.GR.lay(x+10,y+.04,z,24,43,'#ffffff',5);t.GR.lay(x-11,y+.04,z-10.7,19,20,'#ffffff',5);
  const B=(a,b,c,d,e,f,col,o)=>C.box((a+d)/2+X0,b+y,(c+f)/2+Z0,d-a,e-b,f-c,col,o),S=(a,c,d,f,h=99)=>solid((a+d)/2+X0,(c+f)/2+Z0,d-a,f-c,h+y),wh='#e6e4de',gy='#8c8c89',pn='#a3a4a1',dk='#1b1c1f';
  g0={B,S,wx,wz,y};
  // boundary walls and their caps
  for(const[a,c,d,f,h]of[[0,0,.22,14.9,1.5],[0,0,7.8,.22,1.5],[18,0,18.22,19.5,1.7],[7.8,-.02,18,.02,1.5],[5.6,19.26,7.3,19.5,1.95],[7.3,19.28,12.3,19.5,1.25],[0,14.6,.62,15.25,1.5]]){B(a,0,c,d,h,f,pn);B(a-.02,h,c-.02,d+.02,h+.06,f+.02,'#e9e9e6');S(a,c,d,f,h)}
  for(let v=.3;v<14.8;v+=.24)B(.09,1.56,v,.12,2.2,v+.03,dk);for(let v=.3;v<7.7;v+=.24)B(v,1.56,.09,v+.03,2.2,.12,dk);for(let v=7.45;v<12.3;v+=.24)B(v,1.3,19.37,v+.03,1.78,19.4,dk);B(.09,2.1,0,.12,2.14,14.9,dk);B(0,2.1,.09,7.8,2.14,.12,dk);B(7.4,1.68,19.37,12.3,1.71,19.4,dk);
  for(const a of[12.6,18,7])for(const h of[a===7?0:1]){B(a-.32,0,18.88,a+.32,1.95,19.52,pn);B(a-.36,1.95,18.84,a+.36,2.01,19.56,'#e9e9e6');S(a-.32,18.88,a+.32,19.52,2);if(h){L.box(wx(a),y+2.02,wz(19.2),.28,.24,.28,'#ffd9a0');B(a-.18,2.26,19.02,a+.18,2.3,19.38,dk)}}
  // ground floor: rear wing, main block, foyer
  B(7.8,0,0,18,3.6,3.9,gy);B(9,0,3.9,18,3.6,12.4,gy);B(11.95,0,12.4,18,3.6,13.5,gy);S(7.8,0,18,3.9);S(9,3.9,18,12.4);S(11.95,12.4,18,13.5);
  B(7.8,3.6,0,18,3.85,13.5,wh);B(9,3.3,13.5,18,3.85,16.5,wh);B(7.8,3.3,3.9,9,3.85,13.5,wh);
  for(const[a,c]of[[9,16.1],[17.6,16.1]]){B(a,0,c,a+.4,3.6,c+.4,wh);S(a,c,a+.4,c+.4)}
  // first floor, hollow where Bedroom 3 is
  B(9,3.85,6.5,18,6.8,13.5,wh);B(9,3.85,4.95,18,6.8,6.5,wh);B(16.4,3.85,0,18,6.8,4.95,wh);B(9,3.85,-.02,16.4,6.8,.16,wh);B(9,6.8,0,18,7.05,13.5,'#6b6e70');B(7.8,3.85,4,9,6.8,6.5,wh);
  B(9,3.85,0,9.17,6.8,.48,wh);B(9,6.22,.48,9.17,6.8,2.16,wh);B(9,3.85,2.16,9.17,6.8,2.54,wh);B(9,3.85,2.54,9.17,4.74,3.76,wh);B(9,6.12,2.54,9.17,6.8,3.76,wh);B(9,3.85,3.76,9.17,6.8,4.95,wh);
  // framed balconies
  for(const[a,b]of[[0,4],[6.5,10.5]]){B(7.58,3.54,a+.02,9,3.85,b-.02,wh);B(7.6,3.85,a,9,7.15,a+.3,wh);B(7.6,3.85,b-.3,9,7.15,b,wh);B(7.6,6.7,a,9,7.15,b,wh);for(let v=a+.36;v<b-.3;v+=.13)B(7.7,3.85,v,7.73,4.9,v+.03,dk);B(7.68,4.88,a+.3,7.75,4.93,b-.3,dk)}
  B(8.93,3.85,10.5,9.02,8.6,13.5,'#55585b');for(let v=11;v<13.5;v+=.6)B(8.92,3.85,v,8.935,8.6,v+.02,'#2c2e30');
  B(9,3.85,13.5,9.4,7.2,16.5,wh);B(9,6.8,13.5,18,7.2,16.6,wh);B(17.6,3.85,13.5,18,7.2,16.6,wh);for(let v=9.5;v<16.7;v+=.13)B(v,3.85,16.4,v+.03,4.9,16.43,dk);B(9.4,4.88,16.38,16.7,4.93,16.45,dk);for(let v=16.75;v<17.6;v+=.13)B(v,3.85,16.38,v+.05,6.8,16.46,dk);
  // openings: frame, glass, lit rooms behind
  const op=(ax,at,a,b,l,h,lit,gr)=>{const o=ax==='x'?-1:1,F=(u,v,p,q,d0,d1,c)=>ax==='x'?B(at+Math.min(d0*o,d1*o),p,u,at+Math.max(d0*o,d1*o),q,v,c):B(u,p,at+Math.min(d0*o,d1*o),v,q,at+Math.max(d0*o,d1*o),c);F(a-.09,b+.09,l-.09,h+.09,0,.05,'#e9e9e6');F(a-.02,b+.02,l-.02,h+.02,.04,.06,dk);
    const u=(a+b)/2;if(lit)ax==='x'?L.box(wx(at-.065),y+l,wz(u),.02,h-l,b-a-.06,lit):L.box(wx(u),y+l,wz(at+.065),b-a-.06,h-l,.02,lit);else F(a+.03,b-.03,l+.03,h-.03,.05,.075,'#26333c');F(u-.025,u+.025,l,h,.06,.1,dk);if(gr)for(let k=a+.12;k<b;k+=.14)F(k,k+.025,l,h,.1,.12,dk)};
  const w1='#8a5c2c',w2='#6d4720';op('x',7.8,1.1,2.5,.9,2.4,0,1);op('x',9,5,7.6,.15,2.6,w1,1);op('x',9,9.6,10.8,.9,2.4,w2,1);op('x',9,7.6,9.3,3.9,6.15,w2);op('z',13.5,14.3,15.5,.9,2.4,w1,1);op('z',13.5,9.9,11.9,3.9,6.2,w1);op('z',13.5,13.1,14.2,4.75,6.15,0,1);op('z',13.5,16.2,17.3,1.4,2.4,0);
  // front door, festive banner, steps of light
  B(9.75,0,12.4,11.45,2.62,12.47,'#e9e9e6');B(9.88,0,12.47,10.98,2.5,12.52,'#2e3033');B(11.02,0,12.47,11.36,2.5,12.52,'#2e3033');B(10.86,.7,12.52,10.89,1.9,12.57,'#cdb88e');B(9.72,2.5,12.5,11.48,2.62,12.58,'#a8231c');B(10,0,12.65,11.2,.03,13.3,'#3a3330');
  for(const[a,c]of[[10.5,14.3],[13.2,14.3],[15.9,14.3],[10.5,15.7],[13.2,15.7],[15.9,15.7]])L.box(wx(a),y+3.27,wz(c),.18,.04,.18,'#fff0cf');for(const c of[5,8,11])L.box(wx(8.4),y+3.27,wz(c),.18,.04,.18,'#fff0cf');for(const a of[10.6,13.3,16])L.box(wx(a),y+6.77,wz(15),.18,.04,.18,'#fff0cf');for(const c of[3.6,8.2,12.6])L.box(wx(.26),y+1.1,wz(c),.06,.16,.12,'#ffd9a0');
  // sloped roof and twenty solar panels
  {const rz=v=>7.5+(v-3.6)*(1.5/10.2)+y,q=(a,c,d,f,h,col,uv)=>C.quad([wx(a),rz(f)+h,wz(f)],[wx(d),rz(f)+h,wz(f)],[wx(d),rz(c)+h,wz(c)],[wx(a),rz(c)+h,wz(c)],col);q(8.7,3.3,18.4,14.1,.12,'#4a4e52');for(let v=9;v<18.3;v+=.6)q(v,3.3,v+.06,14.1,.15,'#5f6468');C.quad([wx(8.7),rz(14.1)-.2,wz(14.1)],[wx(18.4),rz(14.1)-.2,wz(14.1)],[wx(18.4),rz(14.1)+.12,wz(14.1)],[wx(8.7),rz(14.1)+.12,wz(14.1)],dk);
   for(const a of[9,17.82]){const f=(c,h)=>[wx(a),h,wz(c)],k=(c,h)=>[wx(a+.18),h,wz(c)];C.quad(f(3.9,7+y),f(13.5,7+y),f(13.5,rz(13.5)),f(3.9,rz(3.9)),gy);C.quad(k(13.5,7+y),k(3.9,7+y),k(3.9,rz(3.9)),k(13.5,rz(13.5)),gy)}B(9,7,13.3,18,8.9,13.5,gy);
   parts.pv=new Geo;for(let i=0;i<5;i++)for(let j=0;j<4;j++){const a=10.4+i*1.16,c=4.6+j*1.79,h=.26,p=(u,v)=>[wx(u),rz(v)+h,wz(v)];q(a-.02,c-.02,a+1.15,c+1.78,.22,'#c7cbcf');parts.pv.quad(p(a,c+1.76),p(a+1.13,c+1.76),p(a+1.13,c),p(a,c),'#ffffff')}}
  // garden
  B(.24,0,.24,6.2,.6,1.2,'#dedcd6');S(.24,.24,6.2,1.2,.7);for(let v=.8;v<6;v+=.7)t.C.add(new THREE.IcosahedronGeometry(.42,1),new THREE.Matrix4().makeTranslation(wx(v),y+.9,wz(.72)),v%1.4<.7?'#456f35':'#5d8a3c');
  C.tap(wx(5.6),y,wz(4.6),.08,1.5,.08,1.5,2,dk);t.tree(x+10,z+9,1.5);t.tree(x+17,z-8,1.2);t.tree(x+4,z-14,1.3);t.tree(x+15,z+17,1);
  // a neighbour across the lawn
  t.spots.home={x:wx(10.5),z:wz(14.1),r:2.6};
}
/* ---------- Bedroom 3 and its bathroom ---------- */
function rbox(w,h,d,r){const s=4,g=new THREE.BoxGeometry(w,h,d,s,s,s),p=g.attributes.position,n=g.attributes.normal,v=new THREE.Vector3,c=new THREE.Vector3;r=Math.min(r,w/2,h/2,d/2)*.999;const q=(a,m)=>{const t=a/(m/2);return Math.abs(t)>.99?Math.sign(t)*m/2:Math.abs(t)>.1?Math.sign(t)*(m/2-r*(1-.707)):0};
  for(let i=0;i<p.count;i++){v.set(q(p.getX(i),w),q(p.getY(i),h),q(p.getZ(i),d));c.set(Math.max(-w/2+r,Math.min(w/2-r,v.x)),Math.max(-h/2+r,Math.min(h/2-r,v.y)),Math.max(-d/2+r,Math.min(d/2-r,v.z)));v.sub(c);if(v.lengthSq()<1e-9)v.set(n.getX(i),n.getY(i),n.getZ(i));v.normalize();n.setXYZ(i,v.x,v.y,v.z);p.setXYZ(i,c.x+v.x*r,c.y+v.y*r,c.z+v.z*r)}return g}
function lit(m){const L=LAMPS.map(([x,z])=>{const[a,b]=W(x,z);return`vec3(${a.toFixed(2)},${(FY+RH-.12).toFixed(2)},${b.toFixed(2)})`});m.onBeforeCompile=s=>{s.uniforms.uL=lampsOn;
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 hP;varying vec3 hN;').replace('#include <begin_vertex>','#include <begin_vertex>\nhP=(modelMatrix*vec4(position,1.)).xyz;hN=normalize(mat3(modelMatrix)*normal);');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 hP;varying vec3 hN;uniform float uL;\nfloat hl(vec3 p,vec3 n){vec3 d=p-hP;float r=dot(d,d);return max(dot(n,d)/sqrt(r),0.)/(r+.6);}').replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>\n{vec3 n=normalize(hN);float s=0.;${L.map(p=>`s+=hl(${p},n);`).join('')}\nfloat up=.10+.08*n.y+.05*smoothstep(${FY.toFixed(2)},${(FY+2).toFixed(2)},hP.y);totalEmissiveRadiance+=diffuseColor.rgb*(s*1.25+up)*uL*vec3(1.,.83,.63);}`)};m.customProgramCacheKey=()=>'home';return m}
function interior(scene){
  I=new THREE.Group;scene.add(I);const[ox,oz]=W(0,0),F={paint:.125,glass:.375,matte:.625,chrome:.875},g=new Geo,li=new Geo,fl=new Geo,bt=new Geo,sh=new Geo;
  const fin=(G,k,f)=>{const n=G.u.length;f();for(let i=n;i<G.u.length;i+=2){G.u[i]=F[k];G.u[i+1]=.5}},M=(x,y,z,rx=0,ry=0,rz=0,s=1)=>new THREE.Matrix4().compose(new THREE.Vector3(ox+x,FY+y,oz+z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),typeof s==='number'?new THREE.Vector3(s,s,s):new THREE.Vector3(...s));
  const B=(a,b,c,d,e,f,col,k='matte')=>fin(g,k,()=>g.box(ox+(a+d)/2,FY+b,oz+(c+f)/2,d-a,e-b,f-c,col)),RB=(a,b,c,d,e,f,r,col,k='matte')=>fin(g,k,()=>g.add(rbox(d-a,e-b,f-c,r),M((a+d)/2,(b+e)/2,(c+f)/2),col)),A=(geo,m,col,k='matte')=>fin(g,k,()=>g.add(geo,m,col)),cy=(r1,r2,h,x,y,z,col,k='paint',n=14)=>A(new THREE.CylinderGeometry(r1,r2,h,n),M(x,y,z),col,k);
  const S=(a,c,d,f)=>box.push({x0:ox+a,x1:ox+d,z0:oz+c,z1:oz+f,h:99}),sha=(a,c,d,f)=>sh.quad([ox+a,FY+.012,oz+f],[ox+d,FY+.012,oz+f],[ox+d,FY+.012,oz+c],[ox+a,FY+.012,oz+c],'#ffffff');
  const pw='#bcbdbb',bk='#17181a',wh='#e4e2dc',fab='#5e6063',crm='#d3cbbb',tile='#7d8083';
  fl.lay(ox+3.5,FY,oz+2.3,7.2,4.8,'#b9bcbe',1.2);bt.lay(ox+5.1,FY+.006,oz+.95,2.55,1.9,'#ffffff',.9);fl.lay(ox-.85,FY-.005,oz+1.8,1.5,3.6,'#8b8f92',1.2);
  // walls (inside faces), ceiling
  B(-.02,0,-.02,0,RH,.28,pw);B(-.02,2.35,.28,0,RH,1.96,pw);B(-.02,0,1.96,0,RH,2.34,pw);B(-.02,0,2.34,0,.88,3.56,pw);B(-.02,2.25,2.34,0,RH,3.56,pw);B(-.02,0,3.56,0,RH,4,pw);B(-.02,0,-.04,7,RH,0,pw);B(0,0,3.9,3.85,RH,4,pw);B(3.7,0,4,3.85,RH,4.7,pw);B(3.7,0,4.6,7,RH,4.7,pw);B(7,0,0,7.05,RH,4.7,pw);B(-.05,RH,-.05,7.1,RH+.05,4.75,'#e6e6e2');
  B(3.7,0,0,3.85,RH,2.05,pw);B(6.4,0,0,6.55,RH,2.05,pw);B(6.55,0,2,7,RH,2.05,pw);B(3.7,0,1.9,3.95,RH,2.05,pw);B(4.8,0,1.9,6.55,RH,2.05,pw);B(3.95,2.12,1.9,4.8,RH,2.05,pw);
  B(3.85,0,.0,3.87,RH,1.9,tile,'paint');B(6.38,0,0,6.4,RH,1.9,tile,'paint');B(3.85,0,0,6.4,RH,.02,tile,'paint');B(4.8,0,1.88,6.4,RH,1.9,tile,'paint');for(let v=4.45;v<6.4;v+=.6)B(v,0,.02,v+.008,RH,.024,'#54575a');for(const h of[1.2,2.4])B(3.87,h,.02,6.38,h+.008,.024,'#54575a');
  for(const[a,c,d,f]of[[0,0,3.7,.014],[0,3.886,3.7,3.9],[4.8,2.05,6.55,2.064],[3.85,4.586,7,4.6]])B(a,0,c,d,.09,f,'#55575a','paint');
  for(const w of[[-.3,-.3,.02,.3],[-.3,1.12,.02,4.1],[-.3,-.3,7.2,.02],[0,3.88,3.85,4.1],[3.7,3.9,3.86,4.7],[3.7,4.58,7.2,4.8],[6.98,0,7.2,4.7],[3.68,0,3.87,2.06],[6.38,0,7.1,2.06],[3.68,1.88,3.97,2.06],[4.78,1.88,6.6,2.06]])S(...w);
  // balcony door: one leaf stays, one slides
  for(const v of[.3,1.95])B(-.13,0,v-.025,-.05,2.35,v+.025,bk,'paint');B(-.13,2.3,.3,-.05,2.35,1.95,bk,'paint');B(-.13,0,.3,-.03,.02,1.95,bk,'paint');for(const v of[2.35,2.95,3.55])B(-.13,.9,v-.025,-.05,2.25,v+.025,bk,'paint');for(const h of[.88,2.22])B(-.13,h,2.35,-.05,h+.04,3.55,bk,'paint');
  S(-1.75,-.2,-1.45,4);S(-1.7,-.2,.1,.12);S(-1.7,3.48,-.1,3.9);
  // curtains
  for(const[a,b]of[[.02,.34],[1.55,2.2]])for(let i=0;i<Math.round((b-a)/.055);i++)A(new THREE.CylinderGeometry(.032,.034,2.48,7),M(.08+(i%2)*.03,1.27,a+i*.055),'#38373a');B(.02,2.55,.0,.1,2.6,2.3,bk,'paint');for(let i=0;i<17;i++)B(.05,.92+i*.08,2.3,.056,.96+i*.08,3.6,i%2?'#d2d3d4':'#8b8d8f');RB(.01,2.27,2.28,.11,2.37,3.62,.02,wh,'paint');
  // entrance door
  B(4.77,0,4.56,5.63,2.1,4.6,'#5f6163','paint');for(const v of[4.72,5.63])B(v,0,4.55,v+.05,2.15,4.61,bk,'paint');B(4.72,2.1,4.55,5.68,2.15,4.61,bk,'paint');cy(.012,.012,.14,4.9,1.05,4.52,'#c9ccd0','chrome');
  // bed: tufted headboard, mattress, pillows, folded-back blanket
  RB(1.19,.1,.1,2.71,.36,2.04,.04,fab);B(1.09,.08,0,2.81,1.16,.05,fab);for(let i=0;i<8;i++)A(new THREE.CapsuleGeometry(.1,.98,4,10),M(1.09+.215*(i+.5),.69,.08,0,0,0,[1,1,.55]),'#6b6d70');A(new THREE.CapsuleGeometry(.07,1.5,4,10),M(1.95,1.23,.07,0,0,Math.PI/2),'#6b6d70');RB(1.21,.36,.13,2.69,.6,2.02,.09,'#dcd5c8');
  for(const v of[1.6,2.3])A(new THREE.SphereGeometry(1,18,12),M(v,.68,.36,-.18,0,0,[.33,.085,.2]),'#e6e0d4');RB(1.16,.42,.98,2.74,.68,2.08,.1,'#d6cbb8');RB(1.18,.66,.92,2.72,.73,1.22,.035,'#e9e2d5');S(1.12,0,2.8,2.1);sha(.8,-.1,3.1,2.4);
  // bedside table, trolley
  RB(.55,.04,.04,1.05,.55,.46,.02,crm,'paint');for(const h of[.17,.41])B(.7,h,.46,.9,h+.018,.485,bk,'paint');RB(.65,.55,.18,.83,.64,.26,.015,'#6fae52','paint');S(.5,0,1.08,.5);for(const h of[.12,.42,.72])B(2.88,h,.08,3.3,h+.03,.44,wh,'paint');for(const v of[2.88,3.29])for(const w of[.09,.43])cy(.009,.009,.74,v,.4,w,wh);cy(.04,.04,.14,3,.82,.2,'#a9c6da','glass');RB(3.08,.75,.15,3.24,.83,.32,.02,'#c98d7a');S(2.84,0,3.34,.48);
  // desk, monitor, laptop, chair
  RB(.1,.72,3.26,1.6,.755,3.86,.015,bk,'paint');for(const v of[.22,1.48]){B(v-.04,0,3.48,v+.04,.72,3.56,bk,'paint');B(v-.05,0,3.25,v+.05,.03,3.82,bk,'paint')}RB(.18,1.02,3.62,.86,1.42,3.66,.01,'#0c0d0f','glass');cy(.018,.018,.42,.5,.95,3.76,bk);B(.55,.755,3.32,1.05,.772,3.46,'#26272a','paint');RB(1.12,.755,3.36,1.18,.78,3.45,.01,'#26272a','paint');RB(1.16,.755,3.4,1.5,.772,3.62,.005,'#a9adb1','chrome');cy(.035,.035,.09,.32,.8,3.4,'#e6e2da');S(.05,3.22,1.65,3.9);sha(-.1,3,1.8,4.1);
  RB(.55,.42,2.5,1.09,.53,3,.05,'#7f8285');RB(.57,.55,2.42,1.07,1.32,2.54,.05,'#7f8285');cy(.03,.03,.38,.82,.22,2.74,bk);for(let k=0;k<5;k++)A(new THREE.BoxGeometry(.3,.035,.045).translate(.15,0,0),M(.82,.06,2.74,0,k*1.257,0),bk,'paint');S(.55,2.42,1.09,3);sha(.4,2.3,1.25,3.15);
  // tv on its stand, fan tower
  B(1.75,.05,3.55,2.85,.08,3.85,bk,'paint');for(const v of[1.85,2.75])B(v-.02,.06,3.68,v+.02,1.2,3.72,bk,'paint');B(1.8,.32,3.56,2.8,.35,3.84,bk,'paint');RB(1.68,.95,3.72,2.92,1.66,3.77,.012,'#0c0d0f','glass');RB(1.95,.36,3.62,2.6,.44,3.72,.02,bk);cy(.11,.13,1.05,3.0,.525,3.7,'#26272a','paint',18);S(1.7,3.5,3.14,3.9);sha(1.5,3.3,3.2,4);
  // dressing table, bottles, boucle chair
  RB(3.15,.42,3.45,3.66,.78,3.88,.015,crm,'paint');for(const v of[3.18,3.63])B(v-.01,0,3.48,v+.01,.42,3.5,bk,'paint');cy(.012,.012,.2,3.4,.86,3.78,bk);[[3.25,'#d9b84a',.16],[3.32,'#f0eee8',.12],[3.48,'#d99aa6',.1],[3.56,'#c9c2b6',.14]].forEach(([v,c,h])=>cy(.025,.025,h,v,.78+h/2,3.62,c));S(3.13,3.42,3.7,3.9);
  RB(3.16,.42,2.92,3.64,.54,3.34,.05,'#e2dccf');for(let k=0;k<3;k++)A(new THREE.TorusGeometry(.22,.055,8,16,Math.PI),M(3.4,.6+k*.1,3.12,Math.PI/2,0,Math.PI),'#e2dccf');for(const v of[3.2,3.6])for(const w of[2.96,3.3])cy(.012,.012,.42,v,.21,w,bk);S(3.18,2.9,3.62,3.3);sha(2.95,2.75,3.85,3.55);
  // wardrobes, lit niche cabinet, arched mirror
  B(6.42,0,2.18,7,RH,4.48,wh,'paint');for(let v=2.18;v<4.5;v+=.575)B(6.405,.05,v-.005,6.42,RH-.02,v+.005,'#8f8d88');B(6.4,2.08,2.18,6.42,2.11,4.48,bk,'paint');S(6.38,2.06,7,4.6);sha(6.1,2,7.1,4.7);B(3.86,0,4.02,4.7,1.16,4.6,wh,'paint');B(3.86,1.6,4.02,4.7,RH,4.6,wh,'paint');B(3.86,1.16,4.4,4.7,1.6,4.6,'#2e3033');li.box(ox+4.28,FY+1.575,oz+4.2,.78,.02,.3,'#ffcf8a');cy(.05,.05,.14,4.1,1.23,4.22,'#a8743f');cy(.04,.05,.2,4.42,1.26,4.2,'#dcd6cb');S(3.84,3.98,4.73,4.6);
  RB(5.77,.02,2.16,6.27,1.6,2.2,.02,bk,'paint');RB(5.8,.05,2.19,6.24,1.57,2.21,.01,'#9fb0bb','chrome');
  // ceiling: air-con, downlights, light strip
  RB(0,2.4,.55,.24,2.72,1.55,.05,'#e9e9e6','paint');B(.18,2.44,.62,.245,2.47,1.48,'#b5b7b8');parts.bulbs=new Geo;for(const[a,b]of LAMPS)parts.bulbs.add(new THREE.CylinderGeometry(.055,.055,.01,16),M(a,RH-.006,b),'#fff3df');parts.bulbs.box(ox+1.9,FY+RH-.02,oz+3.3,2.6,.015,.05,'#ffdcae');
  // bathroom
  RB(3.88,.35,.02,4.52,.8,.46,.012,'#1d1e21','paint');RB(3.88,.8,.02,4.55,.9,.5,.03,'#eeece6','paint');A(new THREE.SphereGeometry(1,16,8,0,TAU,0,Math.PI/2),M(4.2,.905,.27,Math.PI,0,0,[.19,.07,.13]),'#c9ccce','paint');cy(.012,.012,.2,4.2,1,.08,bk);B(4.19,1.09,.07,4.21,1.11,.2,bk,'paint');RB(3.88,1.32,.02,4.55,1.95,.16,.01,bk,'paint');B(3.91,1.35,.16,4.52,1.92,.166,'#aebcc6','chrome');S(3.86,0,4.58,.54);
  RB(4.65,0,.02,5.05,.42,.24,.06,'#eeece6','paint');A(new THREE.CylinderGeometry(.19,.14,.4,20),M(4.85,.2,.46,0,0,0,[1,1,1.25]),'#eeece6','paint');A(new THREE.CylinderGeometry(.13,.13,.01,20),M(4.85,.405,.47,0,0,0,[1,1,1.25]),'#9fb0b8','glass');S(4.62,0,5.08,.72);
  B(5.2,0,.02,5.72,RH,.55,'#3b3d40');for(let h=.2;h<RH;h+=.4)B(5.2,h,.55,5.72,h+.01,.556,'#1f2022');B(5.25,.95,.54,5.67,1.28,.56,'#1a1b1d');['#3a6fd1','#b9487f','#d9a93a','#dcdcdc','#6a48a8'].forEach((c,k)=>cy(.03,.03,.16,5.32+k*.08,1.04,.58,c));S(5.18,0,5.74,.58);cy(.012,.012,1.35,6.05,1.5,.05,bk);B(5.92,2.15,.03,6.25,2.18,.34,bk,'paint');A(new THREE.CylinderGeometry(.01,.01,.76,8),M(6.2,1.43,1.35,Math.PI/2),bk,'paint');for(const v of[1,1.7])B(6.19,1.4,v-.01,6.39,1.44,v+.01,bk,'paint');B(6.17,.87,1.04,6.23,1.43,1.34,'#e4ddd0');B(6.17,1.04,1.4,6.23,1.43,1.64,'#c97b69');
  const im=lit(Look.carMat().clone());im.envMapIntensity=.4;const bump=(a,n)=>{const c=canvas(n,n,c=>{c.fillStyle='#dcdee0';c.fillRect(0,0,n,n);for(let i=0;i<2;i++){c.save();c.beginPath();c.rect(i*n/2,0,n/2,n);c.clip();for(let k=0;k<16;k++){c.strokeStyle=`rgba(120,124,130,${.04+Math.random()*.12})`;c.lineWidth=.6+Math.random()*2;c.beginPath();const y=Math.random()*n;c.moveTo(i*n/2-10,y);c.bezierCurveTo(i*n/2+n*.15,y-50,i*n/2+n*.35,y+60,i*n/2+n/2+10,y+30);c.stroke()}c.restore()}c.fillStyle='#a3a6a8';c.fillRect(0,0,n,2);c.fillRect(0,0,2,n);c.fillRect(n/2,0,2,n)});return c};
  const std=o=>lit(new THREE.MeshStandardMaterial({vertexColors:true,envMapIntensity:.5,...o})),add=(G,m,r=true)=>{const o=new THREE.Mesh(G.geo(),m);o.receiveShadow=r;I.add(o);return o};
  add(g,im);add(fl,std({map:Look.tex(bump(0,512)),roughness:.2}));add(bt,std({map:Look.tex(canvas(256,256,c=>{c.fillStyle='#4d5052';c.fillRect(0,0,256,256);for(let i=0;i<1600;i++){const v=60+Math.random()*120|0;c.fillStyle=`rgb(${v},${v-4},${v-10})`;c.fillRect(Math.random()*256,Math.random()*256,1+Math.random()*3,1+Math.random()*3)}})),roughness:.5}));
  parts.bulbM=new THREE.MeshBasicMaterial({vertexColors:true});add(parts.bulbs,parts.bulbM,false);add(li,parts.bulbM,false);
  const so=Look.tex(canvas(64,64,c=>{const r=c.createRadialGradient(32,32,8,32,32,32);r.addColorStop(0,'#000a');r.addColorStop(1,'#0000');c.fillStyle=r;c.fillRect(0,0,64,64)}));add(sh,new THREE.MeshBasicMaterial({map:so,transparent:true,depthWrite:false}),false);
  // moving parts
  const mv=(f,m=im)=>{const G=new Geo,q=(a,b,c,d,e,h,col,k='paint')=>{const n=G.u.length;G.box((a+d)/2,b,(c+h)/2,d-a,e-b,h-c,col);for(let i=n;i<G.u.length;i+=2){G.u[i]=F[k];G.u[i+1]=.5}};f(q,G);const o=new THREE.Mesh(G.geo(),m);I.add(o);return o},pos=(o,x,y,z)=>(o.position.set(ox+x,FY+y,oz+z),o);
  const gls=new THREE.MeshStandardMaterial({color:'#b9cbd6',transparent:true,opacity:.16,roughness:.05,metalness:.1,depthWrite:false});
  parts.slide=pos(mv(q=>{for(const v of[0,.8])q(-.02,.03,v,.02,2.3,v+.045,bk);q(-.02,.03,0,.02,.09,.84,bk);q(-.02,2.25,0,.02,2.31,.84,bk)}),-.07,0,.32);const pane=(w,h)=>new THREE.Mesh(new THREE.PlaneGeometry(w,h).rotateY(Math.PI/2),gls);{const p=pane(.8,2.2);p.position.set(0,1.17,.42);parts.slide.add(p);const s=pane(.82,2.2);pos(s,-.11,1.17,1.54);I.add(s);const w=pane(1.2,1.33);pos(w,-.09,1.57,2.95);I.add(w)}
  parts.door=pos(mv(q=>{for(const v of[0,.77])q(v,.02,-.02,v+.05,2.08,.02,bk);q(0,2.03,-.02,.82,2.08,.02,bk);q(0,.02,-.02,.82,.07,.02,bk);q(.05,.07,-.008,.77,2.03,.008,'#8d9599','matte')}),3.97,0,1.975);
  parts.lid=pos(mv((q,G)=>{G.add(new THREE.CylinderGeometry(.19,.19,.025,20),new THREE.Matrix4().makeScale(1,1,1.25).setPosition(0,0,.24),'#eeece6');for(let i=0;i<G.u.length;i+=2){G.u[i]=F.paint;G.u[i+1]=.5}}),4.85,.425,.23);
  parts.fan=pos(mv((q,G)=>{G.add(new THREE.CylinderGeometry(.13,.11,.1,18),new THREE.Matrix4,bk);G.add(new THREE.CylinderGeometry(.02,.02,.32,8),new THREE.Matrix4().makeTranslation(0,.18,0),bk);for(let k=0;k<5;k++)G.add(new THREE.BoxGeometry(.6,.012,.12).translate(.42,0,0),new THREE.Matrix4().makeRotationY(k*1.2566),'#232427');for(let i=0;i<G.u.length;i+=2){G.u[i]=F.paint;G.u[i+1]=.5}}),1.95,RH-.35,2.0);
  parts.ring=new THREE.Mesh(new THREE.TorusGeometry(.17,.018,10,36),new THREE.MeshBasicMaterial({color:'#8f8a80'}));pos(parts.ring,3.4,1.12,3.78);I.add(parts.ring);
  const sc=(w,h,c)=>{const k=document.createElement('canvas');k.width=w;k.height=h;const t=new THREE.CanvasTexture(k);t.encoding=THREE.sRGBEncoding;const m=new THREE.Mesh(new THREE.PlaneGeometry(c[0],c[1]).rotateY(Math.PI),new THREE.MeshBasicMaterial({map:t,toneMapped:false}));I.add(m);return{k,t,m,c:k.getContext('2d')}};
  parts.tv=sc(320,184,[1.2,.68]);pos(parts.tv.m,2.3,1.305,3.714);parts.mon=sc(256,150,[.64,.37]);pos(parts.mon.m,.52,1.22,3.614);screen(0);
  parts.drops=new THREE.InstancedMesh(new THREE.BoxGeometry(.004,.15,.004),new THREE.MeshBasicMaterial({color:'#d5e9f5',transparent:true,opacity:.5,depthWrite:false}),80);parts.drops.frustumCulled=false;parts.drops.visible=false;I.add(parts.drops);
  // solar panels
  {const m=new THREE.MeshStandardMaterial({map:Look.tex(canvas(120,192,c=>{c.fillStyle='#0d1220';c.fillRect(0,0,120,192);for(let i=0;i<6;i++)for(let j=0;j<10;j++){c.fillStyle='#17213a';c.fillRect(i*20+1,j*19.2+1,18,17)}c.fillStyle='#aab4c455';for(let i=0;i<18;i++)c.fillRect(i*6.6+3,0,.7,192)})),vertexColors:true,roughness:.14,metalness:.55,envMapIntensity:1.4}),o=new THREE.Mesh(parts.pv.geo(),m);o.receiveShadow=true;scene.add(o)}
  gates(scene);
  const it=(n,x,z,r,k)=>{const[a,b]=W(x,z);items.push({n,x:a,z:b,r,k})};it('Sleep',3.05,1.3,.95,'bed');it('Use the laptop',1.35,2.95,.75,'desk');it('TV',2.35,3.1,.65,'tv');it('Ring light',3.9,3.3,.55,'ring');it('Change outfit',6.05,3.4,.8,'wear');it('Lights and fan',5.15,2.4,.45,'light');it('Shower',6.05,.75,.6,'shower');it('Toilet',4.85,1.05,.5,'loo');it('Go outside',5.2,4.25,.65,'out');
}
/* ---------- gates swing open as you come near ---------- */
const G=[];
function gates(scene){const m=Look.carMat(),leaf=w=>{const g=new Geo,q=(a,b,c,d,e,f,col,k)=>{const n=g.u.length;g.box((a+d)/2,b,(c+f)/2,d-a,e-b,f-c,col);for(let i=n;i<g.u.length;i+=2){g.u[i]=k;g.u[i+1]=.5}};q(0,.05,-.03,w,1.9,.03,'#191b1d',.125);for(let v=.12;v<w;v+=.17)q(v,.08,-.036,v+.012,1.86,.036,'#0b0c0d',.625);[.55,1,.4,.85,1.25,.5,.75,1.1].forEach((h,i)=>{const v=.2+i*.3;if(v<w-.1)q(v,.35+i*7%5*.12,-.05,v+.03,.35+i*7%5*.12+h,.05,'#b9a274',.875)});const o=new THREE.Mesh(g.geo(),m);o.castShadow=o.receiveShadow=true;scene.add(o);return o},y=KERB;
  const mk=(ax,az,bx,bz)=>{const w=Math.hypot(bx-ax,bz-az)/2-.04,a=Math.atan2(-(bz-az),bx-ax),l=leaf(w),r=leaf(w);l.position.set(X0+ax,y,Z0+az);r.position.set(X0+bx,y,Z0+bz);const s=[];const n=Math.max(1,Math.round(Math.abs(bz-az)/.8));for(let i=0;i<n;i++){const t0=i/n,t1=(i+1)/n,x0=X0+ax+(bx-ax)*t0,x1=X0+ax+(bx-ax)*t1,z0=Z0+az+(bz-az)*t0,z1=Z0+az+(bz-az)*t1;const q={x0:Math.min(x0,x1),x1:Math.max(x0,x1),z0:Math.min(z0,z1)-.05,z1:Math.max(z0,z1)+.05,h:2};cells[cellOf(q.x0,q.z0)].push(q);s.push(q)}G.push({l,r,a,s,o:0,x:X0+(ax+bx)/2,z:Z0+(az+bz)/2})};
  mk(12.94,19.3,17.68,19.3);mk(.62,15.2,5.6,19.4)}
/* ---------- screens ---------- */
const NEWS=['Egg tart prices climb again','Mystery driver fined at balai','Durian falls, nobody hurt','Traffic light finally turns green','Mamak runs out of kopi, panic'];
function screen(t){const{c,k,t:tx}=parts.tv;if(!tvOn){c.fillStyle='#050608';c.fillRect(0,0,320,184)}else{const s=(t/7|0)%3;const g=c.createLinearGradient(0,0,0,150);s===0?(g.addColorStop(0,'#173a63'),g.addColorStop(1,'#d98a5a')):s===1?(g.addColorStop(0,'#4d8f5a'),g.addColorStop(1,'#2d6b3a')):(g.addColorStop(0,'#5a1f3a'),g.addColorStop(1,'#d9654a'));c.fillStyle=g;c.fillRect(0,0,320,184);
    if(s===0){for(let i=0;i<14;i++){const h=30+(i*37%60);c.fillStyle='#121a28';c.fillRect(i*26-(t*9%26),150-h,20,h);c.fillStyle='#ffd27a';for(let j=0;j<h/9-1;j++)if((i+j)%3)c.fillRect(i*26-(t*9%26)+4+(j%2)*7,154-h+j*9,4,4)}}else if(s===1){c.strokeStyle='#fff9';c.lineWidth=2;c.strokeRect(20,16,280,120);c.beginPath();c.moveTo(160,16);c.lineTo(160,136);c.stroke();for(let i=0;i<10;i++){c.fillStyle=i%2?'#e33':'#fff';c.beginPath();c.arc(160+Math.sin(t*.7+i*2)*120,76+Math.cos(t*.9+i*1.3)*48,4,0,7);c.fill()}}else{c.fillStyle='#fff3cf';c.font='400 44px Bungee,Impact,sans-serif';c.textAlign='center';c.fillText('KOPI CLASH',160,84,290);c.textAlign='left'}
    c.fillStyle='#b3201c';c.fillRect(0,152,320,32);c.fillStyle='#fff';c.font='700 17px Barlow,sans-serif';const n=NEWS[(t/8|0)%5];c.fillText('LIVE   '+n,8+Math.max(0,60-(t%8)*60),174)}tx.needsUpdate=true;
  const m=parts.mon;m.c.fillStyle='#16324a';m.c.fillRect(0,0,256,150);m.c.fillStyle='#f3f1ec';m.c.font='400 26px Bungee,Impact,sans-serif';m.c.fillText('DT HQ',16,36);m.c.fillStyle='#ffb23e';for(let i=0;i<9;i++){const h=18+((i*29+7)%50);m.c.fillRect(18+i*25,132-h,15,h)}m.t.needsUpdate=true}
let sT=0;
/* ---------- each frame ---------- */
const o3=()=>o3.o||(o3.o=new THREE.Object3D);
function tick(dt,time,me,cars){for(const q of G){const near=Math.hypot(me.x-q.x,me.z-q.z)<9.5&&!me.in;q.o+=((near?1:0)-q.o)*Math.min(1,dt*3);const a=q.o*1.62;q.l.rotation.y=q.a+a;q.r.rotation.y=q.a+Math.PI-a;for(const s of q.s)s.off=q.o>.55}
  I.visible=me.in||Math.hypot(me.x-X0-11,me.z-Z0-3)<60;if(!me.in)return;
  const[lx,lz]=[me.x-X0-9.2,me.z-Z0-.2],ez=(o,k,v,s=5)=>o[k]+=(v-o[k])*Math.min(1,dt*s);
  ez(parts.slide.position,'z',Z0+.2+.32+(lx<1.3&&lz<2.3?.84:0));ez(parts.door.rotation,'y',Math.hypot(lx-4.4,lz-2)<1.25?1.5:0,4);ez(parts.lid.rotation,'x',lid?-1.65:0,4);
  fanA+=((lampsOn.value>.5?5:0)-fanA)*Math.min(1,dt*.8);parts.fan.rotation.y+=fanA*dt;parts.bulbM.color.setScalar(.12+lampsOn.value*.95);parts.ring.material.color.set(ring?'#fff1d6':'#8f8a80');
  if((sT-=dt)<0){sT=.1;if(tvOn||sT!==sT)screen(time)}
  parts.drops.visible=water>0;if(water>0){const o=o3(),[a,b]=W(6.07,.3);for(let i=0;i<80;i++){const f=(time*2.4+i*.137)%1;o.position.set(a+Math.sin(i*12.9)*.14*(1+f*.6),FY+2.12-f*2,b+Math.cos(i*7.7)*.12*(1+f*.6));o.updateMatrix();parts.drops.setMatrixAt(i,o.matrix)}parts.drops.instanceMatrix.needsUpdate=true}
}
return{block,interior,tick,items,box,W,get fy(){return FY},lamps(v){lampsOn.value=v===undefined?(lampsOn.value>.5?0:1):v;return lampsOn.value},lit:()=>lampsOn.value,tv(v){tvOn=v===undefined?!tvOn:v;screen(0);return tvOn},ring(){return ring=!ring},water(v){water=v},lid(v){lid=v},plot:()=>[X0,Z0]}})();
