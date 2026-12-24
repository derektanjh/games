// Play: vehicles, traffic, police, people, missions, camera, sound, screen.
{
const $=i=>document.getElementById(i),q=s=>document.querySelector(s),rnd=(a,b)=>a+Math.random()*(b-a),rpick=a=>a[Math.random()*a.length|0];
const touch=matchMedia('(pointer:coarse)').matches,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let save={cash:0,done:{},tarts:[],eng:0,col:'#e5312b',mute:false,music:true,best:0};try{save={...save,...JSON.parse(localStorage.getItem('klnights')||'{}')}}catch{}
const keep=()=>{try{localStorage.setItem('klnights',JSON.stringify(save))}catch{}};
const DIR=[[1,0],[0,1],[-1,0],[0,-1]];
let her=null,cine=null,tod='dusk',sun,hemi,emis=[],lampG,poolG,carG,sigM,sigP='',lite=0,T,scene,cam,ren,city,cars=[],peds=[],me,ride=null,heat=0,hide=0,bust=0,job=null,marks=[],tarts=[],time=0,cy=0,cp=0,mode='load',near=null,camP,lookP,shakeT=0,offer=null,dead=0;

/* ---------- vehicles ---------- */
const KIND={
 hatch:{n:'Kura 1.3',L:3.9,W:1.75,max:29,a:12,grip:7},sport:{n:'Halilintar GT',L:4.49,W:1.92,max:43,a:19,grip:7.5},taxi:{n:'Teksi',L:4.58,W:1.82,max:30,a:12,grip:7},
 ev:{n:'Electric sedan',L:4.75,W:1.9,max:42,a:21,grip:8},van:{n:'Tongkang Van',L:4.9,W:2,max:25,a:9,grip:6},bike:{n:'Kapcai 125',L:2,W:.7,max:35,a:17,grip:8.5},police:{n:'Police car',L:4.6,W:1.9,max:31,a:15,grip:8},tow:{n:'Tow truck',L:5.8,W:2.2,max:36,a:15,grip:7}};
const PAINT=['#b8201b','#d99a1c','#1c6b66','#2a5593','#dcdad2','#26282d','#8b9198','#5a1f2b'];
const geos={};
const shape=(k,col)=>geos[k+col]||(geos[k+col]=k==='bike'?Look.bikeBody(KIND.bike,col,Geo):CARS[k]?Look.fleetBody(k,col):Look.carBody(k,KIND[k],col,Geo));
// far away, a plain stand-in is enough
const far0={},plain=(k,c)=>far0[k+c]||(far0[k+c]=Look.carBody(k,KIND[k],c,Geo));
function detail(v){if(!CARS[v.k])return;const f=Math.hypot(v.x-cam.position.x,v.z-cam.position.z)>(v.fr?70:78)?1:0;if(f!==v.fr){v.fr=f;const[a,b]=f?plain(v.k,v.col):shape(v.k,v.col);v.bm.geometry=a;v.lm.geometry=b}}
let bodyM,lightM,redM,bluM,whM,whS,whA,shM,beM,sirG;
function spawn(k,x,z,h,ai=null,col){
  const K=KIND[k],c=col||(k==='ev'?'#5a5e65':k==='taxi'?'#d9a40f':k==='police'?'#e6e9ea':k==='tow'?'#c9560f':rpick(PAINT)),[a,b]=shape(k,c),g=new THREE.Group;g.rotation.order='YXZ';
  const bm=new THREE.Mesh(a,bodyM),lm=new THREE.Mesh(b,lightM);g.add(bm,lm);bm.castShadow=bm.receiveShadow=true;
  const v={k,K,col:c,g,bm,lm,fr:0,x,z,y:ground(x,z),h,vx:0,vz:0,vy:0,w:0,vf:0,vl:0,thr:0,st:0,hb:0,hp:100,ai,spin:0,sv:0,pit:0,rol:0,air:0,stuck:0,rev:0,blk:0,ign:0};
  if(k==='police'||k==='tow'){v.sir=[-1,1].map(s=>{const m=new THREE.Mesh(sirG,redM);m.position.set(s*.3,k==='tow'?2.08:CARS.police.roof+.085,k==='tow'?1.05:-.35);g.add(m);return m})}
  scene.add(g);cars.push(v);pose(v);return v}
const kill=v=>{scene.remove(v.g);cars.splice(cars.indexOf(v),1)};
const pose=v=>{v.g.position.set(v.x,v.y,v.z);v.g.rotation.set(v.pit,v.h,v.rol)};
function boxHit(o,r,list){let n=null;for(const s of list){if(o.y>s.h||s.off)continue;const px=clamp(o.x,s.x0,s.x1),pz=clamp(o.z,s.z0,s.z1);let dx=o.x-px,dz=o.z-pz,d=Math.hypot(dx,dz);
  if(d>=r)continue;if(d<.001){const a=[o.x-s.x0,s.x1-o.x,o.z-s.z0,s.z1-o.z],m=Math.min(...a),i=a.indexOf(m);dx=[-1,1,0,0][i];dz=[0,0,-1,1][i];o.x+=dx*(m+r);o.z+=dz*(m+r)}else{dx/=d;dz/=d;o.x+=dx*(r-d);o.z+=dz*(r-d)}n=[dx,dz]}return n}
function step(v,dt){
  const K=v.K,max=K.max*(v===ride&&v.own?1+save.eng*.09:1)*(v.boost||1),acc=K.a*(v===ride&&v.own?1+save.eng*.16:1);
  let s=Math.sin(v.h),c=Math.cos(v.h);v.vf=v.vx*s+v.vz*c;v.vl=-v.vx*c+v.vz*s;
  if(!v.air){
    const t=v.hp<=0?0:v.thr;if(t>0)v.vf+=t*acc*Math.max(0,1-v.vf/max)*dt;else if(t<0)v.vf=v.vf>.6?Math.max(0,v.vf+t*30*dt):Math.max(-9,v.vf+t*9*dt);
    v.vf*=1-(t?.12:.7)*dt;if(v.hb)v.vf*=1-.75*dt;
    v.sv+=(v.st-v.sv)*Math.min(1,dt*9);const sp=Math.abs(v.vf);
    const turn=v.sv*Math.min(sp/7,1)*Math.sign(v.vf)*(2.5-1.15*Math.min(sp/43,1))*(v.hb?1.4:1);v.h=wrap(v.h-turn*dt+v.w*dt);v.w*=Math.exp(-4*dt);
    const S=Math.sin(v.h),C=Math.cos(v.h),wx=v.vf*s-v.vl*c,wz=v.vf*c+v.vl*s;v.vf=wx*S+wz*C;v.vl=(-wx*C+wz*S)*Math.exp(-(v.hb?1.5:K.grip)*dt);v.vx=v.vf*S-v.vl*C;v.vz=v.vf*C+v.vl*S;
    v.rol+=((K===KIND.bike?turn*.3:-turn*sp*.0016)-v.rol)*Math.min(1,dt*7);
  }
  v.x+=v.vx*dt;v.z+=v.vz*dt;v.spin+=v.vf*dt/.33;
  const gy=ground(v.x,v.z),f=K.L*.36,gf=ground(v.x+s*f,v.z+c*f),gb=ground(v.x-s*f,v.z-c*f),was=v.y;
  if(v.air||v.y>gy+.35){v.air+=dt;v.vy-=21*dt;v.y+=v.vy*dt;v.pit+=.25*dt;if(v.y<=gy){const big=v.air;v.y=gy;v.air=0;if(v.vy<-5&&v===ride){thud(.5);shakeT=.4}v.vy=0;if(v===ride&&big>.55)gain(Math.round(big*60),'Big jump')}}
  else{const n=v.y+(gy-v.y)*Math.min(1,dt*16);v.vy=(n-was)/dt;if(gy>was+.02)v.vy=Math.max(v.vy,(gy-was)/dt*.8);v.y=Math.max(n,gy-.05);v.vy=clamp(v.vy,-3,11);v.pit+=(Math.atan2(gb-gf,f*2)-v.thr*.018-v.pit)*Math.min(1,dt*9)}
  const E=HALF+10;for(const[a,b]of[['x','vx'],['z','vz']])if(Math.abs(v[a])>E){v[a]=clamp(v[a],-E,E);if(Math.abs(v[b])>4)crash(v,Math.abs(v[b])*.5);v[b]*=-.3}
  const r=K.W*.52,off=K.L/2-r*.95,list=cells[cellOf(v.x,v.z)].concat(Math.abs(v.z)<4?pillars:[]);
  for(const e of k2(v)){const o={x:v.x+Math.sin(v.h)*off*e,z:v.z+Math.cos(v.h)*off*e,y:v.y},ox=o.x,oz=o.z,n=boxHit(o,r,list);if(!n)continue;v.x+=o.x-ox;v.z+=o.z-oz;const vn=v.vx*n[0]+v.vz*n[1];
    if(vn<0){v.vx-=1.25*vn*n[0];v.vz-=1.25*vn*n[1];const side=n[0]*Math.cos(v.h)-n[1]*Math.sin(v.h);v.w+=clamp(side*e*-vn*.09,-2,2);if(vn<-4)crash(v,-vn)}}
}
const k2=v=>v.K.L<3?[0]:[1,-1];
function crash(v,f,by){v.hp=Math.max(v===ride?0:20,v.hp-Math.max(0,f-5)*(v===ride?.95:.5));if(v===ride||by===ride){thud(clamp(f/22,.12,1));shakeT=Math.max(shakeT,clamp(f/28,0,.7));sparks(v.x+Math.sin(v.h),v.y+.7,v.z+Math.cos(v.h),Math.min(14,f|0));if(f>9)buzz(25)}
  if(v===ride){if(job?.crash)job.crash(f);if(v.hp<=0&&!v.spoilt){v.spoilt=1;big('Engine’s gone','Hop out and find another ride')}}}
function carHits(){for(let i=0;i<cars.length;i++)for(let j=i+1;j<cars.length;j++){const a=cars[i],b=cars[j],dx=b.x-a.x,dz=b.z-a.z;if(dx*dx+dz*dz>40||Math.abs(a.y-b.y)>1.6)continue;
  for(const e of k2(a))for(const f of k2(b)){const ra=a.K.W*.54,rb=b.K.W*.54,oa=(a.K.L/2-ra)*e,ob=(b.K.L/2-rb)*f,ax=Math.sin(a.h)*oa,az=Math.cos(a.h)*oa,bx=Math.sin(b.h)*ob,bz=Math.cos(b.h)*ob;
    let nx=b.x+bx-a.x-ax,nz=b.z+bz-a.z-az;const d=Math.hypot(nx,nz)||.01,o=ra+rb-d;if(o<=0)continue;nx/=d;nz/=d;const ma=a.K.L,mb=b.K.L,pa=a.ai==='parked'&&!a.hit?.3:mb/(ma+mb);a.x-=nx*o*pa;a.z-=nz*o*pa;b.x+=nx*o*(1-pa);b.z+=nz*o*(1-pa);
    const rv=(b.vx-a.vx)*nx+(b.vz-a.vz)*nz;if(rv>=0)continue;const J=-1.3*rv/(1/ma+1/mb);a.vx-=J/ma*nx;a.vz-=J/ma*nz;b.vx+=J/mb*nx;b.vz+=J/mb*nz;
    a.w+=clamp((ax*nz-az*nx)*J*.012,-2.5,2.5);b.w-=clamp((bx*nz-bz*nx)*J*.012,-2.5,2.5);const s=-rv;
    if(s>4){crash(a,s*.8,b);crash(b,s*.8,a);const o2=a===ride?b:b===ride?a:null;if(o2&&s>6&&o2.ai==='traffic'){if(!o2.mad||time-o2.mad>5){o2.mad=time;wanted(.4);bub(o2,rpick(['Oi!','My bumper!','Hello?!','Aiyo!']))}}if(o2?.ai==='police'&&s>7)wanted(.25);if(o2)o2.hit=1}}}}
/* driving helpers */
const node=(x,z)=>[clamp(Math.round((x+HALF)/P),0,N),clamp(Math.round((z+HALF)/P),0,N)];
function aim(v,x,z,lim=99){const d=wrap(Math.atan2(x-v.x,z-v.z)-v.h);v.st=clamp(-d*1.9,-1,1);v.hb=0;if(Math.abs(d)>.7)lim=Math.min(lim,9);else if(Math.abs(d)>.3)lim=Math.min(lim,19);v.thr=v.vf>lim+1.5?-.8:v.vf>lim?0:1;return d}
function unstick(v,dt){if(v.rev>0){v.rev-=dt;v.thr=-1;v.st=-v.st;v.wp=null;return}if(Math.abs(v.vf)<1.2&&v.thr>0)v.stuck+=dt;else v.stuck=0;if(v.stuck>1.1){v.stuck=0;v.rev=1}}
function chase(v,x,z,lim,dt){
  const d=Math.hypot(x-v.x,z-v.z),i=Math.round((v.x+HALF)/P),j=Math.round((v.z+HALF)/P),ox=v.x-line(i),oz=v.z-line(j),same=(Math.abs(ox)<7&&Math.abs(x-line(i))<7)||(Math.abs(oz)<7&&Math.abs(z-line(j))<7);
  if(d<24||same){v.wp=null;aim(v,x,z,lim)}
  else{if(!v.wp||Math.hypot(v.wp[0]-v.x,v.wp[1]-v.z)<9){const on=Math.abs(ox)<8&&Math.abs(oz)<8;let n=[i,j];if(on||v.wp){let b=1e9;for(const[a,c]of DIR){const p=i+a,r=j+c;if(p<0||r<0||p>N||r>N)continue;const s=Math.abs(line(p)-x)+Math.abs(line(r)-z)+(v.last===p+','+r?30:0);if(s<b){b=s;n=[p,r]}}}
      else if(Math.abs(ox)<8||Math.abs(oz)<8){} v.last=i+','+j;v.wp=[line(n[0]),line(n[1])]}
    aim(v,v.wp[0],v.wp[1],lim);const nd=Math.hypot(v.wp[0]-v.x,v.wp[1]-v.z);if(nd<26&&v.vf>17&&!same)v.thr=Math.min(v.thr,-.35)}
  // stay off the train pillars
  if(Math.abs(v.z)<2.4&&Math.abs(Math.sin(v.h))>.6&&v.vf>3)v.st+=(v.z>=0?-1:1)*Math.sign(Math.sin(v.h))*-.35;
  unstick(v,dt)}
function traffic(v,dt){
  if(!v.path){v.path=[];const[i,j]=v.n,d=DIR[v.d],L=[d[1]*3.5,-d[0]*3.5];v.path.push([line(i)-d[0]*10+L[0],line(j)-d[1]*10+L[1]])}
  let[wx,wz]=v.path[0];if(Math.hypot(wx-v.x,wz-v.z)<3.6){v.path.shift();if(!v.path.length){
    if(v.turned){v.turned=0;const d=DIR[v.d];v.n=[v.n[0]+d[0],v.n[1]+d[1]];v.path=null}
    else{const[i,j]=v.n,o=[0,1,3].map(k=>(v.d+k)%4).filter(k=>{const a=i+DIR[k][0],b=j+DIR[k][1];return a>=0&&b>=0&&a<=N&&b<=N});v.d=o.length?rpick(o):(v.d+2)%4;const d=DIR[v.d];v.path.push([line(i)+d[0]*10+d[1]*3.5,line(j)+d[1]*10-d[0]*3.5]);v.turned=1}}
    if(!v.path)return}
  let lim=v.turned?7:11.5;const s=Math.sin(v.h),c=Math.cos(v.h);let blk=null;v.ign-=dt;
  if(v.ign<=0){for(const o of cars)if(o!==v){const dx=o.x-v.x,dz=o.z-v.z,f=dx*s+dz*c,l=Math.abs(-dx*c+dz*s);if(f>1&&f<5.5+v.vf*.75&&l<1.9){blk=o;break}}
    if(!blk&&!ride){const dx=me.x-v.x,dz=me.z-v.z,f=dx*s+dz*c;if(f>1&&f<9&&Math.abs(-dx*c+dz*s)<1.7)blk=me}}
  const nd=v.n,red=!v.turned&&nd[0]>0&&nd[1]>0&&nd[0]<N&&nd[1]<N&&signal(v.d%2?0:1)!==0,wd=Math.hypot(wx-v.x,wz-v.z);if(red&&wd<26&&wd>4)lim=Math.min(lim,Math.max(0,(wd-5)*.8));
  aim(v,wx,wz,lim);if(red&&lim<1){v.thr=v.vf>.25?-.7:0;v.stuck=v.stuck2=v.blk=0;return}if(blk){v.thr=v.vf>.5?-1:0;v.blk+=dt;if(v.blk>3.5){v.ign=2.5;v.blk=0;if(blk===ride||blk===me)honk(v)}}else v.blk=0;
  if(v.thr>0)unstick(v,dt);
  if(v.stuck2===undefined)v.stuck2=0;v.stuck2=Math.hypot(wx-v.x,wz-v.z)>75||Math.abs(v.vf)<.4?v.stuck2+dt:0;
  if(v.stuck2>14&&far(v,55)){toRoad(v)}}
// 0 go, 1 amber, 2 stop; the two directions take turns
const signal=x=>{const p=(time+(x?0:9))%18;return p<7?0:p<8.4?1:2};
const far=(v,d)=>Math.hypot(v.x-me.x,v.z-me.z)>d;
function toRoad(v){for(let t=0;t<30;t++){const i=rnd(0,N+1)|0,j=rnd(0,N+1)|0,k=rnd(0,4)|0,d=DIR[k],a=i-d[0],b=j-d[1];if(a<0||b<0||a>N||b>N)continue;const f=rnd(.25,.75),x=line(a)+d[0]*P*f+d[1]*3.5,z=line(b)+d[1]*P*f-d[0]*3.5;if(Math.hypot(x-me.x,z-me.z)<60||cars.some(o=>o!==v&&Math.hypot(o.x-x,o.z-z)<9))continue;
  Object.assign(v,{x,z,y:0,h:Math.atan2(d[0],d[1]),vx:0,vz:0,w:0,n:[i,j],d:k,path:null,turned:0,stuck2:0,hp:100});return}}

/* ---------- people ---------- */
const TOP=['#8f2b26','#c79a3c','#2f6b66','#d9d4c8','#33527f','#a65d74','#4f4668','#30343a','#6d7f5a'],BOT=['#4a5f86','#6c625a','#3b4a6b','#3a3a3e','#8a7f68'];
let M4,M5,V3,Q4,S1,CC;
const human=(x,z,o={})=>({x,z,y:0,h:0,ph:rnd(0,6),sp:0,kd:rpick(People.CROWD),top:rpick(TOP),bot:rpick(BOT),tone:rnd(.88,1.08),dive:0,vy:0,...o});
function drawPeople(){const list=peds.filter(p=>Math.abs(p.x-me.x)<130&&Math.abs(p.z-me.z)<130);if((!ride||ride.K===KIND.bike)&&(!me.in||cine))list.push(me);if(ride?.K===KIND.bike){Object.assign(me,{x:ride.x,z:ride.z,y:ride.y,h:ride.h});if(her?.with)Object.assign(her,{x:ride.x,z:ride.z,y:ride.y,h:ride.h})}if(her&&(her.with?(!ride||ride.K===KIND.bike):me.in))list.push(her);
  People.begin();for(const p of list){const sit=(p===me||p===her)&&ride,po=p.pose,k=p===me?(me.suit&&People.has('suit')?'suit':'him'):p===her?'her':p.kd,H=People.hipY(k),pil=sit&&her?.with,z=sit?(p===her?-.42:pil?-.04:-.2):0,far=k[0]==='p'&&Math.hypot(p.x-cam.position.x,p.z-cam.position.z)>15;
    p.jp=p.air&&!sit?Math.min(1,(p.jp||0)+.14):Math.max(0,(p.jp||0)-.12);const os=p.sp,oh=p.ph;if(p.jp>0&&!sit){p.sp=os+(Math.max(os,5)-os)*p.jp;if(p.air){p.ph=p.jh??(p.jh=(window.JPH??0)+Math.floor(oh/(Math.PI*2))*Math.PI*2)}}if(!p.air)p.jh=null;
    People.put(p,{kind:k,far,x:p.x+Math.sin(p.h)*z,y:p.y+(sit?.95-H:po?(po.dy||0)+(po.hip<-1?.9-H:0):0),z:p.z+Math.cos(p.h)*z,h:p.h,rx:po?.rx||(p.dive>0?1.15:0),rol:sit?ride.rol:0,sit,back:p===her,pose:po,dive:p.dive>0,wave:p.mad>0,helm:!!sit,top:p.top,bot:p.bot,tone:p.tone},time);p.sp=os;p.ph=oh}
  People.end()}
// longer steps the faster they go, so feet don't slide
const stride=People.pace;
function pedStep(p,dt){
  if(p.dive>0){p.dive-=dt;p.x+=p.dx*7*dt;p.z+=p.dz*7*dt;boxHit(p,.4,cells[cellOf(p.x,p.z)]);p.vy-=16*dt;p.y=Math.max(ground(p.x,p.z),p.y+p.vy*dt);if(p.dive<=0){p.back=1;p.mad=1.4}return}
  p.mad-=dt;for(const v of cars){const s=Math.hypot(v.vx,v.vz);if(s<5)continue;const dx=p.x-v.x,dz=p.z-v.z,d=Math.hypot(dx,dz);if(d<3.2+s*.12&&(dx*v.vx+dz*v.vz)>-1&&(v===ride||d<3)){const c=(v.vx*dz-v.vz*dx)>0?1:-1;p.dx=-v.vz/s*c;p.dz=v.vx/s*c;p.dive=.6;p.vy=4.5;p.h=Math.atan2(p.dx,p.dz);if(v===ride){bub(p,rpick(['Woi!','Aiyo!','Watch it!','Alamak!']));}return}}
  // push clear of slow or parked cars so nobody is run over
  for(const v of cars){const dx=p.x-v.x,dz=p.z-v.z,d=Math.hypot(dx,dz);if(d<1.5&&d>.01){p.x+=dx/d*(1.5-d);p.z+=dz/d*(1.5-d)}}
  if(p.mad>0){p.sp=0;p.h=Math.atan2(me.x-p.x,me.z-p.z);return}
  const S=23.2,[bx,bz]=p.b,c=[[-S,-S],[S,-S],[S,S],[-S,S]][p.t],tx=bx+c[0],tz=bz+c[1],dx=tx-p.x,dz=tz-p.z,d=Math.hypot(dx,dz);if(d<1)p.t=(p.t+p.w+4)%4;p.sp=p.run>0?4.5:p.pace;p.run-=dt;p.h+=wrap(Math.atan2(dx,dz)-p.h)*Math.min(1,dt*6);p.x+=dx/(d||1)*p.sp*dt;p.z+=dz/(d||1)*p.sp*dt;p.ph+=stride(p.sp)*dt;p.y=ground(p.x,p.z)}

/* ---------- heat ---------- */
const wanted=a=>{const b=heat|0;heat=clamp(Math.max(heat,b?heat:.65)+a,0,5);hide=0;if((heat|0)>b){sirenHit();if(!b)big('Police!','Lose them, or respray at Bengkel Laju')}};
function policeStep(dt){
  const lv=heat|0,cops=cars.filter(v=>v.ai==='police');let close=1e9;for(const v of cops)close=Math.min(close,Math.hypot(v.x-me.x,v.z-me.z));
  if(lv&&cops.length<lv&&Math.random()<dt*.9){let b=null,s=1e9;for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){const d=Math.abs(Math.hypot(line(i)-me.x,line(j)-me.z)-95)+rnd(0,25);if(d<s&&!cars.some(o=>Math.hypot(o.x-line(i),o.z-line(j))<8)){s=d;b=[line(i),line(j)]}}if(b)spawn('police',b[0],b[1],rnd(0,6),'police')}
  for(const v of cops){if(lv){v.boost=1+lv*.03;const tv=ride||{vx:0,vz:0},d=Math.hypot(v.x-me.x,v.z-me.z),k=Math.min(.6,d/60);chase(v,me.x+tv.vx*k,me.z+tv.vz*k,!ride&&d<14?6:99,dt);if(d<8.5&&(ride?Math.hypot(tv.vx,tv.vz):me.sp)<4.5){v.thr=v.vf>.4?-1:0;v.rev=v.stuck=0}}else{v.thr=.5;traffic2(v,dt)}
    if((!lv&&far(v,75))||(lv&&cops.length>lv&&far(v,120))||far(v,240))kill(v)}
  if(!lv){heat=Math.max(0,heat-dt*.05);bust=0;return}
  if(close>62){hide+=dt;if(hide>7){heat=Math.max(0,heat-dt*.22);if((heat|0)===0){heat=0;big('Lost them','Act natural')}}}else hide=0;
  const slow=ride?Math.hypot(ride.vx,ride.vz)<3.5:me.sp<3;bust=close<9&&slow?bust+dt:Math.max(0,bust-dt*1.5);
  if(bust>2.4){const f=Math.min(save.cash,60+lv*60);money(-f);big('Summons!',f?'Fined RM '+f+'. Drive nicely.':'Let off with a warning');heat=bust=0;for(const v of cops)kill(v);if(job)fail('Caught by the police');leave(true);const s=spots.balai;Object.assign(me,{x:s.x,z:s.z+8,h:0});cy=0;const c=cars.find(v=>v.own);if(c)Object.assign(c,{x:s.x+5,z:s.z+4,h:Math.PI/2,vx:0,vz:0,hp:Math.max(c.hp,40),spoilt:0,y:KERB});snapCam()}}
