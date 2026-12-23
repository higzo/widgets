'use strict';
const canvas=$('#world'), ctx=canvas.getContext('2d',{alpha:false}), H=480, floor=Math.floor, round=Math.round, sin=Math.sin, cos=Math.cos, min=Math.min,max=Math.max;
let W=240,C=120,hz=253,py=351,unit=82,p=ctx,back=document.createElement('canvas'),front=document.createElement('canvas');
const clamp=(v,l,h)=>max(l,min(v,h));
function rect(x,y,w,h,c){p.fillStyle=c;p.fillRect(round(x),round(y),round(w),round(h))}
function line(x,y,x2,y2,c,w=1){let n=max(1,Math.ceil(max(Math.abs(x2-x),Math.abs(y2-y))));for(let i=0;i<=n;i++)rect(x+(x2-x)*i/n,y+(y2-y)*i/n,w,w,c)}
function grad(y1,y2,...colors){let g=p.createLinearGradient(0,y1,0,y2);colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g}
function glow(x,y,r,c){let g=p.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');rect(x-r,y-r,r*2,r*2,g)}
function randgen(a){return ()=>((a=Math.imul(a,1664525)+1013904223>>>0)/4294967296)}
const palettes=[
 ['#100c32','#2c155f','#742275','#e73f74','#ff8153','#ffd17a','#ca416a','#7c3167','#44215f','#281848','#ff8672','#ac3460','#291643','#ff4563','#fff590','#ff7942'],
 ['#060923','#131449','#212174','#53399e','#a342a6','#ef669c','#944091','#592a80','#302365','#17153f','#9351c1','#45247e','#161837','#36deff','#edffff','#ab99ff'],
 ['#170d43','#531768','#ac3387','#f06189','#ff9963','#ffdf8a','#bb4870','#843161','#512353','#271742','#eb6d61','#78305c','#321843','#ff6335','#fffec1','#ffab43']
];
function palm(x,y,size,d,col,seed){
 let rnd=randgen(seed),cx=x+d*size*.17,cy=y-size;
 for(let i=0;i<size;i++){let a=i/size;rect(x+d*size*(.04*a+.13*a*a)-size*(.036-.019*a),y-i,size*(.075-.036*a),2,col)}
 for(let j=0;j<13;j++){
 let dir=j%2?-1:1, a=floor(j/2)/6,l=size*(.38+rnd()*.18),dx=(1-.65*a*a)*l*dir,dy=l*(.2-a*.87+rnd()*.2),bend=l*(.34+rnd()*.24);
 for(let k=0;k<l;k++){
 let f=k/l,xx=cx+dx*f,yy=cy+dy*f-bend*f*(1-f)*2;
 rect(xx,yy,max(1,l*.055*(1-f)),max(1,l*.08*(1-f)),col);
 if(k%2===0&&rnd()>.15){let s=l*(.06+rnd()*.16)*sin(Math.PI*f);
 line(xx,yy,xx+dir*s*(1-f*.6),yy+s*(.2+f),col,max(1,round(l*.035*(1-f))))}
 }
 }
}
function terrain(){
 const menu=mode==='home',pal=palettes[level],night=level===1;let rnd=randgen(294+11*level);
 hz=menu?252:156;py=menu?352:385;unit=menu?min(W*.42,146):min(W*.326,104);
 back.width=front.width=W;back.height=front.height=H;p=back.getContext('2d');
 rect(0,0,W,hz,grad(0,hz,...pal.slice(0,6)));
 for(let j=0;j<W*.52;j++){
 let x=rnd()*W,y=rnd()*hz*.7;
 rect(x,y,1,1,['#ffffff66','#ffbdbc99','#f7e4f9','#aaa4ff'][floor(rnd()*4)]);
 if(rnd()<.085){rect(x-1,y,3,1,'#fff8fb');rect(x,y-1,1,3,'#fff8fb')}
 }
 let sy=hz-(menu?35:30),R=menu?min(W*.269,62):39;
 glow(C,sy,R*2.3,night?'#8254ff99':'#ff7738dd');
 for(let i=0;i<round(W/12);i++){
 let x=rnd()*W,y=hz*(.44+rnd()*.49),l=10+rnd()*58,base=rnd()*5;
 if(Math.abs(x-C)<R*.8)continue;
 for(let j=0;j<14;j++){let f=rnd(),a=sin(f*Math.PI);
 rect(x+l*(f-.6),y-base*a*rnd(),l*rnd()*.43,1+rnd()*2,night?'#c682fa38':y<hz*.66?'#fd659358':'#ffcd7a77')}
 rect(x-l*.5,y+4,l*.7,1,night?'#dfaaff40':'#ffa378a8')
 }
 let sun=grad(sy-R,sy+R,pal[14],night?'#ded4ff':'#ffdc54',pal[15],night?'#8389ff':'#ff4273');
 for(let i=-floor(R);i<=R;i++){
 let v=i/R,s=Math.sqrt(R*R-i*i);
 if(!night&&v>-.18&&((i+floor(R*.18))%floor(R*.139+1))<1+v*4)continue;
 rect(C-s,sy+i,2*s,1,sun)
 }
 if(night){for(let i=0;i<16;i++){let a=rnd()*6.28,d=rnd()*R*.77;rect(C+d*cos(a),sy+d*sin(a),rnd()*6+2,1+rnd()*2,'#7771d050')}}
 for(let j=0;j<3;j++){
 let n=0;
 for(let x=0;x<W;x++){
 n=n*.91+rnd()*2-1;
 let a=x-C,h=clamp(Math.abs(a)/min(C,180),0,1),
 y=hz-3-h*(menu?44:35)*(1-j*.22)*(level===2?1.69:1)*(1+.22*sin(a*.078+j*3)+.125*cos(a*.143+j)) -n*1.6+j*3;
 rect(x,y,1,hz-y+1,pal[6+j]);
 if(level===2&&hz-y>38+j*4)rect(x,y,1,(hz-y-38-j*4)*.4,'#ffb58799')
 }
 }
 function city(left,right,scale,col){
 let x=left;
 while(x<right){
 let w=round((3+rnd()*8)*scale),ht=round((5+rnd()**2*24)*scale),y=hz-ht;
 if(x<C&&x+w>right&&right<C)break;
 rect(x,y,w,ht,col);
 if(rnd()>.4){rect(x+1,y-3,w*.6,3,col);rect(x+2,y-6,1,4,col);rect(x+2,y-7,1,1,'#ff9980')}
 rect(x+w-1,y+1,1,ht-1,night?'#df59fd86':'#ff89585c');
 for(let i=x+1;i<x+w-1;i+=3)for(let k=y+2;k<hz-1;k+=4)if(rnd()>.52)rect(i,k,1+rnd(),1,rnd()>.5?'#ffbb68':night?'#45e5ef':'#fc6f86')
 x+=w+1
 }
 }
 if(level===2){
 for(let s of [-1,1])for(let i=0;i<8;i++){
 let a=round(25+i*16+rnd()*9),x=C+s*a,h=round(12+a*.38+rnd()*19),w=round(5+rnd()*9);
 let y=hz-h;rect(x-w,y,2*w,h,'#68224a');rect(x-w,y,2*w,2,'#e1695d');rect(x-w,y+4,2*w,h*.11,'#8d3451');
 rect(x-s*w,y+2,s*3,h-2,'#f46e52');rect(x-w-3,y+h*.58,w*2+6,h*.46,'#552045');
 for(let j=0;j<w;j++)rect(x-w-4-j,y+h*.74+j*.47,w*2+8+j*2,h*.27,'#401c42')
 }
 }else{
 city(0,C-13,1,pal[7]);city(0,C-36,1.43,pal[8]);city(0,C-62,1.76,pal[9]);
 if(night){city(C+12,W,1.3,pal[8]);city(C+55,W,2.3,pal[9])}
 }
 if(!night)for(let j=0;j<5;j++){
 let x=C+(j<3?1:-1)*(R*.74+rnd()*R*.85),y=sy-R*.39+rnd()*21;rect(x,y,1,1,pal[9]);rect(x-2,y-1,2,1,pal[9]);rect(x+1,y-1,2,1,pal[9])
 }
 if(level===2){rect(0,hz,W,H-hz,grad(hz,hz+127,'#c05357','#722553','#3d1842','#1c1133'));for(let i=0;i<W;i++)rect(rnd()*W,hz+rnd()*91,1+rnd()*12,1,'#48143877')}else{
 rect(0,hz,W,H-hz,grad(hz,hz+105,pal[10],pal[11],pal[12],'#120e31'));
 for(let i=0;i<W*3;i++){
 let y=rnd()**2*120,x=rnd()*W;
 rect(x,hz+y,1+rnd()*(3+y*.16),1,Math.abs(x-C)<19+rnd()*y*.4?'#ffcb7a':rnd()>.48?'#ffacc038':'#561d723d')
 }
 for(let x=0;x<C;x++){let h=min(14,(C-x)*.078)+rnd()*2;rect(x,hz-1,1,h,pal[9]);rect(x,hz+h,1,rnd()*4,pal[8])}
 }
 p=front.getContext('2d');
 if(menu){
 for(let side of [-1,1]){
 let x=C+side*min(C*.92,197),d=-side;
 palm(x+d*min(C*.32,56),hz+16,45,d,'#462052',9);
 palm(x+d*min(C*.15,24),hz+28,side<0?75:65,-d,'#2b1647',17);
 palm(x+side*6,hz+44,side<0?119:108,d,'#160f36',side+10);
 if(W>400){palm(x+side*109,hz+80,177,d,'#150d35',77);palm(x+side*200,hz+105,138,-d,'#180e36',78)}
 for(let i=0;i<=C;i++){
 let ratio=(i-5)/(min(C*.92,197)-5),y=hz+max(3,ratio*26);
 let x0=C+side*i;
 if(ratio>.56){
 let z=hz+min(34,12+(ratio-.56)*32),grass=rnd()*min(7,(ratio-.56)*45);
 rect(x0,z-grass,1,H-z+grass+1,'#281340');
 rect(x0,z+2+rnd()*3,1,1,'#9c3259');
 let bank=z+13+4*sin(i*.11)+rnd()*4;
 rect(x0,bank,1,H-bank+2,'#170e34');
 if(rnd()<.4)rect(x0,bank-2,1,5,'#170e34');
 }
 }
 }
 }
 p=ctx;
}
const palmCanvas=document.createElement('canvas');palmCanvas.width=130;palmCanvas.height=170;
p=palmCanvas.getContext('2d');palm(52,169,119,1,'#190e36',31);p=ctx;
function center(u){return C+curve*unit*(1-u)*(1-u)}
function road(){
 let pal=palettes[level],len=py-hz,menu=mode==='home';
 ctx.drawImage(back,0,0);ctx.drawImage(front,0,0);
 const asphalt=grad(hz,H,pal[8],pal[12],'#191333','#100e2b'),rim=pal[13],stripe=level===1?'#ac9ded':'#ffb1aa';
 const maxU=(H-hz)/len;
 function strip(a,b,col,low=0,high=maxU){
 if(low>=high)return;
 p.beginPath();
 let n=curve===0?1:Math.ceil((high-low)*14);
 for(let j=0;j<=n;j++){let u=low+(high-low)*j/n;p.lineTo(round(center(u)+unit*1.55*u*a),round(hz+u*len))}
 for(let j=n;j>=0;j--){let u=low+(high-low)*j/n;p.lineTo(round(center(u)+unit*1.55*u*b),round(hz+u*len))}
 p.closePath();p.fillStyle=col;p.fill()
 }
 if(!menu){strip(-2.27,2.27,pal[8]);strip(-2.22,2.22,pal[9]);strip(-1.89,1.89,'#1d113a')}
 strip(-1.28,1.28,'#24173e');strip(-1,1,asphalt);
 for(let d of [-1,1]){
 strip(d*1.08,d*1.24,pal[8]);strip(d*1.135,d*1.245,'#1d1031');strip(d*1.11,d*1.13,rim);
 strip(d*.998,d*1.072,rim);strip(d*.95,d*.97,stripe)
 }
 let depth=menu?1.5:.95,phase=distance*depth;
 function marks(freq,pos,span,color){
 let k=floor((phase+1/maxU)*freq);
 for(let i=k;i<k+22;i++){
 let low=1/((i+.5)/freq-phase),high=min(maxU,1/(i/freq-phase));
 if(low<0||low>maxU)continue;
 for(let side of [-1,1])strip((pos-span)*side,(pos+span)*side,color,low,high)
 }
 }
 marks(1.45,1.035,.037,'#fff0c5');marks(1.2,.333,.014,stripe);
 for(let j=0;j<42;j++){
 let u=1/(1/maxU+((j*.342-phase%1.026)+14.364)%14.364),w=unit*u;
 if(u<.15)continue;
 let y=hz+u*len;rect(center(u)-w*1.43,y,2.86*w,1,'#f9aad00e');
 for(let d of [-1,1])rect(center(u)+d*w*1.25,y,w*.034,1,'#e593ca58')
 }
 if(!menu&&elapsed>357){
 let u=1/(1+2.4*(360-elapsed)),w=unit*3*u/16;
 for(let i=0;i<16;i++)for(let j=0;j<2;j++)rect(center(u)-w*8+i*w,hz+u*len+j*w,w+1,w+1,(i+j)%2?'#fff3da':'#211137');
 }
 if(!menu){
 for(let j=12;j>=0;j--){
 let d=j*1.3-(distance%1.3)+.38;if(d<-.29||bridgeAt(distance+d))continue;
 let u=1/(1+d*depth),x=center(u),y=hz+u*len;
 for(let s of [-1,1]){
 let pos=x+s*u*unit*1.92,size=u*unit*2.13,kind=(j+floor(distance/1.3)+(s+1))%4;
 if(pos+size<0||pos-size>W)continue;

 if(level===0||level===2&&kind===1){
 ctx.save();ctx.translate(round(pos),round(y));ctx.scale(-s,1);
 ctx.drawImage(palmCanvas,-size*.31,-size,size*.765,size);ctx.restore()
 }else if(level===1){
 rect(pos-size*.02,y-size,size*.04,size,'#140f2d');rect(pos-size*.015,y-size,size*.01,size,'#b633c9');
 rect(pos-(s>0?size*.26:0),y-size,size*.28,size*.035,'#161033');
 let l=pos-s*size*.23;rect(l-size*.06,y-size,size*.12,size*.03,'#fffde5');glow(l,y-size,.18*size,'#76faff80')
 }else{
 rect(pos-size*.09,y-size*.55,size*.18,size*.55,'#421438');rect(pos-size*.07,y-size*.7,size*.14,size*.4,'#56204d');rect(pos-size*.04,y-size*.8,size*.08,size*.4,'#64244e');rect(pos-s*size*.08,y-size*.53,size*.02,size*.51,'#fc6f53')
 }
 }
 }
 }
 if(!menu)drawBridge();
 for(let i=34;i>=0;i--){
 let d=(i*.44-(distance%.44))+.08;if(d<-.28)continue;
 let u=1/(1+d*depth),w=u*unit,x=center(u),y=hz+u*len;
 for(let s of [-1,1]){
 let a=x+s*w*1.79;
 rect(a-w*.024,y-w*.24,w*.05,w*.25,'#1b1034');rect(a-w*.024,y-w*.235,w*.05,w*.105,rim);rect(a-w*.024,y-w*.23,w*.05,w*.035,'#fffde2')
 }
 }
}
const paints=[
 ['#220f37','#691447','#ba1658','#f42665','#ff5079','#ff907f','#ffe690'],
 ['#100d31','#19265c','#244f95','#188ac5','#49d4f5','#aeffff','#ffffff'],
 ['#2a1638','#7c2646','#bb4836','#fe8433','#ffb627','#ffe772','#ffffad'],
 ['#20163b','#413771','#766bad','#b0aada','#eceaf2','#fefbee','#fff3a9'],
 ['#160d35','#341758','#5b2280','#893ad8','#b677f9','#ee9bef','#fff2c6']
];
function carSprite(index){
 const c=document.createElement('canvas');c.width=128;c.height=64;p=c.getContext('2d');
 const [ink,a,b,d,e,f,g]=paints[index],black='#100d26',navy='#261536',hot='#ff163d',hero=!index,van=index===3;
 const both=(x,y,w,h,col)=>{rect(x,y,w,h,col);rect(128-x-w,y,w,h,col)};
 const band=(x,y,h,col)=>rect(x,y,128-x*2,h,col);
 both(9,42,22,21,black);both(10,56,1,5,a);both(12,54,2,8,'#251436');
 band(34,2,6,ink);band(37,2,3,f);band(30,4,6,e);band(32,4,3,g);
 for(let i=0;i<20;i++){
 let off=van?20:30-floor(.77*i);band(off,5+i,1,ink);band(off+2,5+i,1,e);band(off+5,5+i,1,'#211331');
 both(off+1,5+i,2,1,i<12?f:b)
 }
 for(let i=0;i<16;i++){
 let off=van?26:36-floor(.76*i);
 band(off,6+i,1,hero?'#251536':'#1c1c45');
 if(i%3===0&&hero)band(off,6+i,1,i<8?'#9a3d6b':'#562253');
 if(!hero){both(off+3,6+i,8,1,'#403265');both(off+14,6+i,3,1,'#37275c')}
 }
 if(van){band(21,0,7,d);band(23,0,2,f);both(18,3,5,24,d);both(19,4,2,19,f);band(24,5,17,black);band(25,6,14,'#392b5a');rect(62,6,3,15,black)}
 both(5,15,11,6,ink);both(3,16,12,4,b);both(5,15,9,2,f);both(15,19,8,4,b);
 for(let i=0;i<9;i++){band(13-i,22+i,1,ink);band(15-i,22+i,1,i<4?e:d);both(15-i,22+i,5,1,f)}
 band(5,29,19,ink);band(6,29,5,d);band(8,29,2,f);band(4,33,12,b);band(5,33,10,d);band(8,34,12,black);
 band(8,45,12,black);band(5,44,7,b);band(4,45,4,d);band(5,45,1,e);
 band(8,50,3,b);band(10,53,2,a);
 both(6,33,3,11,e);both(7,31,1,8,f);both(7,49,7,2,e);both(8,51,7,2,d);
 if(hero){
 both(19,22,5,8,ink);both(20,23,2,6,b);band(6,20,4,ink);band(4,19,3,b);band(5,18,2,e);band(7,18,1,g);both(4,17,3,6,a);
 band(33,26,2,a);band(38,26,1,ink);band(47,27,1,f)
 }
 both(12,35,32,8,'#88143c');both(13,35,30,7,hot);both(13,36,30,2,'#fff094');both(13,39,30,2,'#ff9382');
 both(32,35,2,8,navy);both(21,35,2,8,navy);both(10,35,2,7,'#ff4a71');
 band(46,34,10,'#311338');band(48,35,9,'#1b102e');band(59,36,2,e);band(61,38,1,f);
 band(48,44,11,ink);band(51,46,8,'#ffcca0');band(52,46,7,'#fff2b9');
 if(hero){
 ['11110110111111111','10010101010100010','11111101011100010','00110101010000010','11110111110000010'].forEach((s,j)=>[...s].forEach((v,i)=>{if(v==='1')rect(55+i,47+j,1,1,ink)}))
 }else band(55,48,3,a);
 both(14,47,15,2,ink);both(15,47,12,1,hot);
 both(15,54,21,5,black);both(18,54,14,4,'#a4678c');both(18,54,14,1,'#f8afaf');both(20,55,10,3,black);
 for(let j=0;j<4;j++)both(39+j*6,55,3,3,navy);
 p=ctx;return c
}
const sprites=paints.map((_,i)=>carSprite(i));
const boltCanvas=document.createElement('canvas');icon(boltCanvas,'bolt');
function car(x,y,w,i,lean=0,boosting=false){
 let h=w*.5,s=w/128;
 rect(x-w*.48,y-h*.13,w*.96,h*.15,'#100b25b0');rect(x-w*.41,y-h*.03,w*.82,h*.09,'#100b2580');
 if(!i){
 let col=boosting?'#1efbff':'#ff1859';
 glow(x,y,w*.61,col+'46');
 for(let d of [-1,1]){
 let a=x+w*d*.297;
 for(let n=0;n<11;n++){
 let t=(n+1)*.09;rect(a+w*d*t*.31-w*(.067+t*.08),y+w*t*.46,w*(.13+t*.16),1+n*.39,col+(max(12,66-5*n)).toString(16))
 }
 if(boosting){for(let k=0;k<12;k++){let v=k/12;rect(a+d*v*w*.15-w*.045,y-s*7+v*w*.4,w*.11*(1-v),w*.045,k<4?'#eaffff':k<8?'#2efbfc':'#5085ff')}}
 }
 }
 ctx.save();ctx.translate(round(x),round(y));ctx.transform(1,lean*.026,-lean*.13,1,0,0);
 ctx.drawImage(sprites[i],-round(w*.5),-round(h),round(w),round(h));
 if(!i||w>30)for(let d of [-1,1])glow(d*w*.29,-w*.20,w*.2,'#ff183d6a');
 ctx.restore()
}
function bolt(x,y,w){
 let a=round(w*.36);
 glow(x,y-a*.5,a*1.42,'#ffb31278');
 ctx.drawImage(boltCanvas,round(x-a*.5),round(y-a),a,a);
}
