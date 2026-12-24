// Small geometry helpers shared by the track builder.
const TAU=Math.PI*2,clamp=(v,a,b)=>v<a?a:v>b?b:v,wrap=a=>{a%=TAU;return a>Math.PI?a-TAU:a<-Math.PI?a+TAU:a},mod=(a,b)=>((a%b)+b)%b,mixn=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
let seed=7;const R=(a=1,b)=>{seed=(seed*16807)%2147483647;const r=seed/2147483647;return b===undefined?r*a:a+r*(b-a)},pick=a=>a[R(a.length)|0];
class Geo{
  constructor(){this.p=[];this.n=[];this.c=[];this.u=[]}
  quad(a,b,c,d,col,uv=[0,0,1,1]){
    const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
    let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
    const k=tint(col);for(const v of[a,b,c,a,c,d]){this.p.push(...v);this.n.push(nx,ny,nz);this.c.push(k[0],k[1],k[2])}
    const[u0,v0,u1,v1]=uv;this.u.push(u0,v0,u1,v0,u1,v1,u0,v0,u1,v1,u0,v1)}
  hex(b,t,col,top){const q=(...a)=>this.quad(...a,col);this.quad(t[3],t[2],t[1],t[0],top||col);if(b[0][1]>2.2)this.quad(b[0],b[1],b[2],b[3],col); // undersides only show from below
    q(b[3],b[2],t[2],t[3]);q(b[1],b[0],t[0],t[1]);q(b[2],b[1],t[1],t[2]);q(b[0],b[3],t[3],t[0])}
  // tapered box standing on y; ry turns it
  tap(x,y,z,w,d,w1,d1,h,col,{ry=0,dz=0,dx=0,top}={}){const s=Math.sin(ry),c=Math.cos(ry),f=(px,py,pz)=>[x+px*c+pz*s,py,z-px*s+pz*c];
    const k=(w,d,y,oz,ox)=>[f(-w/2+ox,y,-d/2+oz),f(w/2+ox,y,-d/2+oz),f(w/2+ox,y,d/2+oz),f(-w/2+ox,y,d/2+oz)];this.hex(k(w,d,y,0,0),k(w1,d1,y+h,dz,dx),col,top)}
  box(x,y,z,w,h,d,col,o){this.tap(x,y,z,w,d,w,d,h,col,o)}
  // flat ground whose texture is laid out in metres
  lay(x,y,z,w,d,col,m){this.quad([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],col,[(x-w/2)/m,-(z+d/2)/m,(x+w/2)/m,-(z-d/2)/m])}
  flat(x,y,z,w,d,col){this.quad([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],col)}
  add(g,m,col){g=g.index?g.toNonIndexed():g;const v=new THREE.Vector3,nm=new THREE.Matrix3().getNormalMatrix(m),k=tint(col),P=g.attributes.position,NN=g.attributes.normal,U=g.attributes.uv;
    for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(m);this.p.push(v.x,v.y,v.z);v.fromBufferAttribute(NN,i).applyMatrix3(nm).normalize();this.n.push(v.x,v.y,v.z);this.c.push(k[0],k[1],k[2]);this.u.push(U?U.getX(i):0,U?U.getY(i):0)}}
  // walls with repeating windows; tile is metres per texture
  walls(x,y,z,w,h,d,col,tile=24){const o=(R(8)|0)/8,a=w/tile,b=d/tile,v=h/tile,X0=x-w/2,X1=x+w/2,Z0=z-d/2,Z1=z+d/2,Y=y+h;
    this.quad([X0,y,Z1],[X1,y,Z1],[X1,Y,Z1],[X0,Y,Z1],col,[o,0,o+a,v]);this.quad([X1,y,Z0],[X0,y,Z0],[X0,Y,Z0],[X1,Y,Z0],col,[o,0,o+a,v]);
    this.quad([X1,y,Z1],[X1,y,Z0],[X1,Y,Z0],[X1,Y,Z1],col,[o,0,o+b,v]);this.quad([X0,y,Z0],[X0,y,Z1],[X0,Y,Z1],[X0,Y,Z0],col,[o,0,o+b,v])}
  geo(){const g=new THREE.BufferGeometry,f=(n,a,s)=>g.setAttribute(n,new THREE.Float32BufferAttribute(a,s));f('position',this.p,3);f('normal',this.n,3);f('color',this.c,3);f('uv',this.u,2);return g}
}
const raw=c=>{c=typeof c==='string'?parseInt(c.length===4?c[1]+c[1]+c[2]+c[2]+c[3]+c[3]:c.slice(1),16):c;return[(c>>16&255)/255,(c>>8&255)/255,(c&255)/255]};
const tints={},lin=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4,tint=c=>tints[c]||(tints[c]=raw(c).map(lin)); // light is worked out in linear colour
const canvas=(w,h,f)=>{const k=document.createElement('canvas');k.width=w;k.height=h;f(k.getContext('2d'),w,h);return k};
const tex=(k,rep)=>{const t=new THREE.CanvasTexture(k);t.anisotropy=8;t.encoding=THREE.sRGBEncoding;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};

