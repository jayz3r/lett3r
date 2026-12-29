import {head} from "./dance";

export const gestures = [
  {id:"heart", label:"Сердечко из двух пальцев", seconds:3.65, still:2},
  {id:"antlers", label:"Ладони у висков", seconds:3.95, still:1.82},
  {id:"letter", label:"Буква А из пальцев", seconds:4.55, still:3.65},
  {id:"nose", label:"Две ладони у носа", seconds:4.1, still:2.02},
  {id:"linked", label:"Пальцы в замок, ладони вперёд", seconds:4.5, still:2.8},
  {id:"beckon", label:"Согнутый указательный палец", seconds:3.85, still:1.4},
  {id:"pinch", label:"Фокус с исчезающим пальцем", seconds:5.5, still:2.4},
  {id:"puppy", label:"Знак с согнутым безымянным пальцем и собачьими ушками", seconds:4.2, still:2.1}
] as const;
type Gesture=typeof gestures[number]["id"];
type C=CanvasRenderingContext2D;
type Paint=string|CanvasGradient;
const {sin,cos,PI}=Math;
const mix=(x:number,y:number,k:number)=>x+(y-x)*k;
function smooth(t:number,start:number,end:number) {
  const n=Math.min(1,Math.max(0,(t-start)/(end-start)));
  return n*n*(3-2*n);
}
function gradient(c:C,x:number,y:number,X:number,Y:number,...colors:string[]){
  const g=c.createLinearGradient(x,y,X,Y);
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
  return g;
}
function paint(c:C,d:string,color:Paint,outline:Paint="",w=1){
  const p=new Path2D(d);
  if(color){c.fillStyle=color;c.fill(p)}
  if(outline){c.lineWidth=w;c.strokeStyle=outline;c.stroke(p)}
}
function ellipse(c:C,x:number,y:number,a:number,b:number,color:Paint,rotation=0){
  c.beginPath();c.ellipse(x,y,a,b,rotation,0,2*PI);c.fillStyle=color;c.fill();
}
function star(c:C,x:number,y:number,size:number,color:string){
  c.save();c.translate(x,y);c.scale(size,size);
  paint(c,"M0 -1Q.06 -.11 .78 0Q.06 .1 0 1Q-.07 .1 -.78 0Q-.07 -.11 0 -1",color);
  c.restore();
}

function sky(c:C,t:number){
  const g=c.createRadialGradient(132,196,9,160,150,193);
  g.addColorStop(0,"#ffa591");g.addColorStop(.45,"#9163a7");
  g.addColorStop(.74,"#353977");g.addColorStop(1,"#0b123e");
  c.fillStyle=g;c.fillRect(0,0,320,320);
  for(let i=0;i<123;i++){
    const x=(i*127.85)%320,y=(i*i*17.2+37+i*9.13+320-t*(2+i%4))%320;
    c.globalAlpha=.63+.34*sin(i+2*t);
    if(i%8===0)star(c,x,y,2+i%3,"#fff4ca");
    else ellipse(c,x,y,.5+i%3*.36,.5+i%3*.36,"#fff7e1");
  }
  c.globalAlpha=1;
  paint(c,"M0 211 L28 180 47 196 74 172 163 202 257 179 282 194 299 180 320 189V320H0Z","#49437e");
  paint(c,"M0 236 Q50 188 136 236 Q215 202 320 205V320H0Z","#20285e");
  for(let i=0;i<34;i++)ellipse(c,i*9.7,221+sin(i*22)*10,1.4,1,"#ffdaa0");
}

