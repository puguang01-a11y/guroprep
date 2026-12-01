/* ===================== GuroPrep SHS Grade 11 General Mathematics (Strengthened SHS): helpers ===================== */
/* Runs inside a block scope. Uses globals from classroom-tools.html: ri, pick, shuf, fmt, dn, W, mcq, toItem, SK, FAMINFO, NAMES, gcd. */
const G={};/* key -> {fam,instr,g:(r,L)=>({q,a}),work?} or {fam,instr,bank:[[q,ok,[no,no,no]],...]} */
const MN='−';
const sn=n=>{n=+n+0;return n<0?MN+fmt(-n):fmt(n)};
const rnd=(x,k)=>{const v=Math.round(x*10**k)/10**k;return Object.is(v,-0)?0:v};
const d2=x=>sn(rnd(x,2)),d4=x=>sn(rnd(x,4)),d1=x=>sn(rnd(x,1)),d3=x=>sn(rnd(x,3));
const P=n=>(n<0?MN:'')+'₱'+Math.abs(rnd(n,2)).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const P0=n=>'₱'+fmt(n);
const PR=x=>'₱'+dn(x);                 /* peso rate with all its decimals */
const p4=x=>rnd(x,4).toFixed(4);      /* probability to 4 decimal places */
const serS=T=>T.map((x,i)=>i===0?sn(x):x<0?' '+MN+' '+fmt(-x):' + '+fmt(x)).join('');
const pct=x=>dn(rnd(x,4))+'%';
const nm=r=>pick(r,NAMES);
const ITEM=(q,a)=>({q,a});
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const SUP='⁰¹²³⁴⁵⁶⁷⁸⁹',SUPX={'-':'⁻','+':'⁺','n':'ⁿ','k':'ᵏ','t':'ᵗ'};const sup=e=>String(e).split('').map(d=>SUPX[d]||SUP[d]).join('');
const SUB='₀₁₂₃₄₅₆₇₈₉';const sub=e=>String(e).split('').map(d=>SUB[d]).join('');
const sum=a=>a.reduce((s,x)=>s+x,0);
const mean=a=>sum(a)/a.length;
const srt=a=>a.slice().sort((x,y)=>x-y);
const median=a=>{const s=srt(a),n=s.length;return n%2?s[(n-1)/2]:(s[n/2-1]+s[n/2])/2};
const modeOf=a=>{const c={};a.forEach(x=>c[x]=(c[x]||0)+1);const m=Math.max(...Object.values(c));if(m===1)return'no mode';return Object.keys(c).filter(k=>c[k]===m).map(Number).sort((x,y)=>x-y).join(' and ')};
const varP=a=>{const m=mean(a);return sum(a.map(x=>(x-m)**2))/a.length};
const varS=a=>{const m=mean(a);return sum(a.map(x=>(x-m)**2))/(a.length-1)};
const frac=(n,d)=>{if(d<0){n=-n;d=-d}const g=gcd(n,d)||1;n/=g;d/=g;return d===1?sn(n):(n<0?MN:'')+Math.abs(n)+'/'+d};
/* ---------- distributions ---------- */
function erf(x){const s=x<0?-1:1;x=Math.abs(x);const t=1/(1+0.3275911*x);const y=1-((((1.061405429*t-1.453152027)*t+1.421413741)*t-0.284496736)*t+0.254829592)*t*Math.exp(-x*x);return s*y}
const Phi=z=>0.5*(1+erf(z/Math.SQRT2));
function invPhi(p){let lo=-8,hi=8;for(let i=0;i<100;i++){const m=(lo+hi)/2;if(Phi(m)<p)lo=m;else hi=m}return(lo+hi)/2}
function lnGamma(z){const g=7,c=[0.99999999999980993,676.5203681218851,-1259.1392167224028,771.32342877765313,-176.61502916214059,12.507343278686905,-0.13857109526572012,9.9843695780195716e-6,1.5056327351493116e-7];if(z<0.5)return Math.log(Math.PI/Math.sin(Math.PI*z))-lnGamma(1-z);z-=1;let x=c[0];for(let i=1;i<g+2;i++)x+=c[i]/(z+i);const t=z+g+0.5;return 0.5*Math.log(2*Math.PI)+(z+0.5)*Math.log(t)-t+Math.log(x)}
function tCDF(t,v){/* Simpson on the density from 0 to |t| */const k=Math.exp(lnGamma((v+1)/2)-lnGamma(v/2))/Math.sqrt(v*Math.PI);const f=x=>k*Math.pow(1+x*x/v,-(v+1)/2);const a=Math.abs(t),n=2000,h=a/n;let s=f(0)+f(a);for(let i=1;i<n;i++)s+=(i%2?4:2)*f(i*h);const half=s*h/3;return t>=0?0.5+half:0.5-half}
function tCrit(alpha,v){/* right-tail critical value */let lo=0,hi=80;for(let i=0;i<80;i++){const m=(lo+hi)/2;if(1-tCDF(m,v)>alpha)lo=m;else hi=m}return(lo+hi)/2}
const zCrit=(alpha,tails)=>({'0.1':{1:1.28,2:1.645},'0.05':{1:1.645,2:1.96},'0.01':{1:2.33,2:2.576}})[String(alpha)][tails];
/* ---------- registration ---------- */
function regAll(){
  for(const k in G){const j=G[k];const key='g11_'+k;
    if(j.bank){SK[key]={instr:j.instr,fam:j.fam,f:[],noLine:false,work:false,pool:(L,c)=>j.bank.map(b=>({q:b[0],ok:b[1],no:b[2]})),g:(r,L,c)=>toItem(r,pick(r,SK[key].pool(L,c))),t:p=>p.q,a:p=>W(p.a)};continue}
    SK[key]={instr:j.instr,fam:j.fam,f:[],noLine:false,work:!!j.work,g:(r,L)=>{const o=j.g(r,L);return{q:o.q,a:o.a}},t:p=>p.q,a:p=>W(p.a)}}
}
