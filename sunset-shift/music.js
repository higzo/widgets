'use strict';
// Scale degrees in natural minor. Eight-bar phrases vary by stage and section.
const scores=[
 {key:45,bpm:112,chords:[[0,5,2,6,0,3,5,6],[5,6,0,2,3,5,4,4],[2,6,3,5,2,6,4,0]],
 hook:[[0,2,3,4,6,4,3,2],[4,6,7,9,7,6,4,2],[3,2,0,2,4,3,2,-1]],rhythm:[0,3,6,8,11,14]},
 {key:42,bpm:126,chords:[[0,0,3,5,0,6,3,4],[5,2,6,0,5,3,0,6],[3,2,0,6,3,4,5,6]],
 hook:[[7,6,4,3,4,6,3,2],[0,4,3,2,6,4,7,6],[9,7,4,3,2,0,4,6]],rhythm:[0,2,5,7,10,12,15]},
 {key:47,bpm:140,chords:[[0,6,5,3,0,2,5,6],[2,4,5,0,2,6,5,3],[5,6,7,4,5,2,3,6]],
 hook:[[0,2,4,7,9,7,6,4],[4,7,9,11,9,7,6,2],[7,4,3,2,0,2,4,6]],rhythm:[0,2,4,7,8,10,13,14]}
];
let noiseBuffer,bus,delayBus;
const hzNote=n=>440*2**((n-69)/12);
function makeBand(){
 bus=audio.createGain();bus.gain.value=.75;bus.connect(master);
 const delay=audio.createDelay(1),feedback=audio.createGain();
 delay.delayTime.value=.32;feedback.gain.value=.22;
 delayBus=audio.createGain();delayBus.gain.value=.23;
 delayBus.connect(delay);delay.connect(bus);delay.connect(feedback);feedback.connect(delay);
 noiseBuffer=audio.createBuffer(1,Math.ceil(audio.sampleRate*.3),audio.sampleRate);
 let data=noiseBuffer.getChannelData(0);
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
}
function instrument(role,f,at,len,vol){
 const percussion=role==='snare'||role==='hat',pad=role==='pad',lead=role==='lead',bass=role==='bass';
 let src=percussion?audio.createBufferSource():audio.createOscillator(),gain=audio.createGain();
 let filter=audio.createBiquadFilter();filter.type=percussion?'highpass':'lowpass';
 if(percussion){src.buffer=noiseBuffer;filter.frequency.value=role==='hat'?6200:1400}
 else{
 src.frequency.value=f;
 src.type=pad?'triangle':bass?'sawtooth':lead&&level===1?'square':lead?'sawtooth':'triangle';
 filter.frequency.setValueAtTime(bass?650:pad?930:lead?2450:3400,at);
 filter.frequency.exponentialRampToValueAtTime(bass?150:pad?570:1100,at+len);
 if(lead){src.frequency.setValueAtTime(f*.988,at);src.frequency.exponentialRampToValueAtTime(f,at+.023)}
 }
 let attack=pad?.15:.008;
 gain.gain.setValueAtTime(.0001,at);gain.gain.linearRampToValueAtTime(vol,at+attack);
 if(pad||lead)gain.gain.linearRampToValueAtTime(vol*.54,at+len*.62);
 gain.gain.exponentialRampToValueAtTime(.0001,at+len);
 src.connect(filter);filter.connect(gain);gain.connect(bus);if(lead)gain.connect(delayBus);
 src.start(at);src.stop(at+len+.012)
}
function music(){
 if(!audio||!master||muted||audio.state!=='running')return;
 if(!bus)makeBand();
 if(noteTime<audio.currentTime-.08)noteTime=audio.currentTime;
 while(noteTime<audio.currentTime+.095){
 const s=scores[level],bar=floor(step/16),k=step%16,phrase=floor(bar/8),section=phrase%8;
 const beat=15/(s.bpm+(turbo>0?8:0)),at=max(audio.currentTime,noteTime);
 const degree=s.chords[[0,1,0,2,1,0,2,1][section]][bar%8];
 const note=(n,oct=0)=>hzNote(s.key+oct*12+[0,2,3,5,7,8,10][(n%7+7)%7]+floor(n/7)*12);
 const breakdown=section===3&&bar%8<5,drop=section===2||section>=6||turbo>0;
 const drum=(k%4===0&&level!==1)||(level===1&&[0,6,8,11].includes(k));
 if(!breakdown){
 if(drum)tone(145,.2,.23,'sine',at-audio.currentTime,39);
 if(k%8===4||(bar%8===7&&k>=13)){
 instrument('snare',0,at,.19,k%8===4?.13:.07);tone(221,.118,.092,'triangle',at-audio.currentTime,112)
 }
 if(k%4===2||drop&&k%2===1)instrument('hat',0,at,k===14?.145:.065,k%4===2?.058:.029);
 if((level===1?[0,3,6,8,10,13]:[0,2,6,8,11,14]).includes(k))instrument('bass',note(degree%7+(k===11?7:0),-1),at,beat*3,.18);
 }
 if(k===0){
 for(let interval of [0,2,4,6])instrument('pad',note(degree+interval,interval>3?0:1),at,beat*18,breakdown?.085:.05)
 }
 if((drop&&k%2===0||!drop&&k%4===2)&&section!==4){
 let chord=[0,2,4,6,4,2,7,4][(floor(k/2)+bar)%8];
 instrument('pluck',note(degree+chord,1),at,beat*2.45,.052)
 }
 const j=s.rhythm.indexOf(k),mel=s.hook[(floor(bar/2)+section)%3];
 if(j>=0&&(bar>=2||level>0)&&(!breakdown||j%3===0)&&!(bar%4===3&&j>=3)){
 let n=mel[(j+(bar%2)*3)%8];
 if(j===0)n=degree+((bar%2)*2);
 if(j===2&&bar%4===3)n=degree;
 instrument('lead',note(n,1),at,beat*((bar%4===3&&j===2)?6:j%3===0?3.4:1.85),level===1?.052:.078);
 if(drop&&j%2===0)instrument('pluck',note(n+2,1),at,beat*2,.053)
 }
 step++;noteTime=at+beat
 }
}
