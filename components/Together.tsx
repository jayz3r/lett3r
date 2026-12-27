import { memo, useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import { Pause, Play, RotateCcw } from "lucide-react";
import { letter } from "@/data/letter";
import { drawDance, duration } from "./dance";
import { useMusic } from "./MusicToggle";

const Flurry=memo(function Flurry(){
  return <div className="flurry" aria-hidden>{Array.from({length:78},(_,i)=>
    <i key={i} style={{left:(i*57.83%108)+"%",width:(1+i%4)+"px",aspectRatio:"1",
      opacity:.25+i%7*.09,animationDelay:(-(i*5.64)%18)+"s",animationDuration:(6+i%10)+"s"}}/>)}</div>
});

function Snowman(){
  const canvas=useRef<HTMLCanvasElement>(null);
  const {dance,pause}=useMusic();
  const [state,setState]=useState<"waiting"|"playing"|"paused"|"ended">("waiting");
  const [caption,setCaption]=useState("");
  const [failed,setFailed]=useState(false);
  const visible=useInView(canvas,{amount:.16});
  const reduce=useReducedMotion();
  const playing=state==="playing";

  useEffect(()=>{
    const audio=dance.current!;
    const el=canvas.current!;
    const ctx=el.getContext("2d")!;
    let frame=0;
    let started=false;
    let sized=false;
    let lastCaption="";
    const lines=letter.together.captions;
    function paint(){
      // Audio time stays authoritative even when a phone skips a frame.
      const t=audio.ended?duration:Math.min(audio.currentTime,duration);
      drawDance(ctx,t);
      let line="";
      if(started && !audio.ended){
        for(const cue of lines) if(t>=cue.at)line=cue.text;
      }
      if(lastCaption!==line){lastCaption=line;setCaption(line)}
    }
    function resize(){
      const {clientWidth,clientHeight}=el;
      const ratio=Math.min(2,window.devicePixelRatio,1800/Math.max(clientWidth,1));
      const width=Math.round(clientWidth*ratio),height=Math.round(clientHeight*ratio);
      if(sized && el.width===width && el.height===height)return;
      sized=true;
      el.width=width;el.height=height;
      paint();
    }
    function update(){
      paint();
      if(!audio.paused)frame=requestAnimationFrame(update);
    }
    function start(){
      started=true;
      setState("playing");
      cancelAnimationFrame(frame);
      update();
    }
    function stop(){
      cancelAnimationFrame(frame);
      setState(audio.ended?"ended":"paused");
      paint();
    }
    const observer=new ResizeObserver(resize);observer.observe(el);
    resize();
    audio.addEventListener("play",start);
    audio.addEventListener("pause",stop);
    audio.addEventListener("ended",stop);
    return ()=>{
      audio.removeEventListener("play",start);
      audio.removeEventListener("pause",stop);
      audio.removeEventListener("ended",stop);
      cancelAnimationFrame(frame);
      observer.disconnect();
      audio.pause();
      audio.currentTime=0;
    };
  },[dance]);
  useEffect(()=>{
    if(!visible) dance.current?.pause();
  },[visible,dance]);

  async function toggleDance(){
    const track=dance.current!;
    if(!track.paused){track.pause();return}
    pause();
    setFailed(false);
    const el=canvas.current!;
    const bounds=el.getBoundingClientRect();
    if(bounds.top<0 || bounds.bottom>innerHeight)
      el.scrollIntoView({block:"center",behavior:reduce?"instant":"smooth"});
    if(track.error)track.load();
    if(track.ended || state==="ended")track.currentTime=0;
    track.volume=.48;
    try {await track.play()}
    catch(e){if(!(e instanceof DOMException && e.name==="AbortError"))setFailed(true)}
  }
  const label=playing?"Пауза":state==="ended"?"Покружимся ещё раз":state==="waiting"?"Станцевать Snowman":"Продолжить танец";
  return <>
    <div className="moment">
      <div className="rink">
        <canvas ref={canvas} role="img" aria-label="Танец Snowman. Мы берёмся за руки, я поднимаю Азему и кружу её в свете гирлянд."/>
        <Flurry/>
        <div className="dance-words" lang="en" aria-hidden="true">
          {state==="waiting" || state==="ended" ? <small>Sia · Snowman</small> : <span key={caption}>{caption}</span>}
        </div>
      </div>
    </div>
    <button className="again watch" aria-label={playing?"Приостановить танец":label}
      onClick={toggleDance}>
      {playing?<Pause size={16}/>:state==="ended"?<RotateCcw size={16}/>:<Play size={16}/>}
      {label}
    </button>
    {failed && <p role="status">Не удалось включить Snowman. Попробуй ещё раз.</p>}
  </>;
}

export function Together(){
  const {bench,title,note}=letter.together;
  return <section className="together" aria-label="Мы вдвоём">
    <figure className="moment">
      <div role="img" aria-label="Мы с Аземой держимся за руки на скамейке и смотрим на огни в долине" className="bench"><Flurry/></div>
      <figcaption>{bench}</figcaption>
    </figure>
    <section className="trends" aria-labelledby="trends">
      <h2 id="trends">{title[0]} <em>{title[1]}</em></h2>
      <p>{note}</p>
      <Snowman/>
    </section>
  </section>;
}
