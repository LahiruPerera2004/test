"use client";

import { useEffect, useRef, useState } from "react";
import WebThreads from "./WebThreads";

const introKey = "rcu-hero-threads-intro-played";

export default function PageHeroBackground() {
  const [playIntro, setPlayIntro] = useState<boolean | null>(null);
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    const hasPlayed = sessionStorage.getItem(introKey) === "1";
    setPlayIntro(!hasPlayed);
    sessionStorage.setItem(introKey, "1");
  }, []);

  return (
    <div className="page-hero-web-shell" aria-hidden="true">
      {playIntro !== null && (
        <WebThreads
          colors={["#38aef0", "#e5b634"]}
          coreColor="#fff0ad"
          backgroundColor="transparent"
          intro={playIntro}
          mouseInteraction={false}
          pulseOnClick={false}
        />
      )}
    </div>
  );
}
