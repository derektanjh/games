// The three circuits: centre line, height, banking, racing line and how fast each metre can be driven. No drawing here.
const COURSES=[
 {k:'beach',n:'Pantai Senja',d:'Sunset over the sea',w:14,verge:4.5,hue:'#ff7a4d',
  pts:[[95,-150,2.2],[20,-152,2.2],[-70,-150,3],[-150,-118,6],[-196,-50,8],[-200,30,8],[-168,96,6.5],[-104,112,3.4],[-62,70,2.4],[-20,30,2.2],[34,40,3],[48,96,5],[16,150,7],[40,200,8],[104,204,7],[142,156,5],[128,92,3.4],[150,36,2.6],[196,-14,2.4],[204,-84,2.2],[164,-140,2.2]],pads:[.07,.29,.47,.83]},
 {k:'hills',n:'Tanah Tinggi',d:'Tea hills, sharp bends',w:12.5,verge:4,hue:'#4fae4a',
  pts:[[-60,-170,10],[30,-172,10],[120,-150,13],[176,-92,18],[158,-28,23],[94,-14,27],[50,-52,30],[-6,-66,31],[-42,-22,33],[-8,24,34],[62,36,32],[128,54,28],[166,108,23],[128,166,19],[54,152,19],[8,102,22],[-52,92,25],[-96,136,24],[-160,120,20],[-176,54,16],[-140,2,14],[-132,-56,12],[-170,-106,10],[-136,-160,10]],pads:[.05,.4,.72]},
 {k:'city',n:'KL Lepas Hujan',d:'City night, after the rain',w:15,verge:3,hue:'#3f8cff',
  pts:[[-60,-160,1],[60,-160,1],[136,-156,1],[166,-122,1],[164,-60,2],[132,-26,3],[60,-22,4.5],[26,8,5],[30,56,4],[70,82,3],[140,84,2],[172,112,1],[166,164,1],[120,184,1],[20,182,1],[-34,160,1.6],[-52,110,2.6],[-60,40,3.6],[-92,6,4],[-150,2,3],[-178,-36,2],[-176,-116,1],[-150,-154,1]],pads:[.06,.36,.55,.88]}];
