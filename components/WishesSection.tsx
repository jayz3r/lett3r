import { motion } from "framer-motion";
import { letter } from "@/data/letter";
import { Divide } from "./Ornaments";

const symbols = [
  ["   \\ | /   ", " — .-☼-. — ", "  /     \\  ", "~·~~~~~~~·~"],
  ["    .-'.   ", "   /  /  · ", "   |  '._✦ ", "    '.__.' "],
  ["       . ✦ ", "    .-'  / ", " .-'  .-'  ", "    .´    ·"],
  [" .-. .-.   ", "(   V   )  ", " '.   .' ♡ ", "   'v'     "],
];

export function WishesSection() {
  return (
    <section className="wishes relative text-center" aria-labelledby="wishes-title">
      <Divide/>
      <h2 id="wishes-title" aria-label={letter.wishesTitle.join(" ")}>{letter.wishesTitle[0]} <em>{letter.wishesTitle[1]}</em></h2>
      <div className="wish-grid mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        {letter.wishes.map(({title,text},i) =>
          <motion.article key={title} className="wish relative"
            whileHover={{y:-6}} transition={{type:"spring",stiffness:220,damping:20}}>
            <div className="wish-picture relative" aria-hidden>
              <pre>{symbols[i].join("\n")}</pre>
              <span className="wish-light" style={{animationDelay:-i*1.3+"s"}}>✦</span>
            </div>
            <h3>{title}</h3><p>{text}</p>
          </motion.article>
        )}
      </div>
    </section>
  );
}
