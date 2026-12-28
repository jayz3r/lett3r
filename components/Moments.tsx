import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import {
  BookHeart, BookOpen, Camera, Film, Flower2, Heart, Images, Mail, MoonStar,
  Orbit, Snowflake, Sparkles, Stars, Sunset, TreePine, X, type LucideIcon
} from "lucide-react";

type Moment = { target:string; title:string; icon:LucideIcon };
const moments:Moment[] = [
  {target:"#beginning",title:"Роза",icon:Flower2},
  {target:"#letter",title:"Письмо",icon:Mail},
  {target:".beginning-pair",title:"На слабо",icon:Camera},
  {target:".tiny-film",title:"Наше видео",icon:Film},
  {target:".photos",title:"Фотоальбом",icon:Images},
  {target:".kiss-pair",title:"Поцелуи",icon:Heart},
  {target:".songbook",title:"Reflections",icon:BookOpen},
  {target:".together > figure",title:"На скамейке",icon:Sunset},
  {target:".trends",title:"Snowman",icon:Snowflake},
  {target:".magic",title:"Наши жесты",icon:Orbit},
  {target:".wishes",title:"Пожелания",icon:Stars},
  {target:".meadow",title:"Светлячки",icon:Sparkles},
  {target:".garden",title:"Зимний сад",icon:TreePine},
  {target:".ending",title:"Финал",icon:MoonStar},
];
const key="azema.favorite.v1";

function useEntrances(){
  useEffect(()=>{
    const motion=matchMedia("(prefers-reduced-motion: reduce)");
    if(motion.matches || !window.IntersectionObserver)return;
    const observer=new IntersectionObserver(entries=>{
      for(const {target,isIntersecting} of entries){
        if(!isIntersecting)continue;
        observer.unobserve(target);
        if(!motion.matches)target.animate([
          {opacity:.32,translate:"0 16px"},
          {opacity:1,translate:"0 0"}
        ],{duration:670,easing:"cubic-bezier(.2,.7,.22,1)"});
      }
    },{rootMargin:"0px 0px -4% 0px"});
    document.querySelectorAll(
      "#inside .keepsakes, #inside .photos, #inside .songbook, .together > figure, .trends, .magic, .wishes, .last-page"
    ).forEach(node=>observer.observe(node));
    return ()=>observer.disconnect();
  },[]);
}

export function Moments({compact}:{compact:boolean}){
  const dialog=useRef<HTMLDialogElement>(null);
  const lastJump=useRef<Moment|null>(null);
  const [current,setCurrent]=useState(moments[1]);
  const [favorite,setFavorite]=useState<Moment>();
  const reduce=useReducedMotion();
  useEntrances();

  function show(){
    let closest=moments[1], distance=Infinity;
    const stacked=matchMedia("(max-width:600px)").matches;
    for(const moment of moments){
      const rect=document.querySelector(moment.target)?.getBoundingClientRect();
      if(!rect)continue;
      const center=innerHeight/2;
      const delta=Math.max(rect.top-center,center-rect.bottom,0);
      // At desktop widths the photo and clip share the same row.
      const preferClip=moment.target===".tiny-film" && (stacked ||
        lastJump.current===moment || document.querySelector<HTMLVideoElement>(".tiny-film video")?.paused===false);
      if(delta<distance || (delta===distance && preferClip)){
        closest=moment;
        distance=delta;
      }
    }
    setCurrent(closest);
    try {
      const saved=localStorage.getItem(key);
      setFavorite(moments.find(item=>item.target===saved));
    } catch { /* The in-memory heart still works in private browsing. */ }
    dialog.current?.showModal();
  }

  function save(moment?:Moment){
    setFavorite(moment);
    try {
      if(moment)localStorage.setItem(key,moment.target);
      else localStorage.removeItem(key);
    } catch { /* Storage may be disabled. */ }
  }

  function jump(moment:Moment){
    dialog.current?.close();
    lastJump.current=moment;
    const node=document.querySelector<HTMLElement>(moment.target);
    if(!node)return;
    node.tabIndex=-1;
    node.focus({preventScroll:true});
    const rect=node.getBoundingClientRect();
    const near=Math.abs(rect.top)<innerHeight*1.5;
    node.scrollIntoView({
      block:rect.height>innerHeight-80?"start":"center",
      behavior:reduce || !near?"instant":"smooth"
    });
  }

  return <>
    <button type="button" className="moment-key" aria-label="Наши моменты" aria-haspopup="dialog"
      hidden={!compact} onClick={show}>
      <BookHeart size={19} aria-hidden/><span>Моменты</span>
    </button>
    <dialog className="moment-menu" ref={dialog} aria-labelledby="moments-title"
      onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close()}}>
      <div className="moment-paper">
        <header>
          <h2 id="moments-title">Наши <em>моменты</em></h2>
          <button aria-label="Закрыть меню" onClick={()=>dialog.current?.close()}><X size={20}/></button>
        </header>
        {favorite && <div className="pinned">
          <button onClick={()=>jump(favorite)}><Heart size={17} fill="currentColor" aria-hidden/>
            <span><small>Любимый момент</small>{favorite.title}</span>
          </button>
          <button aria-label="Убрать из любимых" onClick={()=>save()}><X size={16}/></button>
        </div>}
        <nav aria-label="Разделы письма">
          {moments.map(item=><button key={item.target} aria-current={item===current?"location":undefined}
            onClick={()=>jump(item)}><item.icon size={17} aria-hidden/>{item.title}</button>)}
        </nav>
        <button className="keep-moment" aria-pressed={favorite===current}
          onClick={()=>save(current===favorite?undefined:current)}>
          <Heart size={17} fill={favorite===current?"currentColor":"none"} aria-hidden/>
          {favorite===current?"В любимых":favorite?"Заменить на":"Запомнить"} «{current.title}»
        </button>
      </div>
    </dialog>
  </>;
}
