// Coordinates on the ice are (across, height, depth). A shared turn projects
// the partners and their joined hands into the same plane for every frame.
type Ctx=CanvasRenderingContext2D;
type P={x:number;y:number};
type Paint=string|CanvasGradient;
type Joint=P & {z:number};
const {sin,cos,sqrt,abs,PI}=Math;
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
function ease(t:number,a:number,b:number){
  const v=Math.min(1,Math.max(0,(t-a)/(b-a)));
  return v*v*(3-2*v);
}
function path(c:Ctx,d:string,fill:Paint,edge="",weight=1){
  const p=new Path2D(d);
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(edge){c.lineWidth=weight;c.strokeStyle=edge;c.stroke(p)}
}
function oval(c:Ctx,x:number,y:number,w:number,h:number,fill:Paint,angle=0){
  c.beginPath();c.ellipse(x,y,w,h,angle,0,PI*2);c.fillStyle=fill;c.fill();
}
function shade(c:Ctx,x:number,y:number,X:number,Y:number,...colors:string[]){
  const g=c.createLinearGradient(x,y,X,Y);
  colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g;
}
function segment(c:Ctx,a:P,b:P,w:number,v:number,colors:string[],cuff=false){
  const l=Math.hypot(b.x-a.x,b.y-a.y);
  c.save();c.translate(a.x,a.y);c.rotate(Math.atan2(a.x-b.x,b.y-a.y));
  const fill=shade(c,-w,0,w,0,...colors);
  oval(c,0,0,w,w,fill);oval(c,0,l,v,v,fill);
  c.beginPath();c.moveTo(-w,0);c.lineTo(w,0);
  c.quadraticCurveTo(w*1.04,l*.53,v,l);c.lineTo(-v,l);c.closePath();
  c.fillStyle=fill;c.fill();
  if(cuff){
    c.fillStyle=colors[2];c.fillRect(-v-.8,l-8,v*2+1.6,10);
    c.fillStyle="#aaa1b246";c.fillRect(-v,l-7,v*2,1.3);
    path(c,"M-8 -1L5 3L-5 1Z","#f5d9e133");
  }
  c.restore();
}
const ink="#1b1528",glow="#ffcf92",skin="#f5ad84";
const jacket=["#9d6860","#353249","#10162a","#202135","#9e7066"];
const jersey=["#87514f","#352435","#171628","#242035","#ac6b60"];
const denim=["#a47868","#474763","#2a2c4a","#343753","#ab7e70"];
const pants=["#7c5859","#28263d","#101628","#1f1d35","#866366"];

function hair(c:Ctx,turn:number,breeze:number){
  c.save();c.scale(turn>0?1:-1,1);
  const w=abs(turn),b=breeze;
  const fill=shade(c,-45,0,32,0,"#874939","#34202e","#141525","#261929");
  const shape="M-25 -23 Q-42 -12 -39 27 Q"+(-36-b)+" 54 "+(-48-b)+" 82 Q"+(-59-b)+" 107 "+(-29-b)+" 125 Q"+(-39-b)+" 113 "+(-30-b)+" 101 Q"+(-35-b)+" 120 "+(-13-b)+" 129 L"+(-17-b)+" 119 Q"+(24-b-12*w)+" 138 "+(29-b-14*w)+" 97 Q"+(37-b-15*w)+" 81 28 44 Q32 28 29 -6 Q24 -39 -25 -23Z";
  path(c,shape,fill,"#291831",1);
  for(let k=0;k<8;k++){
    const x=-36+8*k;
    path(c,"M"+x+" 4 C"+x+" 50 "+(x-16-b)+" 69 "+(x-b-9)+" 86 Q"+(x-17-b)+" 101 "+(x+6-b)+" 119","",k===0?"#ffaa60":"#a85f563d",k%2?2:1);
  }
  c.restore();
}

