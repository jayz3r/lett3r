import { useEffect, useRef, useState } from "react";
import { Play, X } from "lucide-react";
import { letter } from "@/data/letter";
import { useMusic } from "./MusicToggle";

const pictures = {
  dare: {src:"/memories/dare.webp",alt:"Азема за столом с телефоном в руках",width:1200,height:1600},
  yours: {src:"/memories/yours.webp",alt:"Ты целуешь меня в щёку",width:1600,height:1200},
  mine: {src:"/memories/mine.webp",alt:"Я целую тебя в щёку",width:1600,height:1203}
};

function Snapshot({name,caption}:{name:keyof typeof pictures;caption:string}) {
  const dialog=useRef<HTMLDialogElement>(null);
  const photo=pictures[name];
  return <figure className="keepsake">
    <button className="see-print" type="button" onClick={()=>dialog.current?.showModal()}
      aria-label={"Увеличить фото. "+photo.alt}>
      <img {...photo} loading="lazy" decoding="async"/>
    </button>
    <figcaption>{caption}</figcaption>
    <dialog ref={dialog} className="viewer keepsake-full" aria-label={photo.alt}>
      <button type="button" className="close-dialog" aria-label="Закрыть фото" onClick={()=>dialog.current?.close()}><X/></button>
      <div className="viewer-inner" onClick={e=>{if(e.currentTarget===e.target)dialog.current?.close()}}>
        <img {...photo} loading="lazy"/>
        <p>{caption}</p>
      </div>
    </dialog>
  </figure>;
}

function Clip() {
  const video=useRef<HTMLVideoElement>(null);
  const [started,setStarted]=useState(false);
  const [failed,setFailed]=useState(false);
  const {track,dance}=useMusic();
  useEffect(()=>{
    const clip=video.current!;
    const songs=[track.current,dance.current];
    const stop=()=>clip.pause();
    const observer=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting)stop();
    });
    observer.observe(clip);
    songs.forEach(song=>song?.addEventListener("play",stop));
    return ()=>{
      observer.disconnect();
      songs.forEach(song=>song?.removeEventListener("play",stop));
      stop();
    };
  },[dance,track]);
  return <figure className="keepsake">
    <div className="tiny-film">
      <video ref={video} src="/memories/luv.mp4" poster="/memories/still.webp"
        aria-label="Наше видео. Самое начало симпатии" width="960" height="1280"
        playsInline loop preload="none" controls={started}
        onPlay={()=>{track.current?.pause();dance.current?.pause();setStarted(true)}}
        onError={()=>setFailed(true)}/>
      {!started && <button type="button" aria-label="Посмотреть наше видео" onClick={()=>{
        setFailed(false);
        video.current?.play().catch(()=>setFailed(true));
      }}><Play size={23} fill="currentColor" aria-hidden/></button>}
    </div>
    <figcaption>{letter.memories.clip}</figcaption>
    {failed && <small role="status">Не удалось запустить видео. Попробуй ещё раз.</small>}
  </figure>;
}

function Thread(){
  return <svg className="thread" viewBox="0 0 156 72" aria-hidden fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
    <path d="M3 49C27 48 49 15 71 40S109 42 100 22C93 9 75 20 79 37C79 5 48 14 58 34C71 60 103 25 151 39"/>
  </svg>;
}

export function Beginning(){
  return <section className="keepsakes beginning-pair" aria-labelledby="our-start">
    <h2 id="our-start">С чего всё <em>началось</em></h2>
    <div className="print-pair">
      <Snapshot name="dare" caption={letter.memories.dare}/>
      <Thread/>
      <Clip/>
    </div>
  </section>;
}

export function Kisses(){
  return <section className="keepsakes kiss-pair" aria-label="Два поцелуя">
    <p>{letter.memories.pair}</p>
    <div className="print-pair">
      <Snapshot name="yours" caption="Ты меня"/>
      <Thread/>
      <Snapshot name="mine" caption="А я тебя"/>
    </div>
  </section>;
}
