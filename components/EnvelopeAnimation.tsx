import { motion } from "framer-motion";
import { Heart } from "./Ornaments";

// Flap and pocket overlap until the flap passes its vertical midpoint.
export function EnvelopeAnimation({onComplete}: {onComplete: () => void}) {
  return (
    <motion.div aria-hidden className="opening absolute inset-0 grid place-items-center pointer-events-none"
      initial={{opacity:0}} animate={{opacity:[0,0,1,1,0]}}
      transition={{duration:2.72,times:[0,.065,.17,.89,1]}} onAnimationComplete={onComplete}>
      <motion.div className="envelope" initial={{scale:.8, y:8}}
        animate={{scale:1,y:50}} transition={{duration:.65}}>
        <div className="env-back" />
        <motion.div className="env-paper" animate={{y:[0,0,"-63%","-77%"],scale:[.95,.95,1,1.06]}}
          transition={{duration:2.4,times:[0,.47,.8,1],ease:"easeInOut"}}>
          <Heart className="w-6" />
          <span>· ────── ·<br/> ───────── <br/> ────── &nbsp; </span>
        </motion.div>
        <div className="env-pocket" />
        <motion.div className="env-lid" initial={{zIndex:4,rotateX:0}} animate={{rotateX: -180, zIndex:[4,4,0,0]}}
          transition={{delay:.52,duration:.85,times:[0,.48,.51,1],ease:"easeInOut"}} />
        <motion.div className="seal" animate={{opacity:0, scale:.4}} transition={{delay:.44,duration:.26}}>
          ♥
        </motion.div>
        <pre className="env-outline">{".----------------------------.\n|  \\                      /  |\n|     \\                /     |\n|        \\          /        |\n|         /        \\         |\n|      /              \\      |\n|   /                    \\   |\n'----------------------------'"}</pre>
        {Array.from({length: 15},(_,i) => (
          <motion.span className="mote" key={i} initial={{opacity:0}}
            animate={{x:Math.cos(i*2.4)*162, y:-80 - (i*29)%156,opacity:[0,1,0]}}
            transition={{duration:1.25,delay:1+i*.03}}>
            {i%2 ? "✧" : "✦"}
          </motion.span>
        ))}
      </motion.div>
    </motion.div>
  );
}