const traffic2=(v,dt)=>{if(!v.n){v.n=node(v.x,v.z);v.d=0}traffic(v,dt)};

/* ---------- getting in and out ---------- */
function enter(v){me.air=me.vy=0;if(her)her.air=her.hop=0;
  if(v.ai==='traffic'){const d=human(v.x-Math.cos(v.h)*-2,v.z+Math.sin(v.h)*-2,{b:[cen(clamp((v.x+HALF)/P|0,0,N-1)),cen(clamp((v.z+HALF)/P|0,0,N-1))],t:rnd(0,4)|0,w:1,pace:1.5,mad:2.2});peds.push(d);bub(d,rpick(['That’s my car!','Eh, my car!','Oi, come back!']));wanted(1);toFill++}
  v.ai=null;v.path=null;ride=v;v.st=v.thr=0;tone(140,.12,.2,'triangle',80);say(v.K.n);cp=0;btns()}
function leave(quiet){if(!ride)return;const v=ride;ride=null;v.thr=v.st=0;v.hb=1;v.ai='parked';for(const s of[1,-1]){me.x=v.x+Math.cos(v.h)*s*(v.K.W/2+.8);me.z=v.z-Math.sin(v.h)*s*(v.K.W/2+.8);if(!inside(me.x,me.z,.4))break}me.y=v.y;me.h=v.h;me.sp=0;if(!quiet)tone(120,.12,.2,'triangle',70);btns()}
let toFill=0;
const btns=()=>{$('a').textContent=ride?'Drift':me?.in?'Hurry':'Run';$('e').textContent=ride?'Get out':me?.in?'Use':'Get in';$('h').textContent=ride?'Horn':'Jump';$('spd').hidden=!ride};
const useE=()=>{if(mode!=='play'||cine)return;if(me.in)return homeUse();if(her?.with&&!ride&&!near&&!far(her,2.6))return company(false);if(ride){if(Math.hypot(ride.vx,ride.vz)>9)return pop('Slow down first');leave()}else if(near)enter(near);else pop('No car close by')};

