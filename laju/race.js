// Laju GP: driving, rivals, cameras, two-player split, ghosts, sound, menus.
{
const $=i=>document.getElementById(i),q=(s,o=document)=>o.querySelector(s),all=(s,o=document)=>[...o.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,touch=matchMedia('(pointer:coarse)').matches,HOME='https://derektanjh.github.io/games/laju/';
const KIND={ // top speed m/s, pull, turn-in, drift charge
 ev:{n:'Electric sedan',d:'Silent and quick away',max:55,acc:21,turn:1,chg:1,L:4.75,W:1.9},sport:{n:'Halilintar GT',d:'Fastest on the straights',max:57.5,acc:17,turn:.96,chg:.95,L:4.49,W:1.92},hatch:{n:'Kura 1.3',d:'Small, loves a drift',max:53,acc:20,turn:1.1,chg:1.3,L:3.9,W:1.75},
 taxi:{n:'Teksi',d:'Knows every shortcut',max:54,acc:19,turn:1.03,chg:1.1,L:4.58,W:1.82},police:{n:'Police car',d:'Lights on, no rules',max:55.5,acc:18.5,turn:1,chg:1,L:4.6,W:1.9},van:{n:'Tongkang Van',d:'Slow to start, hard to push',max:55.5,acc:14,turn:.93,chg:1.15,L:4.9,W:2,heavy:1}};
const KS=Object.keys(KIND),COL=['#5a5e65','#c3201a','#e8507a','#f0b31c','#1d8f83','#2460b8','#e6e3da','#17181c'],CN=['Grey','Red','Pink','Yellow','Teal','Blue','Cream','Black'];
const LEVEL=[['Easy',.82],['Medium',.94],['Hard',1.03]];
let save={mode:0,track:0,level:0,just:0,car:[0,1],col:[0,2],help:1,same:0,mute:0,music:1,name:'',best:{}};try{const s=JSON.parse(localStorage.getItem('laju')||'{}');save={...save,...s}}catch{}
const keep=()=>{try{localStorage.setItem('laju',JSON.stringify(save))}catch{}};
let ren,scene,sun,hemi,sky,S,C,cars=[],hum=[],views=[],mode='load',time=0,clockT=0,laps=3,fx,hot,glow,refl,whS,whA,bodyM,lightM,skid,skN=0,beM,shM,ghost=null,rival=null,rec=null,over=0,busy=0,skyK={};
const M4=()=>new THREE.Matrix4;let A4,B4,Q1,E1,V1,V2,ONE;

/* ---------- ghosts: four samples a second, two bytes each ---------- */
const DT=.25;
const enc=o=>{const nm=new TextEncoder().encode((o.n||'').slice(0,12)).slice(0,36),b=[1,o.t,o.c,o.p,o.ms>>16&255,o.ms>>8&255,o.ms&255,nm.length,...nm];let s=o.s[0];b.push(clamp(Math.round(-s),0,255));s=-b[b.length-1];o.s.forEach((v,i)=>{if(i){const d=clamp(Math.round((v-s)*10),0,255);s+=d/10;b.push(d)}else b.push(0);b.push(clamp(Math.round(o.l[i]*12+128),0,255))});return btoa(String.fromCharCode(...b)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const dec=t=>{try{const b=Uint8Array.from(atob(t.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));if(b[0]!==1||b[1]>=COURSES.length||b[2]>=KS.length||b[3]>=COL.length||b.length<60||b.length>4000)return null;const o={t:b[1],c:b[2],p:b[3],ms:b[4]<<16|b[5]<<8|b[6],n:new TextDecoder().decode(b.slice(8,8+Math.min(b[7],36))).slice(0,12),s:[],l:[]};let i=8+b[7],s=-b[i++];for(;i+1<b.length;i+=2){s+=b[i]/10;o.s.push(s);o.l.push((b[i+1]-128)/12)}return o.ms>5000&&o.s.length>20?o:null}catch{return null}};
const fmt=ms=>{ms=Math.max(0,Math.round(ms/10));return`${ms/6000|0}:${String((ms/100|0)%60).padStart(2,'0')}.${String(ms%100).padStart(2,'0')}`};
const ord=n=>n+(['th','st','nd','rd'][n]||'th');

/* ---------- cars ---------- */
let ghM;
function newCar(k,col,o={}){const K=KIND[k],[a,b]=Look.fleetBody(k,col),g=new THREE.Group;g.rotation.order='YXZ';const bm=new THREE.Mesh(a,o.ghost?ghM:bodyM),lm=new THREE.Mesh(b,o.ghost?ghM:lightM);g.add(bm,lm);bm.castShadow=!o.ghost;bm.receiveShadow=!o.ghost;scene.add(g);
  return{K,k,col,g,x:0,y:0,z:0,h:0,vh:0,v:0,st:0,dr:0,chg:0,boost:0,lat:0,s:0,i:0,prog:0,slip:0,spin:0,pit:0,rol:0,draft:0,lap:0,done:0,wrong:0,hurt:0,hum:-1,skill:1,bias:0,name:K.n,...o}}
function place(c,prog,lat){const s=mod(prog,C.L),p=C.at(s,lat);Object.assign(c,{x:p[0],y:p[1],z:p[2],h:p[3],vh:p[3],i:Math.round(s/C.ds)%C.N,prog,lat,s,v:0,st:0,dr:0,chg:0,boost:0,slip:0,lap:0,done:0})}
function clearCars(){for(const c of cars)scene.remove(c.g);if(ghost)scene.remove(ghost.g);cars=[];hum=[];ghost=null}
// follow the racing line; used by rivals after contact, by finished cars and by the tests
function auto(c){const a=c.s+6+c.v*.42,o=C.get('o',a),p=C.at(a,o),e=wrap(Math.atan2(p[0]-c.x,p[2]-c.z)-c.vh),lim=C.get('v',c.s+c.v*.3);return{st:clamp(-e*4.2,-1,1),dr:c.v>lim*1.12&&Math.abs(e)<.05}}
const lev=x=>x>1.7?3:x>.95?2:x>.42?1:0;
function drive(c,inp,dt,help){
  const K=c.K,HW=C.W/2,off=Math.abs(c.lat)>HW+.9;let max=K.max*(c.mul||1)*(c.dr?.985:1);if(c.boost>0){c.boost-=dt;max*=1.2}max*=1+.055*c.draft;if(off)max*=.6;
  c.st+=clamp(inp.st-c.st,-dt*7,dt*7);
  if(c.v<max)c.v+=(K.acc*(1-(c.v/max)**2)+(c.boost>0?26:0))*dt;else c.v+=Math.max(-26*dt,(max-c.v)*2.2*dt);
  // drift: press while turning. Pressed straight ahead it brakes
  if(inp.dr&&!c.dr&&!c.lock&&c.v>15&&Math.abs(c.st)>.22){c.dr=Math.sign(c.st);c.chg=0;c.hop=1}
  if(inp.dr&&!c.dr&&Math.abs(inp.st)<.15&&c.v>7){c.v-=30*dt;c.brk=1}else c.brk=0;
  if(c.dr&&(!inp.dr||c.v<11||off)){const l=lev(c.chg);if(l&&!off){c.boost=[0,.8,1.4,2.1][l];c.v+=2+l;event(c,'boost',l)}c.dr=0;c.chg=0}
  let yr;if(c.dr){yr=c.dr*(.7+.52*c.st*c.dr)*Math.min(2.3,46/Math.max(c.v,8))*K.turn;c.chg+=dt*K.chg*(.75+.45*Math.max(0,c.st*c.dr))}else yr=c.st*Math.min(1.9,33/Math.max(c.v,9))*K.turn*Math.min(1,c.v/6);
  const k=C.get('k',c.s+c.v*.1),e=wrap(c.h-C.get('h',c.s+c.v*.14));
  if(help){yr+=k*c.v*(c.dr?.5:.56);if(!c.dr&&Math.abs(inp.st)<.1)yr+=clamp(e*2.1,-.9,.9);const w=sst(HW-1.5,C.wall-1.2,Math.abs(c.lat));yr-=w*Math.sign(c.lat)*.55*Math.min(1,c.v/12)}
  if(help&&c.dr)yr+=clamp(e*1.3,-.45,.45);
  // hard cornering scrubs speed away; sliding keeps most of it
  c.v-=Math.max(0,Math.abs(yr)*c.v-27)*(c.dr?.07:.5)*(c.boost>0?.5:1)*dt;
  c.h=wrap(c.h-yr*dt);c.yr=yr;c.vh=wrap(c.vh+wrap(c.h-c.vh)*Math.min(1,dt*(c.dr?5.4:9)));c.slip+=((c.dr*.4+c.st*.04)-c.slip)*Math.min(1,dt*7);
  const s0=c.s;c.x+=Math.sin(c.vh)*c.v*dt;c.z+=Math.cos(c.vh)*c.v*dt;C.find(c);
  const W=C.wall-c.K.W/2-.12;if(Math.abs(c.lat)>W){const sg=Math.sign(c.lat),rh=C.get('h',c.s),a=wrap(c.vh-rh),into=-Math.sin(a)*sg*c.v,p=C.at(c.s,sg*W);c.x=p[0];c.z=p[2];c.lat=sg*W;
    if(into>0){const d=Math.cos(a)>=0?rh:rh+Math.PI;c.vh=d+sg*.035;c.h=wrap(c.h+wrap(d+sg*.05-c.h)*.55);c.v=Math.max(5,c.v-into*.75-6*dt);if(into>5){event(c,'hit',into);c.dr=0;c.chg=0;c.boost=0}else if(into>.6&&Math.random()<.4)sparks(c,sg,2)}}
  let ds=c.s-s0;if(ds>C.L/2)ds-=C.L;if(ds<-C.L/2)ds+=C.L;c.prog+=ds;
  if(Math.abs(wrap(c.vh-C.get('h',c.s)))>2&&c.v>3)c.wrong+=dt;else c.wrong=0;if(c.wrong>1.6){const p=c.prog;place(c,p,C.get('o',c.s));c.prog=p;c.lap=Math.floor(p/C.L);c.wrong=0;c.v=9}
}
function rival1(c,dt){ // rivals run on rails with a mind of their own
  const lead=hum.length?Math.max(...hum.filter(h=>!h.done).map(h=>h.prog),-1e9):-1e9,gap=lead>-1e8?c.prog-lead:0,band=1+clamp(-gap/260,-.13,.075);
  let lim=Math.min(C.get('v',c.s+c.v*.1),c.K.max*.985)*c.skill*band;if(c.boost>0){c.boost-=dt;lim*=1.12}
  let want=C.get('o',c.s+c.v*.35)+c.bias;for(const o of cars){if(o===c)continue;const d=o.prog-c.prog;if(d>0&&d<6+c.v*.32&&Math.abs(o.lat-want)<2.35){const sd=c.lat>=o.lat?1:-1;want=o.lat+sd*2.7;if(Math.abs(want)>C.W/2-1.1)want=o.lat-sd*2.7;if(d<6.4&&Math.abs(o.lat-c.lat)<1.9)lim=Math.min(lim,o.v*.97)}}
  want=clamp(want,-C.W/2+1.1,C.W/2-1.1);c.v+=clamp(lim-c.v,-24*dt,c.K.acc*(1-(c.v/70)**2)*dt);const r=clamp((want-c.lat)*1.5,-1,1)*Math.min(5.5,c.v*.16);c.lr=(c.lr||0)+(r-(c.lr||0))*Math.min(1,dt*4);c.lat+=c.lr*dt;
  const k=C.get('k',c.s);c.prog+=c.v*dt/Math.max(.55,1-k*c.lat);c.s=mod(c.prog,C.L);const p=C.at(c.s,c.lat);c.x=p[0];c.z=p[2];c.vh=c.h=p[3]-Math.atan2(c.lr,Math.max(8,c.v));c.i=Math.round(c.s/C.ds)%C.N;const dr=Math.abs(k)*c.v>.62?Math.sign(k):0;c.dr=dr;c.st=clamp(k*28,-1,1);c.slip+=(dr*.3-c.slip)*Math.min(1,dt*4)}
function contact(){for(let i=0;i<cars.length;i++)for(let j=i+1;j<cars.length;j++){let a=cars[i],b=cars[j],d=b.prog-a.prog;d=mod(d+C.L/2,C.L)-C.L/2;const l=b.lat-a.lat,ox=(a.K.L+b.K.L)/2-.25-Math.abs(d),oy=(a.K.W+b.K.W)/2+.08-Math.abs(l);if(ox<=0||oy<=0)continue;
    if(ox<oy*1.3){if(d<0)[a,b]=[b,a];const r=a.v-b.v;if(r>0){const m=(b.K.heavy?.7:.5);a.v-=r*m*1.1;b.v+=r*(1-m)*1.1;if(r>6)for(const c of[a,b])event(c,'bump',r)}push(a,-ox*.5,0);push(b,ox*.5,0)}
    else{const g=Math.sign(l||1);push(a,0,-g*oy*.5);push(b,0,g*oy*.5);for(const c of[a,b])if(c.hum>=0&&!c.tick){c.tick=.35;event(c,'bump',4)}}}}
function push(c,ds,dl){if(c.ai){c.prog+=ds;c.lat=clamp(c.lat+dl,-C.wall+1.2,C.wall-1.2);return}const h=C.get('h',c.s);c.x+=Math.sin(h)*ds-Math.cos(h)*dl;c.z+=Math.cos(h)*ds+Math.sin(h)*dl;c.prog+=ds;C.find(c)}
function event(c,k,n){const p=views[c.hum];if(k==='boost'){for(let i=0;i<8;i++)flame(c);if(c.hum>=0){tone(260,.3,.16,'sawtooth',900);noise(.5,.18,1400);p.kick=1;pop(p,['','Boost!','Super boost!','Mega boost!'][n],n)}}
  if(k==='hit'){sparks(c,Math.sign(c.lat),16);if(c.hum>=0){thud(clamp(n/18,.25,1));p.shake=clamp(n/20,.2,.7);buzz(30)}}if(k==='bump'&&c.hum>=0){thud(.22);p.shake=Math.max(p.shake,.16)}if(k==='pad'&&c.hum>=0){tone(520,.22,.13,'triangle',1240);p.kick=1}}

/* ---------- effects ---------- */
const parts=[],rnd=(a,b)=>a+Math.random()*(b-a);
const part=o=>{if(parts.length>260)parts.shift();parts.push({t:0,vx:0,vy:0,vz:0,g:0,gs:0,...o})};
function sparks(c,sg,n){for(let i=0;i<n;i++){const h=c.h;part({x:c.x-Math.cos(h)*sg*c.K.W*.5+Math.sin(h)*rnd(-1.5,1.5),y:c.y+rnd(.3,.8),z:c.z+Math.sin(h)*sg*c.K.W*.5+Math.cos(h)*rnd(-1.5,1.5),vx:Math.sin(c.vh)*c.v*.6+rnd(-4,4),vy:rnd(1,6),vz:Math.cos(c.vh)*c.v*.6+rnd(-4,4),g:15,s:rnd(.12,.3),c:[1,rnd(.55,.85),.25],a:1.6,life:rnd(.2,.55),hot:1})}}
function flame(c){const h=c.h-c.slip;for(const e of[-.45,.45])part({x:c.x-Math.sin(h)*c.K.L*.5-Math.cos(h)*e,y:c.y+.35,z:c.z-Math.cos(h)*c.K.L*.5+Math.sin(h)*e,vx:Math.sin(c.vh)*c.v*.72,vz:Math.cos(c.vh)*c.v*.72,s:.46,gs:-1.1,c:Math.random()<.7?[.3,.7,1]:[1,.6,.3],a:.8,life:.17,hot:1})}
function wheelFx(c,dt){const h=c.h-c.slip,rear=C.D.k==='city';if(c.boost>0)flame(c);if(c.v<9)return;const sl=c.dr&&Math.abs(c.slip)>.15,off=Math.abs(c.lat)>C.W/2+.6;
  for(const e of[-.8,.8]){const x=c.x-Math.sin(h)*c.K.L*.32-Math.cos(h)*e,z=c.z-Math.cos(h)*c.K.L*.32+Math.sin(h)*e;
    if((sl||c.brk)&&Math.random()<.62)part({x,y:c.y+.25,z,vx:Math.sin(c.vh)*c.v*.25+rnd(-.6,.6),vy:rnd(.6,1.5),vz:Math.cos(c.vh)*c.v*.25+rnd(-.6,.6),s:.7,gs:3.6,c:rear?[.5,.52,.62]:[.86,.84,.82],a:.24,life:.75});
    else if(rear&&c.v>25&&Math.random()<.3)part({x,y:c.y+.2,z,vx:Math.sin(c.vh)*c.v*.45,vy:rnd(1,2.2),vz:Math.cos(c.vh)*c.v*.45,s:.6,gs:3,c:[.55,.58,.7],a:.11,life:.5});
    else if(off&&Math.random()<.5)part({x,y:c.y+.2,z,vx:Math.sin(c.vh)*c.v*.3,vy:rnd(1,2.6),vz:Math.cos(c.vh)*c.v*.3,s:.6,gs:3.2,c:C.D.k==='hills'?[.42,.36,.2]:[.74,.62,.44],a:.4,life:.6});
    if(sl&&c.hum>=0){const l=[0,[.25,.75,1],[1,.55,.12],[1,.3,.8]][lev(c.chg)];if(l&&Math.random()<.7)part({x,y:c.y+.12,z,vx:Math.sin(c.vh)*c.v*.55+rnd(-3,3),vy:rnd(1.5,4),vz:Math.cos(c.vh)*c.v*.55+rnd(-3,3),g:11,s:.3,c:l,a:1.7,life:.32,hot:1})}
    if(sl||c.brk){A4.makeRotationFromEuler(E1.set(0,c.vh,0,'YXZ')).multiply(B4.makeRotationZ(C.get('b',c.s))).setPosition(x,c.y+.03,z);skid.setMatrixAt(skN++%600,A4);skid.count=Math.min(skN,600);skid.instanceMatrix.needsUpdate=true}}}

/* ---------- drawing ---------- */
function pose(c){const b=C.get('b',c.s),hh=C.get('h',c.s),sl=(C.get('y',c.s+2)-C.get('y',c.s-2))/4,y=C.get('y',c.s)-c.lat*Math.tan(b),da=wrap(c.h-c.slip-hh),cs=Math.cos(da),sn=Math.sin(da);c.y=y+(Math.abs(c.lat)>C.W/2&&c.v>4?Math.random()*.03:0);
  const pt=-Math.atan(sl*cs+Math.tan(b)*sn),rl=Math.atan(Math.tan(b)*cs-sl*sn);c.g.position.set(c.x,c.y,c.z);c.g.rotation.set(pt+clamp((c.brk?.03:0)-(c.boost>0?.02:0),-.05,.05),c.h-c.slip,rl-(c.slip||0)*.12+clamp((c.yr||0)*c.v*-.0009,-.04,.04));c.g.updateMatrixWorld(true)}
const wheelN={S:0,A:0};
function wheels(c){const F=CARS[c.k],ae=F.w==='aero',I=ae?whA:whS,sc=F.rw/(ae?.368:.352);for(const z of F.wb)for(const x of[-1,1]){const i=ae?wheelN.A++:wheelN.S++;if(i>=40)continue;Q1.setFromEuler(E1.set(x*c.spin,(z>0?-(c.st*.32)+c.slip*.9:0)+(x<0?Math.PI:0),0,'YXZ'));A4.compose(V1.set(x*F.tr,F.rw,z),Q1,V2.set(sc,sc,sc));B4.multiplyMatrices(c.g.matrixWorld,A4);I.setMatrixAt(i,B4)}}
function lights(){const M=S.M;glow.c=refl.c=0;let n=0,m=0;for(const c of cars){const h=c.h-c.slip,s=Math.sin(h),k=Math.cos(h),L=c.K.L/2,w=c.K.W*.36,br=c.brk||c.dr?1:.42,y=c.y;if(m<20){A4.compose(V1.set(c.x,c.y+.045,c.z),c.g.quaternion,V2.set(c.K.W*1.34,1,c.K.L*1.16));shM.setMatrixAt(m++,A4)}
    if(M.l||c.boost>0||c.brk)for(const e of[-1,1]){const x=c.x-s*(L+.05)-k*e*w,z=c.z-k*(L+.05)+s*e*w;glow.add(x,y+.72,z,.95,.6,1,.12,.08,br*(M.l||.5));if(C.D.k==='city')refl.add(x,y-.75,z,.8,3.2,1,.1,.07,.42*br+.16)}
    if(M.l)for(const e of[-1,1]){const x=c.x+s*(L+.1)-k*e*w,z=c.z+k*(L+.1)+s*e*w;glow.add(x,y+.62,z,1.05,.8,1,.94,.8,.62*M.l);if(C.D.k==='city')refl.add(x,y-.6,z,.8,3.6,1,.92,.78,.36)}
    if(c.k==='police'){const f=time%.4<.2;glow.add(c.x-k*(f?.35:-.35),y+1.62,c.z+s*(f?.35:-.35),3,2.4,f?1:.15,.15,f?.12:1,1)}
    if(M.beam){A4.makeTranslation(0,.07,L+6.6);B4.multiplyMatrices(c.g.matrixWorld,A4);beM.setMatrixAt(n++,B4)}}
  beM.count=n;beM.instanceMatrix.needsUpdate=true;shM.count=m;shM.instanceMatrix.needsUpdate=true;glow.done();refl.done()}
function drawParts(dt){fx.c=hot.c=0;for(let i=parts.length;i--;){const p=parts[i];if((p.t+=dt)>p.life){parts.splice(i,1);continue}p.vy-=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;const u=1-p.t/p.life,s=Math.max(.02,p.s+p.gs*p.t);(p.hot?hot:fx).add(p.x,p.y,p.z,s,s,...p.c,p.a*u)}fx.done();hot.done()}
function camera(p,dt){const c=p.c,v=c.v;if(mode==='title'){const a=time*.16+2.45,c2=cars[p.pick||0]||c;p.pos.set(c2.x+Math.sin(a)*p.far,c2.y+1.7+Math.sin(time*.3)*.25,c2.z+Math.cos(a)*p.far);p.look.set(c2.x,c2.y+p.up,c2.z);p.fov=p.tall?46:34}
  else{const want=wrap(c.vh-c.slip*.35);p.h=p.snap?want:wrap(p.h+wrap(want-p.h)*Math.min(1,dt*6.2));p.kick=Math.max(0,p.kick-dt*1.1);const D=(p.tall?7.6:6.5)+v*.012+(c.boost>0?.9:0),H=(p.tall?3.15:2.45),s=Math.sin(p.h),k=Math.cos(p.h);p.d=p.snap?D:p.d+(D-p.d)*Math.min(1,dt*3.5);
    const bx=c.x-s*p.d,bz=c.z-k*p.d,y=Math.max(c.y,C.get('y',c.s-p.d))+H;p.y=p.snap?y:p.y+(y-p.y)*Math.min(1,dt*8);p.pos.set(bx,p.y,bz);const a=7;p.ly=p.snap?C.get('y',c.s+a)+.95:p.ly+(C.get('y',c.s+a)+.95-p.ly)*Math.min(1,dt*8);p.look.set(c.x+s*a,p.ly,c.z+k*a);
    const f=(p.asp<.72?78:p.asp<1.35?66:57)+(calm?0:clamp(v-28,0,40)*.24+(c.boost>0?7:0));p.fov=p.snap?f:p.fov+(f-p.fov)*Math.min(1,dt*4);p.snap=0;p.shake=Math.max(0,p.shake-dt*1.6);if(!calm){const q=p.shake*p.shake*.9+(v>50?.008:0);p.pos.x+=rnd(-q,q);p.pos.y+=rnd(-q,q)}}
  p.cam.position.copy(p.pos);p.cam.lookAt(p.look);p.cam.fov=p.fov;p.cam.updateProjectionMatrix();if(p.flip&&mode!=='title'){const e=p.cam.projectionMatrix.elements;for(const i of[0,4,8,12,1,5,9,13])e[i]*=-1;p.cam.projectionMatrixInverse.copy(p.cam.projectionMatrix).invert()}}
function render(dt){if(!S)return;S.update(time);Look.uT.value=time;for(const c of cars)pose(c);if(ghost)pose(ghost);lights();drawParts(dt);
  const list=mode==='title'?[views[0]]:views;ren.info.reset();for(const p of list){camera(p,dt);const[x,y,w,h]=mode==='title'?[0,0,innerWidth,innerHeight]:p.box;ren.setViewport(x,y,w,h);ren.setScissor(x,y,w,h);const t=mode==='title'?p.look:p.look;sky.position.set(p.pos.x,-8,p.pos.z);const o=list.length>1?44:58;sun.target.position.set(t.x+(p.look.x-p.pos.x)*2.2,t.y,t.z+(p.look.z-p.pos.z)*2.2);sun.position.copy(sun.target.position).add(V1.set(...SUN));if(sun.o!==o){sun.o=o;const s=sun.shadow.camera;s.left=s.bottom=-o;s.right=s.top=o;s.updateProjectionMatrix()}
    // a car sitting between the lens and your own is left out of this view
    wheelN.S=wheelN.A=0;for(const c of cars){const near=mode!=='title'&&c!==p.c&&Math.hypot(c.x-p.pos.x,c.z-p.pos.z)<3.9;c.g.visible=!near;if(!near)wheels(c)}if(ghost?.g.visible)wheels(ghost);whS.count=Math.min(40,wheelN.S);whA.count=Math.min(40,wheelN.A);whS.instanceMatrix.needsUpdate=whA.instanceMatrix.needsUpdate=true;
    ren.shadowMap.needsUpdate=true;ren.render(scene,p.cam)}}

/* ---------- screen layout ---------- */
let dpr=Math.min(devicePixelRatio||1,2);
function layout(){const W=innerWidth,H=innerHeight;if(!W||!H||!ren)return;ren.setPixelRatio(dpr);ren.setSize(W,H,false);const two=views.length>1,port=H>W;document.body.classList.toggle('two',two);document.body.classList.toggle('port',port);
  views.forEach((p,i)=>{let b=[0,0,W,H],css='inset:0';if(two&&port){const h=H/2;b=i?[0,h,W,h]:[0,0,W,h];css=i?'left:0;right:0;top:0;height:50%':'left:0;right:0;bottom:0;height:50%'}else if(two){const w=W/2;b=i?[w,0,w,H]:[0,0,w,H];css=i?'top:0;bottom:0;right:0;width:50%':'top:0;bottom:0;left:0;width:50%'}
    p.flip=two&&port&&i===1&&!save.same;p.box=b;p.asp=b[2]/b[3];p.tall=p.asp<.8;p.el.style.cssText=css+(p.flip?';transform:rotate(180deg)':'');p.el.classList.toggle('small',two);p.cam.aspect=mode==='title'?W/H:p.asp;const a=W/H;p.far=a<.8?13:8.6;p.up=mode==='title'?(a<.8?-1.6:.62):0});
  if(mode==='title'){const p=views[0];p.cam.aspect=W/H;p.tall=W/H<.8;if(W>H)p.cam.setViewOffset(W,H,W*.2,0,W,H)}}
addEventListener('resize',layout);addEventListener('hashchange',()=>location.reload());

/* ---------- each player's half: cards, thumb pad, drift button ---------- */
function makeView(i,c){const el=q('#hud1').content.firstElementChild.cloneNode(true);$('hud').append(el);const p={i,c,el,cam:new THREE.PerspectiveCamera(60,1,.3,1600),pos:new THREE.Vector3,look:new THREE.Vector3,fov:60,h:0,y:0,ly:0,d:7,snap:1,kick:0,shake:0,inp:{st:0,dr:0},key:{st:0,dr:0},pad:0,dr:0,id:null,$:k=>q('.'+k,el)};
  const pad=p.$('pad'),side=e=>{const r=pad.getBoundingClientRect(),x=(e.clientX-(r.left+r.width/2))/(r.width/2)*(p.flip?-1:1);p.pad=clamp(x*2.4,-1,1);pad.dataset.on=p.pad<-.15?'l':p.pad>.15?'r':''};
  pad.addEventListener('pointerdown',e=>{e.preventDefault();wake();p.id=e.pointerId;try{pad.setPointerCapture(e.pointerId)}catch{}side(e)});pad.addEventListener('pointermove',e=>{if(e.pointerId===p.id)side(e)});for(const n of['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(n,e=>{if(e.pointerId===p.id){p.id=null;p.pad=0;pad.dataset.on=''}});
  const d=p.$('drift');d.addEventListener('pointerdown',e=>{e.preventDefault();wake();p.dr=1;d.classList.add('on');try{d.setPointerCapture(e.pointerId)}catch{}});for(const n of['pointerup','pointercancel','lostpointercapture'])d.addEventListener(n,()=>{p.dr=0;d.classList.remove('on')});
  p.map=p.$('map').getContext('2d');return p}
const keys={};
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;if(/^(Arrow|Space)/.test(e.code))e.preventDefault();if(e.code==='Escape'||e.code==='KeyP'){if(mode==='race'||mode==='grid')halt();else if(mode==='pause')resume();return}keys[e.code]=1});addEventListener('keyup',e=>keys[e.code]=0);addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
function readInput(){const two=views.length>1,K=(a,b)=>(keys[a]||0)-(keys[b]||0);views.forEach((p,i)=>{let s,d;if(two){s=i?K('ArrowRight','ArrowLeft'):K('KeyD','KeyA');d=i?keys.ArrowDown||keys.ShiftRight||keys.Enter:keys.KeyS||keys.ShiftLeft||keys.Space}else{s=clamp(K('ArrowRight','ArrowLeft')+K('KeyD','KeyA'),-1,1);d=keys.Space||keys.ArrowDown||keys.KeyS||keys.ShiftLeft}p.inp.st=s||p.pad;p.inp.dr=!!(d||p.dr)})}
document.addEventListener('touchmove',e=>{if(!e.target.closest('.modal,#menu'))e.preventDefault()},{passive:false});document.addEventListener('gesturestart',e=>e.preventDefault());document.addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('visibilitychange',()=>{if(document.hidden&&(mode==='race'||mode==='grid'))halt()});
const say=(p,a,b='')=>{const e=p.$('say');e.textContent=a;if(b){const s=document.createElement('small');s.textContent=b;e.append(s)}e.style.opacity=1;clearTimeout(p.st);p.st=setTimeout(()=>e.style.opacity=0,a==='Go!'?900:mode==='grid'?3400:1900)};
const pop=(p,t,n)=>{const e=p.$('pop');e.textContent=t;e.dataset.n=n;e.classList.remove('go');void e.offsetWidth;e.classList.add('go')};
let outline={};const mini=t=>outline[t]||(outline[t]=(()=>{const c=layCourse(COURSES[t]);let a=1e9,b=-1e9,d=1e9,e=-1e9;for(let i=0;i<c.N;i++){a=Math.min(a,c.x[i]);b=Math.max(b,c.x[i]);d=Math.min(d,c.z[i]);e=Math.max(e,c.z[i])}const s=Math.max(b-a,e-d);return{c,f:(x,z,w,m)=>[w/2-(x-(a+b)/2)/s*(w-2*m),w/2-(z-(d+e)/2)/s*(w-2*m)]}})());
function hud(p,order){const c=p.c,set=(k,t)=>{const e=p.$(k);if(e.textContent!==t)e.textContent=t};const solo=save.mode===2;set('pos',solo?'':ord(order.indexOf(c)+1));set('of',solo?'':'of '+order.length);set('lap',`Lap ${clamp(c.lap+1,1,laps)} of ${laps}`);set('tm',fmt(c.done||clockT*1000));set('kmh',String(Math.round(c.v*3.6)));
  if(ghost&&!c.done){const g=ghost.prog-c.prog,t=-g/Math.max(18,c.v),e=p.$('gap');e.hidden=false;set('gap',(t<0?'+':'\u2212')+Math.abs(t).toFixed(1)+'s '+(t<0?'behind':'ahead'));e.dataset.a=t<0?'':'1'}else p.$('gap').hidden=true;
  const l=c.dr&&c.hum>=0?c.chg:0,n=lev(l),d=p.$('drift');d.style.setProperty('--c',Math.min(1,l/1.7).toFixed(2));d.dataset.n=n;
  const m=p.map,W=176,o=mini(save.track);m.clearRect(0,0,W,W);m.lineJoin='round';m.beginPath();for(let i=0;i<=o.c.N;i+=4){const j=i%o.c.N,[x,y]=o.f(o.c.x[j],o.c.z[j],W,18);i?m.lineTo(x,y):m.moveTo(x,y)}m.closePath();m.strokeStyle='#0b0f14b0';m.lineWidth=15;m.stroke();m.strokeStyle='#fff';m.lineWidth=7;m.stroke();
  for(const k of[...cars].reverse().concat(ghost||[])){const[x,y]=o.f(k.x,k.z,W,18),me=k===c;m.beginPath();m.arc(x,y,me?12:k.hum>=0?10:7,0,7);m.fillStyle=k.ghost?'#bfe9ff':k.col;m.fill();m.lineWidth=me?4.5:2.5;m.strokeStyle=me?'#ffd21f':'#fff';m.stroke()}}

/* ---------- running a race ---------- */
function grid(){clearCars();for(const p of views)p.el.remove();views=[];const two=save.mode===1,n=two?2:1,ai=save.mode===2?0:two?(save.just?0:4):5;seed=(Date.now()%9999)+3;
  const spare=KS.slice().sort(()=>Math.random()-.5),paint=COL.filter((c,i)=>i!==save.col[0]&&!(two&&i===save.col[1])).sort(()=>Math.random()-.5),tot=n+ai;
  for(let k=0;k<ai;k++){const c=newCar(spare[k%spare.length],paint[k%paint.length],{ai:1,skill:LEVEL[save.level][1]*(1-.022*k),bias:rnd(-1.1,1.1)});place(c,-9.4-k*6.5,(k%2?1:-1)*2.7);cars.push(c)}
  for(let i=0;i<n;i++){const c=newCar(KS[save.car[i]],COL[save.col[i]],{hum:i,name:two?'Player '+(i+1):'You'}),r=tot-n+i;place(c,-9.4-r*6.5,(r%2?1:-1)*2.7);cars.push(c);hum.push(c);views.push(makeView(i,c))}
  laps=save.mode===2?2:3;clockT=0;over=0;parts.length=0;skN=0;skid.count=0;rec=save.mode===2?{s:[],l:[],n:0}:null;
  const g=save.mode===2&&(rival&&rival.t===save.track?rival:dec(save.best[save.track]||''));if(g){ghost=newCar(KS[g.c],COL[g.p],{ghost:1,data:g});place(ghost,g.s[0],g.l[0])}
  let ex='';for(const c of cars.concat(ghost||[])){const u=CARS[c.k];if(!u)ex=c.k}
  layout()}
let lampN=-1,cd=0;
const bulbs=(n,go)=>C.bulbs.forEach((b,i)=>b.material.color.set(go?'#3dff7a':i<n?'#ff2a1a':'#2a0f0f'));
async function go(){if(busy)return;busy=1;const b=$('go');b.disabled=true;b.textContent='Starting\u2026';wake();if(S?.C.D!==COURSES[save.track])await load(save.track);$('menu').hidden=true;$('end').hidden=true;$('pause').hidden=true;mode='grid';grid();for(const p of views)p.snap=1;cd=-1.1;lampN=0;bulbs(0);$('hud').hidden=false;b.disabled=false;b.textContent='Race';busy=0;layout();if(rival&&save.mode===2)say(views[0],'Beat '+fmt(rival.ms),(rival.n||'Your challenger')+'\u2019s ghost is on the grid');else{save.n=(save.n||0)+1;keep();for(const p of views)say(p,COURSES[save.track].n,save.n<6?'Hold Drift in a bend, let go for a boost':laps+' laps')}}
function toMenu(){mode='title';$('hud').hidden=true;$('pause').hidden=true;$('end').hidden=true;$('menu').hidden=false;show();quiet()}
function show(){clearCars();for(const p of views)p.el.remove();views=[];save.car.forEach((k,i)=>{if(i&&save.mode!==1)return;const c=newCar(KS[k],COL[save.col[i]],{hum:-1});place(c,i?-14:-6,i?2.6:-2.2);cars.push(c)});const p=makeView(0,cars[0]);p.pick=who;views=[p];ui();layout()}
const halt=()=>{was=mode;mode='pause';for(const p of views){p.pad=p.dr=0}$('pause').hidden=false;labels();quiet()},resume=()=>{mode=was;$('pause').hidden=true;last=performance.now()};let was='race';
function step(dt){time+=dt;if(mode==='title')return;
  if(mode==='grid'){cd+=dt;const n=clamp(Math.floor(cd/.62)+1,0,5);if(cd>0&&n!==lampN){lampN=n;bulbs(n);tone(440,.16,.14,'square')}if(cd>3.75){mode='race';bulbs(0,1);tone(880,.6,.17,'square');for(const p of views)say(p,'Go!');for(const c of cars)c.go=1}return}
  if(mode!=='race')return;clockT+=dt;readInput();
  for(const c of cars){c.tick=Math.max(0,(c.tick||0)-dt);c.spin+=c.v*dt/.35;if(c.ai){rival1(c,dt)}else{const p=views[c.hum],b=c.done||KLB.bot;if(save.mode===1&&!c.done){const o=hum[1-c.hum];c.mul=1+clamp((o.prog-c.prog)/900,0,.05)}drive(c,b?auto(c):p.inp,dt,save.help&&!b||c.done);
      let d=0;for(const o of cars){const g=o.prog-c.prog;if(o!==c&&g>4&&g<20&&Math.abs(o.lat-c.lat)<1.5&&c.v>28)d=1}c.draft+=clamp(d-c.draft,-dt*1.5,dt*.9)}
    for(const a of C.pads){const g=mod(c.s-a.s+C.L/2,C.L)-C.L/2;if(g>0&&g<11&&Math.abs(c.lat-a.lat)<2.3&&!(c.padT>clockT)){c.padT=clockT+1.5;c.boost=Math.max(c.boost,.95);if(!c.ai)c.v+=3;event(c,'pad')}}
    wheelFx(c,dt);const L=Math.floor(c.prog/C.L);if(L>c.lap||(!c.lap&&L===0&&c.lap!==0)){c.lap=L;if(c.lap>=laps&&!c.done)finish(c);else if(c.hum>=0&&L>0&&!c.done){const p=views[c.hum];tone(990,.14,.13,'triangle');say(p,L===laps-1?'Final lap':'Lap '+(L+1),fmt(clockT*1000))}}
    if(c.hum>=0&&c.wrong>.5&&!c.done)say(views[c.hum],'Wrong way')}
  contact();
  if(rec&&!hum[0].done)while(rec.n*DT<=clockT){rec.s.push(hum[0].prog);rec.l.push(hum[0].lat);rec.n++}
  if(ghost){const d=ghost.data,u=clockT/DT,i=Math.min(d.s.length-1,u|0),j=Math.min(d.s.length-1,i+1),t=Math.min(1,u-i),pr=mixn(d.s[i],d.s[j],t),la=mixn(d.l[i],d.l[j],t);ghost.v=(d.s[j]-d.s[i])/DT;ghost.spin+=ghost.v*dt/.35;ghost.prog=pr;ghost.lat=la;ghost.s=mod(pr,C.L);const p=C.at(ghost.s,la);ghost.x=p[0];ghost.z=p[2];ghost.h=p[3]-Math.atan2((d.l[j]-d.l[i])/DT,Math.max(9,ghost.v));const k=C.get('k',ghost.s);ghost.slip+=((Math.abs(k)*ghost.v>.7?Math.sign(k)*.3:0)-ghost.slip)*Math.min(1,dt*5);ghost.g.visible=i<d.s.length-1}
  if(over&&(over-=dt)<=0){over=0;results()}}
function finish(c){const past=(c.prog-laps*C.L)/Math.max(5,c.v);c.done=Math.max(1,(clockT-past)*1000);if(c.hum<0)return;const p=views[c.hum],n=order().indexOf(c)+1;tune(n===1?[523,659,784,1047]:[523,659,784]);if(save.mode===2)say(p,fmt(c.done),'Finished');else say(p,n===1?'You win!':'Finished '+ord(n),fmt(c.done));if(hum.every(h=>h.done))over=2.6;else say(views[1-c.hum],'Bring it home',(save.mode===1?'Player '+(c.hum+1):'')+' has finished')}
const order=()=>[...cars].sort((a,b)=>(a.done&&b.done)?a.done-b.done:a.done?-1:b.done?1:b.prog-a.prog);
let mine=null;
function results(){mode='end';quiet();for(const c of cars)if(!c.done)c.done=clockT*1000+(laps*C.L-c.prog)/Math.max(20,c.prog/clockT)*1000;const o=order(),L=$('list');L.replaceChildren();L.className=save.mode===2?'duo':'';$('hud').hidden=true;const row=(a,b,c,me)=>{const li=document.createElement('li');if(me)li.className='me';for(const t of[a,b,c]){const s=document.createElement('span');s.textContent=t;li.append(s)}L.append(li)};$('duel').hidden=true;
  if(save.mode===2){const c=hum[0],ms=Math.round(c.done),r=rival&&rival.t===save.track?rival:null,old=dec(save.best[save.track]||'');mine={t:save.track,c:save.car[0],p:save.col[0],ms,n:save.name,s:rec.s,l:rec.l};if(!old||ms<old.ms){save.best[save.track]=enc(mine);keep()}
    $('et').textContent=r?(ms<r.ms?'You beat '+(r.n||'them')+'!':(r.n||'They')+' still '+(r.n?'leads':'lead')):old&&ms>=old.ms?'Good run':'New best time';row('',c.K.n,fmt(ms),1);if(r)row('',(r.n||'Challenger')+'\u2019s ghost',fmt(r.ms));else if(old)row('','Your best before',fmt(old.ms));if(r)row('','Gap',(ms<r.ms?'\u2212':'+')+(Math.abs(ms-r.ms)/1000).toFixed(2)+'s');$('duel').hidden=false;$('nm').value=save.name;$('send').textContent=r?'Send it back':'Send a challenge';$('sent').textContent=''}
  else{let last=0;const lead=o[0];o.forEach((c,i)=>{const t=c.done||0;row(ord(i+1),c.hum>=0?c.name+' \u00b7 '+c.K.n:c.K.n,t?i?'+'+((t-lead.done)/1000).toFixed(2)+'s':fmt(t):'Still racing',c.hum>=0)});const a=o.find(c=>c.hum>=0),n=o.indexOf(a)+1;$('et').textContent=save.mode===1?a.name+' wins'+(n===1?'!':' the duel'):n===1?'You won!':'You finished '+ord(n)}
  $('end').hidden=false}
async function send(){save.name=$('nm').value.trim().slice(0,12);keep();mine.n=save.name;const url=HOME+'#g='+enc(mine),text=`${save.name?save.name+' did':'I did'} ${fmt(mine.ms)} on ${COURSES[mine.t].n}. Beat my ghost:`,b=$('send');b.disabled=true;try{if(navigator.share&&touch){await navigator.share({title:'Laju GP',text,url});$('sent').textContent='Challenge ready. The ghost is inside the link.'}else{await navigator.clipboard.writeText(text+' '+url);$('sent').textContent='Link copied. Paste it into WhatsApp.'}}catch(e){if(e?.name==='AbortError')$('sent').textContent='';else{const i=$('raw');i.hidden=false;i.value=url;i.focus();i.select();$('sent').textContent='Copy this link and send it.'}}b.disabled=false}

/* ---------- menu ---------- */
let who=0;
function ui(){all('#modes button').forEach((b,i)=>b.setAttribute('aria-pressed',i===save.mode));all('#tracks button').forEach((b,i)=>b.setAttribute('aria-pressed',i===save.track));if(save.mode!==1)who=0;$('who').hidden=save.mode!==1;all('#who button').forEach((b,i)=>b.setAttribute('aria-pressed',i===who));const K=KIND[KS[save.car[who]]];$('cn').textContent=K.n;$('cd').textContent=K.d;all('#cols button').forEach((b,i)=>b.setAttribute('aria-pressed',i===save.col[who]));
  const lv=save.mode===1&&save.just?0:save.level+1;$('lev').hidden=save.mode===2;all('#lev button').forEach((b,i)=>{b.hidden=!i&&save.mode!==1;b.setAttribute('aria-pressed',i===lv)});
  const g=save.mode===2&&(rival&&rival.t===save.track?rival:dec(save.best[save.track]||''));$('info').hidden=save.mode!==2;$('info').textContent=rival&&rival.t===save.track?`${rival.n||'Someone'} set ${fmt(rival.ms)} here. Beat the ghost.`:g?`Your best is ${fmt(g.ms)}. Beat it, or send it as a challenge.`:'Two laps alone. Then send your ghost to race on another phone.';if(views[0])views[0].pick=who}
function buildMenu(){$('tracks').innerHTML=COURSES.map((c,i)=>`<button style="--h:${c.hue}"><canvas width="132" height="132"></canvas><b>${c.n}</b><span>${c.d}</span></button>`).join('');all('#tracks canvas').forEach((k,t)=>{const m=k.getContext('2d'),o=mini(t);m.beginPath();for(let i=0;i<=o.c.N;i+=3){const j=i%o.c.N,[x,y]=o.f(o.c.x[j],o.c.z[j],132,14);i?m.lineTo(x,y):m.moveTo(x,y)}m.closePath();m.lineJoin='round';m.strokeStyle='#fff';m.lineWidth=9;m.stroke()});
  $('cols').innerHTML=COL.map((c,i)=>`<button style="background:${c}" aria-label="${CN[i]}"></button>`).join('');
  const tap=(s,f)=>all(s).forEach((b,i)=>b.addEventListener('click',()=>{if(busy)return;wake();tone(660,.05,.08,'triangle');f(i);keep()}));
  tap('#modes button',i=>{save.mode=i;who=0;show()});tap('#who button',i=>{who=i;ui()});tap('#cols button',i=>{save.col[who]=i;show()});tap('#lev button',i=>{if(i){save.level=i-1;save.just=0}else save.just=1;ui()});
  tap('#prev',()=>{save.car[who]=mod(save.car[who]-1,KS.length);show()});tap('#next',()=>{save.car[who]=mod(save.car[who]+1,KS.length);show()});tap('#tracks button',async i=>{if(i===save.track&&S)return;save.track=i;ui();await load(i);show()});
  tap('#go',go);tap('#again',go);tap('#home2,#home1',toMenu);tap('#on',resume);tap('#send',send);tap('#redo',go);
  tap('#hp,#hp2',()=>{save.help=save.help?0:1;labels()});tap('#sd',()=>{save.mute=save.mute?0:1;if(out)out.gain.value=save.mute?0:1;labels()});tap('#mu',()=>{save.music=save.music?0:1;labels()});tap('#fl',()=>{save.same=save.same?0:1;labels();layout()});$('pz').addEventListener('click',()=>{if(mode==='race'||mode==='grid')halt()});labels()}
const labels=()=>{for(const i of['hp','hp2'])$(i).textContent='Steering help: '+(save.help?'on':'off');$('sd').textContent='Sound: '+(save.mute?'off':'on');$('mu').textContent='Music: '+(save.music?'on':'off');$('fl').textContent='Seats: '+(save.same?'same side':'face to face');$('fl').hidden=!(views.length>1)};

/* ---------- sound ---------- */
let ac,out,eng=[],sq,nb,nextB=0,beat=0;const buzz=n=>{try{navigator.vibrate&&navigator.vibrate(n)}catch{}};
function wake(){try{if(!ac){ac=new(window.AudioContext||webkitAudioContext)();out=ac.createGain();out.gain.value=save.mute?0:1;out.connect(ac.destination);nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    for(let i=0;i<2;i++){const f=ac.createBiquadFilter(),g=ac.createGain(),a=ac.createOscillator(),b=ac.createOscillator();f.type='lowpass';f.frequency.value=600;g.gain.value=0;a.type='sawtooth';b.type='square';a.connect(f);b.connect(f);f.connect(g).connect(out);a.start();b.start();eng.push({a,b,f,g})}
    const n=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();n.buffer=nb;n.loop=true;f.type='bandpass';f.frequency.value=1700;f.Q.value=3;g.gain.value=0;n.connect(f).connect(g).connect(out);n.start();sq={g,f}}if(ac.state!=='running')ac.resume()}catch{}}
const live=()=>ac&&ac.state==='running';
function tone(f,d,v,type='sine',to=f,at=0){if(!live())return;const t=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g).connect(out);o.start(t);o.stop(t+d)}
const tune=a=>a.forEach((f,i)=>tone(f,.28,.14,'triangle',f,i*.11)),thud=p=>{tone(110,.22,.35*p,'triangle',38);noise(.16,.3*p,900)};
function noise(d,v,f,at=0){if(!live())return;const n=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime+at;n.buffer=nb;b.type='bandpass';b.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);n.connect(b).connect(g).connect(out);n.start(t,Math.random()*.4,d)}
const quiet=()=>{if(!ac)return;for(const e of eng)e.g.gain.setTargetAtTime(0,ac.currentTime,.06);sq.g.gain.setTargetAtTime(0,ac.currentTime,.05)};
const mf=m=>440*2**((m-69)/12),CH=[[57,60,64,69],[53,57,60,65],[60,64,67,72],[55,59,62,67]];
function sound(){if(!live())return;const t=ac.currentTime,run=mode==='race'||mode==='grid';if(run){let s=0;eng.forEach((e,i)=>{const c=hum[i];if(!c)return;const ev=c.k==='ev',g=c.v/12%1,f=ev?150+c.v*11:62+(c.v<3?0:38+g*62)+c.v*1.1;e.a.frequency.setTargetAtTime(f,t,.04);e.b.frequency.setTargetAtTime(f/2,t,.04);e.f.frequency.setTargetAtTime(ev?700:360+c.v*24,t,.08);e.g.gain.setTargetAtTime((ev?.016:.05)*(c.boost>0?1.5:1)/(hum.length>1?1.4:1),t,.07);if(c.dr)s=1;if(c.brk)s=.7});sq.g.gain.setTargetAtTime(s*.085,t,.05)}
  if(!save.music||mode==='pause'||mode==='load')return;if(nextB<t)nextB=t+.05;while(nextB<t+.2){const a=nextB-t,s=beat%16,c=CH[(beat>>4)%4],v=run?1:.6;if(s%4===0)tone(130,.15,.2*v,'sine',44,a);if(s%8===4)noise(.12,.1*v,1900,a);if(s%2===0)noise(.03,.03*v,8000,a);if([0,3,6,8,10,13].includes(s))tone(mf(c[0]-24+(s===10?12:0)),.16,.13*v,'triangle',mf(c[0]-24),a);tone(mf(c[[0,1,2,3,2,1,2,3][s%8]]+12),.1,.026*v,'square',mf(c[[0,1,2,3,2,1,2,3][s%8]]+12),a);if(s===0||s===6||s===11)c.slice(0,3).forEach(n=>tone(mf(n),.34,.017*v,'sawtooth',mf(n),a));beat++;nextB+=.111}}

/* ---------- loading ---------- */
const tick=(p,t)=>{q('#bar i').style.width=p*100+'%';if(t)$('lt').textContent=t;return new Promise(r=>setTimeout(r,24))};
const js=f=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=f;s.onload=ok;s.onerror=()=>no(new Error('net'));document.head.append(s)});
async function load(t){busy=1;$('load').className='';const D=COURSES[t],M=MOOD[D.k];await tick(.05,'Driving to '+D.n);clearCars();if(S){S.dispose();S=null}C=layCourse(D);await tick(.1);sky.userData.set(M.sky,M.fog);scene.fog.color.set(M.fog);scene.fog.near=M.near;scene.fog.far=M.far;sun.color.set(M.s);sun.intensity=M.i;hemi.color.set(M.a);hemi.groundColor.set(M.b);hemi.intensity=M.h;ren.toneMappingExposure=M.x;await tick(.15);
  S=await buildScene(C,scene,tick);for(const p of[fx,hot,glow,refl])p.fog(M);beM.material.opacity=M.beam;shM.material.opacity=C.D.k==='city'?.7:.5;bodyM.envMapIntensity=whS.material.envMapIntensity=M.car||1.5;skN=0;skid.count=0;parts.length=0;await tick(.9,'Warming the tyres');busy=0;$('load').className='off'}