const LATA=33; // sideways grip the rivals trust, metres per second squared
function layCourse(D){
  const P=D.pts,n=P.length,Q=[];
  for(let i=0;i<n;i++){const p=[-1,0,1,2].map(k=>P[mod(i+k,n)]),t=[0];for(let k=0;k<3;k++)t.push(t[k]+Math.sqrt(Math.hypot(p[k+1][0]-p[k][0],p[k+1][1]-p[k][1])));
    for(let j=0;j<60;j++){const u=t[1]+(t[2]-t[1])*j/60,l=(a,b,A,B)=>a.map((v,q)=>v+(b[q]-v)*((u-A)/(B-A))),a1=l(p[0],p[1],t[0],t[1]),a2=l(p[1],p[2],t[1],t[2]),a3=l(p[2],p[3],t[2],t[3]);Q.push(l(l(a1,a2,t[0],t[2]),l(a2,a3,t[1],t[3]),t[1],t[2]))}}
  let L=0;const S=[0];for(let i=0;i<Q.length;i++){const a=Q[i],b=Q[(i+1)%Q.length];L+=Math.hypot(b[0]-a[0],b[1]-a[1]);S.push(L)}
  const N=Math.round(L/2),ds=L/N,C={D,N,ds,L,W:D.w,wall:D.w/2+D.verge},f=()=>new Float32Array(N);for(const k of['x','z','y','h','k','b','o','v'])C[k]=f();
  for(let i=0,j=0;i<N;i++){const s=i*ds;while(S[j+1]<s)j++;const t=(s-S[j])/(S[j+1]-S[j]),a=Q[j],b=Q[(j+1)%Q.length];C.x[i]=a[0]+(b[0]-a[0])*t;C.z[i]=a[1]+(b[1]-a[1])*t;C.y[i]=a[2]+(b[2]-a[2])*t}
  const at=(a,i)=>a[mod(i,N)],sm=(a,r,m)=>{for(let q=0;q<m;q++){const c=a.slice();for(let i=0;i<N;i++){let s=0;for(let k=-r;k<=r;k++)s+=at(c,i+k);a[i]=s/(2*r+1)}}};
  sm(C.x,2,3);sm(C.z,2,3);sm(C.y,6,4);
  for(let i=0;i<N;i++)C.h[i]=Math.atan2(at(C.x,i+1)-at(C.x,i-1),at(C.z,i+1)-at(C.z,i-1));
  for(let i=0;i<N;i++)C.k[i]=-wrap(at(C.h,i+1)-at(C.h,i-1))/(2*ds);sm(C.k,2,2); // + bends right
  for(let i=0;i<N;i++)C.b[i]=clamp(C.k[i]*5.5,-.13,.13);sm(C.b,5,3);
  // racing line: pull the path tight inside the edges
  const lim=D.w/2-2.2,X=i=>at(C.x,i)-Math.cos(at(C.h,i))*at(C.o,i),Z=i=>at(C.z,i)+Math.sin(at(C.h,i))*at(C.o,i);
  for(const m of[16,10,6])for(let q=0;q<160;q++)for(let i=0;i<N;i++){const dx=(X(i-m)+X(i+m))/2-X(i),dz=(Z(i-m)+Z(i+m))/2-Z(i);C.o[i]=clamp(C.o[i]+.6*(-dx*Math.cos(C.h[i])+dz*Math.sin(C.h[i])),-lim,lim)}
  sm(C.o,3,2);
  const lk=f();for(let i=0;i<N;i++){const a=Math.atan2(X(i)-X(i-3),Z(i)-Z(i-3)),b=Math.atan2(X(i+3)-X(i),Z(i+3)-Z(i));lk[i]=Math.abs(wrap(b-a))/(3*ds)}sm(lk,2,2);
  for(let i=0;i<N;i++)C.v[i]=Math.min(62,Math.sqrt(LATA/Math.max(lk[i],1e-4)));
  for(let q=0;q<2;q++)for(let i=N-1;i>=0;i--)C.v[i]=Math.min(C.v[i],Math.sqrt(C.v[(i+1)%N]**2+2*20*ds));
  // where am I: walks from the last known spot, so it is cheap and never jumps across the infield
  C.find=o=>{let i=o.i|0,a=0;for(let q=0;q<40;q++){const dx=o.x-C.x[i],dz=o.z-C.z[i];a=dx*Math.sin(C.h[i])+dz*Math.cos(C.h[i]);if(a>ds*.55)i=(i+1)%N;else if(a<-ds*.55)i=mod(i-1,N);else break}const dx=o.x-C.x[i],dz=o.z-C.z[i];o.i=i;o.s=mod(i*ds+a,L);o.lat=-dx*Math.cos(C.h[i])+dz*Math.sin(C.h[i]);return o};
  C.get=(k,s)=>{const u=mod(s,L)/ds,i=u|0,t=u-i,a=C[k][i%N],b=C[k][(i+1)%N];return k==='h'?a+wrap(b-a)*t:a+(b-a)*t};
  C.at=(s,lat)=>{const h=C.get('h',s);return[C.get('x',s)-Math.cos(h)*lat,C.get('y',s)-lat*Math.tan(C.get('b',s)),C.get('z',s)+Math.sin(h)*lat,h]};
  // straight distance to the road, on a coarse net, for placing scenery
  C.near=(x,z)=>{let b=1e9,j=0;for(let i=0;i<N;i+=2){const d=(x-C.x[i])**2+(z-C.z[i])**2;if(d<b){b=d;j=i}}return[Math.sqrt(b),j]};
  return C}