export function head(c:Ctx,girl:boolean,side:number,front:number,blink:boolean,tilt:number){
  c.save();c.rotate(tilt);if(side<0)c.scale(-1,1);
  const f=abs(side), back=ease(-front,.12,.88);
  const locks=shade(c,-38,-22,30,18,"#fca462","#723937","#221828","#111322");
  const face=shade(c,-27,7,35,-3,"#b85e4c","#f5ac83","#ffcc93");
  oval(c,0,-3,34,36,locks);
  if(girl)oval(c,-2,9,34,40,locks);
  if(back<.99){
    c.save();c.globalAlpha=1-back;
    c.translate(6*f,0);
    path(c,"M-28 -9 Q-28 -29 -2 -30 Q26 -31 27 -10 L27 0 Q28 6 28 9 Q29 23 11 31 Q5 36 -4 33 Q-25 26 -26 12Z",face,"#733e3d",.85);
    if(f>.74)path(c,"M25 2L31 9L25 11","#ffbc87","#a95b4f",.65);
    const eye=3+12*f;
    for (let i of [-1,1]){
      if(i===1&&f>.77)continue;
      const u=f>.77?15:eye+i*(12-3*f);
      c.save();c.translate(u,3);
      oval(c,-.8,9,7,3,"#ef767055");
      if(!blink){
        oval(c,0,0,3.2,4.6,"#371e2c");
        oval(c,.9,-1.4,1.25,1.35,"#fff8da");
        path(c,"M-5 -2 Q-1 -6 4 -3","",ink,girl?1.9:1.2);
      }else path(c,"M-4 1 Q0 -3 5 1","",ink,1.6);
      path(c,"M-6 -8Q-1 -11 5 -8","","#492736",1.6);
      if(!girl){
        const wide=10.5-f*2;
        c.beginPath();c.roundRect(-wide,-7,wide*2,16,5);c.fillStyle="#d3e9ff24";c.fill();c.strokeStyle="#ffedd4";c.lineWidth=1.7;c.stroke();
        path(c,"M-5 -4L-2 -6","", "#fff",1.5);
      }
      c.restore();
    }
    if(!girl){
      path(c,f>.77?"M-18 -2L7 0":"M-1 0L5 0","","#ffe3bf",1.7);
    }
    c.save();c.translate(17*f,18);
    path(c,"M-6 -1Q0 4 6 -1","","#983e40",1.5);c.restore();
    oval(c,-24+4*f,9,5,7,"#ea976c");
    if(girl)oval(c,-23+4*f,14,1.7,2,glow);
    c.restore();
  }
  if(girl){
    path(c,"M-32 36Q-49 -32 -6 -38Q21 -42 31 -22Q36 -13 35 -2Q26 -9 12 -25C11 -8 -17 -5 -10 29Q-8 46 -20 64Q-14 39 -25 28L-26 53Z",locks);
    path(c,"M10 -29Q-25 -26 -25 14Q-23 51 -32 58M5 -29Q-32 -25 -32 7","","#d176505e",1.5);
  }else{
    path(c,"M-27 21L-36 8L-33 5L-42 -9L-37 -10Q-42 -29 -19 -34L-25 -38Q0 -44 10 -36Q38 -35 36 -15L41 -6L31 -10L34 0Q24 -7 20 -18Q19 -7 10 -5L13 -12Q3 -5 -6 -4L-4 -11L-15 -2L-17 8L-21 2Q-29 1 -25 13Z",locks);
    path(c,"M-34 -14Q-28 -34 1 -34M6 -32Q24 -31 30 -20M-27 -14Q-11 -29 5 -30","","#eb905863",1.6);
  }
  if(back){c.globalAlpha=back;oval(c,0,-1,34,36,locks)}
  c.restore();
}

export const duration=17.6;

