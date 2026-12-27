import { useEffect, useRef, useState } from "react";
import { Maximize2, RotateCcw, X, ZoomIn, ZoomOut } from "lucide-react";
import { animateRose } from "./rose";

function Bloom({large=false}:{large?:boolean}) {
  const target=useRef<HTMLSpanElement>(null);
  const direction=useRef(0), replay=useRef(0);
  const last=useRef<{x:number;y:number}|null>(null);
  const tilt=useRef(.58);
  const [zoom,setZoom]=useState(false);
  useEffect(()=>animateRose(target.current!,direction,replay,tilt),[]);
  function turn(delta:number) {
    direction.current+=delta;
    target.current?.dispatchEvent(new Event("rotate"));
  }
  return (
    <>
      <span className="bloom" data-zoom={zoom} ref={target} aria-hidden={!large} role={large ? "img" : undefined}
        aria-label={large ? "Объёмный цветок из букв имени Аземы" : undefined}
        tabIndex={large?0:undefined}
        onPointerDown={event=>{if(large){last.current={x:event.clientX,y:event.clientY};event.currentTarget.setPointerCapture(event.pointerId)}}}
        onPointerMove={event=>{
          if(!last.current)return;
          tilt.current=Math.max(.34,Math.min(1.15,tilt.current+(event.clientY-last.current.y)*.006));
          turn((last.current.x-event.clientX)*.012);
          last.current={x:event.clientX,y:event.clientY};
        }} onLostPointerCapture={()=>last.current=null}
        onKeyDown={event=>{
          if(event.key==="ArrowLeft" || event.key==="ArrowRight") {
            event.preventDefault();turn(event.key==="ArrowLeft"?-.21:.21);
          }
        }}/>
      {large && <div className="rose-actions">
        <button type="button" className="again inline-flex items-center gap-2" onClick={()=>setZoom(z=>!z)}>
          {zoom ? <ZoomOut size={16}/> : <ZoomIn size={16}/>}{zoom ? "Дальше" : "Ближе"}
        </button>
        <button type="button" className="again inline-flex items-center gap-2 replay"
          onClick={()=>{setZoom(false);tilt.current=.58;replay.current++;turn(.44);}}>
          <RotateCcw size={16}/>Распустить заново</button>
      </div>}
    </>
  );
}

export function LetterRose(){
  const ref=useRef<HTMLDialogElement>(null);
  const [show,setShow]=useState(false);
  return (
    <>
      <button type="button" className="flower-button" title="Рассмотреть цветок"
        aria-label="Рассмотреть цветок из букв" onClick={()=>{setShow(true);ref.current?.showModal()}}>
        <Bloom/>
        <span className="rose-expand" aria-hidden><Maximize2 size={14}/></span>
        {["✧","·","✦","✧","·","✦"].map((a,i)=><i key={i} aria-hidden>{a}</i>)}
      </button>
      <dialog className="rose-room" aria-label="Цветок для Аземы" ref={ref} onClose={()=>setShow(false)}>
        <div className="rose-inside">
          <button type="button" className="close-dialog" aria-label="Закрыть цветок" onClick={()=>ref.current?.close()}><X/></button>
          <h2>В каждом лепестке <em>твоё имя</em></h2>
          <p>Поверни цветок, чтобы рассмотреть буквы.</p>
          {show && <Bloom large/>}
        </div>
      </dialog>
    </>
  );
}
