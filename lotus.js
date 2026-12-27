/* The lotus from the film, drawn live so it can answer her touch. */
const drawLotus = (() => {
const TAU=Math.PI*2,cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lp=(a,b,k)=>a+(b-a)*k;
let seed=2027;const R=()=>(seed=seed*16807%2147483647)/2147483647,rr=(a,b)=>a+R()*(b-a);
const hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mix=(a,b,k)=>{const p=hx(a),q=hx(b);return`rgb(${p.map((v,i)=>Math.round(lp(v,q[i],k))).join()})`};
const grad=(x0,y0,x1,y1,s,c)=>{const G=c.createLinearGradient(x0,y0,x1,y1);s.forEach(([p,v])=>G.addColorStop(p,v));return G};
const LP=[];[[10,1.02,.31,.16,1.3,.25],[9,.9,.34,.13,1.0,0],[8,.76,.36,.1,.7,.25],[7,.6,.38,.06,.42,0],[5,.44,.4,.03,.2,.25]].forEach(([n,L,w,t0,t1,o],ring)=>{for(let i=0;i<n;i++)LP.push({f:(i+o)/n*TAU+rr(-.05,.05),L:L*rr(.95,1.05),w,t0,t1:t1*rr(.94,1.06),ring,fr:Array.from({length:9},()=>[rr(.15,.9),rr(-.8,.8),rr(-.12,.12),rr(-.5,.5)])})});
function lotus(c,X,Y,SZ,open,thaw,E,yaw,mir=1,al=1){const ce=Math.cos(E),se=Math.sin(E),N=13;
 const items=LP.map(p=>{const o=cl(open*1.35-p.ring*.07),th=lp(p.t0,p.t1,o),f=p.f+yaw,cf=Math.cos(f),sf=Math.sin(f),L=p.L*lp(.62,1,open),pts=[];let r=.03,h=0;
  for(let i=0;i<=N;i++){const s=i/N,a=th*(1.12-.34*s);if(i){r+=L/N*Math.sin(a);h+=L/N*Math.cos(a)}pts.push([r,h,p.w*L*(.1*(1-s)+Math.sin(Math.PI*Math.pow(s,.82))**.8*(1-.12*s))])}
  const P=(i,u)=>{const[r,h,w]=pts[i],x=r*cf-sf*w*u,z=r*sf+cf*w*u,y=(h+.2*w*u*u)*mir;return[X+x*SZ,Y-(y*ce)*SZ+z*se*SZ]};return{p,P,z:pts[9][0]*sf}}).sort((a,b)=>a.z-b.z);
 for(const{p,P}of items){const b=P(0,0),t=P(N,0);c.beginPath();for(let i=0;i<=N;i++)c.lineTo(...P(i,-1));for(let i=N;i>=0;i--)c.lineTo(...P(i,1));c.closePath();
  const d=p.ring*.1;c.globalAlpha=al*lp(.8,.93,thaw);c.fillStyle=grad(b[0],b[1],t[0]+.1,t[1]+.1,[[0,mix('#ffe7c9','#ffe9b8',thaw)],[.3,mix('#e6ecff','#ffd0dd',thaw)],[.72,mix('#b4caf8','#ff9dbd',thaw)],[1,mix('#7f9fe6','#e65f92',cl(thaw-d*.5))]],c);c.fill();
  c.lineWidth=SZ*.004;c.strokeStyle='#fff';c.globalAlpha=al*.45;for(const u of[-.6,-.3,0,.3,.6]){c.beginPath();for(let i=1;i<N;i++)c.lineTo(...P(i,u));c.stroke()}
  if(thaw<1){c.globalAlpha=al*.75*(1-thaw);c.lineWidth=SZ*.006;for(const[s,u,ds,du]of p.fr){c.beginPath();c.moveTo(...P(Math.round(s*N),u));c.lineTo(...P(cl(Math.round((s+ds)*N),0,N),cl(u+du,-1,1)));c.lineTo(...P(cl(Math.round((s+ds*2+.1)*N),0,N),cl(u-du*.4,-1,1)));c.stroke()}}
  c.globalAlpha=al*.95;c.lineWidth=SZ*.009;c.beginPath();for(let i=0;i<=N;i++)c.lineTo(...P(i,-1));for(let i=N;i>=0;i--)c.lineTo(...P(i,1));c.stroke()}
 c.globalAlpha=1}
return lotus;
})();
