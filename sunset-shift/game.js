'use strict';
const names=['SUNSET COAST','NEON CITY','EMBER CANYON'],duration=360;
let mode='home',level=0,curve=0,distance=0,elapsed=0,score=0,player=0,target=0,lean=0,speed=0,combo=1,passed=0,peak=1,near=0,smashes=0,energy=0,turbo=0,hit=0,notice=0,stageTime=0,things=[],particles=[],nextRow=0,row=0,lastLane=0,held=null,lastX=0,keys={},lastDraw=0,now=0,menuTime=0,stageShown=false;
const world=$('#game'),rnd=Math.random;
function read(k){try{return localStorage.getItem('sunset_shift_'+k)}catch{}}
function save(k,v){try{localStorage.setItem('sunset_shift_'+k,v)}catch{}}
let best=+read('record')||0,muted=read('mute')==='1',audio,master,noteTime=0,step=0;
function soundStart(){
 if(muted)return;
 try{
 if(!audio){audio=new (window.AudioContext||window.webkitAudioContext)();master=audio.createGain();master.gain.value=.48;master.connect(audio.destination)}
 if(audio.state!=='running')audio.resume().catch(()=>{});
 master.gain.setTargetAtTime(.48,audio.currentTime,.018)
 }catch{}
}
function tone(hz0,len=.1,vol=.065,type='square',offset=0,end=hz0){
 if(!audio||muted||!master)return;
 let o=audio.createOscillator(),g=audio.createGain(),at=audio.currentTime+offset;
 o.frequency.setValueAtTime(hz0,at);o.frequency.exponentialRampToValueAtTime(end,at+len);
 o.type=type;g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(vol,at+.008);g.gain.exponentialRampToValueAtTime(.0001,at+len);
 o.connect(g);g.connect(master);o.start(at);o.stop(at+len+.015)
}
function updateIcons(){
 all('.sound').forEach(b=>{icon(b,muted?'mute':'sound');b.setAttribute('aria-label',muted?'Enable sound':'Mute sound')});
 all('.full').forEach(b=>{let active=document.fullscreenElement||document.webkitFullscreenElement;icon(b,active?'small':'full');b.setAttribute('aria-label',active?'Exit fullscreen':'Enter fullscreen')})
}
let noticeTimer;
function expand(manual=false){
 function unavailable(){
 if(!manual)return;
 let m=$('#fullnote');m.hidden=false;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>m.hidden=true,4000)
 }
 try{
 let root=document.documentElement;
 let req=root.requestFullscreen?root.requestFullscreen():root.webkitRequestFullscreen?.();
 Promise.resolve(req).then(()=>{if(document.fullscreenElement&&matchMedia('(pointer:coarse)').matches)screen.orientation?.lock?.('portrait')?.catch(()=>{});updateIcons()}).catch(unavailable);
 }catch{unavailable()}
}
all('.full').forEach(b=>{b.hidden=!(document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen);b.onclick=()=>{
 if(document.fullscreenElement||document.webkitFullscreenElement){if(document.exitFullscreen)document.exitFullscreen().catch(()=>{});else document.webkitExitFullscreen()}else expand(true)
}});
document.addEventListener('fullscreenchange',updateIcons);document.addEventListener('webkitfullscreenchange',updateIcons);
all('.sound').forEach(b=>b.onclick=()=>{
 muted=!muted;save('mute',+muted);updateIcons();
 if(!muted){soundStart();tone(660);tone(990,.17,.07,'triangle',.08)}
 else if(master)master.gain.setTargetAtTime(0,audio.currentTime,.012)
});
function fit(){
 let w=innerWidth,h=innerHeight;
 W=max(1,round(H*w/h));C=round(W/2);
 canvas.width=W;canvas.height=H;ctx.imageSmoothingEnabled=false;
 world.style.height=h+'px';world.style.setProperty('--u',min(w/390,h/820,1.4)+'px');
 terrain();paint();
}
const fmt=v=>String(floor(v)).padStart(6,'0');
function show(s){all('.screen').forEach(el=>el.hidden=el.id!==s);held=null;keys={}}
function goHome(){
 show('home');mode='home';level=curve=distance=hit=turbo=0;pix('#best',fmt(best),1);
 menuTime=0;terrain();paint()
}
function stage(){
 step=0;noteTime=0;
 stageTime=level===0?4.2:2.8;
 pix('#sector','STAGE '+(level+1)+' / 3',.78,'#ffdc50');
 pix('#zone',names[level],1.43);
 for(let j=0;j<3;j++)tone(220*(1+j*.5),.34,.08,'triangle',j*.12)
}
function start(){
 if(matchMedia('(pointer:coarse)').matches&&!document.fullscreenElement&&!document.webkitFullscreenElement)expand();
 soundStart();mode='play';show('hud');step=noteTime=0;
 level=curve=distance=elapsed=score=player=target=lean=speed=near=passed=smashes=energy=turbo=hit=notice=row=lastLane=0;combo=peak=1;
 resetDrive();things=[];particles=[];nextRow=2.75;lastDraw=performance.now();
 terrain();stage();fillRoad();hud();paint()
}
function pause(){
 if(mode!=='play')return;
 mode='pause';if(audio)audio.suspend().catch(()=>{});show('pause');refreshSettings();$('#pausedInfo').textContent=names[level]+'   /   '+clock()+' left';paint()
}
function resume(){soundStart();lastDraw=performance.now();show('hud');mode='play'}
function finish(complete){
 mode='end';show('end');let record=floor(score)>best;
 if(record){best=floor(score);save('record',best)}
 pix('#result',complete?'FINISH LINE':'RUN ENDED',1.39);
 pix('#total',fmt(score),2.1,'#ffdb46');pix('#personal',record?'NEW BEST!':'BEST '+fmt(best),.91,'#ff85a2');
 $('#near').textContent=near;$('#smashes').textContent=smashes;$('#multi').textContent=peak+'×';
 if(complete)[330,440,554,660,880].forEach((n,i)=>tone(n,.55,.13,'triangle',.14*i))
}
$('#play').onclick=$('#again').onclick=start;$('#resume').onclick=resume;$('#hold').onclick=pause;$('#quit').onclick=()=>finish(false);$('#menu').onclick=goHome;
all('.how').forEach(b=>b.onclick=()=>show('help'));
$('#ok').onclick=()=>show(mode==='home'?'home':'pause');
window.addEventListener('resize',fit);
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();if(audio)audio.suspend().catch(()=>{})}});
window.addEventListener('blur',pause);
window.addEventListener('keydown',e=>{
 if(e.repeat)return;
 let key=e.key.toLowerCase();
 if(!$('#help').hidden){if(key==='escape')$('#ok').click();return}
 if(key==='escape'||key==='p'){if(mode==='play')pause();else if(mode==='pause')resume()}
 if(mode==='play'&&['arrowleft','arrowright','a','d'].includes(key)){steer(key==='arrowright'||key==='d'?1:-1);e.preventDefault()}
 if(key===' '&&document.activeElement.tagName!=='BUTTON'){e.preventDefault();if(mode==='home')start();else if(mode==='play')pause();else if(mode==='pause')resume()}
});
let startY=0,swiped=false;
function detectSwipe(e){
 const dx=e.clientX-lastX;
 if(!swiped&&Math.abs(dx)>=clamp(innerWidth*.048,14,29)&&Math.abs(dx)>.72*Math.abs(e.clientY-startY)){
 swiped=true;steer(Math.sign(dx))
 }
}
canvas.addEventListener('pointerdown',e=>{
 if(mode!=='play'||held!==null||e.button!==0)return;
 held=e.pointerId;lastX=e.clientX;startY=e.clientY;swiped=false;canvas.setPointerCapture(held)
});
canvas.addEventListener('pointermove',e=>{if(held===e.pointerId&&mode==='play')detectSwipe(e)});
canvas.addEventListener('pointerup',e=>{
 if(held!==e.pointerId||mode!=='play')return;
 detectSwipe(e);
 if(!swiped&&Math.abs(e.clientY-startY)<18&&Math.abs(e.clientX-lastX)<12)steer(lastX<innerWidth/2?-1:1);
 held=null
});
for(let ev of ['pointercancel','lostpointercapture'])canvas.addEventListener(ev,e=>{if(held===e.pointerId)held=null});
const options=[
 ['pace','Road speed',60,140,10,'%'],['ramp','Acceleration',50,150,10,'%'],
 ['shift','Your lane change',130,290,20,'ms'],['signal','Blinker lead',1000,2000,100,'ms'],
 ['merge','Traffic lane change',420,920,50,'ms']
];
function refreshSettings(){
 for(let [key,label,low,high,delta,suffix] of options){
 let wrap=$('#opt-'+key),val=tuning[key];
 wrap.querySelector('strong').textContent=suffix==='ms'&&val>=1000?(val/1000).toFixed(1)+' s':val+' '+suffix;
 wrap.querySelector('button').disabled=val<=low;wrap.lastElementChild.disabled=val>=high
 }
}
for(let [key,label,low,high,delta] of options){
 let wrap=document.createElement('div');wrap.className='setting';wrap.id='opt-'+key;
 wrap.innerHTML='<label>'+label+'</label><button aria-label="Decrease '+label+'">−</button><strong aria-live="polite"></strong><button aria-label="Increase '+label+'">+</button>';
 $('#controls').appendChild(wrap);
 wrap.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{tuning[key]=clamp(tuning[key]+(i?delta:-delta),low,high);refreshSettings()})
}
$('#restore').onclick=()=>{tuning={...defaults};refreshSettings()};
function message(msg,color='#ffda46',length=.82){
 pix('#event',msg,1.05,color);notice=length
}
function burst(x,y,color,n){
 for(let i=0;i<n;i++)particles.push({x,y,dx:rnd()*160-80,dy:rnd()*180-135,life:.2+rnd()*.38,color:rnd()<.6?color:'#fffadd',size:1+floor(rnd()*3)})
}
function collect(o){
 let x=C+o.x*unit;
 burst(x,py-10,'#ffdc2e',13);score+=(turbo>0?200:100)*combo;if(turbo<=0)energy++;
 tone(660+energy*60,.17,.065,'sine');tone(1080+energy*90,.2,.04,'triangle',.066);
 if(energy>=6){
 energy=0;turbo=5.0;message('TURBO!','#82ffff',1.36);tone(155,.76,.11,'triangle',.09,989)
 }
}
function clock(){let t=Math.ceil(duration-elapsed);return floor(t/60)+':'+String(t%60).padStart(2,'0')}
function hud(){
 pix('#score',fmt(score),1.11);pix('#time',clock(),1.15);pix('#combo','X'+combo,.85,'#ffda4b');
 $('#track div').style.width=elapsed/duration*100+'%';
 let count=turbo>0?Math.ceil(turbo/5.0*6):energy;
 $('#fuel').classList.toggle('boost',turbo>0);
 [...$('#fuel').children].forEach((a,i)=>a.classList.toggle('on',i<count));
 pix('#boost',turbo>0?'TURBO!':'TURBO',.72,turbo>0?'#63ffff':'#fff0cb');
 if(level===0&&elapsed>1.86&&elapsed<4.2){pix('#sector','COLLECT BOLTS',.8,'#ffdc50');pix('#zone','SWIPE TO STEER',1.15)}
 if(elapsed>=350){pix('#sector','FINAL SPRINT',.76,'#ffdc50');pix('#zone',String(Math.ceil(360-elapsed)),1.8);stageTime=1}
 $('#stage').style.opacity=stageTime>0?1:0;$('#toast').style.opacity=notice>0?1:0;statusHud()
}
function update(dt){
 elapsed+=dt;if(elapsed>=duration){finish(true);return}
 if(floor(elapsed/120)>level){level++;terrain();stage()}
 hit=max(0,hit-dt);turbo=max(0,turbo-dt);stageTime-=dt;notice-=dt;
 magnet=max(0,magnet-dt);
 drive(dt);
 const v=cruise(elapsed);
 prepareDanger(dt,v);roadSpeed(dt,v);
 distance+=dt*speed;score+=dt*speed*19*combo;
 curve=(.32*sin(distance*.22)+.17*sin(distance*.39))*min(1,elapsed/12);
 fillRoad();traffic(dt)
}
function paint(){
 ctx.save();
 if(hit>1.17)ctx.translate(round(rnd()*4-2),round(rnd()*4-2));
 road();
 if(mode==='home'){
 car(C,py+round(sin(menuTime*4)*.56),unit*1.39,0);
 let r=grad(358,480,'#0e082200','#0e0822ae','#10092bea');rect(0,358,W,122,r);
 for(let i=0;i<6;i++){let x=round(C+sin(i*158.6)*min(200,C*.88)),y=round(27+(i*47)%112),t=sin(menuTime*2+i*3);if(t>.4){rect(x-2,y,5,1,'#ffffff99');rect(x,y-2,1,5,'#fffbed99')}}
 }else{
 let drew=false;caution();
 function hero(){
 if(turbo>0){glow(C+player*unit,py-12,unit*.72,'#1cffffa8')}
 if(hit>0&&floor(hit*11)%2)ctx.globalAlpha=.6;
 car(C+player*unit,py,unit*.8,0,lean,turbo>0);ctx.globalAlpha=1;if(shield)drawShield(C+player*unit,py,unit*.8);drew=true
 }
 for(let i=things.length-1;i>=0;i--){
 let o=things[i],z=o.z-distance,u=projection(z),x=center(u)+o.x*unit*u,y=hz+u*(py-hz),w=u*unit;
 if(y>H+w*.55||w<3)continue;
 if(!drew&&z<-.02)hero();
 if(!o.type)bolt(x,y-(.115+.032*sin(now*6+i))*w,w);
 else if(o.type===HOLE)pothole(x,y,w);
 else if(o.type===CAN)thrown(o,x,y,w);
 else if(o.type>=SHIELD)drawBadge(x,y,w,o.type);
 else{
 let tilt=o.ev?.kind==='merge'?sin(o.ev.progress*Math.PI)*(o.ev.dest-o.ev.source):0;
 car(x,y,w*.755,o.type,tilt);flashCar(o,x,y,w)
 }
 }
 if(!drew)hero();
 for(let a of particles)rect(a.x,a.y,a.size,a.size,a.color);
 if(turbo>0)for(let i=0;i<20;i++){let u=((now*1.9+i*.051)%1),d=i%2?-1:1;
 let x=C+d*unit*u*(1.5+i%5*.33),y=hz+u*(H-hz);line(x,y,x+(x-C)*.114,y+(y-hz)*.114,'#adfffa8f')}
 if(hit>1.2)rect(0,0,W,H,'#ff194538');
 rect(0,417,W,63,grad(417,480,'#0c092500','#100b2ee0'))
 }
 ctx.restore()
}
function frame(stamp){
 let dt=min(1,max(0,(stamp-lastDraw)/1000));now=stamp/1000;
 if(mode==='play'){
 lastDraw=stamp;
 if(dt>.65){pause();requestAnimationFrame(frame);return}
 while(dt>0&&mode==='play'){let slice=min(dt,.016);update(slice);dt-=slice}
 if(mode==='play'){music();hud();paint()}
 }else if(mode==='home'&&dt>=.032){
 lastDraw=stamp;menuTime+=dt;distance+=dt*.22;paint()
 }else if(mode!=='home')lastDraw=stamp;
 requestAnimationFrame(frame)
}
updateIcons();goHome();fit();requestAnimationFrame(frame);
