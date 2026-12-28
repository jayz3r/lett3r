import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Music2 } from "lucide-react";
import { Moments } from "./Moments";

type Player = { dance: React.RefObject<HTMLAudioElement|null>; playing: boolean; error: boolean; preparing: boolean; toggle: () => void; pause: () => void; track: React.RefObject<HTMLAudioElement|null>; playFrom: (at:number) => void };
const MusicContext = createContext<Player | null>(null);

export function useMusic() {
  const music = useContext(MusicContext);
  if (!music) throw new Error("MusicToggle is missing");
  return music;
}

export function MusicToggle({ children, opened }: { children: ReactNode; opened: boolean }) {
  const audio = useRef<HTMLAudioElement>(null);
  const dance = useRef<HTMLAudioElement>(null);
  const [dancing,setDancing] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(false);
  const [compact, setCompact] = useState(false);
  const seekable = useRef("");
  const requested = useRef<number|null>(null);
  const [preparing, setPreparing] = useState(true);

  // Some static hosts ignore byte ranges. A local object URL keeps the
  // chorus seekable there, while the standalone HTML already embeds the MP3.
  useEffect(() => {
    if (!opened || !preparing) return;
    const source = audio.current?.src;
    if (!source || source.startsWith("data:")) {
      setPreparing(false);
      return;
    }
    const request = new AbortController();
    // A range-capable host lets the player seek without a full download.
    fetch(source, {signal:request.signal, headers:{Range:"bytes=0-0"}})
      .then(response => {
        if (response.status === 206) {
          void response.body?.cancel();
          return null;
        }
        if (!response.ok) throw new Error("Audio unavailable");
        return response.blob();
      })
      .then(blob => {
        if (blob && !request.signal.aborted) seekable.current = URL.createObjectURL(blob);
      })
      .catch(() => { /* The original media URL remains usable. */ })
      .finally(() => { if (!request.signal.aborted) setPreparing(false); });
    return () => request.abort();
  }, [opened, preparing]);
  useEffect(() => () => {
    if (seekable.current) URL.revokeObjectURL(seekable.current);
  }, []);

  useEffect(() => {
    const listener = () => setCompact(window.scrollY > 90);
    listener();
    window.addEventListener("scroll", listener, { passive:true });
    return () => window.removeEventListener("scroll", listener);
  },[]);

  function toggle() {
    if (audio.current?.paused) void playFrom();
    else audio.current?.pause();
  }

  async function playFrom(at?:number) {
    const track = audio.current;
    if (!track) return;
    dance.current?.pause();
    setError(false);
    try {
      const replace = seekable.current && track.src !== seekable.current && (at !== undefined || !track.currentTime);
      if (replace) {
        track.src = seekable.current;
      } else if (track.error) track.load();
      requested.current = at ?? null;
      if (at !== undefined && !replace && track.readyState >= 1) {
        track.currentTime=at;
        requested.current=null;
      }
      track.volume = 0.42;
      await track.play();
    } catch (err) {
      if (!(err instanceof DOMException && err.name === "AbortError")) setError(true);
    }
  }

  const active = playing || dancing;
  const label = dancing ? "Приостановить Snowman" : playing ? "Поставить Reflections на паузу" : "Включить Reflections";
  return (
    <MusicContext.Provider value={{dance, playing, error, preparing, toggle, pause:()=>audio.current?.pause(),track:audio,playFrom}}>
      <audio ref={audio} src="/reflections.mp3" loop preload="none"
        onLoadedMetadata={e => {
          if (requested.current !== null) e.currentTarget.currentTime = requested.current;
          requested.current = null;
        }}
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
        onError={() => { setPlaying(false); setError(true); }} />
      <audio ref={dance} src="/snowman.mp3" preload="none"
        onPlay={() => {audio.current?.pause();setDancing(true)}}
        onPause={() => setDancing(false)} onEnded={() => setDancing(false)} />
      <button className="music inline-flex items-center justify-center"
        onClick={dancing?()=>dance.current?.pause():toggle}
        data-compact={compact && !error} title={label}
        type="button" aria-label={label} aria-pressed={active}>
        {active ? <span aria-hidden className="equalizer"><i/><i/><i/><i/><i/></span>
          : <Music2 size={16} strokeWidth={1.6} aria-hidden />}
        <span>{active ? "Пауза" : error ? "Повторить" : "Reflections"}</span>
      </button>
      {opened && <Moments compact={compact}/>}
      {children}
    </MusicContext.Provider>
  );
}