async function init(){await tick(.03);await js('three.min.js');await tick(.12,'Rolling out the cars');await js('cars.js');await tick(.16);const T=THREE;T.ColorManagement.legacyMode=false;Look.init();try{await Promise.race([Promise.all([document.fonts.load('italic 900 60px "Saira Condensed"'),document.fonts.load('italic 800 60px "Saira Condensed"'),document.fonts.load('600 20px "Saira Condensed"')]),new Promise(r=>setTimeout(r,2500))])}catch{}
  A4=M4();B4=M4();Q1=new T.Quaternion;E1=new T.Euler;V1=new T.Vector3;V2=new T.Vector3;
  ren=new T.WebGLRenderer({canvas:$('gl'),antialias:true,powerPreference:'high-performance',stencil:true});ren.outputEncoding=T.sRGBEncoding;ren.toneMapping=T.ACESFilmicToneMapping;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.shadowMap.autoUpdate=false;ren.setScissorTest(true);ren.info.autoReset=false;
  scene=new T.Scene;scene.fog=new T.Fog('#dfae8a',80,480);hemi=new T.HemisphereLight('#fff','#777',.5);sun=new T.DirectionalLight('#fff',3);sun.castShadow=true;scene.add(hemi,sun,sun.target);const sc=sun.shadow.camera;sc.near=10;sc.far=420;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=.05;sun.shadow.radius=2.2;
  const lk=new URLSearchParams(location.hash.slice(1)).get('g');if(lk&&(rival=dec(lk))){save.mode=2;save.track=rival.t}save.track=clamp(save.track|0,0,COURSES.length-1);
  await tick(.2,'Painting the sky');const K0=MOOD[COURSES[save.track].k].sky;sky=Look.sky(ren,scene,K0);
  bodyM=Look.carMat();lightM=new T.MeshBasicMaterial({vertexColors:true});ghM=new T.MeshStandardMaterial({color:'#9fdcff',emissive:'#2a7fb0',emissiveIntensity:.5,transparent:true,opacity:.36,roughness:.3,metalness:.2,depthWrite:false});
  const inst=(g,m,n)=>{const o=new T.InstancedMesh(g,m,n);o.count=0;o.frustumCulled=false;scene.add(o);return o},w2=bodyM.clone();w2.side=T.DoubleSide;whS=inst(Look.fleetBody('wstd')[0],w2,40);whA=inst(Look.fleetBody('waero')[0],w2,40);whS.castShadow=whA.castShadow=true;
  const flat=()=>new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),dec1={transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4};
  skid=inst(new T.PlaneGeometry(.24,1).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:'#0e0d10',opacity:.42,...dec1}),600);
  shM=inst(flat(),new T.MeshBasicMaterial({map:tex(canvas(64,64,c=>{const im=c.createImageData(64,64);for(let i=0;i<4096;i++){const x=Math.abs(i%64/31.5-1),y=Math.abs((i>>6)/31.5-1);im.data[i*4+3]=235*(1-sst(.55,1,x))*(1-sst(.7,1,y))}c.putImageData(im,0,0)})),opacity:.5,...dec1}),20);
  const be=tex(canvas(64,128,c=>{for(const x of[24,40]){c.save();c.translate(x,112);c.scale(.36,1);const g=c.createRadialGradient(0,0,2,0,-34,72);g.addColorStop(0,'#ffe7b0cc');g.addColorStop(.45,'#ffd98a55');g.addColorStop(1,'#ffd98a00');c.fillStyle=g;c.fillRect(-200,-130,400,150);c.restore()}const f=c.createLinearGradient(0,108,0,128);f.addColorStop(0,'#0000');f.addColorStop(1,'#000');c.globalCompositeOperation='destination-out';c.fillStyle=f;c.fillRect(0,108,64,20)}));
  beM=inst(new T.PlaneGeometry(5.4,14).rotateX(-Math.PI/2).rotateY(Math.PI),new T.MeshBasicMaterial({map:be,blending:T.AdditiveBlending,...dec1}),12);
  fx=new Puffs(280);hot=new Puffs(280,{add:1,hot:1});glow=new Puffs(60,{add:1,hot:1});refl=new Puffs(60,{add:1,mirror:1});for(const p of[fx,hot,glow,refl])scene.add(p.m);
  buildMenu();await load(save.track);mode='title';show();ren.compile(scene,views[0].cam);if(rival)$('menu').classList.add('dare');$('menu').hidden=false;last=performance.now();requestAnimationFrame(loop)}