/* ---------- money and messages ---------- */
const money=n=>{save.cash=Math.max(0,save.cash+n);$('cash').textContent='RM '+save.cash.toLocaleString();keep()};
const pop=t=>{const d=document.createElement('div');d.textContent=t;$('pops').prepend(d);while($('pops').children.length>3)$('pops').lastChild.remove();setTimeout(()=>d.remove(),1500)};
const gain=(n,t)=>{money(n);pop(`${t} +RM ${n}`);tone(880,.1,.08,'triangle',1320)};
let sayT;const big=(a,b='')=>{const e=$('say');e.textContent=a;if(b){const s=document.createElement('small');s.textContent=b;e.append(s)}e.style.opacity=1;clearTimeout(sayT);sayT=setTimeout(()=>e.style.opacity=0,2600)},say=t=>pop(t);
const bubs=[];function bub(o,t){if(bubs.length>4||far(o,40))return;const k=canvas(256,72,c=>{c.font='700 40px Barlow,sans-serif';const w=Math.min(250,c.measureText(t).width+34);c.fillStyle='#fffdf5';c.beginPath();c.roundRect?c.roundRect(128-w/2,4,w,60,20):c.rect(128-w/2,4,w,60);c.fill();c.fillStyle='#2b1a14';c.textAlign='center';c.fillText(t,128,48,240)}),s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(k),depthTest:false}));s.scale.set(3.6,1,1);scene.add(s);bubs.push({o,s,t:1.5})}

/* ---------- missions ---------- */
const v0=v=>v&&!v.air;
/* ---------- time of day ---------- */
const TOD={day:{s:'#fff0d8',i:3.7,a:'#d5e4f7',b:'#8d8676',h:.75,fog:'#c4d0d9',x:.98,em:.06,l:0},dusk:{s:'#ffbd85',i:3.4,a:'#a9bbe0',b:'#7a665a',h:.5,fog:'#dfae8a',x:1.18,em:1,l:1},night:{s:'#9fb6ea',i:.42,a:'#51639a',b:'#3a3036',h:.75,fog:'#332f42',x:1.3,em:1.5,l:1.25}};
function setTime(k){tod=k;const t=TOD[k];if(!emis.length)scene.traverse(o=>{const m=o.material;if(m?.emissiveMap&&!emis.some(e=>e[0]===m))emis.push([m,m.emissiveIntensity])});for(const[m,v]of emis)m.emissiveIntensity=v*t.em;
  scene.userData.sky.userData.set(k,t.fog);scene.fog.color.set(t.fog);sun.color.set(t.s);sun.intensity=t.i;hemi.color.set(t.a);hemi.groundColor.set(t.b);hemi.intensity=t.h;ren.toneMappingExposure=t.x;lampG.visible=poolG.visible=t.l>0;poolG.material.opacity=.5*t.l*(k==='night'?1.5:1);beM.material.opacity=t.l?(k==='night'?.6:.34):.05;carG.material.opacity=t.l?1:.35;
  $('tod').textContent='Time: '+{day:'daytime',dusk:'sunset',night:'night'}[k]}
const fade=(f,t='')=>{const e=$('fade');e.firstElementChild.textContent=t;e.className='on';setTimeout(()=>{f();setTimeout(()=>e.className='',t?500:180)},t?620:320)};
/* ---------- home ---------- */
const OUTFITS=[['#1b1c1f','#b9b6ae'],['#c98a1e','#26304a'],['#3f3d3a','#1f2024'],['#e2ded4','#2c2f36'],['#8f2b26','#3a4152'],['#2f6b66','#1c1c1e'],['#33527f','#8a7f6c'],['#ffffff','#ffffff',1]];
let item=null;
const dress=()=>{const[a,b,c]=OUTFITS[save.fit%OUTFITS.length||0];me.top=a;me.bot=b;me.suit=c;if(c){if(!People.has('suit')&&mode==='play')pop('Putting on the suit…');People.wear(1)}};
function goHome(){offer=null;me.air=0;$('ask').hidden=true;fade(()=>{const[x,z]=Home.W(5.2,3.9);me.in=1;Object.assign(me,{x,z,y:Home.fy,sp:0});cy=-2.2;cp=.05;snapCam();if(heat)heat=0;for(const v of[...cars])if(v.ai==='police')kill(v);if(her&&!her.with)idle();btns();$('map').hidden=true;big('Your room','Walk up to things to use them')},'Going upstairs')}
function goOut(){fade(()=>{me.in=0;me.air=0;$('tip').hidden=true;$('map').hidden=false;const s=spots.home;Object.assign(me,{x:s.x,z:s.z+3.4,y:KERB,h:0});if(her?.with)Object.assign(her,{x:me.x-1,z:me.z,y:KERB,pose:null});cy=0;cp=0;cool=2;snapCam();btns()},'Heading out')}
// she is up to something different each time you come home
const SPOT=[[3.4,3.16,0,{dy:-.36,hip:-1.5,kn:1.45,up:-1.1,el:-1.7,f:5,a:.05},'doing her make-up'],[2.25,.62,0,{dy:-.17,rx:-.3,hip:-1.2,kn:.1,up:-.5,el:-1.1},'watching TV in bed'],[2.1,2.75,2.6,{up:-.1,el:-.4,f:2,a:.06},'waiting for you']];
function idle(){const s=SPOT[Math.random()*SPOT.length|0],[x,z]=Home.W(s[0],s[1]);Object.assign(her,{x,z,y:Home.fy,h:s[2],pose:s[3],what:s[4],sp:0});if(s[4].includes('TV'))Home.tv(1)}
function company(on){her.with=on;her.pose=null;bub(her,on?rpick(['Let’s go!','Shotgun!','Can we get kopi?']):'See you at home');pop(on?'She’s coming along':'She went home');if(on)Object.assign(her,{sp:0});tone(660,.12,.12,'triangle',880)}
const scenes=(cam3,at,pose,x,z,h,sec,end)=>{const c=(p,y)=>{const[a,b]=Home.W(p[0],p[2]);return[a,Home.fy+p[1]+(y||0),b]},[a,b]=Home.W(x,z);const back=[me.x,me.z];Object.assign(me,{x:a,z:b,h,pose,sp:0});cine={cam:c(cam3),at:c(at),t:sec,end(){me.pose=null;[me.x,me.z]=back;end&&end()}};$('tip').hidden=true};
const DO={
 bed(){scenes([3.5,2.2,3.3],[1.8,.7,1],{rx:-Math.PI/2,dy:.74,hip:0,kn:.03,up:-.08,a:.004},1.62,2.06,0,2.8,()=>{const n={dusk:'night',night:'day',day:'dusk'}[tod];fade(()=>{setTime(n);Home.lamps(n==='day'?0:1);if(ride)ride.hp=100;for(const v of cars)if(v.own)v.hp=100,v.spoilt=0;big({day:'Good morning',night:'It’s night now',dusk:'Sunset already?'}[n],'Car fixed, all fresh')},'Zzz')});Home.lamps(0)},
 desk(){mode='pause';clear();const L=$('lap');L.hidden=false;$('laps').textContent=`RM ${save.cash.toLocaleString()} in the bank. ${save.tarts.length} of 12 golden tarts found.`},
 tv(){pop(Home.tv()?'TV on':'TV off');tone(500,.07,.1,'square',700)},ring(){pop(Home.ring()?'Ring light on':'Ring light off');tone(700,.05,.1)},
 wear(){save.fit=((save.fit||0)+1)%OUTFITS.length;keep();dress();scenes([4.6,1.5,3.35],[5.6,1.0,3.4],{up:-.1,el:-.3,f:3,a:.08},5.65,3.4,-Math.PI/2,2.2);tone(300,.2,.08,'triangle',500)},
 light(){pop(Home.lamps()?'Lights and fan on':'Lights off');tone(900,.03,.14,'square',500)},
 shower(){Home.water(1);noise(4,.12,3200);scenes([5.0,1.9,1.7],[6.05,1.1,.4],{up:-2.5,el:-1.5,f:4,a:.18},6.05,.42,Math.PI,4,()=>{Home.water(0);pop('Fresh and clean')})},
 loo(){Home.lid(1);scenes([5.6,1.75,1.75],[4.8,.7,.5],{dy:-.47,hip:-1.5,kn:1.45,up:-.5,el:-.9},4.85,.48,0,3,()=>{Home.lid(0);noise(1.6,.2,700);noise(2.4,.1,1500,.4);pop('Flushed. Wash your hands.')})},
 out:goOut};
