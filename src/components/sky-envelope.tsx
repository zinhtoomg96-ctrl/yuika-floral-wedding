"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { SakuraField } from "@/components/particles";

type SkyEnvelopeProps = {
  visit: number;
  onOpen: () => void;
};

const FRAME = "absolute inset-0 h-full w-full object-cover object-[center_20%]";

function arm(video: HTMLVideoElement) {
  video.muted = true;
  video.defaultMuted = true;
  video.playsInline = true;
  video.loop = false;
  video.setAttribute("playsinline", "");
  video.setAttribute("webkit-playsinline", "");
  video.preload = "auto";
}

export function SkyEnvelope({ visit, onOpen }: SkyEnvelopeProps) {
  const reduce = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [sealReady, setSealReady] = useState(false);
  const [seal, setSeal] = useState({ x: "50%", y: "42%" });

  function placeSeal(video: HTMLVideoElement) {
    const box = video.getBoundingClientRect();
    if (!video.videoWidth || !video.videoHeight || !box.width || !box.height) return;
    const scale = Math.max(box.width / video.videoWidth, box.height / video.videoHeight);
    const renderedW = video.videoWidth * scale;
    const renderedH = video.videoHeight * scale;
    const offsetX = (box.width - renderedW) * 0.5;
    const offsetY = (box.height - renderedH) * 0.2;
    setSeal({
      x: `${offsetX + renderedW * 0.5}px`,
      y: `${offsetY + renderedH * 0.46}px`,
    });
  }

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    arm(video);
    setSealReady(false);

    const hold = () => {
      const end = Number.isFinite(video.duration) ? Math.max(0, video.duration - 0.04) : 3.5;
      try {
        video.currentTime = end;
      } catch {
        /* The file may not be seekable on the first instant. */
      }
      video.pause();
      setSealReady(true);
    };

    if (reduce) {
      if (video.readyState >= 1) hold();
      else video.addEventListener("loadedmetadata", hold, { once: true });
      return () => video.removeEventListener("loadedmetadata", hold);
    }

    void video.play().catch(() => setSealReady(true));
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
      className="fixed inset-0 z-30 overflow-hidden bg-[#FAF6F0]"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.85, ease: [0.22, 1, 0.36, 1] } }}
      role="dialog"
      aria-label="Sealed invitation"
    >
      <SakuraField />
      <div className="relative z-10 mx-auto h-screen w-full max-w-3xl">
        <video
          ref={videoRef}
          className={FRAME}
          src="/Envelope.mp4"
          muted
          playsInline
          preload="auto"
          onTimeUpdate={(event) => {
            if (event.currentTarget.currentTime >= 3.5) setSealReady(true);
          }}
          onEnded={() => setSealReady(true)}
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
    </motion.div>
  );
}
