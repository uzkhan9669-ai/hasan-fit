/* ---------- exercise figures: 3D skeleton ---------- */
// The figure faces +x. y grows downwards, the floor is y=92. z is left/right (s=-1 / s=1).
// A pose sets the hip (hip:[x,y]) and the torso angle t (0 = upright, +90 = bent forward, -90 = lying, head towards -x).
// Arms and legs are either angles (arm/leg: [[upper],[lower]] as [angle, sideways]) or targets solved with two-bone IK:
//   W / WR   hand target [x,y,z] (z is mirrored for the other side)        ep / epR  elbow direction hint
//   Wt/WtR   hand target in the torso frame [forward, up, z]               (ep is then in the torso frame too)
//   F / FR   foot target [x,y,z]                                           kp / kpR  knee direction hint
// POSE[k] = [start, end]; end.via = [middle poses] for a curved path. hn tilts the head, prone = lying face down.
const RD=Math.PI/180;
const dir=(a,b,s)=>[Math.sin(a*RD)*Math.cos(b*RD),Math.cos(a*RD)*Math.cos(b*RD),Math.sin(b*RD)*s];
const LEN={t:30,h:8,ua:15,fa:14,th:20,sh:20};
const v3={a:(p,q)=>[p[0]+q[0],p[1]+q[1],p[2]+q[2]],s:(p,q)=>[p[0]-q[0],p[1]-q[1],p[2]-q[2]],m:(p,k)=>[p[0]*k,p[1]*k,p[2]*k],d:(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2],l:p=>Math.hypot(p[0],p[1],p[2])};
function ik(A,T,l1,l2,pole){
 const D=v3.s(T,A);let n=v3.l(D)||1e-6;const u=v3.m(D,1/n);n=Math.max(Math.abs(l1-l2)+.3,Math.min(l1+l2-.02,n));
 let v=v3.s(pole,v3.m(u,v3.d(pole,u)));const vl=v3.l(v);v=vl<1e-6?[0,1,0]:v3.m(v,1/vl);
 const ca=Math.max(-1,Math.min(1,(l1*l1+n*n-l2*l2)/(2*l1*n))),sa=Math.sqrt(1-ca*ca);
 return [v3.a(A,v3.a(v3.m(u,l1*ca),v3.m(v,l1*sa))),v3.a(A,v3.m(u,n))];
}
const box=(x1,x2,y,z)=>[[x1,y,-z,x2,y,-z],[x1,y,z,x2,y,z],[x1,y,-z,x1,y,z],[x2,y,-z,x2,y,z]];
const legs=(xs,y1,y2)=>xs.map(x=>[x,y1,0,x,y2,0,2.5]);
const back=(x1,y1,x2,y2,z)=>[[x1,y1,-z,x2,y2,-z],[x1,y1,z,x2,y2,z],[x2,y2,-z,x2,y2,z]];
const BENCH=[...box(16,66,66,9),...legs([22,60],66,92)];
const SEAT=(x1,x2,y,bx,by)=>[...box(x1,x2,y,9),...legs([x1+4,x2-4],y,92),...(bx!==undefined?back(x1+2,y,bx,by,9):[])];
const BAR=y=>[[50,y,-30,50,y,30,3.5],[50,y,-30,50,92,-30,3],[50,y,30,50,92,30,3]];
const TOWER=(x,y)=>[[x,y,0,x,92,0,3],[x-6,92,0,x+6,92,0,3]];
const EQ={
 bench:BENCH,dbbench:BENCH,fly:BENCH,
 inclinebench:[...box(46,68,68,9),...back(48,68,24,46,9),...legs([50,64],68,92)],
 chestpress:SEAT(38,60,73,36,30),shpress:SEAT(38,60,73,38,26),pecdeck:SEAT(40,62,73,42,26),
 latpull:SEAT(38,62,73),latpullw:SEAT(38,62,73),latpulln:SEAT(38,62,73),latpullr:SEAT(38,62,73),
 preacher:[...SEAT(36,58,73),[52,46,-9,63,59,-9],[52,46,9,63,59,9],[52,46,-9,52,46,9],[63,59,-9,63,59,9]],
 legext:SEAT(36,58,69,34,32),legpress:[...box(38,58,76,9),...back(40,76,20,50,9),...legs([42,54],76,92),[66,62,-12,84,44,-12,2.5],[66,62,12,84,44,12,2.5]],
 legcurl:[...box(10,78,79,9),...legs([16,72],79,92)],
 cablerow:[...box(36,60,82,9),...legs([40,56],82,92),[86,72,-8,86,92,-8,3],[86,72,8,86,92,8,3],[86,72,-8,86,72,8,3],...TOWER(96,58)],
 dips:[[32,50,-13,72,50,-13,3.5],[32,50,13,72,50,13,3.5],[36,50,-13,36,92,-13,2.5],[36,50,13,36,92,13,2.5],[68,50,-13,68,92,-13,2.5],[68,50,13,68,92,13,2.5]],
 pull:BAR(0),hangraise:BAR(-6),
 crossover:[[50,4,-36,50,92,-36,3],[50,4,36,50,92,36,3],[50,4,-36,50,4,36,3]],
 pushdown:TOWER(70,4),cablecurl:TOWER(76,88),cablecrunch:TOWER(56,2)
};
const STAND={hip:[50,52.5],t:0,F:[50,92,8]};
const PS=(o,x)=>Object.assign({},o,x);
const POSE={
 // back squat: hips back and down to parallel, knees forward over the toes, chest up, bar on the upper back
 squat:[PS(STAND,{t:4,Wt:[-4,-1,19],ep:[-.4,-1,.6],eq:{bb:1}}),PS(STAND,{hip:[36,72],t:38,Wt:[-4,-1,19],ep:[-.4,-1,.6],eq:{bb:1}})],
 // dumbbell lunge (split squat): torso upright, both knees bend to about 90 degrees, the back knee drops towards the floor
 lunge:[{hip:[47,56.5],t:0,F:[29,91,6],FR:[65,92,6],kp:[1,.7,.1],kpR:[1,-.3,.15],arm:[[0,7],[0,0]],eq:{db:1}},{hip:[46,72.5],t:0,F:[29,91,6],FR:[65,92,6],kp:[1,.7,.1],kpR:[1,-.3,.15],arm:[[0,7],[0,0]],eq:{db:1}}],
 // standing press: bar from the front of the shoulders, around the face, to lockout over the head
 ohp:[PS(STAND,{W:[57,27,13],ep:[1,.9,.5],eq:{bb:1}}),PS(STAND,{W:[51,-2,13],ep:[1,.6,.5],eq:{bb:1},via:[PS(STAND,{W:[60,10,13],ep:[1,.8,.5],eq:{bb:1}})]})],
 // machine shoulder press: hands from ear level straight up, elbows out to the sides under the hands
 shpress:[{hip:[45,70],t:-4,F:[66,92,10],W:[47,38,19],ep:[0,1,1],eq:{hd:1}},{hip:[45,70],t:-4,F:[66,92,10],W:[46,15,13],ep:[0,1,1],eq:{hd:1}}],
 // bent-over dumbbell row: flat back, dumbbells pulled to the hips, elbows go up and back close to the body
 row:[{hip:[40,57],t:68,F:[50,92,8],W:[66,77,10],ep:[-.5,-1,.25],eq:{db:1}},{hip:[40,57],t:68,F:[50,92,8],W:[55,59,10],ep:[-.5,-1,.25],eq:{db:1}}],
 // bench press: bar to the lower chest, elbows about 60 degrees from the body, forearms vertical, feet on the floor
 bench:[{hip:[60,62],t:-90,F:[76,92,14],kp:[.3,-1,.4],W:[34,34,17],ep:[.4,1,1.1],eq:{bb:1}},{hip:[60,62],t:-90,F:[76,92,14],kp:[.3,-1,.4],W:[39,54.5,17],ep:[.4,1,1.1],eq:{bb:1}}],
 dbbench:[{hip:[60,62],t:-90,F:[76,92,14],kp:[.3,-1,.4],W:[34,34,13],ep:[.4,1,1.1],eq:{db:1}},{hip:[60,62],t:-90,F:[76,92,14],kp:[.3,-1,.4],W:[38,55,17],ep:[.4,1,1.1],eq:{db:1}}],
 // dumbbell fly: soft elbows, arms open in a wide arc to chest level and close above the chest
 fly:[{hip:[60,62],t:-90,F:[76,92,14],kp:[.3,-1,.4],W:[35,36,9],ep:[.2,.3,1],eq:{db:1}},{hip:[60,62],t:-90,F:[76,92,14],kp:[.3,-1,.4],W:[36,60,32],ep:[.2,.6,1],eq:{db:1}}],
 // incline press: bar to the upper chest, elbows out about 60 degrees, presses up over the shoulders
 inclinebench:[{hip:[54,63],t:-47,F:[75,92,12],kp:[.7,-1,.3],W:[35,17,17],ep:[.4,1,1.1],eq:{bb:1}},{hip:[54,63],t:-47,F:[75,92,12],kp:[.7,-1,.3],W:[40,36,17],ep:[.4,1,1.1],eq:{bb:1}}],
 // machine chest press: handles from chest level pushed straight forward, elbows slightly below the shoulders
 chestpress:[{hip:[45,70],t:-5,F:[66,92,10],W:[50,45,14],ep:[-1,.5,1],eq:{hd:1}},{hip:[45,70],t:-5,F:[66,92,10],W:[69,45,12],ep:[-.3,.5,1],eq:{hd:1}}],
 // pec deck: elbows bent about 90 degrees at shoulder height, arms close in front of the chest
 pecdeck:[{hip:[48,70],t:-2,F:[68,92,10],W:[49,28,30],ep:[-.4,.2,1],eq:{hd:1}},{hip:[48,70],t:-2,F:[68,92,10],W:[64,28,5],ep:[.2,.3,1],eq:{hd:1}}],
 // cable crossover: slight forward lean, hands come down and together in front of the hips in an arc
 crossover:[{hip:[49,53],t:12,F:[50,92,9],W:[55,28,34],ep:[-.6,.6,1],eq:{cable:[50,6,36]}},{hip:[49,53],t:12,F:[50,92,9],W:[69,52,4],ep:[-.3,.4,1],eq:{cable:[50,6,36]}}],
 // dips: hands on the bars, torso leans forward a little, elbows go back to about 90 degrees, knees bent
 dips:[{hip:[48,50],t:8,leg:[[12,0],[-70,0]],W:[52,50,13],ep:[-1,-.2,.15]},{hip:[45,63],t:20,leg:[[12,0],[-70,0]],W:[52,50,13],ep:[-1,-.2,.15]}],
 // pull-up: from a dead hang to the chin over the bar, elbows drive down to the sides, knees bent so the feet stay off the floor
 pull:[{hip:[50,57],t:0,leg:[[12,0],[-60,0]],W:[50,1,15],ep:[0,1,.6]},{hip:[50,35],t:-8,leg:[[12,0],[-60,0]],W:[50,1,15],ep:[0,1,.6]}],
 // lat pulldown: lean back slightly, bar from arms' length to the upper chest, elbows down and back
 latpull:[{hip:[50,70],t:-8,F:[70,92,9],W:[49,16,21],ep:[-.3,1,.8],eq:{bb:2,cab1:[50,0,0]}},{hip:[50,70],t:-12,F:[70,92,9],W:[53,41,21],ep:[-.3,1,.8],eq:{bb:2,cab1:[50,0,0]}}],
 latpullw:[{hip:[50,70],t:-8,F:[70,92,9],W:[49,18,25],ep:[-.2,1,1],eq:{bb:2,cab1:[50,0,0]}},{hip:[50,70],t:-12,F:[70,92,9],W:[53,40,25],ep:[-.2,1,1],eq:{bb:2,cab1:[50,0,0]}}],
 latpulln:[{hip:[50,70],t:-8,F:[70,92,9],W:[49,15,4],ep:[-.2,1,.4],eq:{bb:2,cab1:[50,0,0]}},{hip:[50,70],t:-14,F:[70,92,9],W:[54,43,4],ep:[-.6,1,.3],eq:{bb:2,cab1:[50,0,0]}}],
 latpullr:[{hip:[50,70],t:-8,F:[70,92,9],W:[49,15,10],ep:[0,1,.5],eq:{bb:2,cab1:[50,0,0]}},{hip:[50,70],t:-12,F:[70,92,9],W:[54,42,10],ep:[-.2,1,.3],eq:{bb:2,cab1:[50,0,0]}}],
 // seated cable row: knees soft, torso from a slight forward lean to upright, handle pulled to the belly, elbows close and back
 cablerow:[{hip:[48,78],t:12,F:[83,80,7],kp:[0,-1,.2],W:[78,61,4],ep:[-1,.3,.4],eq:{bb:2,cab1:[96,62,0]}},{hip:[48,78],t:-6,F:[83,80,7],kp:[0,-1,.2],W:[59,64,5],ep:[-1,.2,.4],eq:{bb:2,cab1:[96,62,0]}}],
 // curls: elbows stay at the sides, only the forearms move
 curl:[PS(STAND,{arm:[[3,10],[2,0]],eq:{bb:1}}),PS(STAND,{arm:[[10,10],[150,0]],eq:{bb:1}})],
 hammer:[PS(STAND,{arm:[[3,8],[2,0]],eq:{dbv:1}}),PS(STAND,{arm:[[10,8],[150,0]],eq:{dbv:1}})],
 cablecurl:[PS(STAND,{arm:[[3,9],[2,0]],eq:{bb:2,cab1:[76,88,0]}}),PS(STAND,{arm:[[10,9],[150,0]],eq:{bb:2,cab1:[76,88,0]}})],
 // preacher curl: upper arms lie on the pad, forearms curl up from almost straight
 preacher:[{hip:[44,70],t:10,F:[62,92,9],arm:[[38,8],[48,0]],eq:{bb:2}},{hip:[44,70],t:10,F:[62,92,9],arm:[[38,8],[168,0]],eq:{bb:2}}],
 // French press: elbows point up and stay still, the bar goes down behind the head and back up
 tri:[PS(STAND,{arm:[[172,10],[176,0]],eq:{bb:2}}),PS(STAND,{arm:[[168,10],[318,0]],eq:{bb:2}})],
 // triceps pushdown: elbows pinned to the sides, forearms extend down to straight arms
 pushdown:[PS(STAND,{t:8,arm:[[6,9],[120,0]],eq:{bb:2,cab1:[70,4,0]}}),PS(STAND,{t:8,arm:[[6,9],[4,0]],eq:{bb:2,cab1:[70,4,0]}})],
 // lateral raise: soft elbows, arms rise out to the sides to shoulder height
 lat:[PS(STAND,{arm:[[4,12],[8,8]],eq:{db:1}}),PS(STAND,{arm:[[4,86],[8,80]],eq:{db:1}})],
 // reverse fly: flat back, arms hang and open out to the sides
 revfly:[{hip:[40,57],t:70,F:[50,92,8],arm:[[0,8],[0,2]],eq:{db:1}},{hip:[40,57],t:70,F:[50,92,8],arm:[[0,80],[6,74]],eq:{db:1}}],
 // leg extension: knees at the edge of the seat, shins extend to straight legs
 legext:[{hip:[44,66],t:-10,leg:[[90,0],[5,0]],arm:[[2,25],[10,0]],eq:{roll:[3,0]}},{hip:[44,66],t:-10,leg:[[90,0],[86,0]],arm:[[2,25],[10,0]],eq:{roll:[3,0]}}],
 // lying leg curl: face down, heels curl up towards the glutes, hips stay on the bench
 legcurl:[{hip:[54,75],t:-90,prone:1,leg:[[90,0],[90,0]],W:[14,82,10],ep:[0,1,.6],eq:{roll:[0,-3]}},{hip:[54,75],t:-90,prone:1,leg:[[90,0],[170,0]],W:[14,82,10],ep:[0,1,.6],eq:{roll:[0,-3]}}],
 // leg press: back on the pad, platform from knees close to the chest to almost straight legs
 legpress:[{hip:[44,71],t:-55,F:[63,56,9],kp:[-.4,-1,.35],arm:[[20,30],[0,0]],eq:{plat:[4.4,4.8]}},{hip:[44,71],t:-55,F:[72,46,9],kp:[-.4,-1,.35],arm:[[20,30],[0,0]],eq:{plat:[4.4,4.8]}}],
 // Romanian deadlift: knees soft, hips go back, back flat, the bar slides down the thighs to below the knees
 rdl:[PS(STAND,{W:[52,54,9],ep:[-1,0,.1],eq:{bb:1}}),{hip:[33,57],t:72,F:[50,92,8],W:[54,72,9],ep:[-1,0,.1],eq:{bb:1},via:[{hip:[41,54.5],t:45,F:[50,92,8],W:[53,62,9],ep:[-1,0,.1],eq:{bb:1}}]}],
 // glute bridge: shoulders and feet on the floor, hips rise to a straight line from knees to shoulders
 bridge:[{hip:[52.5,85.5],t:-90,F:[70,92,7],kp:[0,-1,.15],arm:[[90,15],[90,0]]},{hip:[49.4,72.8],t:-117,hn:27,F:[70,92,7],kp:[0,-1,.15],arm:[[90,15],[90,0]]}],
 // push-up: hands under the shoulders, body in one line, elbows about 45 degrees from the body
 push:[{hip:[47.3,75.1],t:-66.7,F:[84,91,6],W:[22,91,13],ep:[1,-.6,.9]},{hip:[44.2,86.9],t:-84.1,F:[84,91,6],W:[22,91,13],ep:[1,-.6,.9]}],
 // forearm plank: elbows under the shoulders, body straight and still, small breathing movement
 plank:[{hip:[45,82.2],t:-77.2,F:[84,91,6],W:[4,90,6],ep:[.3,1,.15]},{hip:[45,81.4],t:-76.6,F:[84,91,6],W:[4,90,6],ep:[.3,1,.15]}],
 // crunch: lower back stays down, shoulders curl up, arms reach towards the knees
 crunch:[{hip:[56,85],t:-90,F:[74,91,7],kp:[0,-1,.15],Wt:[18,10,11],ep:[0,1,.3]},{hip:[56,85],t:-60,hn:12,F:[74,91,7],kp:[0,-1,.15],Wt:[18,10,11],ep:[0,1,.3]}],
 // lying leg raise: straight legs rise from just above the floor to vertical
 legraise:[{hip:[55,85],t:-90,leg:[[95,0],[95,0]],arm:[[92,12],[92,0]]},{hip:[55,85],t:-90,leg:[[176,0],[176,0]],arm:[[92,12],[92,0]]}],
 // hanging leg raise: straight legs rise to horizontal, no swinging
 hangraise:[{hip:[50,51],t:0,leg:[[8,0],[8,0]],W:[50,-5,15],ep:[0,1,.6]},{hip:[50,51],t:-10,leg:[[92,0],[92,0]],W:[50,-5,15],ep:[0,1,.6]}],
 // kneeling cable crunch: hips stay still, the spine rounds down, rope held at the sides of the head
 cablecrunch:[{hip:[50,71],t:10,leg:[[0,0],[-90,0]],Wt:[5,2,6],ep:[.4,-1,.6],eq:{cab1:[56,2,0]}},{hip:[50,71],t:72,hn:10,leg:[[0,0],[-90,0]],Wt:[5,2,6],ep:[.4,-1,.6],eq:{cab1:[56,2,0]}}],
 // running: opposite arm and leg, elbows bent about 90 degrees
 run:[{hip:[50,60],t:10,legR:[[45,0],[-40,0]],leg:[[-25,0],[-70,0]],armR:[[-35,8],[60,0]],arm:[[35,8],[120,0]]},{hip:[50,60],t:10,legR:[[-25,0],[-70,0]],leg:[[45,0],[-40,0]],armR:[[35,8],[120,0]],arm:[[-35,8],[60,0]]}],
 // jump rope: small jumps on the toes, wrists turn the rope
 rope:[{hip:[50,52],t:0,leg:[[6,0],[-6,0]],arm:[[12,30],[70,25]],ph:0,eq:{rope:46}},{hip:[50,46],t:0,leg:[[6,0],[-6,0]],arm:[[12,30],[70,25]],ph:180,eq:{rope:46}}]
};
const L=(a,b,e)=>Array.isArray(a)?a.map((v,i)=>L(v,b?b[i]:v,e)):typeof a==='number'?a+((typeof b==='number'?b:a)-a)*e:a;
const mix1=(a,b,e)=>{const r={};for(const k of new Set([...Object.keys(a),...Object.keys(b)]))if(k!=='via')r[k]=k in a?(k in b?L(a[k],b[k],e):a[k]):b[k];return r};
// path through start, end.via[...] and end
function mix(a,b,e){if(!b.via)return mix1(a,b,e);const ks=[a,...b.via,b],n=ks.length-1,x=Math.min(n-1e-9,Math.max(0,e)*n),i=Math.floor(x);return mix1(ks[i],ks[i+1],x-i)}
function joints(p){
 const leg=p.leg||[[0,0],[0,0]],legR=p.legR||leg,arm=p.arm||[[0,8],[0,0]],armR=p.armR||arm,t=p.t||0;
 const td=[Math.sin(t*RD),-Math.cos(t*RD),0],fw=[Math.cos(t*RD),Math.sin(t*RD),0];
 const H=[p.hip[0],p.hip[1],0],N=v3.a(H,v3.m(td,LEN.t)),hn=(t+(p.hn||0))*RD,HD=v3.a(N,[Math.sin(hn)*(LEN.h+1),-Math.cos(hn)*(LEN.h+1),0]);
 const tf=(q,s)=>v3.a(v3.a(v3.m(fw,q[0]),v3.m(td,q[1])),[0,0,q[2]*s]);
 const add=(P0,d,l)=>v3.a(P0,v3.m(d,l)),off=p.rel?t:0,limbs=[];
 for(const s of[-1,1]){const R=s>0,sh=v3.a(v3.s(N,v3.m(td,2)),[0,0,8*s]),hp=[H[0],H[1],5*s];
  let e,w,k,f;const W=R?(p.WR||p.W):p.W,Wt=R?(p.WtR||p.Wt):p.Wt,ep=(R&&p.epR)||p.ep||[-1,.4,.5],F=R?(p.FR||p.F):p.F,kp=(R&&p.kpR)||p.kp||[1,-.2,.25];
  if(Wt)[e,w]=ik(sh,v3.a(N,tf(Wt,s)),LEN.ua,LEN.fa,tf(ep,s));
  else if(W)[e,w]=ik(sh,[W[0],W[1],W[2]*s],LEN.ua,LEN.fa,[ep[0],ep[1],ep[2]*s]);
  else{const A=R?armR:arm;e=add(sh,dir(A[0][0]-off,A[0][1],s),LEN.ua);w=add(e,dir(A[1][0]-off,A[1][1],s),LEN.fa)}
  if(F)[k,f]=ik(hp,[F[0],F[1],F[2]*s],LEN.th,LEN.sh,[kp[0],kp[1],kp[2]*s]);
  else{const G2=R?legR:leg;k=add(hp,dir(G2[0][0],G2[0][1]||0,s),LEN.th);f=add(k,dir(G2[1][0],G2[1][1]||0,s),LEN.sh)}
  limbs.push({s,sh,e,w,hp,k,f})}
 return {H,N,HD,td,limbs};
}
let yaw=0.55,spin=true,dragX=null,dragYaw=0,spinT=0;
function draw3(p,k,yw){
 if(yw===undefined)yw=yaw;
 const J=joints(p),S3=[],sg=(a,b,w,c)=>S3.push({a,b,w,c}),dot=(a,r)=>S3.push({a,b:a,w:r*2,c:1}),[l0,l1]=J.limbs,eq=p.eq||{};
 // torso: pelvis, chest, neck, shoulder and hip girdles; dots on the joints; feet
 const C=v3.a(J.H,v3.m(J.td,LEN.t*.6));
 sg(J.H,C,7.2,1);sg(C,v3.s(J.N,v3.m(J.td,2.5)),9,1);sg(J.N,v3.a(J.N,v3.m(J.td,2)),3.6,1);sg(l0.sh,l1.sh,5,1);sg(l0.hp,l1.hp,5.8,1);
 for(const q of J.limbs){sg(q.sh,q.e,4.8,1);sg(q.e,q.w,3.9,1);sg(q.hp,q.k,6,1);sg(q.k,q.f,4.8,1);
  dot(q.sh,3);dot(q.e,2.4);dot(q.k,3);dot(q.w,2.2);
  const sv=v3.s(q.f,q.k),n=Math.hypot(sv[0],sv[1])||1,td=p.prone?[-sv[1]/n,sv[0]/n,0]:[sv[1]/n,-sv[0]/n,0];
  sg(q.f,v3.a(q.f,v3.m(td,4)),3.8,1)}
 const hl=l0.w,hr=l1.w;
 if(eq.bb){const d=v3.s(hr,hl),n=v3.l(d)||1,u=v3.m(d,1/n),ex=eq.bb===2?4:10,A=v3.s(hl,v3.m(u,ex)),B=v3.a(hr,v3.m(u,ex));sg(A,B,2.4,0);
  if(eq.bb===1){sg(A,v3.a(A,v3.m(u,3.5)),12,0);sg(B,v3.s(B,v3.m(u,3.5)),12,0)}}
 if(eq.db)for(const w of[hl,hr])sg([w[0],w[1],w[2]-4.5],[w[0],w[1],w[2]+4.5],6.5,0);
 if(eq.dbv)for(const w of[hl,hr])sg([w[0]-4.5,w[1],w[2]],[w[0]+4.5,w[1],w[2]],6.5,0);
 if(eq.hd)for(const w of[hl,hr])sg([w[0],w[1]-3.5,w[2]],[w[0],w[1]+3.5,w[2]],3.2,0);
 if(eq.cable)for(const q of J.limbs)sg(q.w,[eq.cable[0],eq.cable[1],eq.cable[2]*q.s],1.4,0);
 if(eq.cab1)sg(v3.m(v3.a(hl,hr),.5),eq.cab1,1.4,0);
 if(eq.plat){const d=eq.plat,m=v3.m(v3.a(l0.f,l1.f),.5),a=[m[0]-d[0],m[1]-d[1]],b=[m[0]+d[0],m[1]+d[1]];for(const z of[-12,12])sg([a[0],a[1],z],[b[0],b[1],z],3.2,0);sg([a[0],a[1],-12],[a[0],a[1],12],3.2,0);sg([b[0],b[1],-12],[b[0],b[1],12],3.2,0)}
 if(eq.roll){const m=v3.m(v3.a(l0.f,l1.f),.5);sg([m[0]+eq.roll[0],m[1]+eq.roll[1],-10],[m[0]+eq.roll[0],m[1]+eq.roll[1],10],5,2)}
 if(eq.rope){const m=[(hl[0]+hr[0])/2,(hl[1]+hr[1])/2],ph=(p.ph||0)*RD;let pr=hl;for(let i=1;i<=14;i++){const u=i/14,b=Math.sin(Math.PI*u),q=[m[0]+Math.sin(ph)*eq.rope*b,m[1]+Math.cos(ph)*eq.rope*b,hl[2]+(hr[2]-hl[2])*u];sg(pr,q,1.3,0);pr=q}}
 for(const s of(EQ[k]||[]))sg([s[0],s[1],s[2]],[s[3],s[4],s[5]],s[6]||3,2);
 const cy=Math.cos(yw),sy=Math.sin(yw),ph=.24,cp=Math.cos(ph),sp=Math.sin(ph);
 const Pj=([x,y,z])=>{x-=50;y-=60;const X=x*cy+z*sy,Z=-x*sy+z*cy,Y=y*cp-Z*sp,D=y*sp+Z*cp,q=240/(240+D);return [50+X*q*.8,59+Y*q*.8,D,q*.8]};
 let fl='';for(let i=0;i<=40;i++){const an=i/40*2*Math.PI,pt=Pj([50+40*Math.cos(an),92,34*Math.sin(an)]);fl+=(i?'L':'M')+pt[0].toFixed(1)+' '+pt[1].toFixed(1)}
 const col=(c,d)=>{const t=Math.max(0,Math.min(1,(d+30)/60));return c===1?`rgb(${57-32*t|0},${255-120*t|0},${20-10*t|0})`:c===2?`rgb(${70-25*t|0},${84-30*t|0},${70-25*t|0})`:`rgb(${170-60*t|0},${182-64*t|0},${170-60*t|0})`};
 const it=S3.map(s=>{const A=Pj(s.a),B=Pj(s.b),d=(A[2]+B[2])/2,w=s.w*(A[3]+B[3])/2;
  return s.a===s.b?{d:d-.01,h:`<circle cx="${A[0].toFixed(1)}" cy="${A[1].toFixed(1)}" r="${(w/2).toFixed(2)}" fill="${col(s.c,d)}"/>`}
   :{d,h:`<line x1="${A[0].toFixed(1)}" y1="${A[1].toFixed(1)}" x2="${B[0].toFixed(1)}" y2="${B[1].toFixed(1)}" stroke="${col(s.c,d)}" stroke-width="${w.toFixed(2)}" stroke-linecap="round"/>`}});
 const H=Pj(J.HD);it.push({d:H[2]-1,h:`<circle cx="${H[0].toFixed(1)}" cy="${H[1].toFixed(1)}" r="${(7.4*H[3]).toFixed(2)}" fill="${col(1,H[2])}"/>`});
 it.sort((a,b)=>b.d-a.d);
 return `<path d="${fl}Z" fill="rgba(57,255,20,.05)" stroke="#1d241d" stroke-width="1"/>`+it.map(i=>i.h).join('');
}
