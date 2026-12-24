// The city: layout, geometry, textures. Everything static is merged into a few meshes.
const P=64,N=6,HALF=192,ROAD=14,KERB=.18; // block pitch, blocks a side, half the map, road width
const PLAN=['TSCSTS','STSGSC','CSMSKT','SNSBST','TSASPS','SCSTSC'];
const TAU=Math.PI*2,clamp=(v,a,b)=>v<a?a:v>b?b:v,wrap=a=>{a%=TAU;return a>Math.PI?a-TAU:a<-Math.PI?a+TAU:a};
let seed=7;const R=(a=1,b)=>{seed=(seed*16807)%2147483647;const r=seed/2147483647;return b===undefined?r*a:a+r*(b-a)},pick=a=>a[R(a.length)|0];
const cen=i=>(i+.5)*P-HALF,line=i=>i*P-HALF;
const solids=[],cells=Array.from({length:N*N},()=>[]),ramps=[],spots={},pillars=[];
const cellOf=(x,z)=>clamp((x+HALF)/P|0,0,N-1)+clamp((z+HALF)/P|0,0,N-1)*N;
const solid=(x,z,w,d,h=99)=>{const s={x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,h};solids.push(s);cells[cellOf(x,z)].push(s)};
function ground(x,z){
  let y=0;const fx=((x+HALF)%P+P)%P,fz=((z+HALF)%P+P)%P;
  if(x>-HALF&&x<HALF&&z>-HALF&&z<HALF&&fx>ROAD/2&&fx<P-ROAD/2&&fz>ROAD/2&&fz<P-ROAD/2)y=KERB;
  for(const r of ramps){const dx=x-r.x,dz=z-r.z,l=dx*r.s+dz*r.c,s=dx*r.c-dz*r.s;if(Math.abs(l)<r.l/2&&Math.abs(s)<r.w/2)y=Math.max(y,(l/r.l+.5)*r.h+KERB)}
  return y}
const inside=(x,z,pad=0)=>cells[cellOf(x,z)].some(s=>x>s.x0-pad&&x<s.x1+pad&&z>s.z0-pad&&z<s.z1+pad);

class Geo{
  constructor(){this.p=[];this.n=[];this.c=[];this.u=[]}
  quad(a,b,c,d,col,uv=[0,0,1,1]){
    const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
    let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
    const k=tint(col);for(const v of[a,b,c,a,c,d]){this.p.push(...v);this.n.push(nx,ny,nz);this.c.push(k[0],k[1],k[2])}
    const[u0,v0,u1,v1]=uv;this.u.push(u0,v0,u1,v0,u1,v1,u0,v0,u1,v1,u0,v1)}
  hex(b,t,col,top){const q=(...a)=>this.quad(...a,col);this.quad(t[3],t[2],t[1],t[0],top||col);q(b[3],b[2],t[2],t[3]);q(b[1],b[0],t[0],t[1]);q(b[2],b[1],t[1],t[2]);q(b[0],b[3],t[3],t[0])}
  // tapered box standing on y; ry turns it
  tap(x,y,z,w,d,w1,d1,h,col,{ry=0,dz=0,dx=0,top}={}){const s=Math.sin(ry),c=Math.cos(ry),f=(px,py,pz)=>[x+px*c+pz*s,py,z-px*s+pz*c];
    const k=(w,d,y,oz,ox)=>[f(-w/2+ox,y,-d/2+oz),f(w/2+ox,y,-d/2+oz),f(w/2+ox,y,d/2+oz),f(-w/2+ox,y,d/2+oz)];this.hex(k(w,d,y,0,0),k(w1,d1,y+h,dz,dx),col,top)}
  box(x,y,z,w,h,d,col,o){this.tap(x,y,z,w,d,w,d,h,col,o)}
  flat(x,y,z,w,d,col){this.quad([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],col)}
  add(g,m,col){g=g.index?g.toNonIndexed():g;const v=new THREE.Vector3,nm=new THREE.Matrix3().getNormalMatrix(m),k=tint(col),P=g.attributes.position,NN=g.attributes.normal,U=g.attributes.uv;
    for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(m);this.p.push(v.x,v.y,v.z);v.fromBufferAttribute(NN,i).applyMatrix3(nm).normalize();this.n.push(v.x,v.y,v.z);this.c.push(k[0],k[1],k[2]);this.u.push(U?U.getX(i):0,U?U.getY(i):0)}}
  // walls with repeating windows; tile is metres per texture
  walls(x,y,z,w,h,d,col,tile=24){const o=(R(8)|0)/8,a=w/tile,b=d/tile,v=h/tile,X0=x-w/2,X1=x+w/2,Z0=z-d/2,Z1=z+d/2,Y=y+h;
    this.quad([X0,y,Z1],[X1,y,Z1],[X1,Y,Z1],[X0,Y,Z1],col,[o,0,o+a,v]);this.quad([X1,y,Z0],[X0,y,Z0],[X0,Y,Z0],[X1,Y,Z0],col,[o,0,o+a,v]);
    this.quad([X1,y,Z1],[X1,y,Z0],[X1,Y,Z0],[X1,Y,Z1],col,[o,0,o+b,v]);this.quad([X0,y,Z0],[X0,y,Z1],[X0,Y,Z1],[X0,Y,Z0],col,[o,0,o+b,v])}
  geo(){const g=new THREE.BufferGeometry,f=(n,a,s)=>g.setAttribute(n,new THREE.Float32BufferAttribute(a,s));f('position',this.p,3);f('normal',this.n,3);f('color',this.c,3);f('uv',this.u,2);return g}
}
const tints={};const tint=c=>tints[c]||(tints[c]=(c=>[(c>>16&255)/255,(c>>8&255)/255,(c&255)/255])(typeof c==='string'?parseInt(c.slice(1),16):c));
const canvas=(w,h,f)=>{const k=document.createElement('canvas');k.width=w;k.height=h;f(k.getContext('2d'),w,h);return k};
const tex=(k,rep)=>{const t=new THREE.CanvasTexture(k);t.anisotropy=4;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};

