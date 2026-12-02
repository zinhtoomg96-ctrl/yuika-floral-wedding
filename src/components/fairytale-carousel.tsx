"use client";

import { useEffect, useState } from "react";
import { copy, type Language } from "@/lib/copy";

const PHOTOS = [
  { src: "/gallery1.png", alt: "Aung and May walking hand in hand across a blossom bridge" },
  { src: "/gallery2.png", alt: "Aung and May dancing under the cherry blossoms" },
  { src: "/gallery3.png", alt: "Aung placing a sapphire ring on May's finger" },
] as const;

export function FairytaleCarousel({ language }: { language: Language }) {
  const [index, setIndex] = useState(0);
  const text = copy[language];
  const heading =
    language === "my" ? "font-padauk" : language === "ja" ? "font-mincho" : "font-display";

  useEffect(() => {
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % PHOTOS.length);
    }, 3500);
    return () => window.clearInterval(timer);
  }, [index]);

  return (
    <section
      id="fairytale"
      aria-label={text.galleryTitle}
      className="relative mx-auto w-full max-w-[540px] scroll-mt-20 px-4 pt-10"
    >
      <div className="silk-card px-4 pb-6 pt-8">
        <span className="silk-grain" aria-hidden />
        <h2 className={`relative text-center text-3xl text-[#5c3140] ${heading}`}>{text.galleryTitle}</h2>
        <div className="relative z-[1] mx-auto mt-5 aspect-[3/4] overflow-hidden rounded-[1.25rem] shadow-[0_18px_36px_rgba(92,49,64,0.16)] ring-1 ring-[#c5a059]">
          {PHOTOS.map((photo, photoIndex) => {
            const active = photoIndex === index;
            return (
              <img
                key={active ? `${photo.src}-on` : photo.src}
                src={photo.src}
                alt={photo.alt}
                className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
                  active ? "kenburns opacity-100" : "opacity-0"
                }`}
              />
            );
          })}
        </div>
        <div className="relative z-[1] mt-4 flex justify-center gap-2.5">
          {PHOTOS.map((photo, photoIndex) => {
            const active = photoIndex === index;
            return (
              <button
                key={photo.src}
                type="button"
                aria-label={`${text.galleryTitle} ${photoIndex + 1}`}
                aria-current={active ? "true" : undefined}
                onClick={() => setIndex(photoIndex)}
                className={`h-2.5 rounded-full transition-all ${active ? "w-7 bg-[#c5a059]" : "w-2.5 bg-[#c5a059]/40"}`}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