// The face and hair come from Snowman. The closer view adds the collar,
// zip, seams, and the two moving sleeves.
const coat=["#785966","#303148","#131527","#0b1021","#24283d","#6e607d"];
// These sit behind the hair in the same coordinates as the Snowman head.
function puppyEars(c:C,t:number){
  for(const side of [-1,1]){
    const beat=t-(side>0?.13:0);
    const flick=sin(PI*smooth(beat,1.1,1.52))-.34*sin(PI*smooth(beat,1.52,1.85))
      +.8*sin(PI*smooth(beat,2.65,3.08));
    c.save();
    c.scale(side,1);c.translate(22,-29);
    c.rotate(.32*(1-smooth(t,.1,.86))-.19*flick);
    const fur=gradient(c,-10,-27,14,-5,"#bb7951","#623c32","#352335");
    paint(c,"M-19 -6Q-12 -11 -9 -18L-9 -15Q-1 -26 7 -31Q12 -34 14 -28Q18 -21 16 -12L18 -14L16 -5L17 -6Q16 2 10 11Z",fur,"#39202a",1);
    paint(c,"M-15 -6Q-3 -20 7 -27Q10 -29 11 -25Q15 -8 9 5Z",
      gradient(c,0,-27,0,1,"#fff2ce","#f7ca98","#bd7857"));
    paint(c,"M-9 -4Q-4 -11 3 -14Q8 -16 8 5Z",
      gradient(c,0,-14,0,0,"#8d5139","#482638"),"#6a392d",.65);
    paint(c,"M-9 -15Q-1 -25 7 -29M10 -29Q13 -28 14 -21","","#ffc38a99",1.25);
    paint(c,"M-7 -13L-2 -16L-4 -13M9 -12L11 -7L8 -9","#ffe1b1");
    c.restore();
  }
}

function portrait(c:C,x:number,y:number,tilt:number,blink:boolean,look:number,earTime?:number){
  c.save();c.translate(x,y);
  const fabric=gradient(c,-85,42,80,125,...coat);
  paint(c,"M-76 246L-79 113Q-88 72 -57 66L-29 55L-16 40H16L31 56L61 66Q84 69 80 109L74 241Z",fabric,"#100f22",2);
  paint(c,"M-19 31L-21 57L0 91L21 57L17 31Z",gradient(c,0,34,0,73,"#944e40","#ffbf92"));
  paint(c,"M-31 47L0 83L29 47L44 101L-35 101Z","#100f1f");
  for(const side of [-1,1]){
    c.save();c.scale(side,1);
    paint(c,"M0 105L23 43L57 53L42 69L60 71L13 109Z",gradient(c,3,95,41,38,"#13162b","#0b1023","#2b2e42"),"#111526",1.4);
    paint(c,"M0 105Q23 54 55 53M42 71L57 70M56 100L37 161","","#77708b80",1.1);
    c.restore();
  }
  paint(c,"M0 103V222","","#716a82",1.6);
  paint(c,"M-2 104H2L1.5 116H-1.5Z","#d9c1a6");
  paint(c,"M34 114h6v3h-6Z","#fff3dd");paint(c,"M40 114h6v3h-6Z","#bc516c");
  c.save();c.rotate(tilt);c.scale(1.61,1.61);
  if(earTime!==undefined)puppyEars(c,earTime);
  head(c,false,look,1,blink,0);
  c.restore();c.restore();
}

function sleeve(c:C,x:number,y:number,X:number,Y:number,from:number,to:number,cuff=false){
  const len=Math.hypot(X-x,Y-y);
  c.save();c.translate(x,y);c.rotate(Math.atan2(x-X,Y-y));
  const fabric=gradient(c,-from,0,from,0,...coat);
  ellipse(c,0,0,from,from,fabric);
  const edge=len-(cuff?14:0);
  paint(c,"M"+(-from)+" 0 Q"+(-from-3)+" "+len*.4+" "+(-to)+" "+edge+" h"+2*to+" Q"+(from+4)+" "+len*.38+" "+from+" 0Z",fabric);
  if(cuff){
    c.translate(0,edge);
    paint(c,"M-21 -8Q0 0 21 -8L18 15Q0 19 -18 15Z",gradient(c,-23,0,21,0,...coat),"#241f35");
    paint(c,"M-19 -6Q0 1 19 -6M-18 12Q0 18 18 12","","#b9a7db48");
  }else ellipse(c,0,len,to,to,fabric);
  c.restore();
}