function windows(style){ // 8 x 8 windows; returns colour and light maps
  const lit=[];for(let i=0;i<64;i++)lit.push(R()<.36?pick(['#ffd98a','#ffc46b','#fff0c4','#a9e4e6']):0);
  const draw=glow=>canvas(256,256,(c,w)=>{c.fillStyle=glow?'#000':'#fff';c.fillRect(0,0,w,w);
    for(let i=0;i<64;i++){const x=i%8*32,y=(i>>3)*32,l=lit[i],[a,b,W,H]=style===0?[3,3,26,26]:style===1?[0,9,32,17]:[7,6,18,19];
      if(glow){if(!l)continue;c.fillStyle=l}else c.fillStyle=l||(style===0?'#5d7f92':'#54687a');c.fillRect(x+a,y+b,W,H);
      if(!glow){c.fillStyle='#ffffff30';c.fillRect(x+a,y+b,W,4);if(style===2){c.fillStyle='#d6d0c6';c.fillRect(x+3,y+26,26,5);c.fillStyle='#8b8f94';for(let q=5;q<29;q+=4)c.fillRect(x+q,y+21,1.5,6)}if(style===0){c.fillStyle='#ffffff55';c.fillRect(x+15,y+3,1.5,26)}}
      else{c.fillStyle='#0005';if(style===2)c.fillRect(x+3,y+21,26,10)}}});
  return{map:tex(draw(0),1),emissiveMap:tex(draw(1),1)}}