const homeUse=()=>{if(!item)return pop('Walk up to something first');if(item.k==='her')return company(!her.with);DO[item.k]()};
function homeStep(dt){Home.tick(dt,time,me);hemi.intensity=TOD[tod].h+(me.in?.35+.75*Home.lit():0);
  if(cine&&(cine.t-=dt)<0){const e=cine.end;cine=null;e();snapCam()}
  if(her?.with){if(ride)Object.assign(her,{x:ride.x,z:ride.z,y:ride.y,sp:0});else{const dx=me.x-her.x,dz=me.z-her.z,d=Math.hypot(dx,dz),far1=me.in?1.1:1.9;if(d>26){her.x=me.x-Math.sin(cy)*2;her.z=me.z-Math.cos(cy)*2}const w=d>far1?Math.min(me.in?1.8:8.4,(d-far1)*2.4+.6):0;her.sp+=(w-her.sp)*Math.min(1,dt*7);if(d>.4)her.h=wrap(her.h+wrap(Math.atan2(dx,dz)-her.h)*Math.min(1,dt*8));her.x+=Math.sin(her.h)*her.sp*dt;her.z+=Math.cos(her.h)*her.sp*dt;her.ph+=stride(her.sp)*dt;boxHit(her,me.in?.18:.4,me.in?Home.box:cells[cellOf(her.x,her.z)]);if(her.hop>0&&(her.hop-=dt)<=0){her.air=1;her.vy=me.in?3.4:6}fall(her,me.in?Home.fy:ground(her.x,her.z),dt)}}
  if(!me.in||cine)return;let b=1e9;item=null;const f=[Math.sin(cy),Math.cos(cy)],see=(o,r)=>{const dx=o.x-me.x,dz=o.z-me.z,d=Math.hypot(dx,dz);if(d<r&&d-(dx*f[0]+dz*f[1])*.4<b){b=d-(dx*f[0]+dz*f[1])*.4;item=o}};for(const o of Home.items)see(o,o.r);if(her){const d=Math.hypot(her.x-me.x,her.z-me.z);if(d<(her.with?.85:1.15)&&!item)item={k:'her',n:her.with?'Ask her to stay home':'Ask her to come along'}}
  const t=$('tip');t.hidden=!item;if(item){const s=(touch?'':'E: ')+item.n;if(t.textContent!==s)t.textContent=s}$('e').classList.toggle('dn',!!item)}
const near2=(p,r=5.5)=>Math.hypot(p.x-me.x,p.z-me.z)<r,sp=()=>ride?Math.hypot(ride.vx,ride.vz):me.sp;
const curb=()=>{for(;;){const i=rnd(0,N)|0,j=rnd(0,N)|0,s=rnd(0,4)|0,a=rnd(-15,15),o=27.5;const p={x:cen(i)+[a,o,a,-o][s],z:cen(j)+[-o,a,o,a][s]};if(Math.abs(p.z)>4)return p}};
const clock=t=>`${Math.max(0,t)/60|0}:${String(Math.max(0,Math.ceil(t))%60).padStart(2,'0')}`;
let goal=null;
const JOBS={
 tapau:{at:()=>spots.mamak,n:'Tapau Run',c:'#ffb23e',d:'Kak Ros needs four hot orders delivered before they go cold. Drive gently: crashes spill the curry.',
  go(){let n=0,t=58,hot=100;const next=()=>{let p,k=0;do p=curb();while((Math.hypot(p.x-me.x,p.z-me.z)<80||Math.hypot(p.x-me.x,p.z-me.z)>190)&&k++<60);goal=p};next();
   return{crash(f){if(f>7){hot=Math.max(10,hot-f*1.1);pop('Curry spilled!')}},tick(dt){t-=dt;if(t<=0)return fail('The food went cold');if(near2(goal)&&sp()<7){n++;const m=Math.round(60+hot);gain(m,'Delivered');t+=27;if(n===4)return win(150);next();big(`${4-n} to go`)}},hud:()=>[`Deliver order ${n+1} of 4`,`${clock(t)}   Curry ${hot|0}%`]}}},
 race:{at:()=>spots.twin,n:'Midnight Lap',c:'#ff5fa2',car:1,d:'Two rivals, twelve checkpoints, one lap through the city. First across takes RM 500.',
  go(){const C=[[5,3],[6,3],[6,5],[4,5],[4,6],[2,6],[2,4],[1,4],[1,1],[3,1],[3,2],[4,2]].map(([a,b])=>({x:line(a),z:line(b)}));let i=0,t=-3.2,beep=4;
   leave0();const x=line(4),z=line(2)+22;Object.assign(ride,{x:x-2.6,z,y:0,h:0,vx:0,vz:0,w:0,air:0});for(const v of cars)if(v!==ride&&v.ai==='traffic'&&Math.hypot(v.x-x,v.z-z)<34)toRoad(v);
   for(const v of[...cars])if(v!==ride&&v.ai!=='traffic'&&v.ai!=='parked'&&Math.hypot(v.x-x,v.z-z)<34)kill(v);
   const rv=[['sport','#6f4ba0',2.6,0,1],['sport','#1d8f83',0,-7,.95]].map(([k,c,a,b,s])=>{const v=spawn(k,x+a,z+b,0,'rival',c);v.i=0;v.s=s;return v});goal=C[0];cy=0;snapCam();
   const path=v=>v.i*1000-Math.hypot(C[Math.min(v.i,C.length-1)].x-v.x,C[Math.min(v.i,C.length-1)].z-v.z),pos=()=>1+rv.filter(v=>path(v)>path({i,x:me.x,z:me.z})).length;
   return{end(){for(const v of rv){v.ai='traffic';v.n=node(v.x,v.z);v.d=0;v.path=null;v.own2=1}},tick(dt){t+=dt;if(!ride)return fail('You left the race');if(t<0){ride.vx=ride.vz=0;for(const v of rv)v.vx=v.vz=v.thr=0;const c=Math.ceil(-t);if(c<beep){beep=c;big(''+c);tone(440,.15,.15,'triangle')}return}if(beep){beep=0;big('Go!');tone(880,.35,.2,'triangle')}
     for(const v of rv){const g=C[v.i];if(!g){v.thr=0;v.hb=1;continue}const lead=path(v)-path({i,x:me.x,z:me.z});v.boost=lead>60?.8:lead<-90?1.05:.93;chase(v,g.x,g.z,31*v.s*v.boost,dt);if(Math.hypot(g.x-v.x,g.z-v.z)<11)v.i++}
     if(near2(goal,11)){i++;tone(990,.12,.12,'triangle');if(i===C.length){const p=1+rv.filter(v=>v.i>=C.length).length;return win([500,200,60][p-1],['First place!','Second place','Third place'][p-1])}goal=C[i]}},
    hud:()=>[t<0?'Get ready':['1st','2nd','3rd'][pos()-1]+' place',`Checkpoint ${Math.min(i+1,C.length)} of ${C.length}`]}}},
 tow:{at:()=>spots.park,n:'Shake the Tow Truck',c:'#5ad1ff',car:1,d:'Somebody parked on a double yellow line. Keep moving for 60 seconds and don’t let the truck hook you.',
  go(){leave0();let t=60,hook=0;let b=null,s=1e9;for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){const d=Math.abs(Math.hypot(line(i)-me.x,line(j)-me.z)-60);if(d<s){s=d;b=[line(i),line(j)]}}const v=spawn('tow',b[0],b[1],0,'tow');goal=null;
   return{end(){v.ai='traffic';v.n=node(v.x,v.z);v.d=0;v.path=null;v.boost=.8;v.temp=1},tick(dt){t-=dt;if(!ride)return fail('You ditched the car');v.boost=1+(60-t)*.0016;chase(v,ride.x+ride.vx*.3,ride.z+ride.vz*.3,99,dt);const d=Math.hypot(v.x-ride.x,v.z-ride.z);hook=d<6.2&&sp()<9?hook+dt:Math.max(0,hook-dt);if(hook>1.7)return fail('Hooked. Say goodbye to your car.');if(t<=0)return win(350)},hud:()=>[hook>.2?'It’s hooking you!':'Keep moving',clock(t)],foe:()=>v}}}
};
const leave0=()=>{heat=0;for(const v of[...cars])if(v.ai==='police')kill(v)};
function start(k){const J=JOBS[k];if(J.car&&(!ride||ride.hp<=0))return big('Bring a car','This one needs wheels');offer=null;$('ask').hidden=true;job=J.go();job.k=k;tune([523,659,784]);if(k!=='race')big(J.n)}
function finish(){if(job?.end)job.end();job=null;goal=null;hudJob();cool=3}
let cool=0;
const win=(m,t)=>{const k=job.k;finish();save.done[k]=(save.done[k]||0)+1;money(m);big(t||'Job done!','+RM '+m);tune([523,659,784,1047]);buzz([30,40,60])},fail=t=>{finish();big('Mission failed',t);tune([330,262,196])};
const hudJob=()=>{const e=$('job');e.hidden=!job;if(!job)return;const[a,b]=job.hud();if(e.firstElementChild.textContent!==a)e.firstElementChild.textContent=a;if(e.lastElementChild.textContent!==b)e.lastElementChild.textContent=b};

/* ---------- sound ---------- */
let ac,eng,out;const buzz=n=>{try{navigator.vibrate&&navigator.vibrate(n)}catch{}};
function wake(){try{if(!ac){ac=new (window.AudioContext||webkitAudioContext)();out=ac.createGain();out.gain.value=save.mute?0:1;out.connect(ac.destination);
  const f=ac.createBiquadFilter(),g=ac.createGain();f.type='lowpass';f.frequency.value=500;g.gain.value=0;const a=ac.createOscillator(),b=ac.createOscillator();a.type='sawtooth';b.type='square';a.connect(f);b.connect(f);f.connect(g).connect(out);a.start();b.start();
  const s=ac.createOscillator(),sg=ac.createGain();s.type='triangle';sg.gain.value=0;s.connect(sg).connect(out);s.start();
  const nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const n=ac.createBufferSource();n.buffer=nb;n.loop=true;const nf=ac.createBiquadFilter(),ng=ac.createGain();nf.type='bandpass';nf.frequency.value=1500;nf.Q.value=2.5;ng.gain.value=0;n.connect(nf).connect(ng).connect(out);n.start();eng={a,b,f,g,s,sg,ng,nb}}if(ac.state!=='running')ac.resume()}catch{}}
function tone(f,d,v,type='sine',to=f,at=0){if(!ac||ac.state!=='running')return;const t=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g).connect(out);o.start(t);o.stop(t+d)}
const tune=a=>a.forEach((f,i)=>tone(f,.25,.13,'triangle',f,i*.1)),thud=p=>{tone(110,.22,.35*p,'triangle',38);noise(.16,.3*p,900)},sirenHit=()=>tune([660,880,660,880]);
const noise=(d,v,f,at=0)=>{if(!ac||ac.state!=='running')return;const n=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime+at;n.buffer=eng.nb;b.type='bandpass';b.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);n.connect(b).connect(g).connect(out);n.start(t,Math.random()*.5,d)};
const honk=v=>{const d=v===ride?1:clamp(1-Math.hypot(v.x-me.x,v.z-me.z)/50,0,1);for(const f of v.K===KIND.bike?[620,740]:[392,494])tone(f,.32,.09*d,'square')};
let beat=0,nextB=0;const CH=[[57,60,64,67],[53,57,60,64],[55,59,62,66],[52,55,59,62]],mf=m=>440*2**((m-69)/12);
function music(){if(!ac||ac.state!=='running'||!save.music||mode==='pause')return;if(nextB<ac.currentTime)nextB=ac.currentTime+.05;while(nextB<ac.currentTime+.2){const a=nextB-ac.currentTime,s=beat%16,c=CH[(beat>>4)%4];if(s%8===0||s===6)tone(120,.18,.2,'sine',42,a);if(s%8===4)noise(.13,.09,1900,a);if(s%2===0)noise(.03,.03,7000,a);if([0,3,6,8,11,14].includes(s))tone(mf(c[0]-24+(s===11?7:0)),.2,.13,'triangle',mf(c[0]-24),a);if(s===0||s===7)c.forEach(n=>tone(mf(n),.7,.022,'sawtooth',mf(n),a));if((beat*7)%5<2&&s%2)tone(mf(c[(beat*3)%4]+12),.16,.035,'triangle',mf(c[(beat*3)%4]+12),a);beat++;nextB+=.142}}
function sound(){if(!eng||!ac)return;const t=ac.currentTime,s=ride&&mode==='play'?Math.abs(ride.vf):0,gr=s%12/12,f=ride?(ride.K===KIND.bike?85:48)+gr*52+s*1.5:40;eng.a.frequency.setTargetAtTime(f,t,.05);eng.b.frequency.setTargetAtTime(f/2,t,.05);eng.f.frequency.setTargetAtTime(280+s*22+(ride?.thr>0?250:0),t,.08);eng.g.gain.setTargetAtTime(ride&&ride.k!=='ev'&&mode==='play'&&ride.hp>0?.05+(ride.thr>0?.03:0):0,t,.08);
  eng.ng.gain.setTargetAtTime(ride&&!ride.air&&mode==='play'&&Math.abs(ride.vl)>3.5?clamp(Math.abs(ride.vl)*.012,0,.13):0,t,.05);let c=1e9;for(const v of cars)if(v.ai==='police'&&heat>=1)c=Math.min(c,Math.hypot(v.x-me.x,v.z-me.z));eng.s.frequency.setTargetAtTime(time%.9<.45?720:960,t,.03);eng.sg.gain.setTargetAtTime(mode==='play'&&c<110?.055*(1-c/110):0,t,.1);music()}

