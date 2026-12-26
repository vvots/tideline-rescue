/* TIDELINE Rescue — original fictional turn-based logistics engine. */
(function(root,factory){const E=factory();if(typeof module==='object'&&module.exports)module.exports=E;else root.Tideline=E;})(globalThis,function(){
'use strict';
const W=5,H=5,terrainNames={R:'Road',L:'High ground',S:'Shore',W:'Deep water',H:'Relief hub',F:'Flooded',X:'Closed'};
const scenarios=[
 {id:'breakwater',name:'Breakwater',subtitle:'FIRST RESPONSE',brief:'A rising tide separates four neighborhoods. Prioritize residents needing help, then clear the shoreline.',turns:9,ap:5,map:['LRRSW','LRRSW','LRHSW','LRRSW','LLSSW'].join(''),groups:[{cell:6,name:'Garden homes',priority:2,regular:1,deadline:4},{cell:8,name:'Harbor school',priority:2,regular:1,deadline:5},{cell:17,name:'Old market',priority:0,regular:3,deadline:7},{cell:23,name:'Quay apartments',priority:1,regular:2,deadline:8}],floods:[{turn:3,cells:[8]},{turn:5,cells:[18,23]},{turn:7,cells:[3,13]}]},
 {id:'market',name:'Market District',subtitle:'SUPPLY LINE',brief:'Crowded streets and two advancing flood fronts. Deliver kits to extend the time available, then evacuate all residents.',turns:10,ap:5,map:['RLLSW','RRRSW','LRHSW','RLRSS','LLSSW'].join(''),groups:[{cell:5,name:'Corner clinic',priority:3,regular:0,deadline:4},{cell:8,name:'Harbor stalls',priority:1,regular:2,deadline:5},{cell:16,name:'Courtyard',priority:1,regular:2,deadline:7},{cell:24,name:'Island pier',priority:2,regular:1,deadline:9}],floods:[{turn:3,cells:[8]},{turn:5,cells:[23,18]},{turn:7,cells:[3,13]}]},
 {id:'mangrove',name:'Mangrove Crossing',subtitle:'THE LAST TIDE',brief:'A narrow road and a saturated coast. Make every dispatch count as water cuts across the town.',turns:10,ap:5,map:['LRRSW','LRRSW','LRHSW','LRSSW','LLSSW'].join(''),groups:[{cell:2,name:'Hill shelter',priority:2,regular:1,deadline:5},{cell:9,name:'Fisher huts',priority:1,regular:2,deadline:4},{cell:16,name:'Creek cottages',priority:2,regular:1,deadline:6},{cell:23,name:'Mangrove landing',priority:1,regular:2,deadline:8}],floods:[{turn:3,cells:[18]},{turn:5,cells:[9,23]},{turn:7,cells:[8,13]}]}
];
const units=[
 {id:'truck',name:'Road rover',role:'LAND',cap:4,maxFuel:16,supply:2},
 {id:'boat',name:'Tide runner',role:'WATER',cap:3,maxFuel:18,supply:2}
];
const clone=x=>JSON.parse(JSON.stringify(x));
function adjacent(i){const r=Math.floor(i/W),c=i%W;return [r>0?i-W:-1,c<W-1?i+1:-1,r<H-1?i+W:-1,c>0?i-1:-1].filter(x=>x>=0);}
class Game{
 constructor(id='breakwater'){this.reset(id);}
 reset(id){this.scenario=scenarios.find(s=>s.id===id)||scenarios[0];this.terrain=this.scenario.map.split('');this.hub=this.terrain.indexOf('H');this.units=units.map(u=>({...u,pos:this.hub,fuel:u.maxFuel,cargoP:0,cargoR:0,kits:u.supply}));this.groups=clone(this.scenario.groups).map(g=>({...g,stabilized:false,late:false}));this.turn=1;this.ap=this.scenario.ap;this.savedP=0;this.savedR=0;this.points=0;this.kitCount=0;this.phase='playing';this.lateCount=0;this.logs=['Harbor command is ready. Select a vehicle.'];return this;}
 get total(){return this.scenario.groups.reduce((a,g)=>a+g.priority+g.regular,0)}
 get priorityTotal(){return this.scenario.groups.reduce((a,g)=>a+g.priority,0)}
 get saved(){return this.savedP+this.savedR}
 get remaining(){return this.groups.reduce((a,g)=>a+g.priority+g.regular,0)}
 get onBoard(){return this.units.reduce((a,u)=>a+u.cargoP+u.cargoR,0)}
 get nextFlood(){return this.scenario.floods.find(f=>f.turn>this.turn)||null}
 allowed(u,i){let t=this.terrain[i];return u.id==='truck'?'RLHS'.includes(t):'WHFS'.includes(t);}
 path(uid,dest,avoid=[]){const u=this.units.find(a=>a.id===uid);if(!u||dest===u.pos||!Number.isInteger(dest)||dest<0||dest>=25||!this.allowed(u,dest))return null;
 let q=[[u.pos]],seen=new Set([u.pos]);while(q.length){const p=q.shift();for(let n of adjacent(p.at(-1))){if(seen.has(n)||avoid.includes(n)||!this.allowed(u,n))continue;let z=[...p,n];if(n===dest)return z;seen.add(n);q.push(z);}}return null;}
 result(ok,msg){if(msg){this.logs.unshift(msg);this.logs=this.logs.slice(0,30);}return{ok,msg};}
 canMove(uid,p){const u=this.units.find(a=>a.id===uid);if(!u||this.phase!=='playing'||!p||p.length<2||p[0]!==u.pos)return false;return p.length-1<=this.ap&&p.length-1<=u.fuel&&p.slice(1).every((n,i)=>this.allowed(u,n)&&adjacent(p[i]).includes(n));}
 move(uid,p){const u=this.units.find(x=>x.id===uid);if(!this.canMove(uid,p))return this.result(false,'Route unavailable: check terrain, fuel and command points.');this.ap-=p.length-1;u.fuel-=p.length-1;u.pos=p.at(-1);return this.result(true,u.name+' moved '+(p.length-1)+' tiles.');}
 groupAt(i){return this.groups.find(g=>g.cell===i&&g.priority+g.regular>0);}
 action(uid,act){const u=this.units.find(x=>x.id===uid);if(!u||this.phase!=='playing'||this.ap<1)return this.result(false,'No command points remaining. End the shift.');const g=this.groupAt(u.pos);let msg='';
 if(act==='pickup'){if(!g||u.cargoP+u.cargoR>=u.cap)return this.result(false,'No waiting residents or no space in vehicle.');let free=u.cap-u.cargoP-u.cargoR;let a=Math.min(free,g.priority);u.cargoP+=a;g.priority-=a;free-=a;let b=Math.min(free,g.regular);u.cargoR+=b;g.regular-=b;msg='Picked up '+(a+b)+' residents; '+a+' priority. Return to hub.';}
 else if(act==='drop'){if(u.pos!==this.hub||!u.cargoP&&!u.cargoR)return this.result(false,'Return to hub with passengers.');this.savedP+=u.cargoP;this.savedR+=u.cargoR;this.points+=u.cargoP*150+u.cargoR*100;msg='Safely delivered '+(u.cargoP+u.cargoR)+' residents.';u.cargoP=0;u.cargoR=0;}
 else if(act==='kit'){if(!g||g.stabilized||u.kits<=0)return this.result(false,'No waiting unassisted group or no kits left.');u.kits--;g.stabilized=true;g.deadline+=2;this.kitCount++;this.points+=45;msg=g.name+' received supplies: urgency window extended by two shifts.';}
 else if(act==='refuel'){if(u.pos!==this.hub||u.fuel===u.maxFuel)return this.result(false,'Refuel at the relief hub only.');u.fuel=u.maxFuel;msg=u.name+' refueled.';}
 else return this.result(false,'Unknown command.');
 this.ap--;const res=this.result(true,msg);if(this.saved===this.total)this.finish();return res;}
 endTurn(){if(this.phase!=='playing')return this.result(false,'Mission complete.');if(this.turn>=this.scenario.turns){this.finish();return this.result(true,'Final shift complete.');}this.turn++;this.ap=this.scenario.ap;
 let changes=this.scenario.floods.find(f=>f.turn===this.turn);if(changes){changes.cells.forEach(i=>{if(this.terrain[i]!=='H')this.terrain[i]='F';});this.logs.unshift('Tide update: '+changes.cells.length+' zone(s) flooded. Road rover cannot enter flooded zones.');}
 for(let g of this.groups){if(g.priority+g.regular&&this.turn>g.deadline&&!g.late){g.late=true;this.lateCount++;this.logs.unshift(g.name+' now urgent: delivery bonus reduced by 30.');this.points=Math.max(0,this.points-30);}}
 return this.result(true,'Shift '+this.turn+' / '+this.scenario.turns+' started. Command points restored.');}
 finish(){if(this.phase==='finished')return;this.phase='finished';const ratio=this.saved/this.total,p=this.savedP/this.priorityTotal;this.points+=this.saved===this.total?200:0;this.rank=ratio===1?'ALL SAFE':ratio>=.75&&p>=.8?'STRONG RESPONSE':ratio>=.5?'PARTIAL RESPONSE':'REPLAN NEEDED';}
 summary(){return{mission:this.scenario.name,saved:this.saved,total:this.total,priority:this.savedP,priorityTotal:this.priorityTotal,points:this.points,kits:this.kitCount,late:this.lateCount,turn:this.turn,rank:this.rank||'IN PROGRESS'};}
}
return{Game,scenarios,units,terrainNames,adjacent,W,H};});
