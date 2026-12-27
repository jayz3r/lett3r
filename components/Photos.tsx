import { useRef, useState, type PointerEvent, type KeyboardEvent } from "react";
import { useInView } from "framer-motion";
import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import { letter, photos } from "@/data/letter";

const length = photos.length;
const wrap = (n: number) => (n + length) % length;
const num = (n: number) => String(n).padStart(2,"0");

function Print({index}: { index: number }) {
  const image = photos[index];
  return (
    <span className={"print " + (image.shape || "portrait")}>
      <img alt={image.alt} src={image.src} loading="lazy" draggable={false} />
    </span>
  );
}



export function Photos() {
  const [index,setIndex]=useState(0);
  const album = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const active=useInView(album,{once:true, amount:0.2});
  const start=useRef<{x:number;y:number} | null>(null);
  const swipe=useRef(false);
  function shift(delta:number) { setIndex(n=>wrap(n+delta)); }
  function key(event:KeyboardEvent) {
    if (event.key==="ArrowLeft") { event.preventDefault();shift(-1); }
    if (event.key==="ArrowRight") { event.preventDefault();shift(1); }
  }
  function down(e:PointerEvent) {
    swipe.current=false;
    if (!e.isPrimary) return;
    start.current={x:e.clientX,y:e.clientY};
    if (e.target instanceof Element) e.target.setPointerCapture(e.pointerId);
  }
  function up(e:PointerEvent) {
    if(!start.current || !e.isPrimary) return;
    const dx=e.clientX-start.current.x, dy=e.clientY-start.current.y;
    start.current=null;
    if(Math.abs(dx)>32 && Math.abs(dx)>Math.abs(dy)){
      swipe.current=true;
      shift(dx<0 ? 1:-1);
    }
  }
  const gestures={onPointerDown:down,onPointerUp:up,onPointerCancel:()=>{start.current=null;}};
  const controls=(
    <div className="album-nav">
      <button type="button" aria-label="Предыдущее фото" onClick={()=>shift(-1)}><ChevronLeft/></button>
      <span aria-live="polite" aria-atomic="true">{num(index+1)} <i>/</i> {num(length)}</span>
      <button type="button" aria-label="Следующее фото" onClick={()=>shift(1)}><ChevronRight/></button>
    </div>
  );
  return (
    <section className="photos relative text-center" aria-labelledby="album-heading" onKeyDown={key}>
      <h2 id="album-heading">{letter.photosTitle[0]} <em>{letter.photosTitle[1]}</em></h2>
      <div className="fan" data-active={active} ref={album} {...gestures}>
        {[-3,-2,-1,0,1,2,3].map(pos=>{
          const n=wrap(index+pos);
          return (
            <button type="button" key={n} data-pos={pos}
              style={{zIndex:10-Math.abs(pos)}} className="polaroid"
              aria-label={(pos ? "Выбрать фото " : "Увеличить фото ") + photos[n].name}
              tabIndex={pos ? -1:0} aria-hidden={!!pos}
              onClick={e=>{
                if(swipe.current && e.detail) {swipe.current=false;return;}
                if (pos) setIndex(n);
                else dialog.current?.showModal();
              }}>
              <Print index={n}/>
              <span className="print-name">{photos[n].name}</span>
              {!pos && <Maximize2 aria-hidden size={16}/>}
            </button>
          );
        })}
      </div>
      {controls}

      <dialog className="viewer" ref={dialog} aria-label="Наши фотографии" onClose={()=>album.current?.querySelector<HTMLButtonElement>('[data-pos="0"]')?.focus({preventScroll:true})}>
        <div className="viewer-inner" onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close()}}>
          <button className="close-dialog" type="button" aria-label="Закрыть фото" onClick={()=>dialog.current?.close()}><X/></button>
          <figure {...gestures}>
            <Print key={index} index={index}/>
            <figcaption>{photos[index].name}</figcaption>
          </figure>
          {controls}
        </div>
      </dialog>
    </section>
  );
}