/* ---------- effects ---------- */
const FX=140;let fx,fxA=[];function puff(x,y,z,o){if(calm&&o.life<1)return;fxA.push({x,y,z,vx:0,vy:0,vz:0,s:.3,gs:0,c:'#ffffff',t:0,...o});if(fxA.length>FX)fxA.shift()}
const sparks=(x,y,z,n)=>{for(let i=0;i<n;i++)puff(x,y,z,{vx:rnd(-7,7),vy:rnd(1,7),vz:rnd(-7,7),g:16,s:.13,c:rpick(['#ffe27a','#ffb23e','#ffffff']),life:rnd(.2,.6)})};
function drawFx(dt){let n=0;fxA=fxA.filter(p=>(p.t+=dt)<p.life);for(const p of fxA){p.vy-=(p.g||0)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;const s=Math.max(.01,(p.s+p.gs*p.t)*(1-(p.t/p.life)**3));Q4.setFromEuler(new THREE.Euler(p.t*2,p.t*3,0));M5.compose(V3.set(p.x,p.y,p.z),Q4,new THREE.Vector3(s,s,s));fx.setMatrixAt(n,M5);fx.setColorAt(n++,CC.set(p.c))}fx.count=n;fx.instanceMatrix.needsUpdate=true;if(fx.instanceColor)fx.instanceColor.needsUpdate=true}
const SK=260;let skid,skN=0;function mark(v){for(const s of[-1,1]){const a=-v.K.L*.3,x=v.x+Math.sin(v.h)*a+Math.cos(v.h)*s*v.K.W*.4,z=v.z+Math.cos(v.h)*a-Math.sin(v.h)*s*v.K.W*.4;Q4.setFromEuler(new THREE.Euler(-Math.PI/2,0,Math.atan2(v.vx,v.vz),'YXZ'));Q4.setFromEuler(new THREE.Euler(0,Math.atan2(v.vx,v.vz),0));M5.compose(V3.set(x,v.y+.06,z),Q4,S1);skid.setMatrixAt(skN++%SK,M5)}skid.count=Math.min(skN,SK);skid.instanceMatrix.needsUpdate=true}

/* ---------- props ---------- */
function lamps(){const L=city.sets.lamp.list,a=lampG.geometry.attributes,O=new THREE.Vector3;L.forEach((p,i)=>{const on=!p.out,x=p.x+Math.sin(p.h)*1.8,z=p.z+Math.cos(p.h)*1.8;a.position.setXYZ(i,x,on?p.y+6.2:-60,z);a.color.setXYZ(i,1,.72,.38);Q4.identity();M5.compose(V3.set(x,on?ground(x,z)+.11:-60,z),Q4,S1);poolG.setMatrixAt(i,M5)});a.position.needsUpdate=a.color.needsUpdate=poolG.instanceMatrix.needsUpdate=true}
function props(dt){for(const k in city.sets){const{list,m}=city.sets[k];let ch=!m.userData.i;m.userData.i=1;for(const p of list){
  if(!p.out){for(const v of cars){const s=Math.hypot(v.vx,v.vz);if(s<2)continue;const dx=p.x-v.x,dz=p.z-v.z,f=dx*Math.sin(v.h)+dz*Math.cos(v.h),l=-dx*Math.cos(v.h)+dz*Math.sin(v.h);if(Math.abs(f)<v.K.L/2+.35&&Math.abs(l)<v.K.W/2+.35&&Math.abs(v.y-p.y)<1.5){const w=k==='lamp';p.out=1;p.vx=v.vx*(w?.45:1.05)+rnd(-2,2);p.vz=v.vz*(w?.45:1.05)+rnd(-2,2);p.vy=w?2:rnd(3,4+s*.25);p.wa=w?1.9:rnd(4,11);p.h=w?Math.atan2(v.vx,v.vz):rnd(0,6);if(w){v.vx*=.82;v.vz*=.82;if(v===ride)crash(v,7)}else if(v===ride)tone(k==='bin'?190:420,.1,.16,'square',90);break}}
    if(!p.out&&!ch)continue}
  else{p.out+=dt;if(p.vy||p.y>ground(p.x,p.z)+.01||Math.abs(p.vx)+Math.abs(p.vz)>.2){p.vy-=17*dt;p.x+=p.vx*dt;p.z+=p.vz*dt;p.y+=p.vy*dt;p.a+=p.wa*dt;const g=ground(p.x,p.z)+(k==='lamp'?.1:.2);if(p.y<g){p.y=g;p.vy=p.vy<-3?-p.vy*.35:0;p.vx*=.65;p.vz*=.65;p.wa*=.5;if(!p.vy)p.a=Math.PI/2*Math.max(1,Math.round(p.a/(Math.PI/2)))}if(k==='lamp'&&p.a>1.5){p.a=1.53;p.wa=0}ch=1}
    if(p.out>32&&far(p,70)&&Math.hypot(p.ox-me.x,p.oz-me.z)>70){Object.assign(p,{x:p.ox,z:p.oz,h:p.oh,a:0,vx:0,vy:0,vz:0,out:0,y:ground(p.ox,p.oz)});ch=1}}
  Q4.setFromEuler(new THREE.Euler(p.a,p.h,0,'YXZ'));M5.compose(V3.set(p.x,p.y,p.z),Q4,S1);m.setMatrixAt(p.i,M5)}
  if(ch){m.instanceMatrix.needsUpdate=true;if(k==='lamp'&&lampG)lamps()}}}

/* ---------- setup ---------- */
async function init(){
  const bar=q('#bar i'),lt=$('lt'),tick=(p,t)=>{bar.style.width=p*100+'%';if(t)lt.textContent=t;return new Promise(r=>setTimeout(r,20))};
  await tick(.08);
  await new Promise((ok,no)=>{const s=document.createElement('script');s.src='three.min.js';s.onload=ok;s.onerror=()=>no(new Error('net'));document.head.append(s);setTimeout(()=>window.THREE||no(new Error('net')),30000)});
  await tick(.2,'Getting everyone ready');await People.load(f=>tick(.2+f*.14),typeof Home!=='undefined');await People.js('cars.js');await tick(.35,'Laying the roads');THREE.ColorManagement.legacyMode=false;Look.init();try{await Promise.race([document.fonts.load('40px Bungee'),new Promise(r=>setTimeout(r,2500))])}catch{}
  T=THREE;ren=new T.WebGLRenderer({canvas:$('gl'),antialias:true,powerPreference:'high-performance'});ren.outputEncoding=T.sRGBEncoding;ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=1.18;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.shadowMap.autoUpdate=false;
  scene=new T.Scene;scene.fog=new T.Fog('#dfae8a',80,480);cam=new T.PerspectiveCamera(62,1,.4,900);camP=new T.Vector3(0,30,60);lookP=new T.Vector3;
  hemi=new T.HemisphereLight('#a9bbe0','#7a665a',.5);scene.add(hemi);sun=new T.DirectionalLight('#ffbd85',3.4);sun.castShadow=true;scene.add(sun,sun.target);const sc=sun.shadow.camera;sc.left=sc.bottom=-88;sc.right=sc.top=88;sc.near=10;sc.far=420;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=.06;sun.shadow.radius=2.2;
  M4=new T.Matrix4;M5=new T.Matrix4;V3=new T.Vector3;Q4=new T.Quaternion;S1=new T.Vector3(1,1,1);CC=new T.Color;
  await tick(.4,'Painting the sunset');scene.userData.sky=Look.sky(ren,scene);
  await tick(.45,'Putting up the shophouses');
  city=buildCity(scene,()=>{});await tick(.75,'Frying the satay');
  bodyM=Look.carMat();lightM=new T.MeshBasicMaterial({vertexColors:true});redM=new T.MeshBasicMaterial({color:'#ff2b20',toneMapped:false});bluM=new T.MeshBasicMaterial({color:'#2b7cff',toneMapped:false});sirG=new T.BoxGeometry(.5,.13,.24);
  const inst=(g,m,n)=>{const o=new T.InstancedMesh(g,m,n);o.count=0;o.frustumCulled=false;scene.add(o);return o};
  whM=inst(Look.wheel(Geo),bodyM,60);const wm2=bodyM.clone();wm2.side=T.DoubleSide;whS=inst(Look.fleetBody('wstd')[0],wm2,200);whA=inst(Look.fleetBody('waero')[0],wm2,40);for(const w of[whM,whS,whA])w.castShadow=true;
  const soft=tex(canvas(64,64,c=>{const g=c.createRadialGradient(32,32,4,32,32,32);g.addColorStop(0,'#000c');g.addColorStop(.6,'#0008');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(0,0,64,64)})),pl=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2);shM=inst(pl,new T.MeshBasicMaterial({map:soft,transparent:true,depthWrite:false,opacity:.5}),140);
  const be=tex(canvas(64,128,c=>{for(const x of[24,40]){c.save();c.translate(x,112);c.scale(.36,1);const g=c.createRadialGradient(0,0,2,0,-34,72);g.addColorStop(0,'#ffe7b0cc');g.addColorStop(.45,'#ffd98a55');g.addColorStop(1,'#ffd98a00');c.fillStyle=g;c.fillRect(-200,-130,400,150);c.restore()}const f=c.createLinearGradient(0,108,0,128);f.addColorStop(0,'#0000');f.addColorStop(1,'#000');c.globalCompositeOperation='destination-out';c.fillStyle=f;c.fillRect(0,108,64,20)}));beM=inst(new T.PlaneGeometry(5,13).rotateX(-Math.PI/2).rotateY(Math.PI),new T.MeshBasicMaterial({map:be,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.34,fog:false}),70);
  People.init(T,scene,HOUSE);
  // street lamps: a glow at the head, a pool of light on the ground
  {const L=city.sets.lamp.list;lampG=Look.halos(L.length);scene.add(lampG);const pt=tex(canvas(128,128,c=>{const g=c.createRadialGradient(64,64,2,64,64,64);g.addColorStop(0,'#ffcf8acc');g.addColorStop(.35,'#ffb85e55');g.addColorStop(1,'#ffa84000');c.fillStyle=g;c.fillRect(0,0,128,128)}));poolG=inst(new T.PlaneGeometry(13,13).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:pt,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.5,fog:false}),L.length);poolG.count=L.length;lamps();
   carG=Look.halos(300);carG.material.size=1.5;scene.add(carG);
   const S=city.signals;sigM=new T.InstancedMesh(new T.SphereGeometry(.13,10,8),new T.MeshBasicMaterial({toneMapped:false}),S.length*3);sigM.frustumCulled=false;S.forEach((q,i)=>{for(let k=0;k<3;k++){M5.makeTranslation(q.x+(q.ax?q.s*.12:0),q.y+k*.34,q.z+(q.ax?0:q.s*.12));sigM.setMatrixAt(i*3+k,M5);sigM.setColorAt(i*3+k,CC.set('#222'))}});scene.add(sigM)}
  fx=inst(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.26,depthWrite:false}),FX);skid=inst(new T.PlaneGeometry(.22,.95).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:'#1b181c',transparent:true,opacity:.5,depthWrite:false}),SK);
  // train
  {const g=new Geo,l=new Geo;for(let i=0;i<4;i++){const x=i*13.4;g.box(x,0,0,12.8,2.7,2.7,'#eef1f2');g.box(x,.3,0,12.85,.4,2.75,'#e5312b');l.box(x,1.2,0,11.4,.85,2.78,'#fff0c0')}const o=new T.Group;o.add(new T.Mesh(g.geo(),bodyM),new T.Mesh(l.geo(),lightM));o.position.y=10.4;o.children[0].castShadow=true;scene.add(o);scene.userData.train=o}
  // markers
  const pin=(c,label)=>{const g=new T.Group,m=new T.MeshBasicMaterial({color:c,transparent:true,opacity:.3,side:T.DoubleSide,depthWrite:false});g.add(new T.Mesh(new T.CylinderGeometry(3.4,3.4,2.2,36,1,true).translate(0,1.1,0),m));const r=new T.Mesh(new T.RingGeometry(3,3.6,32).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:c}));r.position.y=.12;g.add(r);
    if(label){const s=new T.Sprite(new T.SpriteMaterial({map:tex(canvas(512,96,x=>{x.font='400 50px Bungee,Impact,sans-serif';const w=Math.min(500,x.measureText(label).width+44);x.fillStyle='#12241de6';x.fillRect(256-w/2,6,w,84);x.fillStyle=c;x.textAlign='center';x.fillText(label,256,67,456)})),fog:false}));s.scale.set(12,2.25,1);s.position.y=6.6;g.add(s)}scene.add(g);return g};
  for(const k in JOBS){const a=JOBS[k].at();marks.push({k,...a,c:JOBS[k].c,g:pin(JOBS[k].c,JOBS[k].n)})}if(HOUSE)marks.push({k:'home',...spots.home,c:'#ffffff',g:pin('#ffffff','Home')});marks.push({k:'shop',...spots.shop,c:'#7ee08a',g:pin('#7ee08a','Bengkel')});for(const m of marks)m.g.position.set(m.x,ground(m.x,m.z),m.z);
  scene.userData.goal=pin('#fff04a','');scene.userData.goal.visible=false;
  {const g=new Geo;g.add(new T.CylinderGeometry(.75,.5,.35,14),new T.Matrix4,'#d98d3a');g.add(new T.CylinderGeometry(.6,.6,.1,14),new T.Matrix4().makeTranslation(0,.17,0),'#ffc531');const G=g.geo();seed=99;for(let i=0;i<12;i++){let x,z,n=0;do{x=cen(i*3%N)+R(-20,20);z=cen((i*5+(i/6|0))%N)+R(-20,20)}while(inside(x,z,1.6)&&n++<80);const m=new T.Mesh(G,new T.MeshLambertMaterial({vertexColors:true,emissive:'#5a3000'}));m.position.set(x,ground(x,z)+1.2,z);m.rotation.order='YXZ';m.rotation.x=1.1;m.visible=!save.tarts.includes(i);scene.add(m);tarts.push(m)}}
  // people and cars
  me=human(spots.mamak.x+3,spots.mamak.z+8,{h:Math.PI/2,tone:1});
  for(let i=0;i<34;i++){const b=[cen(rnd(0,N)|0),cen(rnd(0,N)|0)],t=rnd(0,4)|0,S=23.2,c=[[-S,-S],[S,-S],[S,S],[-S,S]],k=c[t],p=c[(t+1)%4],f=Math.random();peds.push(human(b[0]+k[0]+(p[0]-k[0])*f,b[1]+k[1]+(p[1]-k[1])*f,{b,t:(t+(i%2))%4,w:i%2?1:-1,pace:rnd(1.1,1.9)}))}
  dress();if(HOUSE){Home.interior(scene);her=human(0,0,{top:'#f0e9dd',bot:'#3b3d45',tone:1});idle();const[hx,hz]=Home.plot(),pk=(k,x,z,h,c)=>spawn(k,hx+x,hz+z,h,'parked',c);pk('hatch',15.4,16.2,0,'#e8e4da').nice=1;pk('hatch',4.9,11.2,0,'#a3231c');pk('sport',2.0,11.2,0,'#6a6d71');pk('van',2.0,6.2,0,'#8d9196')}
  const own=spawn('ev',spots.mamak.x+10,spots.mamak.z+11,Math.PI/2,'parked',save.paint||'#5a5e65');own.own=1;spawn('bike',spots.mamak.x+9,spots.mamak.z+7,Math.PI/2,'parked','#1d8f83');
  spawn('sport',spots.twin.x-12,spots.twin.z+2,Math.PI/2,'parked','#e86a9a');spawn('bike',spots.market.x+22,spots.market.z+20,0,'parked','#e5312b');spawn('van',spots.park.x+2,spots.park.z+5.5,Math.PI,'parked');spawn('hatch',spots.park.x+18,spots.park.z+5,Math.PI,'parked');spawn('sport',spots.green.x-3,spots.green.z+5,1.57,'parked','#3a3a42');
  for(let i=0;i<20;i++){const v=spawn(rpick(['hatch','hatch','taxi','van','sport','hatch','taxi']),0,900,0,'traffic');v.n=[0,0];v.d=0;const m=[me.x,me.z];me.x=me.z=9999;toRoad(v);[me.x,me.z]=m}
  baseMap();await tick(.9,'Switching on the lights');
  addEventListener('resize',size);size();cy=.5;snapCam();sync(0);ren.compile(scene,cam);ren.render(scene,cam);await tick(1,'Ready');
  const how=touch?'Left thumb moves and steers. Push up for gas, down to brake.':'W A S D or arrows to move. Space jumps on foot and drifts in a car, Shift runs, E gets in and out, H honks.';$('help').textContent=how;$('help2').textContent=how+' Drive into a coloured ring and slow down to start a job.';
  $('title').hidden=false;$('load').className='off';setTimeout(()=>$('load').remove(),600);mode='title';money(0);btns();last=performance.now();requestAnimationFrame(loop)}
