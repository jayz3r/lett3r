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

function Cover(){
  return <span className="velvet" aria-hidden>
    <svg viewBox="0 0 200 116" fill="none" stroke="currentColor" strokeWidth=".8">
      <circle cx="100" cy="59" r="44" strokeDasharray="1 4"/>
      <ellipse cx="100" cy="59" rx="79" ry="23" transform="rotate(-20 100 59)"/>
      <path fill="currentColor" d="M111 27a34 34 0 1 0 22 40 28 28 0 1 1-22-40Z"/>
      <path fill="currentColor" d="M119 34q1 14 11 15-10 1-11 15-1-14-11-15 10-1 11-15M51 24q1 8 7 9-6 1-7 9-1-8-7-9 6-1 7-9M155 71q1 9 8 10-7 1-8 10-1-9-8-10 7-1 8-10"/>
      {[[28,57],[63,91],[82,14],[141,17],[170,53],[122,98],[103,56],[42,83]].map(([x,y])=>
        <circle key={x} cx={x} cy={y} r="1.3" fill="currentColor"/>)}
    </svg>
    <span lang="en">Reflections</span>
    <small>✧　Аземе　✧</small>
  </span>;
}

export function Songbook() {
  const [cover,setCover]=useState<"closed"|"opening"|"open"|"closing">("closed");
  const opened=cover!=="closed";
  const moving=cover==="opening" || cover==="closing";
  const [spread,setSpread]=useState<Spread>({now:0});
  const [follow,setFollow]=useState(true);
  const [inChorus,setChorus]=useState(false);
  const {track,playing,playFrom,pause,error,preparing}=useMusic();
  const reduce=useReducedMotion();
  const bookRef=useRef<HTMLDivElement>(null);
  const touch=useRef<[number,number]|null>(null);
  const swipedAt=useRef(-Infinity);
  const {now,before,forward}=spread;
  function finishCover(closed:boolean){
    setCover(closed?"closed":"open");
    if(closed)setSpread({now:0});
    requestAnimationFrame(()=>bookRef.current?.querySelector<HTMLButtonElement>(
      closed ? ".book-cover" : ".leaves button:last-child"
    )?.focus({preventScroll:true}));
  }
  useEffect(()=>{
    if(!reduce)return;
    if(moving)finishCover(cover==="closing");
    setSpread(old=>({now:old.now}));
  },[reduce]);
  function toggleCover(){
    if(moving)return;
    if(opened && syncing)pause();
    setSpread({now:opened && !reduce ? now : 0});
    setFollow(true);
    setChorus(false);
    if(!reduce)setCover(opened?"closing":"opening");
    else finishCover(opened);
  }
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
      swipedAt.current=performance.now();
      step(dx<0?1:-1);
    }
  }
  useEffect(()=>{
    const audio=track.current;
    if(cover!=="open" || !audio)return;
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
  },[cover,follow,playing,track,reduce]);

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
        if(cover!=="open")return;
        if(e.key==="ArrowRight" || e.key==="ArrowLeft"){
          e.preventDefault();step(e.key==="ArrowRight"?1:-1);
        }
      }}>
      <Song/>
      <div className="binding" ref={bookRef} data-open={opened} data-cover={cover}>
        {!opened ? <button className="book-cover" aria-label="Открыть открытку Reflections"
          type="button" onClick={toggleCover}>
          <Cover/>
          <span className="again open-label"><BookOpen size={17}/>Открыть открытку</span>
        </button> : <>
        <div className="spread" aria-hidden>
          <Half n={before!==undefined&&forward?before:now}/>
          <Half n={before!==undefined&&!forward?before:now} right/>
          {moving && <span className="flipping ahead cover-turn" onAnimationEnd={e=>{
            if(e.currentTarget===e.target)finishCover(cover==="closing");
          }}>
            <span className="front"><Cover/></span>
            <span className="reverse"><Half n={now}/></span>
          </span>}
          {before!==undefined && <span key={"shade"+now} className={"page-shade "+(forward?"ahead":"back")}/>}
          {before!==undefined && <span key={now} className={"flipping "+(forward?"ahead":"back")}
            onAnimationEnd={e=>{if(e.target===e.currentTarget)setSpread(old=>old.now===now ? {now}:old)}}>
            <span className="front"><Half n={before} right={forward}/></span>
            <span className="reverse"><Half n={now} right={!forward}/></span>
          </span>}
        </div>
        <div className="leaves" inert={moving} onTouchStart={e=>{
          swipedAt.current=-Infinity;
          touch.current=e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY]:null;
        }} onTouchEnd={swipe} onTouchCancel={()=>touch.current=null}>
          {[-1,1].map(d=><button key={d} aria-label={d<0?"Предыдущий разворот":"Следующий разворот"}
            onClick={e=>{if(!e.detail || performance.now()-swipedAt.current>450)step(d)}}/>)}
        </div>
        </>}
      </div>
      {opened && <div className="book-options" inert={moving}>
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
      <button type="button" className="shut-book" onClick={toggleCover}>Закрыть открытку</button>
      </div>}
    </section>
  );
}
