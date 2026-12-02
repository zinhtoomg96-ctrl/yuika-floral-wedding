"use client";

import { Volume2, VolumeX } from "lucide-react";
import { AnimatePresence, MotionConfig } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Celebration, LanguageSwitch } from "@/components/celebration";
import { FairytaleCarousel } from "@/components/fairytale-carousel";
import { HeroFilm, type HeroControls } from "@/components/hero-film";
import { SkyEnvelope, type EnvelopeControls } from "@/components/sky-envelope";
import type { Language } from "@/lib/copy";

type Phase = "sealed" | "open";

export function InvitationExperience() {
  const [phase, setPhase] = useState<Phase>("sealed");
  const [visit, setVisit] = useState(0);
  const [muted, setMuted] = useState(false);
  const [language, setLanguage] = useState<Language>("en");
  const phaseRef = useRef<Phase>("sealed");
  const mutedRef = useRef(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const heroRef = useRef<HeroControls>(null);
  const envelopeRef = useRef<EnvelopeControls>(null);

  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";

    const resetToEnvelope = () => {
      const audio = audioRef.current;
      if (audio) {
        audio.pause();
        audio.currentTime = 0;
      }
      audioRef.current = null;
      heroRef.current?.reset();
      mutedRef.current = false;
      phaseRef.current = "sealed";
      setMuted(false);
      setPhase("sealed");
      setVisit((current) => current + 1);
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    };

    const onVisibility = () => {
      if (document.hidden) resetToEnvelope();
    };
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) window.location.reload();
    };

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", resetToEnvelope);
    window.addEventListener("pageshow", onPageShow);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", resetToEnvelope);
      window.removeEventListener("pageshow", onPageShow);
      audioRef.current?.pause();
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    document.body.style.overflow = phase === "sealed" ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [phase]);

  function audioElement() {
    if (!audioRef.current) {
      const audio = new Audio("/music.mp3");
      audio.loop = true;
      audio.volume = 0.55;
      audio.muted = mutedRef.current;
      audioRef.current = audio;
    }
    return audioRef.current;
  }

  function continueMusic(at: number) {
    const audio = audioElement();
    const handoff = Math.min(Math.max(Number.isFinite(at) ? at : 5, 0), 5.05);
    const seek = () => {
      audio.currentTime = handoff;
    };
    seek();
    if (audio.readyState < 1) audio.addEventListener("loadedmetadata", seek, { once: true });
    audio.muted = mutedRef.current;
    if (mutedRef.current) return;
    void audio.play().then(() => {
      if (Math.abs(audio.currentTime - handoff) > 0.45) audio.currentTime = handoff;
    });
  }

  useEffect(() => {
    let retired = false;
    const retire = () => {
      if (retired) return;
      retired = true;
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("touchstart", unlock);
    };
    const unlock = () => {
      if (retired || mutedRef.current) return;
      const envelope = envelopeRef.current;
      if (envelope?.isAudible()) {
        retire();
        return;
      }
      envelope?.setMuted(false);
      const audio = audioElement();
      if (phaseRef.current === "sealed") audio.currentTime = envelope?.playhead() ?? 0;
      void audio
        .play()
        .then(() => {
          if (phaseRef.current === "sealed" && envelope?.isAudible()) audio.pause();
          retire();
        })
        .catch(() => {});
    };

    window.addEventListener("pointerdown", unlock);
    window.addEventListener("touchstart", unlock, { passive: true });
    return retire;
  }, []);

  function openInvitation() {
    if (phaseRef.current !== "sealed") return;
    phaseRef.current = "open";
    const at = envelopeRef.current?.playhead() ?? 5;
    envelopeRef.current?.setMuted(true);
    continueMusic(at);
    heroRef.current?.play();
    setPhase("open");
  }

  function toggleMute() {
    const next = !mutedRef.current;
    mutedRef.current = next;
    setMuted(next);
    envelopeRef.current?.setMuted(next);
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = next;
    if (!next && phaseRef.current === "open") void audio.play();
  }

  return (
    <MotionConfig reducedMotion="user">
      <main className="blossom-stage min-h-screen overflow-x-hidden">
        <HeroFilm ref={heroRef} revealed={phase === "open"} language={language} />
        <div inert={phase === "sealed" ? true : undefined}>
          <FairytaleCarousel language={language} />
          <Celebration language={language} />
        </div>
        <AnimatePresence>
          {phase === "sealed" ? (
            <SkyEnvelope ref={envelopeRef} key={visit} visit={visit} onOpen={openInvitation} />
          ) : null}
        </AnimatePresence>
        <div className="pointer-events-none fixed top-4 right-4 z-50 flex max-w-[calc(100vw-1.5rem)] items-center gap-2">
          {phase === "open" ? <LanguageSwitch language={language} onChange={setLanguage} /> : null}
          <button
            type="button"
            onClick={toggleMute}
            className="pointer-events-auto flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#5c3140] lang-pill"
            aria-label={muted ? "Play music" : "Mute music"}
          >
            {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
          </button>
        </div>
      </main>
    </MotionConfig>
  );
}
