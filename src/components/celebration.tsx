"use client";

import { MapPin } from "lucide-react";
import { motion } from "framer-motion";
import { useState, type FormEvent, type ReactNode } from "react";
import { GoldConfetti } from "@/components/particles";
import {
  ADDRESS_EN,
  ADDRESS_JA,
  copy,
  FORMAL_JA,
  FORMAL_MY,
  MAPS_URL,
  type Language,
} from "@/lib/copy";

const reveal = {
  initial: { opacity: 0, y: 36 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.85, ease: [0.22, 1, 0.36, 1] as const },
};

const LANGS = [
  { code: "my", label: "မြန်မာ", face: "font-padauk" },
  { code: "ja", label: "日本語", face: "font-mincho" },
  { code: "en", label: "English", face: "font-cinzel tracking-[0.08em]" },
] as const;

export function LanguageSwitch({
  language,
  onChange,
}: {
  language: Language;
  onChange: (language: Language) => void;
}) {
  return (
    <div className="lang-pill pointer-events-auto" role="group" aria-label="Language">
      {LANGS.map((item) => (
        <button
          key={item.code}
          type="button"
          onClick={() => onChange(item.code)}
          className={item.face}
          aria-pressed={language === item.code}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}

export function Celebration({ language }: { language: Language }) {
  const [rsvpSent, setRsvpSent] = useState(false);
  const [bookSent, setBookSent] = useState(false);
  const [burstId, setBurstId] = useState(0);
  const [paired, setPaired] = useState(false);
  const text = copy[language];
  const prose = script(language);

  function burst() {
    setBurstId((current) => current + 1);
  }

  function submitRsvp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setRsvpSent(true);
    burst();
  }

  function submitBooking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBookSent(true);
    burst();
  }

  return (
    <div id="celebration" lang={language} className="relative mx-auto w-full max-w-[540px] scroll-mt-4 px-4 pb-20 pt-20">
      <GoldConfetti burstId={burstId} />

      <SilkCard aria-labelledby="formal-heading">
        <p className={`text-center text-[0.68rem] uppercase tracking-[0.28em] text-[#a6843d] ${prose}`}>
          {text.formalMark}
        </p>
        <h3 id="formal-heading" className="mt-2 text-center text-3xl text-[#5c3140]">
          {language === "en" ? (
            <>
              <span className="font-display">Formal Invitation</span>
              <span className="font-padauk"> / မင်္ဂလာဖိတ်ကြားလွှာ</span>
            </>
          ) : (
            <span className={heading(language)}>{text.formalTitle}</span>
          )}
        </h3>
        <div className="mx-auto mt-5 max-w-sm text-center">
          <p className={`text-xs tracking-[0.14em] text-[#8a6758] ${prose}`}>{text.groomParents}</p>
          <p className={`mt-1 text-lg text-[#a6843d] ${heading(language)}`}>{text.groomParentNames}</p>
          <p className={`mt-4 text-xs tracking-[0.14em] text-[#8a6758] ${prose}`}>{text.brideParents}</p>
          <p className={`mt-1 text-lg text-[#a6843d] ${heading(language)}`}>{text.brideParentNames}</p>
        </div>
        <div className="mx-auto my-5 h-px w-16 bg-[#c5a059]" />
        {paired ? (
          <div className="space-y-5">
            <Greeting label={text.greetingMy} face="font-padauk">
              {FORMAL_MY}
            </Greeting>
            <Greeting label={text.greetingJa} face="font-mincho">
              {FORMAL_JA}
            </Greeting>
          </div>
        ) : (
          <p className={`text-center text-base leading-8 text-[#5c3140] ${body(language)}`}>{text.formalMine}</p>
        )}
        <button
          type="button"
          onClick={() => setPaired((current) => !current)}
          className={`mx-auto mt-6 block text-center text-sm text-[#8c6a2f] underline decoration-[#c5a059] underline-offset-4 ${prose}`}
          aria-pressed={paired}
        >
          {paired ? text.formalSingle : text.formalBoth}
        </button>
      </SilkCard>

      <SilkCard className="mt-8" aria-labelledby="venue-heading">
        <p className={`text-center text-sm text-[#a15b6c] ${prose}`}>{text.kicker}</p>
        <h2 className={`mt-2 text-center text-4xl text-[#5c3140] ${heading(language)}`}>{text.couple}</h2>
        <p className={`mt-3 text-center text-[#6d4a3a] ${body(language)}`}>{text.dateLine}</p>
        <p className={`mt-1 text-center text-sm text-[#8a6758] ${body(language)}`}>{text.timeLine}</p>
        <div className="mx-auto my-5 h-px w-16 bg-[#c5a059]" />
        <div className="flex items-start gap-3">
          <MapPin className="mt-1 h-5 w-5 shrink-0 text-[#c5a059]" aria-hidden />
          <div>
            <h3 id="venue-heading" className="font-display text-2xl text-[#5c3140]">
              {text.eventTitle}
            </h3>
            <p className="mt-2 font-display text-xl text-[#5c3140]">SAKURA Khit</p>
            <p className="text-[#8a6758]">Sugamo</p>
            <p className={`mt-3 text-sm text-[#6d4a3a] ${body(language)}`}>
              {text.located} {text.building}
            </p>
            <p className={`mt-4 text-xs uppercase tracking-[0.18em] text-[#a15b6c] ${prose}`}>{text.addressLabel}</p>
            <a
              href={MAPS_URL}
              className="mt-1 block select-text text-sm leading-6 text-[#5c3140] underline decoration-[#e4cf9a] underline-offset-4"
            >
              {ADDRESS_EN}
            </a>
            <a
              href={MAPS_URL}
              className="mt-1 block select-text font-mincho text-sm leading-6 text-[#5c3140] underline decoration-[#e4cf9a] underline-offset-4"
            >
              {ADDRESS_JA}
            </a>
            <p className={`mt-4 text-sm leading-6 text-[#6d4a3a] ${body(language)}`}>{text.access}</p>
            <a
              href={MAPS_URL}
              className={`mt-4 inline-flex rounded-full bg-[#f8f1e6]/80 px-4 py-2 text-sm text-[#5c3140] ring-1 ring-[#c5a059] ${prose}`}
            >
              {text.maps}
            </a>
          </div>
        </div>
      </SilkCard>

      <SilkCard className="mt-8" aria-labelledby="etiquette-heading">
        <p className="text-center font-display text-sm tracking-[0.22em] text-[#a6843d]">{text.arrivalTime}</p>
        <h3 id="etiquette-heading" className={`mt-2 text-center text-3xl text-[#5c3140] ${heading(language)}`}>
          {text.arrivalTitle}
        </h3>
        <p className={`mt-4 text-center text-base leading-8 text-[#5c3140] ${body(language)}`}>{text.arrival}</p>
      </SilkCard>

      <SilkCard className="mt-8" id="rsvp">
        <h3 className={`text-3xl text-[#5c3140] ${heading(language)}`}>{text.rsvpTitle}</h3>
        <p className={`mt-2 text-sm leading-6 text-[#6d4a3a] ${body(language)}`}>{text.rsvpLead}</p>
        {rsvpSent ? (
          <p className={`mt-6 text-center text-2xl text-[#8c3d52] ${heading(language)}`}>
            {text.thanks}
            <span className={`mt-2 block text-sm text-[#6d4a3a] ${body(language)}`}>{text.thanksLead}</span>
          </p>
        ) : (
          <form className="mt-5 space-y-4" onSubmit={submitRsvp}>
            <Field label={text.fullName} language={language}>
              <input required name="fullName" className="field" autoComplete="name" />
            </Field>
            <Field label={text.phone} language={language}>
              <input required name="phone" className="field" autoComplete="tel" placeholder={text.phoneHint} />
            </Field>
            <ChoiceGroup
              legend={text.side}
              name="side"
              language={language}
              options={[
                { value: "groom", label: text.groom },
                { value: "bride", label: text.bride },
              ]}
            />
            <ChoiceGroup
              legend={text.attendance}
              name="attendance"
              language={language}
              options={[
                { value: "accept", label: text.accept },
                { value: "decline", label: text.decline },
              ]}
            />
            <Field label={text.guestCount} language={language}>
              <select name="guests" className="field" defaultValue="1">
                {[1, 2, 3, 4, 5].map((count) => (
                  <option key={count} value={count}>
                    {count}
                  </option>
                ))}
              </select>
            </Field>
            <Field label={text.diet} language={language}>
              <input name="diet" className="field" placeholder={text.dietHint} />
            </Field>
            <Field label={text.wishes} language={language}>
              <textarea name="wishes" rows={4} className="field resize-none" />
            </Field>
            <button type="submit" className={`gold-button w-full ${buttonFace(language)}`}>
              {text.send}
            </button>
          </form>
        )}
      </SilkCard>

      <footer className="mt-10 text-center">
        <p className="font-cinzel text-xs tracking-[0.14em] text-[#c5a059]">
          Crafted with love by YUIKA-Floral • Tokyo
        </p>
        <a href="#book" className={`gold-button mt-5 inline-flex ${buttonFace(language)}`}>
          {text.contact}
        </a>
        <SilkCard className="mt-6 scroll-mt-8 text-left" id="book">
          <h3 className={`text-2xl text-[#5c3140] ${heading(language)}`}>{text.bookTitle}</h3>
          <p className={`mt-2 text-sm leading-6 text-[#6d4a3a] ${body(language)}`}>{text.bookLead}</p>
          {bookSent ? (
            <p className={`mt-6 text-center text-[#8c6a2f] ${heading(language)}`}>{text.bookThanks}</p>
          ) : (
            <form className="mt-5 space-y-4" onSubmit={submitBooking}>
              <Field label={text.name} language={language}>
                <input required name="name" className="field" autoComplete="name" />
              </Field>
              <Field label={text.email} language={language}>
                <input required type="email" name="email" className="field" autoComplete="email" />
              </Field>
              <Field label={text.eventDate} language={language}>
                <input required type="date" name="date" className="field" />
              </Field>
              <button type="submit" className={`gold-button w-full ${buttonFace(language)}`}>
                {text.bookSend}
              </button>
            </form>
          )}
        </SilkCard>
      </footer>
    </div>
  );
}

function script(language: Language) {
  if (language === "my") return "font-padauk normal-case tracking-normal";
  if (language === "ja") return "font-mincho normal-case tracking-normal";
  return "";
}

function heading(language: Language) {
  if (language === "my") return "font-padauk";
  if (language === "ja") return "font-mincho";
  return "font-display";
}

function body(language: Language) {
  if (language === "my") return "font-padauk text-base leading-8";
  if (language === "ja") return "font-mincho text-base leading-8";
  return "";
}

function buttonFace(language: Language) {
  if (language === "my") return "is-my";
  if (language === "ja") return "is-ja";
  return "";
}

function Greeting({ label, face, children }: { label: string; face: string; children: string }) {
  return (
    <div>
      <p className="text-center font-cinzel text-[0.62rem] tracking-[0.22em] text-[#a6843d]">{label}</p>
      <p className={`mt-2 text-center text-base leading-8 text-[#5c3140] ${face}`}>{children}</p>
    </div>
  );
}

function Filigree() {
  return (
    <>
      {(["tl", "tr", "bl", "br"] as const).map((corner) => (
        <svg key={corner} viewBox="0 0 72 72" className={`filigree ${corner}`} aria-hidden>
          <path d="M8 42c10-24 20-32 34-34" fill="none" stroke="currentColor" strokeWidth="0.8" />
          <path d="M12 46c8-18 16-24 28-26" fill="none" stroke="currentColor" strokeWidth="0.45" />
          <path d="M24 24c5-8 12-7 13-1-6 1-10 4-13 1z" fill="currentColor" />
          <path d="M32 16c6-1 9 3 7 7" fill="none" stroke="currentColor" strokeWidth="0.6" />
          <circle cx="18" cy="30" r="1.35" fill="currentColor" />
          <circle cx="36" cy="14" r="1.05" fill="currentColor" />
        </svg>
      ))}
    </>
  );
}

function SilkCard({
  children,
  className = "",
  ...rest
}: {
  children: ReactNode;
  className?: string;
  id?: string;
  "aria-labelledby"?: string;
}) {
  return (
    <motion.section {...reveal} className={`silk-card px-7 py-9 ${className}`} {...rest}>
      <span className="silk-grain" aria-hidden />
      <Filigree />
      <div className="relative z-[1]">{children}</div>
    </motion.section>
  );
}

function ChoiceGroup({
  legend,
  name,
  options,
  language,
}: {
  legend: string;
  name: string;
  options: { value: string; label: string }[];
  language: Language;
}) {
  return (
    <fieldset>
      <legend className={`mb-1 text-xs text-[#8a6758] ${script(language) || "tracking-[0.08em]"}`}>{legend}</legend>
      <div className="grid gap-2">
        {options.map((option, index) => (
          <label key={option.value} className="choice">
            <input required={index === 0} type="radio" name={name} value={option.value} className="accent-[#8c3d52]" />
            <span className={language === "ja" ? "font-mincho" : "font-padauk"}>{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Field({
  label,
  children,
  language,
}: {
  label: string;
  children: ReactNode;
  language: Language;
}) {
  return (
    <label className="block">
      <span className={`mb-1 block text-xs text-[#8a6758] ${script(language) || "tracking-[0.08em]"}`}>{label}</span>
      {children}
    </label>
  );
}
