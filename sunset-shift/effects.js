'use strict';
const art={
 shield:['.....www....','..wwwwwwww..','wwwttttttwww','wttttttttttw','wttwtttttttw','wttwtttttttw','wttwtttttttw','.wttttttttw.','.wwttttttww.','..wwttttww..','...wwttww...','.....ww.....'],
 magnet:['wwww....wwww','wppw....wppw','wwww....wwww','wppw....wppw','wppw....wppw','wppw....wppw','wppw....wppw','wppww..wwppw','.wppwwwwppw.','.wwppppppww.','..wwppppww..','....wwww....'],
 alert:['.....yy.....','.....yy.....','....yyyy....','....yrry....','...yyrryy...','...yyrryy...','..yyyrryyy..','..yyyrryyy..','.yyyyyyyyyy.','.yyyyrryyyy.','oyyyyrryyyyo','oooooooooooo'],
 can:['..wwwwwwww..','.wwaaaaaaww.','..wrrrrrrw..','..wrrrrrrw..','..wrrrwwwr..','..wrwwwrrw..','..wwwrrrrw..','..wrrrrrrw..','..wrrrrrrw..','..waaaaaaw..','..wwwwwwww..','............']
};
function symbol(c,key){
 const colors={w:'#fffee9',t:'#00ddce',p:'#ff4bd9',y:'#ffdc32',o:'#ff8134',r:key==='can'?'#ec2450':'#391138',a:'#a397c1'};
 c.width=c.height=12;let q=c.getContext('2d');
 art[key].forEach((s,y)=>[...s].forEach((v,x)=>{if(colors[v]){q.fillStyle=colors[v];q.fillRect(x,y,1,1)}}));return c
}
const canSprite=symbol(document.createElement('canvas'),'can'),warningSprite=symbol($('#alert canvas'),'alert');
symbol($('#guard canvas'),'shield');symbol($('#attract canvas'),'magnet');
symbol($('#shieldIcon'),'shield');symbol($('#magnetIcon'),'magnet');symbol($('#dangerIcon'),'alert');
function drawBadge(x,y,w,type){
 if(w<6)return;
 const r=round(max(2,w*.235)),col=type===SHIELD?'#00fedc':'#ff54ef';
 y-=r*1.12+sin(elapsed*4)*r*.12;
 glow(x,y,r*2.15,col+'9f');
 p.beginPath();p.arc(round(x),round(y),r,0,Math.PI*2);p.fillStyle='#190f3c';p.fill();p.strokeStyle=col;p.lineWidth=max(1,r*.12);p.stroke();
 let size=round(r*1.4);p.drawImage(type===SHIELD?$('#shieldIcon'):$('#magnetIcon'),round(x-size/2),round(y-size/2),size,size)
}
function drawShield(x,y,w){
 const r=w*.5;p.save();p.translate(x,y-w*.18);p.scale(1,.64);
 glow(0,0,r*1.13,'#23efff45');p.beginPath();p.arc(0,0,r,0,2*Math.PI);
 p.strokeStyle='#48ffe9';p.lineWidth=1.6;p.stroke();
 p.beginPath();p.arc(0,0,r-2,elapsed*3,elapsed*3+1.55);p.strokeStyle='#e1fffb';p.stroke();p.restore()
}
function pothole(x,y,w){
 const scale=max(.14,w/68);p.save();p.translate(round(x),round(y));p.scale(scale,scale);
 for(let i=-9;i<=9;i++){
 let k=round(Math.sqrt(1-i*i/87)*25+sin(i*4)*2.5);
 rect(-k,i-2,k*2,1,i<-6?'#ffe09a':i>6?'#d88466':'#462143');
 if(Math.abs(i)<8)rect(-k+3,i-2,2*k-6,1,i<-4?'#2b1233':'#07051b')
 }
 for(let d of [-1,1]){line(20*d,0,26*d,3,'#0f0b27',2);line(26*d,4,30*d,1,'#0f0b27');rect(d*27-2,-9,5,4,'#ffac45');rect(d*22-2,7,5,3,'#ffac45')}
 p.restore()
}
function projection(z){return 1/(1+.95*z)}
function flashCar(o,x,y,w){
 let e=o.ev;if(!e||e.age<0||e.progress>=1)return;
 let dir=Math.sign(e.dest-e.source),l=x+dir*w*.275,top=y-w*.16,r=max(2,w*.07);
 if(e.kind==='merge'){
 let on=e.age%.36<.214;
 if(on){glow(l,top,r*3.5,'#ffac00ea');rect(l-r,top-r/2,r*2,r,'#ffcb16');rect(l-r*.7,top-r*.5,r,1,'#fffddc');
 let ax=round(x+dir*(w*.4+4)),ay=round(y-w*.38);
 for(let i=0;i<4;i++){rect(ax-dir*i,ay-i,2,2,'#ffd638');rect(ax-dir*i,ay+i,2,2,'#ffd638')}}
 }else if(e.kind==='throw'){
 const hand=x+dir*w*.35;
 rect(hand-1,y-w*.31,dir*(max(3,w*.14)),max(2,w*.055),'#ffb17f');
 if(e.age<e.lead)p.drawImage(canSprite,round(hand+dir*3-3),round(y-w*.31-5),6,6)
 }
}
function thrown(o,x,y,w){
 let e=o.ev;if(e.age<e.lead||e.age<0)return;
 const t=e.progress,arc=sin(Math.PI*t),dir=e.dest-e.source;
 let a=x-(1-t)*dir*w*.58,b=y-w*(.28*(1-t)+.13)-arc*(w*.65+10),r=max(3,round(w*.168));
 rect(x-r,y-1,2*r,2,'#0a0821');glow(a,b,r*1.74,'#ff643aa0');
 p.save();p.translate(round(a),round(b));p.rotate(t*dir*Math.PI*3.62);p.drawImage(canSprite,-r,-r,r*2,r*2);p.restore()
}
function caution(){
 let e=alertEvent;if(!e||e.z<distance)return;
 let u=projection(e.z-distance),x=center(u)+e.dest*unit*u,y=hz+(py-hz)*u,w=unit*u,blink=.6+.28*sin(elapsed*12);
 // Mark the exact row the obstacle will occupy. Never tint earlier safe rows.
 p.save();p.globalAlpha=blink;
 rect(x-w*.43,y-2,w*.86,4,'#ff643e');rect(x-w*.42,y+1,w*.84,1,'#fff49e');
 p.restore();
 if(u<.8){
 const a=round(x),b=round(y-w*.53-10);
 p.drawImage(warningSprite,a-5,b-5,10,10);
 rect(a-1,b+6,2,3,'#ffe363')
 }
}
function statusHud(){
 $('#guard').hidden=!shield;$('#attract').hidden=magnet<=0;
 if(magnet>0)pix('#attract span',String(Math.ceil(magnet)),.78,'#fff4dd');
 let e=alertEvent,live=e&&e.z>distance;
 $('#alert').hidden=!live;
 if(live){
 pix('#risk',({hole:'POTHOLE',merge:'MERGING CAR',throw:'THROWN CAN'})[e.kind],.84,'#ffcd41');
 pix('#destination',(e.kind==='merge'?'INTO LANE ':'LANE ')+(e.dest+2),.73);
 $('#stage').style.opacity=0
 }
 all('#lanes span').forEach((el,i)=>{
 const chosen=lane===i-1,risk=live&&e.dest===i-1;
 el.classList.toggle('chosen',chosen);el.classList.toggle('danger',!!risk);
 pix(el,String(i+1),.81,chosen?'#201338':risk?'#ffcb38':'#f2e7ff')
 })
}
function bridgeAt(z){
 let k=(z+44)%91;
 return k>=62&&k<=89
}
function drawBridge(){
 const accent=level===1?'#5cf7ff':level===0?'#ff9e55':'#ff5686';
 const beam=level===1?'#503c91':'#813058';
 let first=floor((distance-18)/91)*91+18;
 if(first+27<distance-.5)first+=91;
 if(first>distance+15)return;
 function points(z,d){
 let u=projection(z-distance);return [center(u)+d*u*unit*1.72,hz+u*(py-hz),unit*u]
 }
 for(let s of [-1,1]){
 let start=max(distance-.27,first),end=min(first+27,distance+15);
 let previous;
 for(let z=end;z>=start;z-=.13){
 let [x,y,w]=points(z,s),curve=((z-first)%4.5)/4.5;
 let high=y-w*(.48+1.28*(2*curve-1)**2);
 if(previous){
 let [a,b,c,r]=previous;
 line(a,r,x,high,accent,max(1,round(w*.021)));
 line(a,b-c*.24,x,y-w*.24,'#ffceac',max(1,round(w*.03)));
 if(floor((z-first)*3)!==floor((z-first+.13)*3))line(x,high,x,y-w*.24,beam)
 }
 previous=[x,y,w,high]
 }
 }
 for(let n=6;n>=0;n--){
 let z=first+n*4.5;if(z<distance-.26||z>distance+15)continue;
 let [a,y,w]=points(z,-1),b=points(z,1)[0],top=y-w*1.8;
 rect(a,top,b-a,max(2,w*.18),'#211537');rect(a,top,b-a,max(1,w*.045),accent);
 rect(a,top+w*.13,b-a,max(1,w*.034),beam);
 for(let x of [a,b]){
 rect(x-w*.10,top-.25*w,.2*w,2.05*w,'#180f33');
 rect(x-w*.068,top-.23*w,.136*w,2.03*w,beam);
 rect(x-w*.046,top-.15*w,.034*w,1.92*w,accent);
 rect(x-w*.08,top-.26*w,.16*w,max(1,.05*w),'#fff3b8');
 glow(x,top-.25*w,w*.28,accent+'90')
 }
 }
}
