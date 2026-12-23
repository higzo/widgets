'use strict';
const $=s=>document.querySelector(s),all=s=>document.querySelectorAll(s);
const glyphs={
 A:'0e1b1b1f1b1b1b',B:'1e1b1b1e1b1b1e',C:'0f18181818180f',D:'1e1b1b1b1b1b1e',E:'1f18181e18181f',F:'1f18181e181818',G:'0f18181b1b1b0f',H:'1b1b1b1f1b1b1b',I:'1f06060606061f',J:'070303031b1b0e',K:'1b1b1e1c1e1b1b',L:'1818181818181f',M:'111b1f1f151511',N:'11191d1f171311',O:'0e1b1b1b1b1b0e',P:'1e1b1b1e181818',Q:'0e1b1b1b1b1e07',R:'1e1b1b1e1c1a1b',S:'0f18180e03031e',T:'1f060606060606',U:'1b1b1b1b1b1b0e',V:'1b1b1b1b1b0e04',W:'1115151f1f1b11',X:'1b1b0e040e1b1b',Y:'1b1b1b0e040404',Z:'1f03060c18181f',
 0:'0e1b1b1b1b1b0e',1:'060e060606060f',2:'1e03030e18181f',3:'1e03030e03031e',4:'1b1b1b1f030303',5:'1f18181e03031e',6:'0e18181e1b1b0e',7:'1f0303060c0c0c',8:'0e1b1b0e1b1b0e',9:'0e1b1b0f03030e',
 ':':'00060600060600','+':'0004041f040400','!':'06060606060006','-':'0000001f000000','.':'00000000000606','/':'010103060c1810'
};
function pix(el,str,h=1,color='#fff8e5'){
 if(typeof el==='string')el=$(el);
 if(el.dataset.label===str+color+h)return;
 el.dataset.label=str+color+h;el.setAttribute('aria-label',str);
 let c=el.firstElementChild;
 if(!c){c=document.createElement('canvas');c.className='pix';el.appendChild(c)}
 let a=0,layout=[];
 for(let ch of str){layout.push(a);a+=ch===' '?4:ch===':'||ch==='!'||ch==='.'?3:6}
 c.width=a-1;c.height=7;c.style.height=h+'em';
 let p=c.getContext('2d');p.fillStyle=color;
 [...str].forEach((ch,i)=>{
 let g=glyphs[ch];if(!g)return;
 for(let y=0;y<7;y++){let r=parseInt(g.slice(2*y,2*y+2),16);for(let x=0;x<5;x++)if(r&(16>>x))p.fillRect(layout[i]+x-(/[:!.]/.test(ch)?2:0),y,1,1)}
 })
}
all('[data-p]').forEach(el=>pix(el,el.dataset.p,+el.dataset.h,el.dataset.c));
function icon(el,name){
 let c=el.tagName==='CANVAS'?el:el.firstElementChild||el.appendChild(document.createElement('canvas'));
 c.width=c.height=16;let p=c.getContext('2d'),w='#fffae9',y='#ffdc49',o='#ff852b',b='#251433',t='#71faff',r='#ff4881';
 function f(x,z,a,d,col=w){p.fillStyle=col;p.fillRect(x,z,a,d)}
 function dot(x,z,col){f(x,z,1,1,col)}
 if(name==='cup'){
 f(1,2,14,2,y);f(1,3,2,4,y);f(13,3,2,4,y);f(2,6,12,2,o);f(4,1,8,8,y);f(5,8,6,2,o);f(6,9,4,2,y);f(7,10,2,3,o);f(5,12,6,2,y);f(4,14,8,1,o);f(10,2,2,6,o);f(5,2,1,4,w);f(5,2,3,1,w)
 }else if(name==='flag'){
 f(1,1,1,14,b);for(let i=0;i<4;i++)for(let j=0;j<3;j++)if((i+j)%2===0)f(2+i*3,1+j*3+(i>=2),3,3,b);
 }else if(name==='mute'||name==='sound'){
 f(1,6,4,5);for(let x=4;x<8;x++)f(x,9-x,1,x*2-1);
 if(name==='sound'){f(10,6,1,5);dot(9,5);dot(9,11);f(13,5,1,7);dot(12,4);dot(12,12);dot(11,3);dot(11,13)}
 else for(let i=0;i<5;i++){dot(10+i,6+i);dot(14-i,6+i)}
 }else if(name==='full'||name==='small'){
 for(let a of [0,1])for(let d of [0,1]){let x=1+a*9,z=1+d*9,inv=+(name==='small');f(x,z+(d^inv)*3,5,2);f(x+(a^inv)*3,z,2,5)}
 }else if(name==='how'){
 f(5,1,6,2);f(3,3,3,3);f(10,3,3,4);f(8,6,4,2);f(7,7,3,3);f(7,12,3,3)
 }else if(name==='pause'){f(3,2,4,12);f(10,2,4,12)}
 else if(name==='bolt'){
 for(let j=0;j<14;j++){let x=j<8?7-Math.floor(j*.65):7-Math.floor((j-8)*.5),end=j<6?13-Math.floor(.72*j):14-Math.floor((j-6)*1.22);f(x,j+2,end-x,1,o);f(x,j+1,end-x,1,y);dot(x,j+1,w)}
 }else if(name==='steer'){
 f(2,7,12,2,t);for(let i=0;i<4;i++){f(1+i,7-i,2,2,t);f(1+i,7+i,2,2,t);f(13-i,7-i,2,2,t);f(13-i,7+i,2,2,t)}
 }else if(name==='cars'){
 f(3,4,10,5,r);f(5,3,6,2,r);f(4,5,8,3,b);f(1,8,14,5,r);f(2,12,3,2,b);f(11,12,3,2,b);f(2,9,4,2);f(10,9,4,2)
 }else if(name==='clock'){
 for(let a=0;a<60;a++)f(Math.round(7+Math.cos(a)*6),Math.round(7+Math.sin(a)*6),2,2,t);f(7,4,2,5);f(8,7,3,2)
 }
}
all('[data-icon]').forEach(c=>icon(c,c.dataset.icon));
all('.how').forEach(c=>icon(c,'how'));icon($('#hold'),'pause');
function logo(){
 const forms={
 S:'M8 0H51V14H17V22H45V26H51V55H47V60H0V46H34V37H6V33H0V6H8Z',
 U:'M0 0H17V45H34V0H51V53H45V60H6V54H0Z',
 N:'M0 0H19L35 31V0H51V60H33L16 29V60H0Z',
 E:'M0 0H49V14H17V23H45V36H17V46H49V60H0Z',
 T:'M0 0H51V15H34V60H17V15H0Z',
 H:'M0 0H17V22H34V0H51V60H34V37H17V60H0Z',
 I:'M0 0H18V60H0Z',
 F:'M0 0H49V15H17V24H45V38H17V60H0Z'
 };
 function word(s){let x=0,out='';for(let a of s){out+='<path transform="translate('+x+' 0)" d="'+forms[a]+'"/>';x+=a==='I'?23:a==='E'||a==='F'?54:56}return out}
 const layer=(s,x,y,k,id)=>'<g transform="translate('+x+' '+y+') skewX(-13) scale('+k+' 1)"><g id="'+id+'">'+word(s)+'</g></g>';
 const copy=(id,dx,dy,fill,sw=0)=>'<use href="#'+id+'" x="'+dx+'" y="'+dy+'" fill="'+fill+'" stroke="'+fill+'" stroke-width="'+sw+'"/>';
 $('#logo').innerHTML='<defs><linearGradient id="gold" x2="0" y2="1"><stop stop-color="#fffef1"/><stop offset=".46" stop-color="#fff9c9"/><stop offset=".47" stop-color="#ffe275"/><stop offset="1" stop-color="#ffaf31"/></linearGradient><linearGradient id="pink" x2="0" y2="1"><stop stop-color="#ffb3bb"/><stop offset=".43" stop-color="#ff6e94"/><stop offset=".44" stop-color="#ff4383"/><stop offset="1" stop-color="#f61e59"/></linearGradient><g id="top">'+layer('SUNSET',42,9,1,'aa')+'</g><g id="bottom">'+layer('SHIFT',68,72,1.18,'bb')+'</g></defs>'+
 '<path d="M7 81H82L79 91H18ZM16 99H75L72 110H27ZM26 118H68L64 128H36ZM321 81H393L380 91H318ZM315 99H379L365 110H312ZM311 118H361L348 128H308Z" fill="#ff5294" stroke="#27113f" stroke-width="4"/>'+
 ['top','bottom'].map((k,i)=>copy(k,-2,9,'#180d38',11)+copy(k,0,0,'#26103d',10)+copy(k,-1,5,i?'#ac165f':'#ea5128',1)+copy(k,0,-2,i?'#fff3ca':'#ffffff')+copy(k,0,0,'url(#'+(i?'pink':'gold')+')')).join('')+
 '<path fill="#fff" d="M39 0L42 11L53 14L42 17L39 29L36 17L25 14L36 11ZM306 60L309 74L322 77L309 80L306 94L303 80L290 77L303 74ZM90 113L92 121L100 123L92 125L90 134L88 125L80 123L88 121Z"/>';
}
logo();
