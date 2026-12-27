import { useEffect, useState, useRef, type TouchEvent } from "react";
import { useReducedMotion } from "framer-motion";
import { ExternalLink, Pause, Play, BookOpen } from "lucide-react";
import { letter, photos } from "@/data/letter";
import { useMusic } from "./MusicToggle";

function Song() {
  const {song}=letter;
  const {playing,error,toggle,pause}=useMusic();
  return (
    <div className="song">
      <p>{song.note}</p>
      <div className="record-row">
        <button className="record-link" type="button" onClick={toggle} aria-pressed={playing}
          aria-label={playing ? "Приостановить нашу песню" : "Слушать нашу песню Reflections"}>
          <span aria-hidden className="record-cover">
            <span className="vinyl"><i>А+А</i></span>
            <span className="record-key">
              {playing ? <Pause size={14} fill="currentColor"/> : <Play size={14} fill="currentColor"/>}
            </span>
          </span>
          <span className="track">
            <span>{song.title}</span><span aria-hidden>{song.title}</span>
            <small>{song.artist}</small>
          </span>
        </button>
        <a className="service" href={song.url} target="_blank" rel="noopener noreferrer" onClick={pause}
          aria-label="Открыть Reflections группы The Neighbourhood в Spotify">
          Spotify <ExternalLink aria-hidden size={14}/>
        </a>
      </div>
      {error && <small role="status">Не удалось включить песню. Нажми на пластинку ещё раз.</small>}
    </div>
  );
}

const pages = letter.song.spreads;
const chorusStart = pages[0].at - .5;
const chorusEnd = 73.4;
const mirror = photos.find(photo=>photo.name==="Наше отражение") ?? photos[3];

function Half({n, right=false}:{n:number;right?:boolean}) {
  const page=pages[n];
  return <span className={"leaf " + (right?"recto":"verso")} data-design={n}>
    {right ? n===4 ?
      <span className="memory-heart"><img draggable={false} src={mirror.src} alt=""/></span>
      : <span className="paper-sparkles"><i>✦</i><i>✧</i><i>✦</i></span>
      : <span lang="en" className="ink">{page.lines.map((line,i)=><span key={i}>{line}</span>)}</span>}
  </span>;
}

type Spread={now:number; before?:number; forward?:boolean};

export function Songbook() {
  const [spread,setSpread]=useState<Spread>({now:0});
  const [follow,setFollow]=useState(true);
  const [inChorus,setChorus]=useState(false);
  const {track,playing,playFrom,pause,error,preparing}=useMusic();
  const reduce=useReducedMotion();
  const bookRef=useRef<HTMLDivElement>(null);
  const touch=useRef<[number,number]|null>(null);
  const swiped=useRef(false);
  const {now,before,forward}=spread;
  function turn(n:number,forward?:boolean) {
    setSpread(old=>old.now===n ? old : reduce ? {now:n} :
      {now:n,before:old.now,forward:forward??n>old.now});
  }
  function step(delta:number) {
    setFollow(false);
    turn((now+delta+pages.length)%pages.length,delta>0);
  }
  function swipe(e:TouchEvent) {
    if(!touch.current)return;
    const [x,y]=touch.current;
    touch.current=null;
    const dx=e.changedTouches[0].clientX-x;
    if(Math.abs(dx)>27 && Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-y)){
      swiped.current=true;
      step(dx<0?1:-1);
    }
  }
  useEffect(()=>{
    const audio=track.current;
    if(!audio)return;
    function tick(){
      const t=audio!.currentTime;
      const active=t>=chorusStart-.15 && t<chorusEnd;
      setChorus(active);
      if(!active || !follow || !playing)return;
      let target=0;
      pages.forEach(({at},i)=>{ if(t>=at)target=i; });
      turn(target);
    }
    tick();
    audio.addEventListener("timeupdate",tick);
    return ()=>audio.removeEventListener("timeupdate",tick);
  },[follow,playing,track,reduce]);

  const syncing=follow && inChorus && playing && !error;
  function chorus(){
    if(syncing) {pause();return;}
    if(follow && inChorus && !playing && !error) {
      playFrom(track.current?.currentTime??chorusStart);return;
    }
    setFollow(true);turn(0,false);playFrom(chorusStart);
    const book=bookRef.current;
    const rect=book?.getBoundingClientRect();
    if(rect && (rect.top<0 || rect.bottom>innerHeight)){
      book?.scrollIntoView({block:"center",behavior:reduce?"instant":"smooth"});
    }
  }
  return (
    <section className="songbook" aria-label="Музыкальная открытка Reflections"
      onKeyDown={e=>{
        if(e.key==="ArrowRight" || e.key==="ArrowLeft"){
          e.preventDefault();step(e.key==="ArrowRight"?1:-1);
        }
      }}>
      <Song/>
      <div className="binding" ref={bookRef}>
        <div className="spread" aria-hidden>
          <Half n={before!==undefined&&forward?before:now}/>
          <Half n={before!==undefined&&!forward?before:now} right/>
          {before!==undefined && <span key={now} className={"flipping "+(forward?"ahead":"back")}
            onAnimationEnd={e=>{if(e.target===e.currentTarget)setSpread(old=>old.now===now ? {now}:old)}}>
            <span className="front"><Half n={before} right={forward}/></span>
            <span className="reverse"><Half n={now} right={!forward}/></span>
          </span>}
        </div>
        <div className="leaves" onTouchStart={e=>{
          swiped.current=false;
          touch.current=e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY]:null;
        }} onTouchEnd={swipe} onMouseDown={()=>swiped.current=false}>
          {[-1,1].map(d=><button key={d} aria-label={d<0?"Предыдущий разворот":"Следующий разворот"}
            onClick={e=>{if(!e.detail||!swiped.current)step(d);swiped.current=false}}/>)}
        </div>
      </div>
      <div className="sr-only" aria-live="polite">{pages[now].art}. <span lang="en">{pages[now].lines.join(" ")}</span></div>
      <div className="page-tabs">
        {pages.map((p,i)=><button key={i} aria-label={"Разворот "+(i+1)+". "+p.art}
           aria-current={now===i?"page":undefined} onClick={()=>{setFollow(false);turn(i)}}><i/></button>)}
      </div>
      <button className="again watch" onClick={chorus} disabled={preparing && !syncing}>
        {syncing?<Pause size={16}/>:<BookOpen size={17}/>}
        {syncing?"Пауза":preparing?"Загружаю припев…":follow&&inChorus&&!error?"Продолжить":"Листать под припев"}
      </button>
      <p className="turn-hint">Или листай сама, касаясь страниц</p>
    </section>
  );
}
