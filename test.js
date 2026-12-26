const a=require('assert');const {H,blank,dayAdd,ymd}=require('./app/data.js');
const db=blank(),t=ymd(),ym=t.slice(0,7);
db.staff=[{id:'s',n:'Sana',pct:20,sal:20000,from:t}];db.cust=[{id:'c',n:'Ayesha',ph:'',open:500}];
db.items=[{id:'w',n:'Wax',kind:'use',q:500,min:100,cost:2,price:0},{id:'l',n:'Lipstick',kind:'sale',q:2,min:1,cost:300,price:500}];
db.services=[{id:'f',n:'Facial',p:2500,min:60,use:[{iid:'w',q:100}]}];db.packs=[{id:'p',kind:'pack',n:'Facial x6',items:['f'],sit:6,p:12000,days:30}];
const L=o=>({k:'svc',ref:'f',n:'Facial',q:1,p:2500,sid:'s',...o}),D=o=>({cid:'c',disc:'',paid:'',m:'Cash',lines:[L()],...o});
let b=H.saveBill(db,D({disc:500,paid:1500}));
a.equal(b.total,2000);a.equal(b.due,500);a.equal(H.udhaar(db,'c'),1000);a.equal(db.items[0].q,400);a.equal(H.staffMonth(db,'s',ym).comm,400);
a.throws(()=>H.saveBill(db,D({cid:'',paid:100})));a.throws(()=>H.saveBill(db,D({lines:[{k:'item',ref:'l',n:'L',q:3,p:500}]})));
a.equal(db.seq,1);
let u=H.saveBill(db,D({m:'Udhaar'}));a.equal(u.due,2500);a.equal(u.paid,0);
H.voidBill(db,u.id);a.equal(H.udhaar(db,'c'),1000);a.equal(db.items[0].q,400);
let pk=H.saveBill(db,D({lines:[{k:'pack',ref:'p',n:'Facial x6',q:1,p:12000}]}));const cp=db.cpacks[0];a.equal(cp.exp,dayAdd(t,30));
const S=()=>D({lines:[{k:'sit',ref:cp.id,svc:'f',n:'Facial',q:1,p:0,base:2000,sid:'s'}]});
let s1=H.saveBill(db,S());a.equal(cp.used,1);a.equal(s1.total,0);a.equal(db.items[0].q,300);a.equal(H.staffMonth(db,'s',ym).comm,800);
a.throws(()=>H.voidBill(db,pk.id));for(let i=0;i<5;i++)H.saveBill(db,S());a.throws(()=>H.saveBill(db,S()));a.equal(cp.used,6);a.equal(db.items[0].q,0);
H.voidBill(db,s1.id);a.equal(cp.used,5);a.equal(db.items[0].q,100);
db.pays.push({id:'x',cid:'c',d:t,amt:600,m:'Cash'});db.bridal=[{id:'b',evs:[{p:70000}],adv:[{id:'1',d:t,amt:25000,m:'Bank'}]}];db.exp=[{d:t,amt:1000}];db.led=[{sid:'s',d:t,ym,k:'adv',amt:5000}];
const r=H.range(db,t,t);a.equal(r.sale,2000+12000+25000);a.equal(Object.values(r.m).reduce((x,y)=>x+y)+r.due,r.sale);a.equal(r.left,39000-500+600-1000-5000);
a.equal(H.staffMonth(db,'s',ym).net,20000+400+5*400-5000);
db.appts=[{id:'1',sid:'s',d:t,t:'12:00',min:60,st:'open'}];a(H.clash(db,{id:'2',sid:'s',d:t,t:'12:30',min:30}));a(!H.clash(db,{id:'2',sid:'s',d:t,t:'13:00',min:30}));
console.log('hisaab ke tamam test theek');
// 1.2: munafa, bill badalna, galla, trash
{const db=blank(),t=ymd(),ym=t.slice(0,7),n=new Date(+t.slice(0,4),+t.slice(5,7),0).getDate(),id=Date.now().toString(36);
db.staff=[{id:'s',n:'Sana',pct:10,sal:n*100,from:t.slice(0,8)+'01'},{id:'r',n:'R',pct:50,sal:0,from:t}];db.cust=[{id:'c',n:'A',ph:'',open:0}];
db.items=[{id:'w',n:'Wax',kind:'use',q:100,min:1,cost:3,price:0}];db.services=[{id:'f',n:'Facial',p:1000,min:60,use:[{iid:'w',q:10}]}];
db.galla={d:t,at:Date.now()-1000,open:500};const l=o=>({k:'svc',ref:'f',n:'Facial',q:1,p:1000,sid:'s',...o});
const b=H.saveBill(db,{cid:'c',disc:'',paid:'',m:'Cash',lines:[l()]});let p=H.profit(db,t,t);
a.equal(p.mat,30);a.equal(p.comm,100);a.equal(Math.round(p.sal),100);a.equal(Math.round(p.net),770);a.equal(H.hand(db),1500);
db.items[0].cost=99;a.equal(H.profit(db,t,t).mat,30);
db.staff[0].pct=40;let e=H.editBill(db,b.id,{cid:'c',disc:'100',paid:'500',m:'Cash',lines:[l(),l({sid:'r'})]});
a.equal(e.bills.length,1);const x=e.bills[0];a.deepEqual([x.id,x.no,x.d,x.t,x.total,x.due,e.seq],[b.id,1,b.d,b.t,1900,1400,1]);a.equal(e.items[0].q,80);a.equal(x.lines[0].pct,10);a.equal(x.lines[1].pct,50);a.equal(H.udhaar(e,'c'),1400);a.equal(H.hand(e),1000);
a.throws(()=>H.editBill(db,b.id,{cid:'',paid:'1',m:'Cash',disc:'',lines:[l()]}));a.equal(db.bills[0].total,1000);a.equal(db.items[0].q,90);
db.exp.push({id:id+'zzz',n:'Chai',amt:50,d:t});a.equal(H.hand(db),1450);H.bin(db,'exp',id+'zzz','Chai');a.equal(H.hand(db),1500);H.unbin(db,db.trash[0].id);a.equal(db.exp.length,1);a.equal(db.trash.length,0);
db.stk.push({id:id+'yyy',iid:'w',d:t,q:20,amt:60});db.items[0].q=110;H.bin(db,'stk',id+'yyy','x');a.equal(db.items[0].q,90);H.unbin(db,db.trash[0].id);a.equal(db.items[0].q,110);
console.log('naye hisaab ke test theek')}
// 1.3: stamp card, jurmana, ghar par service
{const db=blank(),t=ymd();db.staff=[{id:'s',n:'S',pct:10,sal:0,from:t}];db.cust=[{id:'c',n:'A',ph:'',open:0}];db.services=[{id:'f',n:'F',p:1000,min:60,use:[]},{id:'g',n:'G',p:300,min:10,use:[]}];
db.cfg={loy:{on:true,n:2,min:500,t:'svc',svc:'f',v:0}};const l=o=>({k:'svc',ref:'f',n:'F',q:1,p:1000,sid:'s',...o}),B=(o={})=>H.saveBill(db,{cid:'c',disc:'',paid:'',m:'Cash',lines:[l()],...o});
const x=B();B();a.equal(H.stamps(db,'c'),1);db.bills[1].d=dayAdd(t,-1);db.bills[1].st=1;a.equal(H.stamps(db,'c'),2);
a.throws(()=>B({rew:true,lines:[l({ref:'g',p:300})]}));let r=B({rew:true,lines:[l(),l({ref:'g',p:300})]});a.deepEqual([r.total,r.rd,r.rew,r.st],[300,1000,2,undefined]);a.equal(H.stamps(db,'c'),0);a.throws(()=>B({rew:true}));
let e=H.editBill(db,r.id,{cid:'c',disc:'100',paid:'',m:'Cash',rew:true,lines:[l(),l({ref:'g',p:300})]});a.deepEqual([by1(e,r.id).total,H.stamps(e,'c')],[200,0]);function by1(d,i){return d.bills.find(b=>b.id===i);}
H.voidBill(db,r.id);a.equal(H.stamps(db,'c'),2);H.voidBill(db,x.id);a.equal(H.stamps(db,'c'),1);
const h=B({cid:'',lines:[l(),{k:'home',ref:'home',n:'Ghar',q:1,p:500,sid:''}]});a.equal(h.total,1500);a.equal(h.lines.reduce((s,q)=>s+H.comm(h,q),0),100);
const at=(hr,rule)=>H.apptFine({d:'2027-01-10',t:'12:00',p:4000,rule},new Date(2027,0,10,12-hr).getTime());
a.equal(at(24,{h:24,t:'rs',f:500}).amt,0);a.equal(at(23,{h:24,t:'rs',f:500}).amt,500);a.equal(at(1,{h:24,t:'pc',f:25}).amt,1000);a.equal(at(-5,{h:24,t:'rs',f:500}).amt,500);a.equal(at(1).amt,0);
const bx={evs:[{d:'2027-01-12',p:35000},{d:'2027-01-10',p:15000}],rule:{d:7,f:20}};a.equal(H.bridalFine(bx,'2027-01-03').amt,0);a.equal(H.bridalFine(bx,'2027-01-04').amt,10000);
const q=H.range(db,t,t),u=H.udhaar(db,'c');db.galla={d:t,at:0,open:0};const hd=H.hand(db);db.fines.push({id:Date.now().toString(36)+'a',cid:'c',cn:'A',d:t,amt:500,m:'Udhaar'},{id:Date.now().toString(36)+'b',cid:'c',cn:'A',d:t,amt:300,m:'Cash'});
const w=H.range(db,t,t);a.equal(w.sale-q.sale,800);a.equal(w.due-q.due,500);a.equal(w.left-q.left,300);a.equal(H.udhaar(db,'c')-u,500);a.equal(H.hand(db)-hd,300);a.equal(Object.values(w.m).reduce((i,j)=>i+j,0)+w.due,w.sale);
console.log('1.3 ke test theek')}
// 1.4: ghar par service ki shart, advance
{const c={fee:500,min:5000,minP:3,free:20000,areas:[{n:'Bahar',fee:1500}]},Q=(w,n,r)=>H.homeQuote(c,w,n,r);
a.deepEqual([Q(4999,2).ok,Q(5000,1).ok,Q(1000,3).ok,Q(20000,1).fee,Q(6000,1,'Bahar').fee,Q(100,1).fee],[false,true,true,0,1500,500]);a.equal(H.homeQuote({fee:300},1,1).ok,true);a.equal(H.homeQuote({fee:300,minP:4},99999,3).ok,false);
const db=blank(),t=ymd(),id=()=>Date.now().toString(36)+Math.random();db.staff=[{id:'s',n:'S',pct:10,sal:0,from:t}];db.cust=[{id:'c',n:'A',ph:'',open:0}];db.services=[{id:'f',n:'F',p:6000,min:60,use:[]}];db.galla={d:t,at:0,open:0};
db.pays.push({id:id(),cid:'c',d:t,amt:5000,m:'Cash',apid:'x'});a.equal(H.credit(db,'c'),5000);
const L=[{k:'svc',ref:'f',n:'F',q:4,p:6000,sid:'s'},{k:'home',ref:'home',n:'H',q:1,p:500,sid:''}],b=H.saveBill(db,{cid:'c',disc:'',paid:'',m:'Cash',lines:L});
a.deepEqual([b.total,b.paid,b.due,b.cr,H.bdue(b),b.m],[24500,19500,5000,5000,0,'Cash']);a.equal(H.udhaar(db,'c'),0);a.equal(H.hand(db),24500);a.equal(H.staffMonth(db,'s',t.slice(0,7)).comm,2400);
let r=H.range(db,t,t);a.equal(r.sale,24500);a.equal(r.due,0);a.equal(r.left,24500);a.equal(Object.values(r.m).reduce((x,y)=>x+y)+r.due,r.sale);
const e=H.editBill(db,b.id,{cid:'c',disc:'',paid:'19500',m:'Cash',lines:L});a.equal(e.bills[0].cr,5000);a.equal(H.udhaar(e,'c'),0);
H.voidBill(db,b.id);a.equal(H.credit(db,'c'),5000);const k=H.saveBill(db,{cid:'c',disc:'',paid:'',m:'Cash',lines:[{...L[0],q:1,p:3000}]});a.deepEqual([k.paid,k.cr,k.m],[0,3000,'Advance']);a.equal(H.credit(db,'c'),2000);
db.pays.push({id:id(),cid:'c',d:t,amt:-2000,m:'Cash'});a.equal(H.credit(db,'c'),0);r=H.range(db,t,t);a.equal(r.left,3000);a.equal(H.hand(db),3000);
db.appts=[{id:'1',sid:'s',team:['q'],d:t,t:'12:00',min:60,st:'open'}];a(H.clash(db,{id:'2',sid:'z',team:['q'],d:t,t:'12:30',min:30}));a(!H.clash(db,{id:'2',sid:'z',d:t,t:'12:30',min:30}));
a.equal(H.brTotal({evs:[{p:100},{p:200,h:50}]}),350);
console.log('1.4 ke test theek')}
{const db=blank(),t=ymd();db.cust=[{id:'c',n:'A',ph:'',open:2600}];db.services=[{id:'f',n:'F',p:6000,min:60,use:[]}];db.appts=[{id:'x',cid:'c',st:'open'}];db.pays=[{id:'p',cid:'c',d:t,amt:5000,m:'Cash',apid:'x'}];
const D=o=>({cid:'c',disc:'',paid:'',m:'Cash',lines:[{k:'svc',ref:'f',n:'F',q:1,p:6000,sid:''}],...o}),b=H.saveBill(db,D({apid:'x'}));a.deepEqual([b.paid,b.cr],[1000,5000]);a.equal(H.udhaar(db,'c'),2600);
const e=H.editBill(db,b.id,D({apid:'x',paid:'1000'}));a.equal(e.bills[0].cr,5000);a.equal(H.udhaar(e,'c'),2600);const n=H.saveBill(db,D({apid:'x'}));a.equal(n.cr,undefined);a.equal(n.paid,6000);console.log('advance ke test theek')}