let last=0,acc=0,slow=0,fast=0;
function loop(t){requestAnimationFrame(loop);if(KLB.hold||busy&&mode!=='grid')return void(last=t);const dt=Math.min(.1,(t-last)/1000);last=t;acc+=dt;let n=0;while(acc>1/60&&n++<6){step(1/60);acc-=1/60}if(n>6)acc=0;if(mode!=='pause'){render(dt);if(mode!=='title'&&mode!=='load'){const o=order();for(const p of views)hud(p,o)}}sound();
  // keep it smooth: fewer pixels if the phone struggles, more again if it copes
  if(mode==='race'&&dt>0){if(dt>1/42)slow+=dt;else slow=Math.max(0,slow-dt*.6);if(slow>1.6&&dpr>.85){dpr=Math.max(.85,dpr-.25);slow=0;layout()}}}
const KLB=window.GP={hold:false,bot:false,get s(){return{cars,hum,views,mode,C,save,ghost,clockT,rival,order:order().map(c=>c.k+(c.hum>=0?'*':''))}},run(sec,f){for(let t=0;t<sec;t+=1/60){f&&f();step(1/60);for(const c of cars)pose(c)}},draw(dt=1/60){render(dt);const o=order();if(mode!=='title')for(const p of views)hud(p,o);return[ren.info.render.calls,ren.info.render.triangles]},go,toMenu,show,enc,dec,load,setDpr(v){dpr=v;layout()},snap(){for(const p of views)p.snap=1},results};
init().catch(e=>{console.error(e);$('lt').textContent=e.message==='net'?'The game didn\u2019t download fully. Check your connection and reload.':'This device couldn\u2019t start the 3D view. Try another browser.';q('#bar').hidden=true});
}