// Each finger follows a separate curved centre line from knuckle to pad.
// The bevel follows the same curve so bending does not separate the joints.
const line="#934735", peach="#ffc39b";
function finger(c:C,x:number,y:number,mx:number,my:number,X:number,Y:number,w=10,shade=false){
  const curve="M"+x+" "+y+"Q"+mx+" "+my+" "+X+" "+Y;
  paint(c,curve,"",line,w+1.7);
  paint(c,curve,"",shade?"#cd7959":"#e99572",w);
  c.save();c.translate(-.65,-1.1);
  paint(c,curve,"",shade?"#eba47f":peach,w*.76);
  c.restore();
}
function palm(c:C,d:string){
  paint(c,d,gradient(c,-22,4,8,-42,"#d07a61","#f7a77c","#ffca9f"),line,1.1);
}
function crease(c:C,d:string){paint(c,d,"","#a6513e82",1.1)}
function wrist(c:C){
  paint(c,"M-13 10L-15 -19H14L13 10Q1 15 -13 10Z",gradient(c,-16,1,13,-14,"#aa5a46","#e79973","#ffbe8f"));
}

function heart(c:C,k:number){
  finger(c,-12,-26,-12,-54,14+8*(1-k),-77,16,true);
  palm(c,"M-14 4Q-37 -11 -34 -30L-16 -49Q10 -63 29 -43Q39 -22 16 5Q2 9 -14 4Z");
  finger(c,20,-21,18,-51,-5+19*(1-k),-80,15);
  finger(c,8,-17,3,-58,-5,-53,14);
  finger(c,-6,-13,-13,-49,-17,-44,13);
  finger(c,-19,-12,-29,-35,-30,-31,11);
  crease(c,"M-23 -23l6 -2M-9 -32l7 -1M5 -37l6 -1");
}
function beckon(c:C,bend:number){
  finger(c,-17,-23,-42,-65,-24,-53,13,true);
  palm(c,"M-14 4L-24 -28Q-17 -58 12 -55Q35 -54 19 3Q2 10 -14 4Z");
  const tip=-1-bend*27;
  const d="M11 -41Q"+(14+5*bend)+" "+(-93+24*bend)+" "+tip+" "+(-96+35*bend);
  paint(c,d,"",line,15);paint(c,d,"","#ea9975",13.3);
  c.save();c.translate(-1.7,-1);paint(c,d,"",peach,9);c.restore();
  finger(c,8,-41,-7,-57,-28,-41,12);
  finger(c,8,-29,-8,-41,-30,-25,11);
  finger(c,7,-18,-6,-26,-25,-9,10);
}
// A palm pointing up with its thumb to the right.
function spread(c:C,wave:number,wide=1){
  for(let i=0;i<4;i++){
    const x=(i-1.5)*10;
    const top=[-67,-82,-90,-81][i]+wave*(i%2?5:-4);
    finger(c,x,-36,x*1.46,-58,x*(1+wide)+wave*4,top,9+i*.42);
  }
  palm(c,"M-13 4Q-28 -19 -21 -43Q-7 -49 20 -43Q28 -24 13 3Q3 7 -13 4Z");
  finger(c,12,-14,22,-30,42,-31,12);
  crease(c,"M-14 -30Q0 -23 10 -29M5 -8Q2 -20 18 -28");
}
function letterTop(c:C){
  palm(c,"M-12 -6Q-32 10 -27 37Q-10 47 16 36L15 3Q8 -8 -12 -6Z");
  finger(c,1,30,12,57,12,39,10);
  finger(c,11,28,25,49,21,33,9);
  crease(c,"M-15 6L-20 26M-6 8L-8 24M4 9L3 23");
  finger(c,-15,37,-29,73,-43,109,12);
  finger(c,-9,37,5,73,19,109,12);
}
function point(c:C){
  palm(c,"M-5 -12Q15 -32 44 -24Q59 -21 52 12Q26 20 -6 13Z");
  // The extended finger passes in front of the other hand.
  finger(c,44,-6,69,-2,52,6,10);
  finger(c,39,2,58,7,45,14,10);
  finger(c,32,9,48,17,35,20,9);
  crease(c,"M6 -8Q22 -17 38 -16");
}
// Trace the two fingers and then the crossbar, staying in wrist space
// so the light moves with both hands even after the animation stops.
function traceA(c:C,t:number){
  const slants=smooth(t,1.55,2.55),bar=smooth(t,2.52,2.96);
  if(!slants)return;
  c.save();
  c.shadowColor="#ff983b";c.shadowBlur=4*c.canvas.width/320;
  const a=slants*2,b=Math.min(1,a);
  const x=a<=1?-30*(1-a):30*(a-1), y=71*Math.abs(1-a);
  const d="M-30 71L"+(-30+30*b)+" "+(71-71*b)+(a>1?"L"+x+" "+y:"")+
    (bar?"M-19 45H"+(-19+38*bar):"");
  paint(c,d,"","#ad5326",4.8);
  paint(c,d,"","#ffeb89",3.6);
  paint(c,d,"","#fffde8",2.1);
  const glow=1-smooth(t,2.96,3.34);
  if(glow)star(c,bar?-19+38*bar:x,bar?45:y,6*glow,"#fffdd8");
  if(a>1)star(c,0,0,4+3*sin(PI*smooth(t,2.98,3.68)),"#fffce2");
  c.restore();
}
function across(c:C,fold:number){
  finger(c,20,-14,36,-24,44,-42,12,true);
  // Curl the far phalanx behind the knuckle, then hide it behind the
  // middle finger. Only the rounded bend of the index remains visible.
  if(fold<1)finger(c,62,-27,93-29*fold,-27+12*fold,94-45*fold,-27+14*fold,11,fold>.6);
  palm(c,"M-3 -11Q18 -31 46 -29Q52 -9 46 10Q19 7 -4 14Z");
  finger(c,38,-25,51,-27,62,-27,12);
  crease(c,"M58 -31Q62 -27 59 -23");
  finger(c,40,-13,76,-14,102,-15,10);
  finger(c,39,-1,71,-1,96,-3,10);
  finger(c,35,9,67,13,82,16,9);
}
function loop(c:C,pull:number){
  finger(c,-9,-45,-25,-74,-36+10*pull,-89,11);
  finger(c,1,-44,-1,-70,-5+8*pull,-96,10);
  finger(c,13,-40,19,-64,18+7*pull,-80,9);
  palm(c,"M-9 3Q-29 -31 -23 -48Q-4 -56 18 -45Q25 -25 14 4Z");
  crease(c,"M-6 -13Q13 -21 12 -34");
  // The tucked thumb substitutes for the tip, in line with the folded
  // index. The other index hooks over their meeting point in front.
  finger(c,-10,-15,-32,-44,-48,-27,12,true);
  finger(c,-48,-27,-39,-27,-26,-27,11);
  ellipse(c,-27,-27.4,4.5,3.1,"#ffdfc5");
}
function hook(c:C){
  const d="M-17 -46Q-36 -55 -43 -42Q-48 -33 -49 -16";
  paint(c,d,"",line,14);
  paint(c,d,"","#e99572",12.3);
  paint(c,"M-17 -47Q-37 -55 -43 -43Q-49 -33 -50 -17","",peach,9.5);
  crease(c,"M-47 -37Q-44 -35 -40 -35");
  ellipse(c,-49.5,-17,3.9,4.7,"#ffdfc5",.12);
}
function chain(c:C,fold:number){
  palm(c,"M-4 -12Q26 -34 53 -21L54 17Q28 33 -6 13Z");
  finger(c,11,11,3,28,8,54-13*fold,13);
  crease(c,"M15 -14Q34 -7 26 15 M22 13Q38 10 44 0");
}
function linkedFingers(c:C,i:number,amount:number){
  const y=-18+i*11;
  finger(c,46,y,64,y+(i-1.5)*5,79-amount*14,y+(i-1.5)*11+amount*9,10);
}
function nose(c:C,bend:number){
  finger(c,8,-25,18,-39,29,-48,12);
  for(let i=0;i<4;i++){
    const x=-15+i*9;
    finger(c,x,-34,x-14,-54,x-31+4*i,-68-11*sin(i*.93)+bend*6,8.9);
  }
  palm(c,"M-13 3Q-30 -21 -22 -41L14 -47Q21 -25 13 3Z");
  crease(c,"M-13 -33L-4 -7M-3 -35L4 -10");
}