let base;const mx=x=>(x+215)/430*512;
function baseMap(){base=canvas(512,512,c=>{c.fillStyle='#54655a';c.fillRect(0,0,512,512);c.fillStyle='#e6dfcf';c.fillRect(mx(-HALF-7),mx(-HALF-7),mx(HALF+7)-mx(-HALF-7),mx(HALF+7)-mx(-HALF-7));for(let j=0;j<N;j++)for(let i=0;i<N;i++){c.fillStyle=PLAN[j][i]==='P'?'#5f9a4c':'#46525c';c.fillRect(mx(cen(i)-25),mx(cen(j)-25),50/430*512,50/430*512)}c.fillStyle='#2b363e';for(const s of solids)if(s.x1-s.x0>5)c.fillRect(mx(s.x0),mx(s.z0),(s.x1-s.x0)*1.19,(s.z1-s.z0)*1.19);c.strokeStyle='#e5312b';c.lineWidth=3;c.beginPath();c.moveTo(0,mx(0));c.lineTo(512,mx(0));c.stroke()})}
const mc=$('map').getContext('2d');
function miniMap(){const c=mc,Z=1.5;c.setTransform(1,0,0,1,0,0);c.fillStyle='#54655a';c.fillRect(0,0,248,248);c.translate(124,140);c.rotate(cy+Math.PI);c.scale(Z*430/512*1.19,Z*430/512*1.19);c.translate(-mx(me.x),-mx(me.z));c.drawImage(base,0,0);
  const g=goal||(job?.foe?null:null);if(g){const a=node(me.x,me.z),b=node(g.x,g.z);c.strokeStyle='#ffe23a';c.lineWidth=6;c.lineJoin='round';c.beginPath();c.moveTo(mx(me.x),mx(me.z));const onX=Math.abs(me.x-line(a[0]))<Math.abs(me.z-line(a[1]));if(onX){c.lineTo(mx(line(a[0])),mx(line(b[1])))}else c.lineTo(mx(line(b[0])),mx(line(a[1])));c.lineTo(mx(line(b[0])),mx(line(b[1])));c.lineTo(mx(g.x),mx(g.z));c.stroke()}
  const S=1/(Z*1.0),dot=(o,r,f,edge)=>{let x=o.x,z=o.z;if(edge){const dx=x-me.x,dz=z-me.z,d=Math.hypot(dx,dz),m=66;if(d>m){x=me.x+dx/d*m;z=me.z+dz/d*m}}c.fillStyle='#10201a';c.beginPath();c.arc(mx(x),mx(z),(r+2.5)*S,0,7);c.fill();c.fillStyle=f;c.beginPath();c.arc(mx(x),mx(z),r*S,0,7);c.fill()};
  if(!job)for(const m of marks)dot(m,9,m.c,1);if(g)dot(g,10,'#ffe23a',1);for(const v of cars){if(v.ai==='police'&&heat>=1)dot(v,8,time%.4<.2?'#ff2b20':'#2b7cff',1);if(v.ai==='tow')dot(v,9,'#ff7a1f',1);if(v.ai==='rival')dot(v,8,'#c58bff',1);if(v.own&&v!==ride&&!job)dot(v,6,'#ffffff')}
  c.setTransform(1,0,0,1,124,140);c.rotate(cy-(ride?ride.h:me.h));c.fillStyle='#fff';c.strokeStyle='#10201a';c.lineWidth=4;c.beginPath();c.moveTo(0,-15);c.lineTo(11,12);c.lineTo(0,6);c.lineTo(-11,12);c.closePath();c.stroke();c.fill()}
let dpr=Math.min(devicePixelRatio||1,2);
function size(){const w=innerWidth,h=innerHeight;if(!w||!h)return;ren.setPixelRatio(dpr);ren.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?74:58;cam.updateProjectionMatrix()}

/* ---------- camera ---------- */
let snap=1;const snapCam=()=>snap=1;
function camera(dt){
  const v=ride,s=v?Math.hypot(v.vx,v.vz):0;
  if(mode==='title'){const a=time*.07+.6;camP.set(Math.cos(a)*112-10,46+Math.sin(time*.2)*5,Math.sin(a)*112);lookP.set(10,22,0)}
  else{
    if(v&&drag<=0){const a=s>5&&v.vf>0?wrap(Math.atan2(v.vx,v.vz)-v.h)*.45+v.h:v.h;cy=wrap(cy+wrap(a-cy)*Math.min(1,dt*(s>1?4.2:1.4)));cp+=(0-cp)*dt*2}
    if(me.in&&!snap||me.in){const e=me.in;if(cine){camP.set(...cine.cam);lookP.set(...cine.at)}else{const bob=Math.sin(me.ph)*Math.min(1,me.sp)*.018,p=-cp*.75;camP.set(me.x,me.y+1.56+bob,me.z);lookP.set(me.x+Math.sin(cy)*Math.cos(p),me.y+1.56+bob+Math.sin(p),me.z+Math.cos(cy)*Math.cos(p))}snap=0;const F=innerWidth<innerHeight?82:66;if(Math.abs(F-cam.fov)>.1){cam.fov=F;cam.updateProjectionMatrix()}if(cam.near!==.06){cam.near=.06;cam.updateProjectionMatrix()}cam.position.copy(camP);cam.lookAt(lookP);scene.userData.sky.position.set(camP.x,-6,camP.z);return}if(cam.near!==.4){cam.near=.4;cam.updateProjectionMatrix()}
    if(!v&&drag<=0&&me.sp>1)cy=wrap(cy+wrap(me.h-cy)*Math.min(1,dt*1.1)*(Math.abs(wrap(me.h-cy))>2.4?.15:1));
    const D=v?(v.K===KIND.bike?6:7.4)+s*.075:3.7,H=v?2.75+s*.016:2.15,f=[Math.sin(cy),Math.cos(cy)];let d=D;const y=me.y+H+cp*3;
    for(let k=1;k<=10;k++){const t=k/10*D,x=me.x-f[0]*t,z=me.z-f[1]*t;if(cells[cellOf(x,z)].some(b=>b.h>y-.5&&x>b.x0-.5&&x<b.x1+.5&&z>b.z0-.5&&z<b.z1+.5)){d=Math.max(1.6,t-D/10);break}}
    const tx=me.x-f[0]*d,tz=me.z-f[1]*d,k=snap?1:Math.min(1,dt*14);camP.x+=(tx-camP.x)*k;camP.z+=(tz-camP.z)*k;camP.y+=(y+(D-d)*.35-camP.y)*(snap?1:Math.min(1,dt*7));const ah=v?4+s*.1:1;const lx=me.x+f[0]*ah,lz=me.z+f[1]*ah,ly=me.y+(v?1.2:1.5)-cp*1.5;if(snap)lookP.set(lx,ly,lz);else{lookP.x=lx;lookP.z=lz;lookP.y+=(ly-lookP.y)*Math.min(1,dt*10)}snap=0;
    const F=(innerWidth<innerHeight?72:57)+(calm?0:clamp(s-12,0,30)*.42);if(Math.abs(F-cam.fov)>.1){cam.fov+=(F-cam.fov)*Math.min(1,dt*4);cam.updateProjectionMatrix()}}
  if(window.KL?.camAt){camP.set(...KL.camAt[0]);lookP.set(...KL.camAt[1])}cam.position.copy(camP);if(shakeT>0&&!calm){const a=shakeT*shakeT*.8;cam.position.x+=rnd(-a,a);cam.position.y+=rnd(-a,a);cam.position.z+=rnd(-a,a)}cam.lookAt(lookP);scene.userData.sky.position.set(cam.position.x,-6,cam.position.z)}

