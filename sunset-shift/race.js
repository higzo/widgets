'use strict';
// Positions are -1, 0, 1. Interpolation belongs to the sprite, not the lane selection.
const defaults={pace:100,ramp:100,shift:190,signal:1200,merge:620};
let tuning={...defaults};
const HOLE=5,CAN=6,SHIELD=7,MAGNET=8;
let lane=0,slide=0,fromLane=0,toLane=0,shiftTime=0,lastDodge=-10,dodgedLane=0;
let shield=false,magnet=0,nextDanger=4,dangerNumber=0,alertEvent=null,lastSpecial=-1;
const smooth=t=>t*t*(3-2*t);
function resetDrive(){
 lane=player=target=fromLane=toLane=lean=0;slide=shiftTime=0;lastDodge=-10;
 shield=false;magnet=0;nextDanger=4;dangerNumber=0;alertEvent=null;lastSpecial=-1
}
function steer(direction){
 if(mode!=='play')return;
 target=clamp(target+direction,-1,1);
 if(!slide&&target!==lane)startShift()
}
function startShift(){
 fromLane=lane;toLane=lane+Math.sign(target-lane);
 shiftTime=tuning.shift/1000;slide=shiftTime;
}
function drive(dt){
 if(!slide){lean*=Math.exp(-dt*23);if(Math.abs(lean)<.01)lean=0;return}
 slide=max(0,slide-dt);
 let t=1-slide/shiftTime,dir=toLane-fromLane;
 player=fromLane+dir*smooth(t);
 lean=dir*(1.32*sin(t*Math.PI*1.28)-.10*sin(t*Math.PI*3));
 if(t>=.5&&lane!==toLane){lastDodge=elapsed;dodgedLane=lane;lane=toLane}
 if(!slide){
 player=lane=toLane;
 if(target!==lane)startShift()
 }
}
function cruise(t){
 const segment=min(2,floor(t/120)),u=clamp((t-120*segment)/120,0,1);
 const gain=[0,.68,1.17][segment]+[.68,.49,.51][segment]*(1-(1-u)**1.55);
 return (1.20+gain*tuning.ramp/100)*tuning.pace/100
}
function adjacent(x){return x===0?(rnd()<.5?-1:1):0}
function fillRoad(){
 while(nextRow<distance+18){
 const z=nextRow;
 let safe=row===0?0:row===1?-1:floor(rnd()*3)-1;
 if(row&&safe===lastLane&&rnd()<.72)safe=adjacent(safe);
 const others=[-1,0,1].filter(x=>x!==safe);
 if(rnd()<.5)others.reverse();
 let type=()=>1+floor(rnd()*4);
 let special=row>=nextDanger;
 if(special){
 const kinds=['merge','hole','throw','merge','throw','hole','merge'];
 let kind=kinds[dangerNumber%kinds.length];dangerNumber++;
 let x=others[0],dest=x;
 if(kind!=='hole'){
 // A throw occupies both the source and landing lanes. A merging car vacates the first.
 if(Math.abs(others[0]-others[1])===2){
 if(kind==='throw'){safe=others[1];dest=0}
 else{x=0;dest=others[0];safe=others[1]}
 }else dest=others[1]
 }
 const ev={kind,source:x,dest,z,age:-1,progress:0};
 if(kind==='hole'){
 things.push({type:HOLE,x,z,ev});
 if(level>0&&rnd()<.42)things.push({type:type(),x:others[1],z})
 }else{
 things.push({type:type(),x,z,ev});
 if(kind==='throw')things.push({type:CAN,x:dest,z,ev,projectile:true});
 }
 nextDanger=row+max(5,7-level)+floor(rnd()*2)
 }else{
 let count=row===0?0:row<4?1:1+(rnd()<.17+elapsed*.00112);
 if(Math.abs(lastLane-safe)===2&&count===2&&z-(things[things.length-1]?.z||0)<1.8)count=1;
 for(let i=0;i<count;i++)things.push({x:others[i],type:type(),z})
 }
 if(row%14===6){
 lastSpecial=lastSpecial===SHIELD?MAGNET:SHIELD;
 things.push({type:lastSpecial,x:safe,z})
 }else if(row<3||rnd()<(special ? .72 : .49))things.push({type:0,x:safe,z});
 if(row===0||row%13===5)things.push({type:0,x:safe,z:z+.63});
 lastLane=safe;row++;
 nextRow+=row<4?2.15:1.86+rnd()*.38
 }
}
function prepareDanger(dt,v){
 if(alertEvent&&alertEvent.z-distance<-.06)alertEvent=null;
 for(let o of things){
 let e=o.ev;if(!e||o.projectile||o.done)continue;
 const gap=e.z-distance;
 if(e.age<0){
 let lead=tuning.signal/1000,action=e.kind==='merge'?tuning.merge/1000:e.kind==='throw' ? .62 : 0;
 let window=lead+action+(e.kind==='hole' ? .56 : .78);
 if(alertEvent||gap>.18+max(v,speed)*window)continue;
 e.age=0;e.lead=lead;e.action=action;
 }
 e.age+=dt;
 e.progress=e.action?smooth(clamp((e.age-e.lead)/e.action,0,1)):1;
 if(e.kind==='merge')o.x=e.source+(e.dest-e.source)*e.progress;
 if(!alertEvent){
 alertEvent=e;tone(784,.13,.085,'triangle');tone(988,.18,.08,'triangle',.15)
 }
 }
}
function roadSpeed(dt,v){
 let ideal=turbo>0?v*1.36:hit>.92?v*.38:v;
 speed+=(ideal-speed)*(1-Math.exp(-dt*3.7));
 // Reserve real time before contact, even after a mid-warning speed increase.
 for(let o of things){
 const e=o.ev;
 if(!e||o.projectile||e.age<0||o.done)continue;
 const remaining=e.lead+e.action+(e.kind==='hole' ? .39 : .60)-e.age;
 if(remaining>0)speed=min(speed,max(.01,(o.z-distance-.135)/remaining))
 }
 return speed
}
function pickup(o){
 if(!o.type){collect(o);return}
 burst(C+lane*unit,py-10,o.type===SHIELD?'#60fff2':'#ff75ef',20);
 if(o.type===SHIELD){shield=true;message('SHIELD ON','#74fff0',1.15)}
 if(o.type===MAGNET){magnet=10;message('MAGNET 10S','#ffabf8',1.15)}
 score+=150*combo;
 [523,659,784,1047].forEach((f,i)=>tone(f,.26,.085,'triangle',i*.07))
}
function traffic(dt){
 for(let o of things){
 let z=o.z-distance;
 if(o.done)continue;
 if(o.type===0&&magnet>0&&z<.89){
 o.x+=(player-o.x)*(1-Math.exp(-dt*16));
 }
 if(z>.115)continue;
 o.done=true;
 const hazard=o.type>=HOLE&&o.type<=CAN;
 if(o.type===0||o.type>=SHIELD){
 if((o.type===0&&magnet>0)||round(o.x)===lane){o.hide=true;pickup(o)}
 }else if(round(o.x)===lane){
 if(turbo>0){
 smashes++;score+=350*combo;o.hide=true;burst(C+o.x*unit,py-12,'#3defff',28);message('SMASH +'+350*combo,'#89ffff',.67);tone(220,.24,.12,'sawtooth',0,48)
 }else if(hit<=0){
 if(shield){shield=false;o.hide=true;burst(C+lane*unit,py-8,'#67faff',18);message('BLOCKED','#7effff');tone(940,.2,.11,'triangle',0,320);continue}
 hit=1.38;score=max(0,score-150);passed=0;combo=1;speed*=.38;
 burst(C+o.x*unit,py-12,'#ff6244',22);message((o.type===HOLE?'POTHOLE':o.type===CAN?'DEBRIS':'CRASH')+' -150','#ff847e');tone(128,.33,.12,'sawtooth',0,25)
 }
 }else if(hit<=0&&!hazard){
 passed++;let close=elapsed-lastDodge<.44&&dodgedLane===round(o.x);
 score+=(close?140:40)*combo;
 if(close){near++;message('CLOSE +'+140*combo);tone(450,.13,.06,'triangle',0,700)}
 combo=min(5,1+floor(passed/5));peak=max(peak,combo)
 }
 }
 things=things.filter(o=>o.z>distance-.53&&!o.hide);
 for(let a of particles){a.life-=dt;a.x+=a.dx*dt;a.y+=a.dy*dt;a.dy+=285*dt}
 particles=particles.filter(a=>a.life>0)
}
