import { useState, useRef, useEffect } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Mail } from "lucide-react";
import { letter } from "@/data/letter";
import { Heart, Moon } from "./Ornaments";
import { Constellation } from "./AnimatedStars";
import { LetterRose } from "./LetterRose";
import { EnvelopeAnimation } from "./EnvelopeAnimation";

export function IntroScreen({opened,onOpen}:{opened:boolean;onOpen:()=>void}) {
  const [opening,setOpening] = useState(false);
  const reduce = useReducedMotion();
  const intro = useRef<HTMLElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  function revealLetter() {
    const target = document.getElementById("letter");
    target?.focus({preventScroll:true});
    target?.scrollIntoView({ behavior:reduce ? "instant" : "smooth", block:"start" });
  }

  function read() {
    if (opened) return revealLetter();
    setOpening(false);
    onOpen();
  }

  // The letter can take more than one frame to mount on a slow phone.
  useEffect(() => {
    if (opened) revealLetter();
  },[opened]);

  // A reader who has already scrolled should keep control of their position.
  useEffect(() => {
    if (!opening) return;
    function cancelOnScroll() {
      if ((intro.current?.getBoundingClientRect().top ?? 0) < -65) setOpening(false);
    }
    function cancelOnEscape(event:KeyboardEvent) {
      if (event.key === "Escape") { setOpening(false); button.current?.focus(); }
    }
    window.addEventListener("scroll",cancelOnScroll,{passive:true});
    window.addEventListener("keydown",cancelOnEscape);
    return () => {
      window.removeEventListener("scroll",cancelOnScroll);
      window.removeEventListener("keydown",cancelOnEscape);
    };
  },[opening]);

  return (
    <section id="beginning" ref={intro} aria-labelledby="intro-title" className="intro relative">
      <div className="landscape absolute inset-0" aria-hidden />
      <div className="date flex items-center"><Heart/>{letter.date}</div>
      <Moon/>
      <Constellation/>
      <Constellation index={1}/>
      <motion.div className="intro-content flex flex-col items-center text-center"
        initial={false} animate={{ opacity:opening ? 0 : 1, y:opening ? -10:0 }}
        transition={{duration:opening ? .22 : .55, delay: opening ? 0 : .4}}>
        <LetterRose/>
        <h1 id="intro-title" aria-label={letter.introduction.join(" ")}>{letter.introduction[0]} <em>{letter.introduction[1]}</em></h1>
        <p>{letter.subtitle}</p>
        <button ref={button} type="button" className="open-letter inline-flex items-center justify-center"
          aria-controls="inside" aria-expanded={opened} disabled={opening}
          onClick={() => { if(reduce || opened) read(); else setOpening(true); }}>
          <Mail size={20} strokeWidth={1.6} aria-hidden/>
          {opened ? "К письму" : letter.open}
        </button>
      </motion.div>
      {opening && <EnvelopeAnimation onComplete={read}/>}
    </section>
  );
}