/* ---------- each frame ---------- */
const keys={},joy={x:0,y:0,id:null},press={};let drag=0,dragId=null,driftT=0,driftS=0,nearT=0;
/* jumping: roof and bonnet heights come from the car models, so you can climb on them */
const roofOf=v=>window.CARS?.[v.k]?.roof||(v.K===KIND.bike?1:1.9),bonnet=v=>v.k==='van'||v.K===KIND.bike?roofOf(v):roofOf(v)*.68;
function floorAt(o,dt){let g=ground(o.x,o.z);for(const b of cells[cellOf(o.x,o.z)])if(!b.off&&b.h<=o.y+.12&&b.h>g&&o.x>b.x0-.25&&o.x<b.x1+.25&&o.z>b.z0-.25&&o.z<b.z1+.25)g=b.h;
  for(const v of cars){const s=Math.sin(v.h),c=Math.cos(v.h),dx=o.x-v.x,dz=o.z-v.z;if(Math.abs(dx)+Math.abs(dz)>7)continue;const f=Math.abs(dx*s+dz*c)/v.K.L,l=Math.abs(-dx*c+dz*s);if(f>.54||l>v.K.W/2+.1)continue;const t=v.y+roofOf(v)+(bonnet(v)-roofOf(v))*clamp((f-.17)/.16,0,1);if(o.y>v.y+bonnet(v)-.3&&t>g&&t<o.y+.6){g=t;if(!o.air&&v.vx!==undefined){o.x+=v.vx*dt;o.z+=v.vz*dt}}}return g}
function fall(o,g,dt){if(!o.air&&o.y>g+.45){o.air=1;o.vy=0}if(o.air){o.vy-=17*dt;o.y+=o.vy*dt;if(o.y<=g&&o.vy<0){o.y=g;o.air=0;if(o===me&&o.vy<-4)tone(95,.09,.16,'triangle',55);o.vy=0}}else o.y+=(g-o.y)*Math.min(1,dt*14)}
const jump=()=>{if(mode!=='play'||ride||cine||me.air)return;me.air=1;me.vy=me.in?4:7.2;tone(210,.12,.12,'triangle',330);if(her?.with&&!her.air&&!her.pose)her.hop=.16};
function input(dt){
  let x=joy.x,y=joy.y;const k=(a,b)=>keys[a]||keys[b];if(k('KeyA','ArrowLeft'))x=-1;if(k('KeyD','ArrowRight'))x=1;if(k('KeyW','ArrowUp'))y=1;if(k('KeyS','ArrowDown'))y=-1;const act=press.a||keys.ShiftLeft||ride&&keys.Space;
  if(ride){ride.st=Math.abs(x)<.12?0:Math.sign(x)*Math.pow((Math.abs(x)-.12)/.88,1.35);ride.thr=y>.12?Math.min(1,y*1.5):y<-.3?-1:joy.id!=null&&Math.abs(x)>.35?.55:0;ride.hb=act?1:0;return}
  const m=Math.min(1,Math.hypot(x,y)),want=m>.15&&!cine?m*(me.in?(act?2.6:1.7):act?8.2:4.6):0;me.sp+=(want-me.sp)*Math.min(1,dt*9);
  if(want){const fx=Math.sin(cy),fz=Math.cos(cy),a=Math.atan2(fx*y-fz*x,fz*y+fx*x);me.h=wrap(me.h+wrap(a-me.h)*Math.min(1,dt*11))}
  me.x+=Math.sin(me.h)*me.sp*dt;me.z+=Math.cos(me.h)*me.sp*dt;me.ph+=stride(me.sp)*dt;if(cine)return;if(me.in){boxHit(me,.2,Home.box);boxHit(me,.2,Home.box);fall(me,Home.fy,dt);return}const E=HALF+10;me.x=clamp(me.x,-E,E);me.z=clamp(me.z,-E,E);boxHit(me,.45,cells[cellOf(me.x,me.z)].concat(pillars));
  for(const v of cars){const s=Math.sin(v.h),c=Math.cos(v.h),dx=me.x-v.x,dz=me.z-v.z;if(Math.abs(dx)+Math.abs(dz)>7||me.y>v.y+bonnet(v)-.3)continue;let f=dx*s+dz*c,l=-dx*c+dz*s;const F=v.K.L/2+.4,L=v.K.W/2+.4;if(Math.abs(f)<F&&Math.abs(l)<L){if(F-Math.abs(f)<L-Math.abs(l))f=Math.sign(f||1)*F;else l=Math.sign(l||1)*L;me.x=v.x+f*s-l*c;me.z=v.z+f*c+l*s}}
  fall(me,floorAt(me,dt),dt)}
function world(dt){
  input(dt);
  for(const v of[...cars])if(v.ai==='traffic')traffic(v,dt);
  policeStep(dt);
  for(const v of cars)if(v===ride||v.ai!=='parked'||v.vx*v.vx+v.vz*v.vz>.02||v.air||v.w*v.w>.01){if(v.ai==='parked')v.hb=1,v.thr=0;step(v,dt);if(v.ai==='parked'){const k=Math.exp(-1.6*dt);v.vx*=k;v.vz*=k}}
  carHits();if(ride){me.x=ride.x;me.z=ride.z;me.y=ride.y;me.h=ride.h}
  for(const p of peds)pedStep(p,dt);props(dt);
  if(HOUSE)homeStep(dt);if(job)job.tick(dt)}
function sync(dt){
  // wheels, shadows, beams
  let w=0,ws=0,wa=0,s=0,b=0;const wm=new THREE.Matrix4,flat=new THREE.Vector3;for(const v of cars){pose(v);v.g.updateMatrix();const show=Math.abs(v.x-me.x)<210&&Math.abs(v.z-me.z)<210;v.g.visible=show||mode==='title';if(!v.g.visible)continue;detail(v);
    const L=v.K.L,W=v.K.W,bk=v.K===KIND.bike,FC=CARS[v.k];if(FC){const ae=FC.w==='aero',I=ae?whA:whS,sc=FC.rw/(ae?.368:.352);for(const z of FC.wb)for(const x of[-1,1]){const i=ae?wa++:ws++;if(i>=(ae?40:200))continue;Q4.setFromEuler(new THREE.Euler(x*v.spin,(z>0?-v.sv*.5:0)+(x<0?Math.PI:0),0,'YXZ'));M5.compose(V3.set(x*FC.tr,FC.rw,z),Q4,flat.set(sc,sc,sc));wm.multiplyMatrices(v.g.matrix,M5);I.setMatrixAt(i,wm)}}else for(const z of[L*.31,-L*.3])for(const x of bk?[0]:[-1,1]){if(w>=58)break;Q4.setFromEuler(new THREE.Euler(v.spin,z>0?-v.sv*.5:0,0,'YXZ'));M5.compose(V3.set(x*(W/2-.1),.34,bk?z*1.05:z),Q4,bk?flat.set(.55,.95,.95):S1);wm.multiplyMatrices(v.g.matrix,M5);whM.setMatrixAt(w++,wm)}
    Q4.setFromEuler(new THREE.Euler(0,v.h,0));const g=ground(v.x,v.z);if(s<138){M5.compose(V3.set(v.x,g+.07,v.z),Q4,flat.set(W*1.5,1,L*1.25));shM.setMatrixAt(s++,M5)}
    if(v.ai!=='parked'&&b<70&&v.y<g+.6){M5.compose(V3.set(v.x+Math.sin(v.h)*(L/2+6.2),g+.09,v.z+Math.cos(v.h)*(L/2+6.2)),Q4,S1);beM.setMatrixAt(b++,M5)}
    if(v.sir){const on=v.ai==='tow'||heat>=1;v.sir[0].material=on&&time%.36<.18?bluM:redM;v.sir[1].material=on&&time%.36<.18?redM:bluM}
    if(v.hp<45&&Math.random()<dt*(v.hp<20?16:7))puff(v.x+Math.sin(v.h)*L*.38,v.y+1,v.z+Math.cos(v.h)*L*.38,{vy:2,s:.16,gs:.45,c:v.hp<20?'#3a3436':'#cfc6c2',life:1.1})}
  for(const p of peds)if(s<138&&Math.abs(p.x-me.x)<70&&Math.abs(p.z-me.z)<70){Q4.identity();M5.compose(V3.set(p.x,ground(p.x,p.z)+.05,p.z),Q4,flat.set(1,1,1));shM.setMatrixAt(s++,M5)}
  if(!ride){Q4.identity();M5.compose(V3.set(me.x,ground(me.x,me.z)+.06,me.z),Q4,flat.set(1.1,1,1.1));shM.setMatrixAt(s++,M5)}
  whM.count=w;whS.count=Math.min(200,ws);whA.count=Math.min(40,wa);whS.instanceMatrix.needsUpdate=whA.instanceMatrix.needsUpdate=true;shM.count=s;beM.count=b;whM.instanceMatrix.needsUpdate=shM.instanceMatrix.needsUpdate=beM.instanceMatrix.needsUpdate=true;
  // headlight and tail-light glow, only when they face you
  {const a=carG.geometry.attributes;let n=0;for(const v of cars){if(!v.g.visible||v.ai==='parked'||n>294)continue;const s=Math.sin(v.h),c=Math.cos(v.h),dx=cam.position.x-v.x,dz=cam.position.z-v.z,d=Math.hypot(dx,dz)||1;if(d>150)continue;const f=(dx*s+dz*c)/d,e=f>0?1:-1,k=Math.abs(f)**2*(e>0?1:v.thr<0?1:.45),L=v.K.L/2+.1,bk=v.K===KIND.bike;for(const q of bk?[0]:[-1,1]){const l=q*v.K.W*.38;a.position.setXYZ(n,v.x+s*L*e+c*l,v.y+(bk?.95:.68),v.z+c*L*e-s*l);e>0?a.color.setXYZ(n,k,k*.9,k*.7):a.color.setXYZ(n,k,k*.08,k*.04);n++}}
   carG.geometry.setDrawRange(0,n);a.position.needsUpdate=a.color.needsUpdate=true;
   const st=signal(1)+''+signal(0);if(st!==sigP){sigP=st;city.signals.forEach((q,i)=>{const x=signal(q.ax);for(let k=0;k<3;k++)sigM.setColorAt(i*3+k,CC.set(x===k?['#35ff9a','#ffb01f','#ff2a1c'][k]:['#0c2a1b','#2e2008','#2e0b08'][k]))});sigM.instanceColor.needsUpdate=true}
   Look.uT.value=time;if(v0(ride)&&ride.vx*ride.vx+ride.vz*ride.vz>1&&ground(ride.x,ride.z)===0&&frameN%4===0&&Math.hypot(ride.vx,ride.vz)>14)puff(ride.x-Math.sin(ride.h)*2,.15,ride.z-Math.cos(ride.h)*2,{vx:rnd(-.6,.6),vy:.5,vz:rnd(-.6,.6),s:.07,gs:.35,c:'#b9a08e',life:.45})}
  drawPeople();drawFx(dt);
  const tr=scene.userData.train;tr.position.x=((time*24)%1100)-560;
  for(const m of marks){m.g.visible=!job&&mode==='play'&&!me.in;if(m.k==='home'){m.g.scale.set(.5,.5,.5);m.g.children[2].visible=!near2(m,16);m.g.children[2].position.y=13}m.g.children[0].rotation.y=time;m.g.children[0].material.opacity=.24+Math.sin(time*3)*.08}
  const G=scene.userData.goal;G.visible=!!goal;if(goal){const r=job?.k==='race'?2.6:1;G.position.set(goal.x,ground(goal.x,goal.z),goal.z);G.scale.set(r,r*(1+Math.sin(time*4)*.06),r)}
  for(const t of tarts)t.rotation.y=time*2;
  for(let i=bubs.length;i--;){const u=bubs[i];u.t-=dt;u.s.position.set(u.o.x,(u.o.y||0)+2.7,u.o.z);if(u.t<0){scene.remove(u.s);u.s.material.map.dispose();u.s.material.dispose();bubs.splice(i,1)}}
  camera(dt);
  // the sharp shadow area travels with you, moving in whole texels so edges don't crawl
  {const a=mode==='title'?0:52,q=176/2048,x=Math.round(((mode==='title'?lookP.x:me.x)+Math.sin(cy)*a)/q)*q,z=Math.round(((mode==='title'?lookP.z:me.z)+Math.cos(cy)*a)/q)*q;sun.target.position.set(x,0,z);sun.position.set(x-150,112,z+95);sun.target.updateMatrixWorld();ren.shadowMap.needsUpdate=lite?frameN%3===0:true}}
