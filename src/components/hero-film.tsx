"use client";

import { ChevronDown } from "lucide-react";
import { motion } from "framer-motion";
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { copy, WEDDING_AT, type Language } from "@/lib/copy";

export type HeroControls = {
  play: () => void;
  reset: () => void;
};

type HeroFilmProps = {
  revealed: boolean;
  language: Language;
};

const STAGE = "relative flex h-screen w-screen items-center justify-center overflow-hidden bg-black";
const AMBIENT =
  "pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-60 blur-2xl brightness-90";
const FOREGROUND =
  "relative z-10 h-screen w-screen sm:mx-auto sm:aspect-[9/16] sm:h-full sm:w-auto sm:max-w-full sm:shadow-[0_0_60px_rgba(0,0,0,0.45)]";

function useCountdown(target: string) {
  const [parts, setParts] = useState<[number, number, number, number] | null>(null);

  useEffect(() => {
    const tick = () => {
      const diff = Math.max(0, new Date(target).getTime() - Date.now());
      const days = Math.floor(diff / 86400000);
      const hours = Math.floor((diff % 86400000) / 3600000);
      const minutes = Math.floor((diff % 3600000) / 60000);
      const seconds = Math.floor((diff % 60000) / 1000);
      setParts([days, hours, minutes, seconds]);
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [target]);

  return parts;
}

function arm(video: HTMLVideoElement) {
  video.muted = true;
  video.defaultMuted = true;
  video.loop = true;
  video.playsInline = true;
  video.setAttribute("playsinline", "");
  video.setAttribute("webkit-playsinline", "");
  video.preload = "auto";
}

export const HeroFilm = forwardRef<HeroControls, HeroFilmProps>(function HeroFilm({ revealed, language }, ref) {
  const parts = useCountdown(WEDDING_AT);
  const videoRef = useRef<HTMLVideoElement>(null);
  const ambientRef = useRef<HTMLVideoElement>(null);
  const text = copy[language];
  const overlayFace =
    language === "my" ? "font-padauk tracking-normal" : language === "ja" ? "font-mincho tracking-normal" : "font-cinzel";

  useImperativeHandle(ref, () => ({
    play() {
      const video = videoRef.current;
      const ambient = ambientRef.current;
      if (!video) return;
      arm(video);
      if (ambient) arm(ambient);
      video.currentTime = 0;
      if (ambient) ambient.currentTime = 0;
      void video.play();
      void ambient?.play();
    },
    reset() {
      for (const video of [videoRef.current, ambientRef.current]) {
        if (!video) continue;
        video.pause();
        video.currentTime = 0;
      }
    },
  }));

  return (
    <section className={STAGE} aria-label="Aung and May">
      <video
        ref={ambientRef}
        className={AMBIENT}
        src="/hero-video.mp4"
        muted
        playsInline
        preload="auto"
        loop
        aria-hidden
      />
      <div className={FOREGROUND}>
      <video
        ref={videoRef}
        className="absolute inset-0 h-full w-full object-cover"
        src="/hero-video.mp4"
        muted
        playsInline
        preload="auto"
        loop
        onTimeUpdate={(event) => {
          const ambient = ambientRef.current;
          if (!ambient) return;
          if (Math.abs(ambient.currentTime - event.currentTarget.currentTime) > 0.3) {
            ambient.currentTime = event.currentTarget.currentTime;
          }
        }}
        aria-label="Aung and May through the wedding scenes"
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-1/2 w-full bg-gradient-to-t from-black/55 to-transparent" />
      <motion.div
        className="absolute inset-x-0 bottom-0 z-30 flex w-full flex-col items-center px-6 pb-8 text-center text-white"
        initial={false}
        animate={revealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
        transition={{ duration: 0.9, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
      >
        <p className="font-cinzel text-[0.62rem] tracking-[0.42em] text-[#f6e7c1]">TOKYO</p>
        <h1 className={`mt-1 text-5xl leading-none text-[#fffaf3] sm:text-6xl ${language === "en" ? "font-display" : overlayFace}`}>
          {text.couple}
        </h1>
        <p className={`mt-2 text-xs text-[#f3e6cf] sm:text-sm ${overlayFace} ${language === "en" ? "tracking-[0.14em]" : ""}`}>
          {text.heroDate}
        </p>
        <dl className="mt-3 grid w-full max-w-xs grid-cols-4 gap-2">
          {(parts ?? [0, 0, 0, 0]).map((value, index) => (
            <div key={text.units[index]}>
              <dt className={`text-[0.62rem] text-[#f6e7c1] ${overlayFace} ${language === "en" ? "tracking-[0.16em]" : ""}`}>
                {text.units[index]}
              </dt>
              <dd className="font-display text-2xl tabular-nums sm:text-3xl">
                {parts ? String(value).padStart(2, "0") : "—"}
              </dd>
            </div>
          ))}
        </dl>
        <button
          type="button"
          className={`pointer-events-auto mt-4 inline-flex items-center gap-2 rounded-full border border-[#f3e0b0]/70 bg-black/25 px-4 py-2 text-[0.68rem] text-[#fff8ea] backdrop-blur-sm ${overlayFace} ${language === "en" ? "tracking-[0.22em]" : "text-sm"}`}
          onClick={() => document.getElementById("fairytale")?.scrollIntoView({ behavior: "smooth" })}
        >
          {text.scroll}
          <ChevronDown className="h-4 w-4" aria-hidden />
        </button>
      </motion.div>
      </div>
    </section>
  );
});
