"use client";

import { motion, useReducedMotion } from "framer-motion";
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { SakuraField } from "@/components/particles";

type SkyEnvelopeProps = {
  visit: number;
  onOpen: () => void;
};

export type EnvelopeControls = {
  playhead: () => number;
  isAudible: () => boolean;
  setMuted: (muted: boolean) => void;
};

const STAGE = "relative flex h-screen w-screen items-center justify-center overflow-hidden bg-black";
const AMBIENT =
  "pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-60 blur-2xl brightness-90";
const FOREGROUND =
  "relative z-10 h-screen w-screen sm:mx-auto sm:aspect-[9/16] sm:h-full sm:w-auto sm:max-w-full sm:shadow-[0_0_60px_rgba(0,0,0,0.45)]";

function inline(video: HTMLVideoElement) {
  video.playsInline = true;
  video.setAttribute("playsinline", "");
  video.setAttribute("webkit-playsinline", "");
  video.preload = "auto";
  video.loop = false;
}

export const SkyEnvelope = forwardRef<EnvelopeControls, SkyEnvelopeProps>(function SkyEnvelope(
  { visit, onOpen },
  ref,
) {
  const reduce = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);
  const ambientRef = useRef<HTMLVideoElement>(null);
  const [sealReady, setSealReady] = useState(false);
  const [seal, setSeal] = useState({ x: "50%", y: "46%" });

  function placeSeal(video: HTMLVideoElement) {
    const box = video.getBoundingClientRect();
    if (!video.videoWidth || !video.videoHeight || !box.width || !box.height) return;
    const scale = Math.max(box.width / video.videoWidth, box.height / video.videoHeight);
    const renderedW = video.videoWidth * scale;
    const renderedH = video.videoHeight * scale;
    const offsetX = (box.width - renderedW) * 0.5;
    const offsetY = (box.height - renderedH) * 0.5;
    setSeal({
      x: `${offsetX + renderedW * 0.5}px`,
      y: `${offsetY + renderedH * 0.46}px`,
    });
  }

  useImperativeHandle(ref, () => ({
    playhead() {
      return videoRef.current?.currentTime ?? 0;
    },
    isAudible() {
      const video = videoRef.current;
      return !!video && !video.muted && !video.paused;
    },
    setMuted(muted: boolean) {
      const video = videoRef.current;
      if (!video) return;
      video.muted = muted;
      if (!muted && video.paused && !video.ended) void video.play();
    },
  }));

  useEffect(() => {
    const video = videoRef.current;
    const ambient = ambientRef.current;
    if (!video) return;
    inline(video);
    if (ambient) {
      inline(ambient);
      ambient.muted = true;
      ambient.defaultMuted = true;
    }
    setSealReady(false);

    const hold = () => {
      const end = Number.isFinite(video.duration) ? Math.max(0, video.duration - 0.04) : 3.5;
      try {
        video.currentTime = end;
        if (ambient) ambient.currentTime = end;
      } catch {
        /* The file may not be seekable on the first instant. */
      }
      video.pause();
      ambient?.pause();
      setSealReady(true);
    };

    const playAmbient = () => {
      if (!ambient) return;
      ambient.muted = true;
      void ambient.play();
    };

    const playMuted = () => {
      video.muted = true;
      video.defaultMuted = true;
      void video.play().catch(() => setSealReady(true));
      playAmbient();
    };

    if (reduce) {
      if (video.readyState >= 1) hold();
      else video.addEventListener("loadedmetadata", hold, { once: true });
      return () => video.removeEventListener("loadedmetadata", hold);
    }

    video.muted = false;
    void video.play().then(playAmbient).catch(playMuted);

    const place = () => placeSeal(video);
    place();
    video.addEventListener("loadedmetadata", place);
    window.addEventListener("resize", place);
    return () => {
      video.removeEventListener("loadedmetadata", place);
      window.removeEventListener("resize", place);
    };
  }, [reduce, visit]);

  return (
    <motion.div
      key={visit}
      className="fixed inset-0 z-30"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.85, ease: [0.22, 1, 0.36, 1] } }}
      role="dialog"
      aria-label="Sealed invitation"
    >
      <div className={STAGE}>
        <video
          ref={ambientRef}
          className={AMBIENT}
          src="/Envelope-with-music.mp4"
          muted
          playsInline
          preload="auto"
          aria-hidden
        />
        <div className={FOREGROUND}>
          <video
            ref={videoRef}
            className="absolute inset-0 h-full w-full object-cover"
            src="/Envelope-with-music.mp4"
            autoPlay
            playsInline
            preload="auto"
            onTimeUpdate={(event) => {
              const main = event.currentTarget;
              if (main.currentTime >= 3.5) setSealReady(true);
              const glow = ambientRef.current;
              if (glow && Math.abs(glow.currentTime - main.currentTime) > 0.3) {
                glow.currentTime = main.currentTime;
              }
            }}
            onEnded={() => setSealReady(true)}
            onError={() => {
              const main = videoRef.current;
              if (!main || main.muted) return;
              main.muted = true;
              void main.play().catch(() => setSealReady(true));
            }}
            aria-label="A flying wedding envelope settling in the center"
          />
          <button
            type="button"
            onClick={onOpen}
            style={{ left: seal.x, top: seal.y }}
            className={`absolute z-20 -translate-x-1/2 -translate-y-1/2 transition-opacity duration-700 ${
              sealReady ? "opacity-100" : "pointer-events-none opacity-0"
            }`}
            aria-label="Tap to Open"
            tabIndex={sealReady ? 0 : -1}
          >
            <span className="seal-ring" />
            <span className="tap-label">Tap to Open</span>
          </button>
        </div>
        <SakuraField className="z-20" />
      </div>
    </motion.div>
  );
});