const SHOPS=[['KEDAI KOPI SENG','#f7d58b','#b3261e'],['RESTORAN MAJU','#8fd0c0','#0f6b46'],['KLINIK MESRA','#f2a7a0','#1d5fa8'],['DOBI 24 JAM','#a9cbe8','#c2185b'],['KEK & ROTI','#f6bd7e','#7a3b12'],['OPTIK CERAH','#d9c2e6','#c4501b'],['HARDWARE LIM','#cfe0a0','#8a1c1c'],['SALON DEVI','#f5e3c0','#7b1fa2']];
function shopfronts(glow){return canvas(2048,512,c=>{SHOPS.forEach(([name,wall,sign],i)=>{const x=i*256;c.save();c.translate(x,0);
  c.fillStyle=glow?'#000':wall;c.fillRect(0,0,256,512);
  if(!glow){c.fillStyle='#fff9';c.fillRect(0,0,256,18);c.fillRect(0,0,14,512);c.fillRect(242,0,14,512);c.fillRect(0,250,256,10);c.fillStyle='#0001';c.fillRect(14,18,228,14)}
  for(let k=0;k<3;k++){const a=30+k*70,on=(i*3+k)%4<2;if(glow&&!on)continue;
    c.fillStyle=on?'#ffd27a':'#41566a';c.beginPath();c.moveTo(a,226);c.lineTo(a,94);if(i%2)c.arc(a+28,94,28,Math.PI,0);else c.lineTo(a+56,70),c.lineTo(a+56,94);c.lineTo(a+56,226);c.fill();
    if(!glow){c.fillStyle=sign;c.globalAlpha=.75;c.fillRect(a-3,100,18,126);c.fillRect(a+41,100,18,126);c.globalAlpha=1;c.fillStyle='#0003';for(let q=106;q<224;q+=9){c.fillRect(a-3,q,18,3);c.fillRect(a+41,q,18,3)}c.fillStyle='#fffc';c.fillRect(a-5,226,66,7)}}
  c.fillStyle=glow?mix(sign):sign;c.fillRect(12,268,232,56);c.fillStyle=glow?'#fff3c8':'#fffbe8';c.font='400 34px Bungee,Impact,sans-serif';c.textAlign='center';c.textBaseline='middle';const w=c.measureText(name).width;c.save();c.translate(128,298);c.scale(Math.min(1,214/w),1);c.fillText(name,0,0);c.restore();
  const open=i%4!==2;if(open){const gr=c.createLinearGradient(0,330,0,512);gr.addColorStop(0,'#ffe3a0');gr.addColorStop(1,'#c9742e');c.fillStyle=gr;c.fillRect(20,334,216,178);c.fillStyle='#5b2a14';for(let q=0;q<5;q++)c.fillRect(30+q*42,400+q%2*20,28,112);c.fillStyle='#0004';c.fillRect(20,380,216,5)}
  else if(!glow){c.fillStyle='#a7adb3';c.fillRect(20,334,216,178);c.fillStyle='#0002';for(let q=338;q<512;q+=9)c.fillRect(20,q,216,3)}
  c.restore()})})}
const mix=h=>{const t=tint(h);return`rgb(${t.map(v=>v*150|0).join()})`};
const ADS=[['KOPI CLASH','Smack that egg tart','#f27f93','#fff8ee'],['SATAY DUEL','Slap it first','#ffb81c','#7a1810'],['TEH TARIK AIR','Pulled to new heights','#0f7a69','#ffe3a0'],['DURIAN DROP','Mind your head','#2f8d43','#fff3a0']];