export function drawDance(c:Ctx,clock:number){
  // The original lift, two turns and landing follow the new invitation.
  const t=clock-3.8;
  const walk=ease(clock,.08,1.62);
  const join=ease(clock,1.63,2.56);
  const rock=ease(clock,3.42,4.69)-ease(clock,4.82,5.99);
  const flick=ease(clock,2.68,3.32)-ease(clock,3.47,4.12);
  const sway=sin(Math.PI*walk)*sin(4*Math.PI*walk);
  const {width,height}=c.canvas;
  if(!width||!height)return;
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,width,height);
  const scale=height/610;
  c.setTransform(scale,0,0,scale,width/2,height*.866);
  c.lineCap="round";c.lineJoin="round";
  const approach=ease(clock,5.98,7.12), release=ease(t,10.9,12.8);
  const hug=approach-release, lift=ease(t,3.12,4.32)-ease(t,9.72,10.97);
  const rotate=ease(t,3.66,10.38);
  const angle=rotate*4*PI, ca=cos(angle),sa=sin(angle);
  const pulse=sin(PI*rotate);
  const lean=sin(t*2.65)*4-3*sin(PI*walk);
  const drop=12*(sin(PI*ease(t,2.45,3.55))+sin(PI*ease(t,10.34,11.5)));
  const gap=86-hug*52+lift*3+5*sin(t*2)*(1-hug)-39*rock;
  const position=(girl:boolean)=>girl?-gap-lift*22:gap-lift*22+62*(1-walk);
  const make=(x:number,y:number,z=0):Joint=>({x,y,z});
  function project({x,y,z}:Joint){
    const depth=x*sa+z*ca;
    return {x:x*ca-z*sa+lean*1.8, y:y+depth*.155};
  }
  const blend=(a:Joint,b:Joint,k:number)=>make(mix(a.x,b.x,k),mix(a.y,b.y,k),mix(a.z,b.z,k));
  const people=[true,false].map(girl=>{
    const dir=girl?1:-1,x=position(girl);
    const bend=girl? -76*lift + 6*flick:drop-4*abs(sway);
    const hip=make(x,(girl?-148:-161)+bend+sin(t*3)*2.4);
    const neck=make(x+dir*(hug*5-7*lift)+lean+dir*(6*rock+4*flick),(girl?-236:-264)+bend+sin(t*3)*2);
    const skull=make(neck.x-dir*3,neck.y-(girl?43:46));
    return {hip,neck,skull,girl,dir,x,cloth:girl?jersey:jacket};
  });
  type Person=typeof people[number];

  function arm(p:Person,s:number){
    const {girl,dir,neck,cloth}=p,other=people[girl?1:0];
    const z=s*(girl?23:28);
    const start=make(neck.x,neck.y+8,z);
    const target=girl?make(other.neck.x+13,other.neck.y+5,s*27):make(other.hip.x-18,other.hip.y-22,s*20);
    // Near hands meet palm to palm. The free arms trail the rocking step
    // and come around the partner as the couple prepares for the lift.
    const reach=girl?join:ease(clock,1.02,1.97);
    const second=ease(clock,5.8,6.77);
    const loose=make(neck.x-dir*(14+rock*33+(girl?0:s*sway*21)),
      start.y+(girl?104:120)-rock*10,z*1.15);
    const together=make(lean,-184-16*sin(t*2.25)-rock*32,s*14);
    const offer=make(lean,-192-19*sin(PI*reach),s*14);
    const clasp=blend(offer,together,ease(clock,2.55,3.1));
    const hand=blend(blend(loose,clasp,s===1?reach:second),target,hug);
    const dx=hand.x-start.x,dy=hand.y-start.y;
    const dist=Math.max(1,Math.hypot(dx,dy));
    const length=girl?54:62;
    const extend=sqrt(Math.max(0,length*length-dist*dist*.25));
    const elbow=make((start.x+hand.x)*.5-dir*dy/dist*extend,
      (start.y+hand.y)*.5+dir*dx/dist*extend,z*1.42);
    const wrist=blend(hand,elbow,.18);
    const a=project(start),b=project(elbow),d=project(wrist),e=project(hand);
    segment(c,a,b,girl?12:16,girl?10:13,cloth);
    segment(c,b,d,girl?10:13,8,cloth,true);
    segment(c,d,e,5.6,6.4,["#985449","#f4a27a","#ffca94"]);
    oval(c,e.x,e.y,9,6.6,skin,Math.atan2(e.y-d.y,e.x-d.x));
  }

  function leg(p:Person,s:number){
    const {girl,hip,dir}=p;
    const gait=girl?sin((clock-3.55)*3.5)*ease(clock,3.44,3.86):sway;
    const step=s*mix(gait,sin(t*3.3+PI*.5),ease(clock,3.55,4.85));
    // Only the lifted partner bends her legs back. The turning partner
    // always has a planted foot, transferring weight with each step.
    const kick=girl?lift*(s===1?1:.69)+(s===1?.65*flick:0):0;
    const phase=sin(t*4.1+s);
    const root=make(hip.x,hip.y,s*13);
    const foot=make(hip.x+dir*(s*12+step*(girl?12:17)+6)-kick*(79+5*phase),
      -14-kick*49-(girl?lift*84:0)-Math.max(0,step)*7,s*16);
    const dx=foot.x-root.x,dy=foot.y-root.y;
    const dist=Math.hypot(dx,dy);
    const offset=sqrt(Math.max(0,(girl?69:75)**2-dist**2/4));
    const knee=make((foot.x+root.x)*.5+dir*offset*dy/dist,(foot.y+root.y)*.5-dir*offset*dx/dist,foot.z);
    const k=project(knee),h=project(root),a=project(foot);
    segment(c,h,k,18,13,girl?denim:pants);
    segment(c,k,a,13,12,girl?denim:pants,true);
    c.save();c.translate(a.x,a.y);c.rotate(kick*ca*1.1);
    c.scale(dir*(ca>=0?1:-1),1);
    const toe=13+abs(ca)*15;
    path(c,"M-11 -4L10 -4Q13 1 "+toe+" 5L"+toe+" 13L-12 13Z",girl?"#efe3d6":"#181a2e","#353448",1);
    path(c,"M-11 12H"+toe,"","#ffdda8",2);c.restore();
  }

  function body(p:Person){
    const {girl,hip,neck,skull,dir,cloth}=p;
    const n=project(neck),h=project(hip),a=project(skull);
    const front=dir*sa, side=dir*ca;
    const width=(girl?21:26)+abs(sa)*(girl?9:10);
    const wind=12*lift+25*pulse+sin(3*t)*4;
    const drawHair=()=>{
      c.save();c.translate(a.x,a.y);hair(c,side,wind*abs(side));c.restore();
    };
    if(girl&&front>=-.35)drawHair();
    segment(c,a,n,10,12,["#9b5145","#eb9872","#f6ac82"]);
    c.save();c.translate(n.x,n.y);
    c.rotate(Math.atan2(n.x-h.x,h.y-n.y));
    const len=h.y-n.y;
    const paint=shade(c,-width,0,width,0,...cloth);
    c.scale(width/28,len/90);
    path(c,"M-26 6Q-17 -4 0 -5Q23 -4 28 10Q32 31 25 56L28 89Q2 97 -27 89Q-21 71 -27 44Q-31 19 -26 6Z",paint,ink);
    if(girl){
      path(c,"M-25 83Q0 88 26 82L28 89Q0 95 -27 89Z","#292032");
      path(c,"M-21 75L12 80L-1 81Z","#c698903b");
    }else{
      path(c,"M-27 13L-31 -9Q-2 -16 31 -8L27 8L2 18Z","#1d1d33","#4e4052");
      if(front>-.25){
        const z=side*24;
        path(c,"M"+z+" 10v78","","#78728d",1.2);
        oval(c,z,83,1.5,3,"#c4bbb1");
      }
      path(c,"M-25 81Q0 86 28 81L28 92Q-4 99 -26 92Z","#1b1a31");
    }
    c.restore();
    if(girl&&front<-.35)drawHair();
    c.save();c.translate(a.x,a.y);
    head(c,girl,side,front, lift>.5 || t%3.2<.14,side*((girl?-.16:.15)*(1-2*lift)+.035*lean));
    c.restore();
  }

  const ordered=[...people].sort((a,b)=>(a.x-b.x)*sa);
  for(const p of ordered){
    const ground=project(make(p.x,0));
    oval(c,ground.x,ground.y+2,59,9,p.girl&&lift>.6?"#45386428":"#3522504d");
    oval(c,ground.x,ground.y+3,80,15,"#4038661c");
  }
  function couple(){
    const near=ca>=0?1:-1;
    for(const p of ordered)arm(p,-near);
    for(const p of ordered){
      leg(p,-near);leg(p,near);body(p);
      if(p===ordered[0] && abs(sa)>.53)arm(p,near);
    }
    if(abs(sa)<=.53)arm(ordered[0],near);
    arm(ordered[1],near);
  }
  c.save();c.scale(1,-.53);c.globalAlpha=.115;couple();c.restore();
  couple();
  // Sparkles lift off the ice as the partners turn.
  for(let j=0;j<54;j++){
    const life=(t*.52+j*.174)%1;
    const angle=1.76*j+life;
    c.save();c.translate(cos(angle)*(120+life*76),-life*284+sin(angle)*17);
    c.scale(1+(j%4)*.24,1+(j%4)*.24);
    c.globalAlpha=sin(life*PI)*lift;
    path(c,"M0 -5L1 -1L4 0L1 1L0 5L-1 1L-4 0L-1 -1Z","#ffedba");
    c.restore();
  }
  if(t>10.7){
    const u=ease(t,10.7,13.7);
    c.save();c.translate(0,-356-u*49);
    const k=Math.min(1,u*6);c.scale(k,k);
    path(c,"M0 13C-33 -7 -11 -21 0 -9C11 -21 33 -7 0 13Z","#ff9c9e","#ffe5c8",1.7);c.restore();
  }
}