let hudT=0,frameN=0;
function rules(dt){
  // drifting pays
  if(ride&&!ride.air&&Math.abs(ride.vl)>4.2&&ride.vf>6){driftT+=dt;driftS+=Math.abs(ride.vl)*dt*1.1;if(frameN%3===0){mark(ride);puff(ride.x-Math.sin(ride.h)*1.4,ride.y+.3,ride.z-Math.cos(ride.h)*1.4,{vx:rnd(-1,1),vy:.8,vz:rnd(-1,1),s:.2,gs:.6,c:'#eadfd8',life:.75})}}else if(driftT){if(driftT>.8)gain(Math.round(driftS),'Drift');driftT=driftS=0}
  if(ride&&ride.vf>17){for(const v of cars)if(v!==ride&&v.ai==='traffic'){const d=Math.hypot(v.x-ride.x,v.z-ride.z);if(d<3.3&&!v.nm)v.nm=time;if(v.nm&&d>5){if(!v.mad||time-v.mad>2)gain(10,'Close shave');v.nm=0}}}
  tarts.forEach((t,i)=>{if(t.visible&&Math.hypot(t.position.x-me.x,t.position.z-me.z)<2.6){t.visible=false;save.tarts.push(i);gain(50,'Golden tart');big(`${save.tarts.length} of 12 tarts`,save.tarts.length===12?'All found! RM 1,000 bonus':'');if(save.tarts.length===12)money(1000);tune([784,988,1175])}});
  if(!job&&goal?.gps&&near2(goal,9)){goal=null;pop('You’re here')}near=null;if(!ride&&!me.in){let b=4.2;for(const v of cars){if(v.ai==='police'||v.ai==='rival'||v.ai==='tow')continue;const d=Math.hypot(v.x-me.x,v.z-me.z);if(d<b&&Math.hypot(v.vx,v.vz)<6){b=d;near=v}}}
  if(!me.in)$('e').classList.toggle('dn',!!near);if(near&&!nearT){pop(`${touch?'Get in':'Press E'}: ${near.K.n}`)}nearT=near?1:0;
  cool-=dt;if(!job&&cool<0){const m=me.in?null:marks.find(m=>near2(m,m.r||4.6)&&(m.k!=='home'||!ride));if(m&&sp()<7){if(offer!==m){offer=m;const a=$('ask'),J=JOBS[m.k];const H=m.k==='home';a.children[0].textContent=J?J.n:H?'Home sweet home':'Bengkel Laju';a.children[1].textContent=J?J.d:H?'Head up to your room.':'Repairs, resprays and a bigger engine.';a.children[2].textContent=J?'Start':'Go in';a.hidden=false}}else if(offer&&!near2(offer,6)){offer=null;$('ask').hidden=true}}
  if(toFill&&Math.random()<dt*.3){toFill--;const v=spawn(rpick(['hatch','taxi','van']),0,900,0,'traffic');v.n=[0,0];v.d=0;toRoad(v)}
  if(cars.length>40){const v=cars.find(v=>v!==ride&&!v.own&&v.ai==='parked'&&far(v,120));if(v)kill(v)}for(const v of cars)if(v.temp&&!v.nice&&v.ai==='traffic'&&far(v,120)){kill(v);break}
  hudT-=dt;if(hudT<0){hudT=.1;hudJob();document.querySelectorAll('#heat i').forEach((e,i)=>e.classList.toggle('on',i<(heat|0)));if(ride){$('spd').firstElementChild.textContent=Math.round(Math.abs(ride.vf)*3.6);const h=q('#hp i');h.style.width=ride.hp+'%';h.style.background=ride.hp<30?'#ff5a45':'#7ee08a'}}}
function advance(dt){time+=dt;shakeT=Math.max(0,shakeT-dt*1.4);drag-=dt;if(mode==='play'){const n=Math.max(1,Math.ceil(dt/.0175));for(let i=0;i<n;i++)world(dt/n);rules(dt)}else if(mode==='title'){for(const v of cars)if(v.ai==='traffic'){traffic(v,dt);step(v,dt)}for(const p of peds)pedStep(p,dt);props(dt)}frameN++}
let last=0,slow=0,cnt=0;
function loop(now){requestAnimationFrame(loop);const raw=(now-last)/1000,dt=clamp(raw,.001,.05);last=now;sound();if(mode==='pause'||window.KL?.hold)return;advance(dt);sync(dt);ren.render(scene,cam);if(mode==='play'&&frameN%2)miniMap();
  // drop resolution when the phone struggles
  if(raw<.2){slow+=raw;if(++cnt===50){const f=50/slow;if(f<43){if(!lite)lite=1;else if(dpr>1){dpr=Math.max(1,dpr-.25);size()}}cnt=0;slow=0}}}

/* ---------- controls ---------- */
const gl=$('gl'),stick=$('stick'),knob=stick.firstElementChild;let jc=[0,0],dl=[0,0];
gl.addEventListener('pointerdown',e=>{if(mode!=='play')return;wake();if(e.pointerType!=='mouse'&&e.clientX<innerWidth*.55&&e.clientY>innerHeight*.3&&joy.id==null){joy.id=e.pointerId;jc=[clamp(e.clientX,75,innerWidth*.55),clamp(e.clientY,80,innerHeight-75)];stick.style.left=jc[0]-63+'px';stick.style.top=jc[1]-63+'px';stick.style.bottom='auto'}else if(dragId==null){dragId=e.pointerId;dl=[e.clientX,e.clientY]}try{gl.setPointerCapture(e.pointerId)}catch{}});
gl.addEventListener('pointermove',e=>{if(e.pointerId===joy.id){let x=(e.clientX-jc[0])/52,y=(jc[1]-e.clientY)/52;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}joy.x=x;joy.y=y;knob.style.transform=`translate(${x*46}px,${-y*46}px)`}else if(e.pointerId===dragId){cy=wrap(cy-(e.clientX-dl[0])*.006);cp=clamp(cp+(e.clientY-dl[1])*.005,me.in?-1.2:-.5,1.3);dl=[e.clientX,e.clientY];drag=1.4}});
const up=e=>{if(e.pointerId===joy.id){joy.id=null;joy.x=joy.y=0;knob.style.transform='';stick.style.cssText=''}if(e.pointerId===dragId)dragId=null};for(const n of['pointerup','pointercancel','lostpointercapture'])gl.addEventListener(n,up);
for(const b of['a','e','h']){const o=$(b);o.addEventListener('pointerdown',e=>{e.preventDefault();wake();press[b]=1;if(b==='a')o.classList.add('dn');if(b==='e')useE();if(b==='h'){if(ride)horn();else jump()}});for(const n of['pointerup','pointercancel','pointerleave'])o.addEventListener(n,()=>{press[b]=0;if(b==='a')o.classList.remove('dn')})}
const horn=()=>{if(!ride)return;honk(ride);for(const p of peds)if(!far(p,16)&&!(p.mad>0))p.run=2;for(const v of cars)if(v.ai==='traffic'&&!far(v,14))v.ign=1.5};
document.addEventListener('touchmove',e=>{if(!e.target.closest('.modal'))e.preventDefault()},{passive:false});document.addEventListener('gesturestart',e=>e.preventDefault());document.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{if(e.code==='Escape'||e.code==='KeyP'){if(mode==='play')halt();else if(mode==='pause'&&!$('pause').hidden)resume();return}if(mode!=='play')return;if(/^(Arrow|Space)/.test(e.code))e.preventDefault();if(e.repeat)return;keys[e.code]=1;if(e.code==='KeyE'||e.code==='KeyF')useE();if(e.code==='KeyH')horn();if(e.code==='Space')jump();if(e.code==='Enter'&&offer)accept()});addEventListener('keyup',e=>keys[e.code]=0);
const clear=()=>{for(const k in keys)keys[k]=0;for(const k in press)press[k]=0;joy.id=null;joy.x=joy.y=0;knob.style.transform='';dragId=null};
const labels=()=>{$('snd').textContent='Sound: '+(save.mute?'off':'on');$('mus').textContent='Radio: '+(save.music?'on':'off');$('stats').textContent=`Golden tarts ${save.tarts.length} of 12. Jobs done: ${Object.values(save.done).reduce((a,b)=>a+b,0)}.`};
const halt=()=>{if(mode!=='play')return;mode='pause';clear();labels();$('pause').hidden=false},resume=()=>{mode='play';$('pause').hidden=$('shop').hidden=true;last=performance.now()};
const on=(i,f)=>$(i).addEventListener('click',()=>{wake();f()});
on('play',()=>{mode='play';$('title').hidden=true;$('hud').hidden=false;cy=Math.PI/2;snapCam();setTimeout(()=>big('Night shift','Grab your car, or roll into a coloured ring'),500)});on('pz',halt);$('pz').addEventListener('pointerdown',e=>{e.preventDefault();halt()});on('on',resume);
on('snd',()=>{save.mute=!save.mute;if(out)out.gain.value=save.mute?0:1;keep();labels()});on('mus',()=>{save.music=!save.music;keep();labels()});
on('tod',()=>fade(()=>setTime({dusk:'night',night:'day',day:'dusk'}[tod]),'Changing the light'));on('lapx',()=>{$('lap').hidden=true;mode='play';last=performance.now()});document.querySelectorAll('#gps button').forEach(b=>b.addEventListener('click',()=>{const m=marks.find(m=>m.k===b.dataset.k);goal={x:m.x,z:m.z,gps:1};$('lap').hidden=true;mode='play';last=performance.now();big('GPS set','Follow the yellow line on the map')}));
on('free',()=>{if(me.in){resume();return goOut()}const o=ride||me,[i,j]=node(o.x,o.z);o.x=line(i)+(ride?3.5:9);o.z=line(j)+(ride?14:9);o.y=.2;if(ride)Object.assign(ride,{h:0,vx:0,vz:0,w:0,rol:0,pit:0,air:0});me.x=o.x;me.z=o.z;cy=0;snapCam();resume()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)halt()});
const accept=()=>{const m=offer;if(!m)return;if(m.k==='home')return goHome();if(m.k==='shop'){if(!ride)return big('Bring a car','Then we can talk');openShop()}else start(m.k)};$('tip').addEventListener('click',()=>{wake();homeUse()});q('#ask button').addEventListener('click',()=>{wake();accept()});
function openShop(){mode='pause';clear();$('ask').hidden=true;offer=null;cool=4;const u=()=>{$('sm').textContent=`You have RM ${save.cash.toLocaleString()}. Driving: ${ride.K.n}.`;$('fix').disabled=save.cash<50||ride.hp>=100;const p=[300,700,1500][save.eng];$('eng').disabled=!ride.own||p===undefined||save.cash<p;$('eng').children[0].textContent=!ride.own?'Engine: your own car only':p===undefined?'Engine: fully tuned':'Engine stage '+(save.eng+1);$('eng').children[1].textContent=p&&ride.own?'RM '+p:'';document.querySelectorAll('#cols button').forEach(b=>b.disabled=save.cash<100)};
  $('fix').onclick=()=>{money(-50);ride.hp=100;ride.spoilt=0;tune([392,523]);u()};$('eng').onclick=()=>{money(-[300,700,1500][save.eng]);save.eng++;keep();tune([523,659,784]);u()};
  $('cols').innerHTML=PAINT.slice(0,6).map((c,i)=>`<button style="background:${c}" data-c="${c}" aria-label="${['Red','Yellow','Teal','Blue','Cream','Charcoal'][i]}"></button>`).join('');$('cols').onclick=e=>{const c=e.target.dataset.c;if(!c||save.cash<100)return;money(-100);const[a]=shape(ride.k,c);ride.bm.geometry=a;ride.col=c;if(ride.own){save.paint=c;keep()}heat=0;tune([659,880]);u();$('sm').textContent+=' Fresh paint, clean record.'};
  u();$('shop').hidden=false}
on('out',()=>{$('shop').hidden=true;mode='play';last=performance.now()});
window.KL={setTime,goHome,DO:k=>DO[k](),company:v=>company(v),get item(){return item},get cine(){return cine},set cp(v){cp=v},get s(){return{her,tod,me,ride,cars,heat,job,goal,mode,save,peds,marks,offer}},hold:false,leave,run(sec,fn){for(let t=0;t<sec;t+=1/60){fn&&fn();advance(1/60);sync(1/60)}},draw(){sync(.001);ren.render(scene,cam);miniMap();return[ren.info.render.calls,ren.info.render.triangles]},press:keys,enter,start,wanted,snapCam,chase,set cy(v){cy=v}};
init().catch(e=>{console.error(e);const l=$('lt');l.textContent=e.message==='net'?'The 3D engine didn’t download. Check your connection and reload.':'This device couldn’t start the 3D view. Try another browser.';q('#bar').hidden=true});
}
