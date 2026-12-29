import {useEffect, useRef, useState} from "react";
import {useReducedMotion} from "framer-motion";
import {RotateCcw, Sparkles} from "lucide-react";
import {drawGesture, gestures} from "./gestures";

function Portrait({index, take}: {index:number; take:number}) {
  const ref=useRef<HTMLCanvasElement>(null);
  const reduced=useReducedMotion();
  useEffect(()=>{
    const canvas=ref.current!;
    const c=canvas.getContext("2d")!;
    const gesture=gestures[index];
    let frame=0, time=0, last=0;
    function paint() {
      drawGesture(c,gesture.id,time);
    }
    function resize() {
      canvas.width=canvas.height=Math.min(1100,Math.ceil(canvas.clientWidth*Math.min(3,devicePixelRatio)));
      paint();
    }
    function run(ms:number) {
      if (!last) last=ms;
      // Keep slow frames from skipping an entire hand movement.
      if(ms-last>=24){
        time=Math.min(gesture.seconds,time+Math.min(90,ms-last)/1000);
        last=ms;
        paint();
      }
      if(time<gesture.seconds)frame=requestAnimationFrame(run);
    }
    if (reduced) time=gesture.still;
    resize();
    const observer=new ResizeObserver(resize);
    observer.observe(canvas);
    if(!reduced)frame=requestAnimationFrame(run);
    return ()=>{cancelAnimationFrame(frame);observer.disconnect()};
  },[index,take,reduced]);
  return <canvas ref={ref} aria-hidden/>;
}

function Eight(){
  return <svg aria-hidden viewBox="0 0 200 200" className="eight">
    <defs>
      <linearGradient id="indigo-die" x1="0" y1="0" x2=".3" y2="1">
        <stop stopColor="#729bff"/><stop offset=".28" stopColor="#385ded"/>
        <stop offset="1" stopColor="#13117d"/>
      </linearGradient>
    </defs>
    <path d="M26 59 Q22 51 32 51 H168 Q178 51 174 59 L106 174 Q100 183 94 174Z" fill="url(#indigo-die)" stroke="#a6e9ff" strokeWidth="1.3"/>
    <path d="M28 54 H172 L159 61 H41Z" fill="#e1e6ff" opacity=".45"/>
    <path d="M27 56 L42 62 100 162 100 176Z" fill="#96d5ff" opacity=".25"/>
    <path d="M171 56 L159 62 100 162 100 176Z" fill="#010c60" opacity=".52"/>
    <path d="M42 62H158L100 162Z" stroke="#bcffff" opacity=".5" fill="none"/>
    <text x="100" y="120" fontSize="74" fontFamily="var(--display)" fill="#fff9df" textAnchor="middle">8</text>
    <g fill="#fdf8d9">{[[66,78],[134,78],[100,138]].map(([x,y])=>
      <path key={x} transform={"translate("+x+" "+y+")"} d="M0 -6Q.7 -.5 4 0 Q.7 .5 0 6 Q-.7 .5 -4 0 Q-.7 -.5 0 -6"/>)}</g>
  </svg>;
}

export function MagicBall(){
  const [index,setIndex]=useState(-1);
  const [seen,setSeen]=useState<number[]>([]);
  const [take,setTake]=useState(0);
  const ball=useRef<HTMLButtonElement>(null);
  const reduce=useReducedMotion();
  const active=index>=0;
  function show(i:number,reset=false){
    setSeen(old=>reset?[i]:old.includes(i)?old:[...old,i]);
    setIndex(i);
    setTake(n=>n+1);
    const el=ball.current;
    if(!el)return;
    const rect=el.getBoundingClientRect();
    if(rect.top<0 || rect.bottom>innerHeight)
      el.scrollIntoView({block:"center",behavior:reduce?"instant":"smooth"});
    if(!reduce){
      el.getAnimations().forEach(a=>a.cancel());
      el.animate([0,-6,5,-3,1,0].map(deg=>({
        transform:"translateX("+deg+"px) rotate("+deg+"deg)"
      })),{duration:490,easing:"ease-out"});
    }
  }
  function shake(){
    const reset=seen.length===gestures.length;
    const choices=gestures.map((_,i)=>i).filter(i=>reset?i!==index:!seen.includes(i));
    show(choices[Math.floor(Math.random()*choices.length)],reset);
  }
  return <section className="magic" aria-labelledby="our-code">
    <h2 id="our-code">Наш <em>тайный язык</em></h2>
    <p>Я научил волшебный шар нашим жестам. Узнаёшь?</p>
    <div className="orbit" data-open={active}>
      <div aria-hidden className="star-trail">
        {[[-63,8,18],[-52,-28,10],[50,-20,22],[63,4,9],[-47,34,12],[52,28,14],[38,-43,9],[-36,-45,15]].map(([x,y,s],i)=>
          <i key={i} style={{left:50+x+"%",top:50+y+"%",fontSize:s+"px",animationDelay:-i*.49+"s"}}>✦</i>)}
      </div>
      <button className="crystal" ref={ball} type="button" aria-label={active?"Показать другой жест":"Заглянуть в шар"} onClick={shake}>
        <span className="glass">
          <span className="vision">
            {active?<Portrait index={index} take={take}/>:<Eight/>}
            {active && <span key={take} className="stardust"/>}
          </span>
        </span>
      </button>
    </div>
    <div role="status" className="sr-only">{active?gestures[index].label:""}</div>
    <div className="constellation-keys" role="group" aria-label={"Наши жесты, всего "+gestures.length}>
      {gestures.map((g,i)=><button key={g.id} type="button"
        data-lit={seen.includes(i)} aria-label={"Жест "+(i+1)+(seen.includes(i)?". "+g.label:"")}
        aria-pressed={index===i} onClick={()=>show(i)}>
          <span aria-hidden>✦</span>
      </button>)}
    </div>
    <div className="magic-actions">
      <button type="button" className="again" onClick={shake}>
        <Sparkles aria-hidden size={17}/>{active?"Ещё один жест":"Встряхнуть шар"}
      </button>
      {active && <button type="button" className="again" aria-label="Повторить жест" title="Повторить жест" onClick={()=>show(index)}>
        <RotateCcw aria-hidden size={17}/>
      </button>}
    </div>
  </section>;
}