// Back of the hand. The folded ring finger shows only its knuckle,
// with its tip and the thumb tucked on the far side of the palm.
function puppySign(c:C){
  const skin=gradient(c,-27,-18,25,-71,"#c46a53","#f5a77d","#ffcc9e");
  paint(c,`M-13 5
    Q-14 -10 -20 -23 Q-22 -29 -27 -35
    L-50 -61 C-55 -67 -48 -74 -42 -69
    Q-30 -58 -22 -50 Q-19 -47 -18 -50
    L-23 -60 C-27 -69 -15 -73 -11 -66
    L-5 -55 Q-3 -53 -3 -57
    L-14 -97 C-16 -106 -4 -109 -1 -100
    Q6 -78 10 -61 Q11 -58 13 -62
    Q21 -82 25 -99 C28 -108 40 -104 38 -95
    L30 -62 Q27 -49 26 -39 Q25 -26 18 -13
    Q14 -4 14 5 Q1 10 -13 5Z`,skin,line,1.25);
  paint(c,"M-18 -50L-23 -60Q-24 -66 -19 -67Q-13 -70 -10 -62L-4 -50Q-10 -45 -18 -50",
    gradient(c,-15,-68,-10,-45,"#ffd4a4","#f5a97e","#c76b5100"));
  paint(c,"M-12 -96Q-13 -104 -6 -102M27 -96Q29 -104 35 -100M-49 -64Q-50 -69 -46 -68","","#ffe1bb",1.4);
  for(const [x,y,angle] of [[-7.5,-98,-.28],[31.5,-97,.25],[-45.5,-64.5,-.72]]){
    ellipse(c,x,y,3.95,4.8,"#de886c",angle);
    ellipse(c,x,y-.6,3.55,4.35,"#ffe0c4",angle);
  }
  crease(c,"M-38 -50q2 -3 5 -4M-20 -58q3 -3 7 -3M-7 -76q4 -3 8 -2M22 -77q4 -1 8 2");
  paint(c,"M-16 -44Q-9 -36 -6 -22M-1 -47Q3 -40 3 -28M17 -45Q17 -37 14 -28","","#ba603b5c",1.15);
}

