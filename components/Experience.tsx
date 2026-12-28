"use client";

import { useState } from "react";
import { MotionConfig } from "framer-motion";
import { Songbook } from "./Songbook";
import { Together } from "./Together";
import { MagicBall } from "./MagicBall";
import { IntroScreen } from "./IntroScreen";
import { ASCIIWinterBackground } from "./ASCIIWinterBackground";
import { LetterSection } from "./LetterSection";
import { WishesSection } from "./WishesSection";
import { WinterGarden } from "./WinterGarden";
import { FinalMessage } from "./FinalMessage";
import { MusicToggle } from "./MusicToggle";
import { Photos } from "./Photos";
import { Beginning, Kisses } from "./Memories";
import { FireflyGarden } from "./FireflyGarden";

export default function Experience() {
  const [opened,setOpened] = useState(false);
  return (
    <MotionConfig reducedMotion="user">
      <main>
        <ASCIIWinterBackground />
        <MusicToggle opened={opened}>
          <IntroScreen opened={opened} onOpen={()=>setOpened(true)} />
          <div id="inside" hidden={!opened}>
            {opened && <>
              <LetterSection />
              <Beginning />
              <Photos />
              <Kisses />
              <Songbook />
              <Together />
              <MagicBall />
              <WishesSection />
              <FireflyGarden />
              <WinterGarden />
              <FinalMessage onClose={()=>setOpened(false)} />
            </>}
          </div>
        </MusicToggle>
      </main>
    </MotionConfig>
  );
}
