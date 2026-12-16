/* ---------- exercise figures: 3D skeleton ---------- */
const RD=Math.PI/180;
const dir=(a,b,s)=>[Math.sin(a*RD)*Math.cos(b*RD),Math.cos(a*RD)*Math.cos(b*RD),Math.sin(b*RD)*s];
const LEN={t:30,h:8,ua:15,fa:14,th:20,sh:20};
const ST=o=>Object.assign({foot:[50,92],t:0,leg:[[0,0],[0,0]],arm:[[0,8],[0,0]]},o);
const box=(x1,x2,y,z)=>[[x1,y,-z,x2,y,-z],[x1,y,z,x2,y,z],[x1,y,-z,x1,y,z],[x2,y,-z,x2,y,z]];
const legs=(xs,y1,y2)=>xs.map(x=>[x,y1,0,x,y2,0,2.5]);
const back=(x1,y1,x2,y2,z)=>[[x1,y1,-z,x2,y2,-z],[x1,y1,z,x2,y2,z],[x2,y2,-z,x2,y2,z]];
const BENCH=[...box(16,66,66,9),...legs([22,60],66,92)];
const SEAT=(x1,x2,y,bx,by)=>[...box(x1,x2,y,9),...legs([x1+4,x2-4],y,92),...(bx!==undefined?back(x1+2,y,bx,by,9):[])];
const EQ={
 bench:BENCH,dbbench:BENCH,fly:BENCH,
 inclinebench:[...box(46,68,68,9),...back(48,68,24,46,9),...legs([50,64],68,92)],
 chestpress:SEAT(38,60,73,36,30),shpress:SEAT(38,60,73,38,26),pecdeck:SEAT(40,62,73,42,26),
 latpull:SEAT(38,62,73),latpullw:SEAT(38,62,73),latpulln:SEAT(38,62,73),latpullr:SEAT(38,62,73),
 preacher:[...SEAT(36,58,73),[54,47,-9,64,60,-9],[54,47,9,64,60,9],[54,47,-9,54,47,9]],
 legext:SEAT(36,58,69,34,32),legpress:[...box(38,58,76,9),...back(40,76,20,50,9),...legs([42,54],76,92)],
 legcurl:[...box(10,78,79,9),...legs([16,72],79,92)],
 cablerow:[...box(30,54,81,9),...legs([34,50],81,92),[96,70,-6,96,92,-6,3],[96,70,6,96,92,6,3]],
 dips:[[32,61,-13,72,61,-13,3.5],[32,61,13,72,61,13,3.5],[36,61,-13,36,92,-13,2.5],[36,61,13,36,92,13,2.5],[68,61,-13,68,92,-13,2.5],[68,61,13,68,92,13,2.5]],
 pull:[[50,14,-32,50,14,32,3.5]],hangraise:[[50,14,-32,50,14,32,3.5]],
 crossover:[[50,4,-36,50,92,-36,3],[50,4,36,50,92,36,3],[50,4,-36,50,4,36,3]]
};
const POSE={
 squat:[ST({rel:true,arm:[[-40,70],[150,30]],eq:{bb:1}}),ST({rel:true,leg:[[78,0],[-22,0]],t:38,arm:[[-40,70],[150,30]],eq:{bb:1}})],
 lunge:[{hip:[50,52],t:0,leg:[[0,0],[0,0]],legR:[[0,0],[0,0]],arm:[[0,8],[0,0]],eq:{db:1}},{hip:[48,70],t:0,leg:[[-20,0],[-80,0]],legR:[[82,0],[0,0]],arm:[[0,8],[0,0]],eq:{db:1}}],
 ohp:[ST({arm:[[25,25],[170,10]],eq:{bb:1}}),ST({arm:[[172,12],[178,4]],eq:{bb:1}})],
 shpress:[{hip:[48,70],t:0,leg:[[90,0],[0,0]],arm:[[25,25],[170,10]]},{hip:[48,70],t:0,leg:[[90,0],[0,0]],arm:[[172,12],[178,4]]}],
 row:[ST({leg:[[18,0],[-8,0]],t:72,arm:[[0,10],[0,0]],eq:{bb:1}}),ST({leg:[[18,0],[-8,0]],t:72,arm:[[-70,12],[5,0]],eq:{bb:1}})],
 bench:[{hip:[60,62],t:-90,leg:[[60,0],[0,0]],arm:[[180,10],[180,0]],eq:{bb:1}},{hip:[60,62],t:-90,leg:[[60,0],[0,0]],arm:[[0,75],[180,0]],eq:{bb:1}}],
 dbbench:[{hip:[60,62],t:-90,leg:[[60,0],[0,0]],arm:[[180,12],[180,0]],eq:{db:1}},{hip:[60,62],t:-90,leg:[[60,0],[0,0]],arm:[[0,70],[175,0]],eq:{db:1}}],
 fly:[{hip:[60,62],t:-90,leg:[[60,0],[0,0]],arm:[[180,12],[180,5]],eq:{db:1}},{hip:[60,62],t:-90,leg:[[60,0],[0,0]],arm:[[0,85],[10,70]],eq:{db:1}}],
 inclinebench:[{hip:[60,64],t:-60,leg:[[60,0],[0,0]],arm:[[165,10],[165,0]],eq:{bb:1}},{hip:[60,64],t:-60,leg:[[60,0],[0,0]],arm:[[-10,70],[165,0]],eq:{bb:1}}],
 chestpress:[{hip:[46,70],t:-5,leg:[[90,0],[0,0]],arm:[[-20,60],[90,0]]},{hip:[46,70],t:-5,leg:[[90,0],[0,0]],arm:[[90,12],[90,0]]}],
 pecdeck:[{hip:[50,70],t:0,leg:[[90,0],[0,0]],arm:[[90,85],[180,0]]},{hip:[50,70],t:0,leg:[[90,0],[0,0]],arm:[[90,15],[180,0]]}],
 crossover:[ST({t:12,leg:[[8,0],[-4,0]],arm:[[140,65],[130,60]],eq:{cable:[50,6,36]}}),ST({t:12,leg:[[8,0],[-4,0]],arm:[[45,12],[30,4]],eq:{cable:[50,6,36]}})],
 dips:[{hip:[50,60],t:8,leg:[[15,0],[-50,0]],arm:[[-5,10],[0,0]]},{hip:[50,72],t:15,leg:[[15,0],[-50,0]],arm:[[-65,10],[30,0]]}],
 pull:[{hip:[50,70],t:0,leg:[[8,0],[-35,0]],arm:[[172,28],[176,16]]},{hip:[50,52],t:0,leg:[[8,0],[-35,0]],arm:[[10,62],[172,-10]]}],
 latpull:[{hip:[50,70],t:-8,leg:[[92,0],[2,0]],arm:[[172,30],[176,15]],eq:{bb:2,cab1:[50,0,0]}},{hip:[50,70],t:-8,leg:[[92,0],[2,0]],arm:[[10,62],[172,-10]],eq:{bb:2,cab1:[50,0,0]}}],
 latpullw:[{hip:[50,70],t:-8,leg:[[92,0],[2,0]],arm:[[170,40],[175,25]],eq:{bb:2,cab1:[50,0,0]}},{hip:[50,70],t:-8,leg:[[92,0],[2,0]],arm:[[5,70],[170,-5]],eq:{bb:2,cab1:[50,0,0]}}],
 latpulln:[{hip:[50,70],t:-8,leg:[[92,0],[2,0]],arm:[[175,8],[178,4]],eq:{bb:2,cab1:[50,0,0]}},{hip:[50,70],t:-8,leg:[[92,0],[2,0]],arm:[[20,25],[165,-12]],eq:{bb:2,cab1:[50,0,0]}}],
 latpullr:[{hip:[50,70],t:-8,leg:[[92,0],[2,0]],arm:[[174,18],[177,8]],eq:{bb:2,cab1:[50,0,0]}},{hip:[50,70],t:-8,leg:[[92,0],[2,0]],arm:[[15,45],[168,-12]],eq:{bb:2,cab1:[50,0,0]}}],
 cablerow:[{hip:[42,78],t:25,leg:[[82,0],[100,0]],arm:[[90,8],[92,0]],eq:{bb:2,cab1:[96,80,0]}},{hip:[42,78],t:-5,leg:[[82,0],[100,0]],arm:[[-30,12],[80,0]],eq:{bb:2,cab1:[96,80,0]}}],
 curl:[ST({arm:[[5,8],[0,0]],eq:{bb:1}}),ST({arm:[[10,8],[160,0]],eq:{bb:1}})],
 hammer:[ST({arm:[[5,10],[0,0]],eq:{db:1}}),ST({arm:[[10,10],[160,0]],eq:{db:1}})],
 cablecurl:[ST({arm:[[5,8],[0,0]],eq:{bb:2,cab1:[72,92,0]}}),ST({arm:[[10,8],[160,0]],eq:{bb:2,cab1:[72,92,0]}})],
 preacher:[{hip:[46,70],t:10,leg:[[90,0],[0,0]],arm:[[60,12],[70,0]],eq:{bb:2}},{hip:[46,70],t:10,leg:[[90,0],[0,0]],arm:[[60,12],[175,0]],eq:{bb:2}}],
 tri:[ST({arm:[[176,12],[178,0]],eq:{bb:2}}),ST({arm:[[176,12],[-30,0]],eq:{bb:2}})],
 pushdown:[ST({t:8,arm:[[8,10],[120,0]],eq:{bb:2,cab1:[64,4,0]}}),ST({t:8,arm:[[8,10],[5,0]],eq:{bb:2,cab1:[64,4,0]}})],
 lat:[ST({arm:[[0,12],[0,8]],eq:{db:1}}),ST({arm:[[0,85],[0,82]],eq:{db:1}})],
 revfly:[ST({leg:[[18,0],[-8,0]],t:72,arm:[[0,8],[0,0]],eq:{db:1}}),ST({leg:[[18,0],[-8,0]],t:72,arm:[[0,80],[0,76]],eq:{db:1}})],
 legext:[{hip:[46,66],t:-10,leg:[[90,0],[0,0]],arm:[[0,25],[10,0]]},{hip:[46,66],t:-10,leg:[[90,0],[85,0]],arm:[[0,25],[10,0]]}],
 legcurl:[{hip:[54,74],t:-90,leg:[[90,0],[90,0]],arm:[[0,15],[-30,0]]},{hip:[54,74],t:-90,leg:[[90,0],[175,0]],arm:[[0,15],[-30,0]]}],
 legpress:[{hip:[44,72],t:-55,leg:[[140,0],[60,0]],arm:[[20,30],[0,0]],eq:{plat:[4,-6]}},{hip:[44,72],t:-55,leg:[[120,0],[118,0]],arm:[[20,30],[0,0]],eq:{plat:[4,-6]}}],
 rdl:[ST({leg:[[5,0],[-3,0]],arm:[[0,8],[0,0]],eq:{bb:1}}),ST({leg:[[18,0],[-6,0]],t:80,arm:[[0,8],[0,0]],eq:{bb:1}})],
 bridge:[{hip:[52,86],t:-90,leg:[[120,0],[10,0]],arm:[[90,15],[90,0]]},{hip:[52,72],t:-118,leg:[[100,0],[0,0]],arm:[[90,15],[90,0]]}],
 push:[{foot:[84,92],t:-65.5,leg:[[65.5,0],[65.5,0]],arm:[[0,18],[0,4]]},{foot:[84,92],t:-80,leg:[[80,0],[80,0]],arm:[[95,62],[-5,0]]}],
 plank:[{foot:[84,92],t:-76,leg:[[76,0],[76,0]],arm:[[0,10],[-90,0]]},{foot:[84,92],t:-77,leg:[[77,0],[77,0]],arm:[[0,10],[-90,0]]}],
 crunch:[{hip:[56,86],t:-90,leg:[[125,0],[15,0]],arm:[[90,10],[90,0]],rel:true},{hip:[56,86],t:-50,leg:[[125,0],[15,0]],arm:[[90,10],[90,0]],rel:true}],
 legraise:[{hip:[55,86],t:-90,leg:[[92,0],[92,0]],arm:[[92,12],[92,0]]},{hip:[55,86],t:-90,leg:[[178,0],[178,0]],arm:[[92,12],[92,0]]}],
 hangraise:[{hip:[50,70],t:0,leg:[[0,0],[0,0]],arm:[[172,28],[176,-12]]},{hip:[50,70],t:0,leg:[[90,0],[90,0]],arm:[[172,28],[176,-12]]}],
 cablecrunch:[{hip:[50,70],t:0,leg:[[0,0],[-90,0]],arm:[[140,30],[-60,10]],rel:true,eq:{cab1:[52,2,0]}},{hip:[50,70],t:70,leg:[[0,0],[-90,0]],arm:[[140,30],[-60,10]],rel:true,eq:{cab1:[52,2,0]}}],
 run:[{hip:[50,54],t:10,legR:[[45,0],[-40,0]],leg:[[-25,0],[-70,0]],armR:[[-35,8],[60,0]],arm:[[35,8],[120,0]]},{hip:[50,54],t:10,legR:[[-25,0],[-70,0]],leg:[[45,0],[-40,0]],armR:[[35,8],[120,0]],arm:[[-35,8],[60,0]]}],
 rope:[{hip:[50,52],t:0,leg:[[6,0],[-6,0]],arm:[[12,30],[70,25]],ph:0,eq:{rope:46}},{hip:[50,46],t:0,leg:[[6,0],[-6,0]],arm:[[12,30],[70,25]],ph:180,eq:{rope:46}}]
};
const L=(a,b,e)=>Array.isArray(a)?a.map((v,i)=>L(v,b?b[i]:v,e)):typeof a==='number'?a+((typeof b==='number'?b:a)-a)*e:a;
const mix=(a,b,e)=>{const r={};for(const k of new Set([...Object.keys(a),...Object.keys(b)]))r[k]=k in a?(k in b?L(a[k],b[k],e):a[k]):b[k];return r};
function joints(p){
 const leg=p.leg||[[0,0],[0,0]],legR=p.legR||leg,arm=p.arm||[[0,8],[0,0]],armR=p.armR||arm,t=p.t||0;
 let hip=p.hip;
 if(p.foot){const d1=dir(leg[0][0],0,1),d2=dir(leg[1][0],0,1);hip=[p.foot[0]-(d1[0]*LEN.th+d2[0]*LEN.sh),p.foot[1]-(d1[1]*LEN.th+d2[1]*LEN.sh)]}
 const td=[Math.sin(t*RD),-Math.cos(t*RD)],H=[hip[0],hip[1],0],N=[H[0]+td[0]*LEN.t,H[1]+td[1]*LEN.t,0],HD=[N[0]+td[0]*(LEN.h+1),N[1]+td[1]*(LEN.h+1),0];
 const add=(P,d,l)=>[P[0]+d[0]*l,P[1]+d[1]*l,P[2]+d[2]*l],off=p.rel?t:0,limbs=[];
 for(const s of[-1,1]){const A=s>0?armR:arm,G2=s>0?legR:leg,sh=[N[0]-td[0]*2,N[1]-td[1]*2,8*s],hp=[H[0],H[1],5*s];
  const e=add(sh,dir(A[0][0]-off,A[0][1],s),LEN.ua),w=add(e,dir(A[1][0]-off,A[1][1],s),LEN.fa);
  const k=add(hp,dir(G2[0][0],G2[0][1]||0,s),LEN.th),f=add(k,dir(G2[1][0],G2[1][1]||0,s),LEN.sh);
  limbs.push({s,sh,e,w,hp,k,f})}
 return {H,N,HD,limbs};
}
let yaw=0.55,spin=true,dragX=null,dragYaw=0,spinT=0;
function draw3(p,k,yw){
 if(yw===undefined)yw=yaw;
 const J=joints(p),S3=[],sg=(a,b,w,c)=>S3.push({a,b,w,c}),[l0,l1]=J.limbs,eq=p.eq||{};
 sg(J.H,J.N,6.5,1);sg(l0.sh,l1.sh,4.6,1);sg(l0.hp,l1.hp,4.8,1);
 for(const q of J.limbs){sg(q.sh,q.e,4.6,1);sg(q.e,q.w,4.1,1);sg(q.hp,q.k,5.4,1);sg(q.k,q.f,4.8,1)}
 const hl=l0.w,hr=l1.w;
 if(eq.bb){const d=[hr[0]-hl[0],hr[1]-hl[1],hr[2]-hl[2]],n=Math.hypot(...d)||1,u=d.map(v=>v/n),ex=eq.bb===2?4:10,A=hl.map((v,i)=>v-u[i]*ex),B=hr.map((v,i)=>v+u[i]*ex);sg(A,B,2.4,0);
  if(eq.bb===1){sg(A,A.map((v,i)=>v+u[i]*3.5),12,0);sg(B,B.map((v,i)=>v-u[i]*3.5),12,0)}}
 if(eq.db)for(const w of[hl,hr])sg([w[0],w[1],w[2]-4.5],[w[0],w[1],w[2]+4.5],6.5,0);
 if(eq.cable)for(const q of J.limbs)sg(q.w,[eq.cable[0],eq.cable[1],eq.cable[2]*q.s],1.4,0);
 if(eq.cab1)sg([(hl[0]+hr[0])/2,(hl[1]+hr[1])/2,(hl[2]+hr[2])/2],eq.cab1,1.4,0);
 if(eq.plat)for(const q of J.limbs){const d=eq.plat;sg([q.f[0]-d[0],q.f[1]-d[1],q.f[2]*2],[q.f[0]+d[0],q.f[1]+d[1],q.f[2]*2],3.2,0)}
 if(eq.rope){const m=[(hl[0]+hr[0])/2,(hl[1]+hr[1])/2],ph=(p.ph||0)*RD;let pr=hl;for(let i=1;i<=14;i++){const u=i/14,b=Math.sin(Math.PI*u),q=[m[0]+Math.sin(ph)*eq.rope*b,m[1]+Math.cos(ph)*eq.rope*b,hl[2]+(hr[2]-hl[2])*u];sg(pr,q,1.3,0);pr=q}}
 for(const s of(EQ[k]||[]))sg([s[0],s[1],s[2]],[s[3],s[4],s[5]],s[6]||3,2);
 const cy=Math.cos(yw),sy=Math.sin(yw),ph=.24,cp=Math.cos(ph),sp=Math.sin(ph);
 const P=([x,y,z])=>{x-=50;y-=60;const X=x*cy+z*sy,Z=-x*sy+z*cy,Y=y*cp-Z*sp,D=y*sp+Z*cp,q=240/(240+D);return [50+X*q*.8,59+Y*q*.8,D,q*.8]};
 let fl='';for(let i=0;i<=40;i++){const an=i/40*2*Math.PI,pt=P([50+40*Math.cos(an),92,34*Math.sin(an)]);fl+=(i?'L':'M')+pt[0].toFixed(1)+' '+pt[1].toFixed(1)}
 const col=(c,d)=>{const t=Math.max(0,Math.min(1,(d+30)/60));return c===1?`rgb(${57-32*t|0},${255-120*t|0},${20-10*t|0})`:c===2?`rgb(${70-25*t|0},${84-30*t|0},${70-25*t|0})`:`rgb(${170-60*t|0},${182-64*t|0},${170-60*t|0})`};
 const it=S3.map(s=>{const A=P(s.a),B=P(s.b),d=(A[2]+B[2])/2;return{d,h:`<line x1="${A[0].toFixed(1)}" y1="${A[1].toFixed(1)}" x2="${B[0].toFixed(1)}" y2="${B[1].toFixed(1)}" stroke="${col(s.c,d)}" stroke-width="${(s.w*(A[3]+B[3])/2).toFixed(2)}" stroke-linecap="round"/>`}});
 const H=P(J.HD);it.push({d:H[2]-1,h:`<circle cx="${H[0].toFixed(1)}" cy="${H[1].toFixed(1)}" r="${(7.2*H[3]).toFixed(2)}" fill="${col(1,H[2])}"/>`});
 it.sort((a,b)=>b.d-a.d);
 return `<path d="${fl}Z" fill="rgba(57,255,20,.05)" stroke="#1d241d" stroke-width="1"/>`+it.map(i=>i.h).join('');
}