export function drawGesture(c:C,id:Gesture,t:number){
  const size=c.canvas.width;
  if(!size)return;
  c.setTransform(size/320,0,0,size/320,0,0);
  c.lineCap="round";c.lineJoin="round";
  sky(c,t);
  const lift=smooth(t,.14,.96);
  const wave=sin(t*6);
  const join=smooth(t,.8,1.36);
  const breath=1.5*sin(t*2.4);
  const puppy=id==="puppy";
  const turn=id==="nose"?1:puppy?-.82:id==="letter"?-.67:id==="beckon"||id==="pinch"?-.57:0;
  const x=160+35*turn*lift;
  const y=100+breath+(puppy?30:id==="antlers"?11*lift:0);
  const tilt=lift*(puppy?-.12+.06*sin(t*3):(id==="heart"?.1:-.035)+.04*sin(t*3));
  const blink=(t>1.56&&t<1.71)||(t>3.09&&t<3.24)||(id==="heart"&&t>2.94);
  const reach=smooth(t,.04,.88);
  const upper: Array<()=>void>=[],lower:Array<()=>void>=[],hands:Array<()=>void>=[];
  // Hand paths are in wrist space. Shoulder, elbow and wrist share the
  // same eased pose, even when the fingers pass in front of the other hand.
  function arm(side:number,ex:number,ey:number,wx:number,wy:number,draw:()=>void,
      options:{angle?:number;scale?:number;mirror?:boolean;rise?:number}={}){
    const u=options.rise??lift;
    const elbowX=mix(x+side*79,ex,reach);
    const elbowY=mix(y+180,ey,reach);
    const wristX=mix(x+side*63,wx,u);
    const wristY=mix(412,wy,u);
    const scale=(options.scale??1)*(.76+.24*u);
    upper.push(()=>sleeve(c,x+side*64,y+91,elbowX,elbowY,23,20));
    lower.push(()=>sleeve(c,elbowX,elbowY,wristX,wristY,22,20,true));
    const atWrist=(render:()=>void)=>()=>{
      c.save();c.translate(wristX,wristY);
      c.rotate((1-u)*side*.39+(options.angle??0)*u);
      c.scale(options.mirror?-scale:scale,scale);render();c.restore();
    };
    hands.push(atWrist(()=>{wrist(c);draw()}));
    return atWrist;
  }
  const rest=()=>arm(-1,x-80,272,x-48,407,()=>{});
  let overlay:(()=>void)|undefined;
  switch(id){
    case "puppy":{
      rest();
      const sway=sin(PI*smooth(t,1,2.35))-sin(PI*smooth(t,2.35,3.65));
      arm(1,209,309,236+2*sway,235+breath,()=>puppySign(c),
        {scale:1.22+.05*join,angle:-.015+.065*sway});
      break;
    }
    case "heart":{
      rest();
      const pulse=sin(PI*smooth(t,1,1.57))+sin(PI*smooth(t,2.14,2.66));
      arm(1,226,301,166,259-pulse*4,()=>heart(c,join),{scale:.94+.08*pulse,angle:.06*wave});
      overlay=()=>{
        const a=smooth(t,1.08,1.48);
        c.save();c.translate(171+5*wave,169-a*8);c.scale(a*(1+.15*pulse),a*(1+.15*pulse));
        c.shadowColor="#ff477a";c.shadowBlur=12;
        paint(c,"M0 10C-22 -3 -7 -15 0 -6C7 -15 22 -3 0 10Z","#ff7f9f","#ffdfc7",1.25);
        c.restore();
        if(a>.5)star(c,188,150+wave,4,"#fff5cb");
      };break;
    }
    case "beckon":{
      rest();
      const bend=.13+.84*(1-cos((t-.92)*PI*3))*.5;
      arm(1,217,298,205,222+breath,()=>beckon(c,bend),{scale:1+.08*smooth(t,1.8,3),angle:-.04});break;
    }
    case "antlers":{
      for(const s of [-1,1]){
        const wag=s*wave;
        arm(s,160+s*130,200,160+s*79,139+wag*5,()=>spread(c,wag),
          {scale:.86+wag*.055,angle:s*.08+.12*wave,mirror:s>0});
      }break;
    }
    case "letter":{
      const cross=smooth(t,.87,1.55);
      const apexX=190,apexY=163+breath;
      const bar=arm(-1,55,270,apexX-87-25*(1-cross),apexY+63+37*(1-cross),()=>point(c),{angle:-.22*(1-cross)});
      arm(1,273,113,apexX+12,apexY-37,()=>letterTop(c));
      // Keep the curled fingers behind the legs of the A. Only the
      // horizontal index crosses in front of them.
      const crossbar=bar(()=>finger(c,37,-18,77,-18,114,-18,11));
      overlay=()=>{
        crossbar();
        c.save();c.translate(apexX,apexY);traceA(c,t);c.restore();
      };
      break;
    }
    case "nose":{
      const sway=3*sin(t*4);
      arm(-1,40,246,76-15*(1-join),132+sway,()=>spread(c,wave,.74),{angle:.045*wave});
      arm(1,244,257,165,170+sway,()=>nose(c,wave),{angle:.03*wave});break;
    }
    case "linked":{
      const push=sin(PI*smooth(t,1.15,3.9));
      const scale=.94+.13*push;
      const space=64*scale+21*(1-join);
      const interlace=[-1,1].map(s=>arm(s,160+145*s,183,160+s*space,198+breath-5*push,()=>chain(c,1-join),
        {mirror:s>0,scale,angle:s*(1-join)*.46}));
      // Alternate the front finger of each pair at the centre seam.
      overlay=()=>{
        for(let i=0;i<4;i++)for(let j=0;j<2;j++){
          const side=(j+i)%2;
          interlace[side](()=>linkedFingers(c,i,side?join:0))();
        }
      };break;
    }
    case "pinch":{
      const pull=smooth(t,1.62,2.12)-smooth(t,2.77,3.27)+smooth(t,3.76,4.3);
      const fold=smooth(t,1.07,1.42);
      const Y=225+breath;
      const over=arm(1,235+20*pull,283,194+35*pull+22*(1-join),Y-9*pull-29*(1-join),()=>loop(c,pull));
      arm(-1,40,272,83-6*pull,Y,()=>across(c,fold));
      overlay=over(()=>hook(c));break;
    }
  }
  upper.forEach(draw=>draw());
  portrait(c,x,y,tilt,blink,id==="nose"?-.22:.02,puppy?t:undefined);
  lower.forEach(draw=>draw());
  hands.forEach(draw=>draw());
  overlay?.();
  const rim=c.createRadialGradient(160,160,118,160,160,161);
  rim.addColorStop(0,"#0c0c2900");rim.addColorStop(1,"#070d399c");
  c.fillStyle=rim;c.fillRect(0,0,320,320);
}