function buildCity(scene,step){
  const C=new Geo,W=[new Geo,new Geo,new Geo],F=new Geo,L=new Geo,AD=new Geo,G=new Geo; // plain, windows x3, shopfronts, lights, adverts, ground
  const props=[],trees=[];
  const prop=(k,x,z,h=0)=>props.push({k,x,z,h,ox:x,oz:z,oh:h,y:ground(x,z),vx:0,vy:0,vz:0,a:0,wa:0,out:0});
  const tree=(x,z,s=1,hit=1)=>{trees.push([x,z,s,R(6)]);if(hit)solid(x,z,.9,.9)};
  const TONES=['#e8dcc8','#c9d6d8','#e2b9a0','#b9c7c0','#d8cdb8','#a9bcc8'];
  const tower=(x,z,w,d,h,st,hit=1)=>{const t=pick(TONES);if(hit){C.box(x,KERB,z,w+1.5,4.5,d+1.5,'#6d6660',{top:'#8f867c'});L.box(x,2.2,z,w+1.6,1.5,d+1.6,'#ffcf86');solid(x,z,w+1.5,d+1.5,h)}
    const y0=hit?4.7:0;W[st].walls(x,y0,z,w,h-y0,d,t);C.box(x,h,z,w+.8,1.1,d+.8,'#8a8078');C.box(x+w*.15,h+1,z,w*.4,3,d*.35,'#a59a8e');if(h>45){C.box(x-w*.2,h+1,z,.5,11,.5,'#77706a');L.box(x-w*.2,h+12,z,.9,.9,.9,'#ff3b30')}};
  const shoprow=(x,z,side,n)=>{const w=44/n,d=13;for(let i=0;i<n;i++){const k=R(8)|0,h=9.5+(k%3)*.8,cx=x-22+w*(i+.5),f=z+side*d/2,t=SHOPS[k][1],y=KERB,a=cx-w/2,b=cx+w/2,uv=[k/8+.001,0,(k+1)/8-.001,1];
      if(side>0)F.quad([a,y,f],[b,y,f],[b,y+h,f],[a,y+h,f],'#ffffff',uv);else F.quad([b,y,f],[a,y,f],[a,y+h,f],[b,y+h,f],'#ffffff',uv);
      const bz=z-side*d/2;C.box(cx,y,z-side*.1,w-.02,h-.05,d-.25,t);
      const r=y+h,q='#b5532f',q2='#94401f',m=r+2.6;C.quad([a,r,z+d/2+.5],[b,r,z+d/2+.5],[b,m,z],[a,m,z],q);C.quad([b,r,z-d/2-.5],[a,r,z-d/2-.5],[a,m,z],[b,m,z],q2);
      C.quad([b,r,z+d/2],[b,r,z-d/2],[b,m,z],[b,m,z],t);C.quad([a,r,z-d/2],[a,r,z+d/2],[a,m,z],[a,m,z],t);
      C.box(cx,y+h*.36,f+side*.9,w-.3,.16,1.8,pick(['#d2452f','#1d7f86','#e0a62e','#3a7d44']));C.box(cx+w*.3,y+h*.6,bz-side*.35,1,.8,.6,'#d5d9da');
      if(R()<.35)C.box(cx-1,m-1.2,z,1.6,1.8,1.6,'#3f6f8f')}
    solid(x,z,44,d,14)};
  const stall=(x,z,col)=>{C.box(x,KERB,z,3.4,1,1.7,'#8b5a34',{top:'#e7d3b1'});for(const s of[-1,1])C.box(x+s*1.6,KERB,z,.1,2.7,.1,'#ddd');C.tap(x,KERB+2.6,z,4.2,3,.4,.3,1.1,col);L.box(x,KERB+2.35,z,2.6,.14,.2,'#fff0b0');for(let i=0;i<5;i++)C.box(x-1.3+i*.65,KERB+1,z,.45,.28,.9,pick(['#e5312b','#f7a823','#63ad3b','#f6e27a','#b7469b']));solid(x,z,3.4,1.8,3)};
  const billboard=(x,y,z,w,h,i,face)=>{const s=face;C.box(x,y,z,w+.6,h+.6,.5,'#4a4440');for(const o of[-1,1])C.box(x+o*w*.3,y-3,z,.4,3.2,.4,'#4a4440');const f=z+s*.32,a=x-s*w/2,b=x+s*w/2;AD.quad([a,y+.3,f],[b,y+.3,f],[b,y+h+.3,f],[a,y+h+.3,f],'#ffffff',[0,1-(i+1)/4,1,1-i/4])};

  /* ground and roads */
  G.flat(0,-.06,0,1400,1400,'#6f7a58');G.flat(0,0,0,HALF*2+34,HALF*2+34,'#575460');
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=cen(i),z=cen(j),t=PLAN[j][i],s=P-ROAD,h=s/2;
    G.flat(x,KERB,z,s,s,'#b9aa9b');G.flat(x,KERB+.02,z,44,44,{P:'#6fa04a',A:'#6a6672',M:'#a88f7c',N:'#8f7f78',G:'#77727a',K:'#cdbfae'}[t]||'#a0958a');
    for(let k=0;k<20;k++){const a=-h+k*2.5,b=a+2.5,c=k%2?'#2c2a2e':'#efe9dc',T=KERB,i=h-.35; // black and white kerbs
      G.quad([x+a,0,z+h],[x+b,0,z+h],[x+b,T,z+h],[x+a,T,z+h],c);G.quad([x+b,0,z-h],[x+a,0,z-h],[x+a,T,z-h],[x+b,T,z-h],c);G.quad([x+h,0,z+b],[x+h,0,z+a],[x+h,T,z+a],[x+h,T,z+b],c);G.quad([x-h,0,z+a],[x-h,0,z+b],[x-h,T,z+b],[x-h,T,z+a],c);
      G.flat(x+a+1.25,T+.03,z+h-.2,2.5,.4,c);G.flat(x+a+1.25,T+.03,z-h+.2,2.5,.4,c);G.flat(x+h-.2,T+.03,z+a+1.25,.4,2.5,c);G.flat(x-h+.2,T+.03,z+a+1.25,.4,2.5,c)}
  }
  for(let i=0;i<=N;i++)for(let j=0;j<N;j++){const a=line(i),b=cen(j);
    for(let k=-3;k<=3;k++){G.flat(a,.04,b+k*6,.22,3,'#f3eddc');G.flat(b+k*6,.04,a,3,.22,'#f3eddc')}
    for(const e of[-1,1])for(let k=-3;k<=3;k++){G.flat(a+k*1.8,.04,b+e*22.6,.95,2.6,'#e9e2d2');G.flat(b+e*22.6,.04,a+k*1.8,2.6,.95,'#e9e2d2')}}
  step(.25);
  /* blocks */
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=cen(i),z=cen(j),t=PLAN[j][i];
    if(t==='S'){shoprow(x,z+15.5,1,6);shoprow(x,z-15.5,-1,6);for(let k=0;k<3;k++)prop('bin',x-14+k*14,z+R(-3,3));if(R()<.5)billboard(x+R(-8,8),14.6,z+15.5,13,5.5,(i+j)%4,1);else billboard(x+R(-8,8),14.6,z-15.5,13,5.5,(i*2+j)%4,-1)}
    if(t==='T'){for(const[a,b]of[[-11.5,-11.5],[11.5,-11.5],[-11.5,11.5],[11.5,11.5]])if(R()<.88)tower(x+a,z+b,R(13,17),R(13,17),R(26,72),R(2)|0);else{tree(x+a,z+b,1.3);tree(x+a+5,z+b+4)}}
    if(t==='C'){tower(x-12,z,14,34,R(38,58),2);tower(x+13,z-11,16,14,R(34,50),2);C.box(x+12,KERB,z+11,16,.3,12,'#e9dfce');G.flat(x+12,KERB+.34,z+11,13,9,'#39b6c4');solid(x+12,z+11,16,12,1);tree(x+2,z+19);tree(x+20,z+20)}
    if(t==='M'){spots.mamak={x:x-2,z:z+9};C.box(x,KERB+4.2,z-12,38,.5,15,'#c2392b');C.tap(x,KERB+4.7,z-12,38,15,30,4,2.4,'#d8523c');for(const a of[-18,-6,6,18])for(const b of[-18.5,-5.5])C.box(x+a,KERB,z+b,.5,4.3,.5,'#f3ead8');
      C.box(x,KERB,z-18,36,1.2,1.6,'#c9d2d4',{top:'#eef2f2'});C.box(x,KERB,z-19.3,38,4.2,.4,'#2f8f82');solid(x,z-18.6,38,2.6,8);L.box(x,KERB+4,z-9,34,.12,.3,'#eaffff');L.box(x,KERB+4,z-15,34,.12,.3,'#eaffff');
      F.quad([x-9,KERB+4.7,z-4.4],[x+9,KERB+4.7,z-4.4],[x+9,KERB+7.4,z-4.4],[x-9,KERB+7.4,z-4.4],'#ffffff',[1/8+.006,.365,2/8-.006,.478]);
      for(const a of[-15,-9,9,15])for(const b of[-13,-7,0]){C.box(x+a,KERB+.72,z+b,1.3,.08,1.3,'#f4f0e6');C.box(x+a,KERB,z+b,.14,.75,.14,'#999');for(const[q,w]of[[1.1,0],[-1.1,0],[0,1.1],[0,-1.1]])prop('stool',x+a+q,z+b+w)}
      tree(x-19,z+19,1.2);tree(x+20,z+9,1.1)}
    if(t==='N'){spots.market={x,z:z-1};const cs=['#e5312b','#ffb23e','#1d8f83','#e86a9a','#3b6fb5'];for(let r=0;r<4;r++)for(let k=0;k<8;k++)if(!(k===3||k===4)||r%3)stall(x-19+k*5.4,z-17+r*11.4,cs[(k+r)%5]);
      for(let r=0;r<3;r++)for(let k=0;k<21;k++)L.box(x-20+k*2,5.2-Math.sin((k%7)/7*Math.PI)*.9,z-11.4+r*11.4,.24,.24,.24,pick(['#fff0b0','#ffb0a0','#b0f0ff']));for(let r=0;r<3;r++)for(const a of[-20,0,20])C.box(x+a,KERB,z-11.4+r*11.4,.16,5.4,.16,'#776');for(let k=0;k<9;k++)prop('stool',x+R(-20,20),z+R(-20,20))}
    if(t==='K'){spots.twin={x,z:z+19};const oct=new THREE.CylinderGeometry(1,1,1,12,1,true);
      for(const s of[-1,1]){let y=KERB,r=7.6;for(const[h,k]of[[46,1],[20,.87],[13,.7],[8,.5]]){const rr=r*k,m=new THREE.Matrix4().compose(new THREE.Vector3(x+s*11,y+h/2,z-3),new THREE.Quaternion,new THREE.Vector3(rr,h,rr)),g=oct.clone(),u=g.attributes.uv;for(let q=0;q<u.count;q++)u.setXY(q,u.getX(q)*rr*TAU/24,u.getY(q)*h/24);W[1].add(g,m,'#dff0f2');y+=h;C.add(new THREE.CylinderGeometry(rr*1.05,rr*1.05,.9,12),new THREE.Matrix4().makeTranslation(x+s*11,y,z-3),'#e8eef0');L.add(new THREE.CylinderGeometry(rr*.98,rr*.98,.5,12),new THREE.Matrix4().makeTranslation(x+s*11,y+.7,z-3),'#fff2c4')}
        C.add(new THREE.CylinderGeometry(.15,1.6,17,8),new THREE.Matrix4().makeTranslation(x+s*11,y+8.5,z-3),'#f2f6f7');L.add(new THREE.SphereGeometry(.8,8,6),new THREE.Matrix4().makeTranslation(x+s*11,y+17,z-3),'#ffffff');solid(x+s*11,z-3,14,14)}
      C.box(x,37,z-3,9,3,3,'#cfdcdf');L.box(x,38,z-3,9,.9,3.05,'#fff2c4');C.add(new THREE.CylinderGeometry(6,6,.6,24),new THREE.Matrix4().makeTranslation(x,KERB+.3,z+14),'#efe6d6');L.add(new THREE.CylinderGeometry(5.4,5.4,.1,24),new THREE.Matrix4().makeTranslation(x,KERB+.62,z+14),'#49b9c9');solid(x,z+14,10,10,1);for(const a of[-19,19])for(const b of[8,17])tree(x+a,z+b,1.1)}
    if(t==='G'){spots.shop={x:x+11,z:z-1};C.box(x-10,KERB+4.8,z+6,18,1,15,'#f4f0e6');L.box(x-10,KERB+5.1,z+6,18.1,.45,15.1,'#ff8a2b');L.flat(x-10,KERB+4.78,z+6,1,1,'#fff');for(const a of[-6,6]){C.box(x-10+a,KERB,z+6,.6,4.9,.6,'#ddd');C.box(x-10+a,KERB,z+3,1.1,1.8,.8,'#e5312b');solid(x-10+a,z+4.5,1.2,4,3)}
      C.box(x,KERB,z-16,42,6.5,11,'#d9d2c2');solid(x,z-16,42,11,8);C.box(x+11,KERB,z-10.4,9,4.6,.3,'#2b2a30');L.box(x+11,KERB+4.9,z-10.3,12,1.1,.3,'#ffb23e');C.box(x-10,KERB,z-10.4,16,3,.3,'#8fc3cf');for(let k=0;k<5;k++)prop('cone',x+3+k*4,z+17)}
    if(t==='B'){spots.balai={x,z:z+15};C.box(x,KERB,z-6,34,8,20,'#eef0ee');W[1].walls(x,KERB+.2,z-6,34.1,7.6,20.1,'#eef0ee');C.box(x,8.2,z-6,35.5,.9,21.5,'#1f4fa3');solid(x,z-6,34,20,10);L.box(x,6.2,z+4.3,12,1.6,.3,'#2b7cff');C.box(x-19,KERB,z+18,.2,11,.2,'#ddd');for(let k=0;k<6;k++)prop('cone',x-12+k*5,z+20)}
    if(t==='A'){spots.park={x:x-14,z:z+14};for(let k=0;k<8;k++)for(const b of[-19,19])G.flat(x-20+k*5.6,KERB+.05,z+b,.18,5,'#efe9dc');
      for(const[a,b,ry,l,h]of[[0,-4,0,12,2.6],[12,8,Math.PI/2,10,2.1],[-13,-6,Math.PI,10,2.1]]){ramps.push({x:x+a,z:z+b,s:Math.sin(ry),c:Math.cos(ry),l,w:6,h});const s=Math.sin(ry),c=Math.cos(ry),f=(p,y,q)=>[x+a+p*c+q*s,KERB+y,z+b-p*s+q*c];
        C.quad(f(-3,0,-l/2),f(-3,h,l/2),f(3,h,l/2),f(3,0,-l/2),'#e8a02e');C.quad(f(-3,0,l/2),f(3,0,l/2),f(3,h,l/2),f(-3,h,l/2),'#8a5a1c');C.quad(f(3,0,l/2),f(3,0,-l/2),f(3,0,-l/2),f(3,h,l/2),'#b5741c');C.quad(f(-3,0,-l/2),f(-3,0,l/2),f(-3,h,l/2),f(-3,0,-l/2),'#b5741c')}
      for(let k=0;k<10;k++)prop('cone',x+R(-20,20),z+R(10,18))}
    if(t==='P'){spots.green={x:x+14,z:z+15};C.add(new THREE.CylinderGeometry(1.9,3.4,62,12),new THREE.Matrix4().makeTranslation(x-6,31,z-6),'#e9e1d2');C.add(new THREE.CylinderGeometry(8,3,7,16),new THREE.Matrix4().makeTranslation(x-6,64,z-6),'#d8cfc0');L.add(new THREE.CylinderGeometry(8.1,8.1,1.6,16),new THREE.Matrix4().makeTranslation(x-6,68,z-6),'#ff9ec0');C.add(new THREE.CylinderGeometry(3,7.6,5,16),new THREE.Matrix4().makeTranslation(x-6,71.4,z-6),'#e9e1d2');C.add(new THREE.CylinderGeometry(.15,.8,18,8),new THREE.Matrix4().makeTranslation(x-6,82,z-6),'#f2ede2');L.box(x-6,91,z-6,1,1,1,'#ff3b30');solid(x-6,z-6,6.4,6.4);
      L.add(new THREE.CylinderGeometry(8,8,.05,24),new THREE.Matrix4().makeTranslation(x+11,KERB+.05,z-10),'#4bb3bd');for(let k=0;k<15;k++){const a=x+R(-21,21),b=z+R(-21,21);if(Math.hypot(a-x+6,b-z+6)>8&&Math.hypot(a-x-11,b-z+10)>10&&Math.hypot(a-x-14,b-z-15)>7)tree(a,b,R(.9,1.6))}}
    // street lamps on the kerb
    for(const[a,b,h]of[[-12,23.6,0],[12,23.6,0],[-12,-23.6,Math.PI],[12,-23.6,Math.PI],[23.6,-12,Math.PI/2],[23.6,12,Math.PI/2],[-23.6,-12,-Math.PI/2],[-23.6,12,-Math.PI/2]])if((i+j+a+b|0)%2)prop('lamp',x+a,z+b,h);
  }
  step(.5);
  /* elevated line over the middle road */
  C.box(0,9.2,0,860,1.1,4.6,'#c9beb0');for(const s of[-1,1])C.box(0,10.3,s*2.2,860,.9,.25,'#ded4c6');for(let x=-HALF+16;x<HALF;x+=32){C.box(x,0,0,1.3,9.3,1.3,'#b9aea1');C.tap(x,7.6,0,1.3,1.3,1.6,4.6,1.7,'#b9aea1');pillars.push({x0:x-.7,x1:x+.7,z0:-.7,z1:.7,h:9})}
  /* edge of the district */
  const E=HALF+12;for(let k=-E;k<E;k+=6)for(const s of[-1,1]){const c=(k/6|0)%2?'#e5312b':'#f3ede0';C.box(k+3,0,s*E,6,1,.6,c);C.box(s*E,0,k+3,.6,1,6,c)}
  for(let k=0;k<74;k++){const s=k%4,a=R(-270,270),o=R(HALF+36,HALF+130),x=s<2?a:(s-2.5)*2*o,z=s<2?(s-.5)*2*o:a;if(Math.abs(z)<16)continue;tower(x,z,R(16,30),R(16,30),R(18,95),R(3)|0,0)}
  for(let k=0;k<150;k++){const s=k%4,a=R(-215,215),o=HALF+R(16,30),x=s<2?a:(s-2.5)*2*o,z=s<2?(s-.5)*2*o:a;if(Math.abs(z)>5)tree(x,z,R(1,1.9),0)}
  step(.65);
  const adk=glow=>canvas(512,1024,c=>ADS.forEach(([a,b,bg,fg],i)=>{c.fillStyle=glow?mix(bg):bg;c.fillRect(0,i*256,512,256);c.fillStyle='#ffffff22';c.beginPath();c.arc(430,i*256+210,150,0,7);c.fill();c.fillStyle=fg;c.font='400 64px Bungee,Impact,sans-serif';c.fillText(a,28,i*256+128,456);c.font='700 38px Barlow,sans-serif';c.fillText(b,32,i*256+188)}));
  const lam=o=>new THREE.MeshLambertMaterial({vertexColors:true,...o}),glow=(m,e,v=.8)=>lam({map:m,emissiveMap:e,emissive:0xffffff,emissiveIntensity:v});
  const mats=[0,1,2].map(i=>{const t=windows(i);return glow(t.map,t.emissiveMap)});
  const put=(g,m,cast=true)=>{const o=new THREE.Mesh(g.geo(),m);o.castShadow=cast;o.receiveShadow=true;o.matrixAutoUpdate=false;scene.add(o);return o};
  put(G,lam(),false);put(C,lam());W.forEach((g,i)=>put(g,mats[i]));put(F,glow(tex(shopfronts(0)),tex(shopfronts(1)),.75));put(AD,glow(tex(adk(0)),tex(adk(1)),.7),false);
  const lo=put(L,new THREE.MeshBasicMaterial({vertexColors:true}),false);lo.receiveShadow=false;
  /* trees */
  const tg=new Geo;tg.tap(0,0,0,.6,.6,.35,.35,3.2,'#7a5233');for(const[x,y,z,r,c]of[[0,4.4,0,2.3,'#3f8a45'],[1.4,3.8,.5,1.6,'#357a3e'],[-1.3,3.9,-.5,1.7,'#4a9a4c'],[.2,5.6,-.3,1.5,'#5aab52']])tg.add(new THREE.IcosahedronGeometry(r,0),new THREE.Matrix4().makeTranslation(x,y,z),c);
  const tm=new THREE.InstancedMesh(tg.geo(),lam(),trees.length),o=new THREE.Object3D;trees.forEach(([x,z,s,r],i)=>{o.position.set(x,ground(x,z),z);o.rotation.y=r;o.scale.setScalar(s);o.updateMatrix();tm.setMatrixAt(i,o.matrix)});tm.castShadow=tm.receiveShadow=true;tm.frustumCulled=false;scene.add(tm);
  /* loose things you can knock over */
  const K={stool:new Geo,cone:new Geo,bin:new Geo,lamp:new Geo};
  K.stool.box(0,.42,0,.46,.07,.46,'#e5312b');for(const a of[-1,1])for(const b of[-1,1])K.stool.tap(a*.17,0,b*.17,.08,.08,.07,.07,.43,'#c4211c');
  K.cone.box(0,0,0,.6,.06,.6,'#d9541a');K.cone.tap(0,.06,0,.42,.42,.2,.2,.42,'#ff6a1f');K.cone.tap(0,.48,0,.2,.2,.13,.13,.16,'#ffffff');K.cone.tap(0,.64,0,.13,.13,.05,.05,.2,'#ff6a1f');
  K.bin.tap(0,0,0,.6,.6,.75,.75,1.05,'#2f7d4a');K.bin.box(0,1.05,0,.82,.12,.82,'#1f5a34');
  K.lamp.tap(0,0,0,.26,.26,.16,.16,6.4,'#4c5358');K.lamp.box(0,6.3,.9,.12,.12,2,'#4c5358');K.lamp.box(0,6.16,1.8,.36,.14,.9,'#fff3c4');
  const sets={};for(const k in K){const list=props.filter(p=>p.k===k),m=new THREE.InstancedMesh(K[k].geo(),lam(k==='lamp'?{emissive:0x332a18}:{}),list.length);m.frustumCulled=false;scene.add(m);sets[k]={list,m};list.forEach((p,i)=>p.i=i)}
  step(.8);return{props,sets}}
