"use client";

import { ChevronDown } from "lucide-react";
import { motion } from "framer-motion";
import { useEffect, useState, type RefObject } from "react";
import { WEDDING_AT, type Copy, type Lang } from "@/lib/copy";

const TARGET = new Date(WEDDING_AT).getTime();

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function remaining(now: number) {
  const diff = Math.max(0, TARGET - now);
  const total = Math.floor(diff / 1000);
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    mins: Math.floor((total % 3600) / 60),
    secs: total % 60,
  };
}

const inlineVideo = { "webkit-playsinline": "true" } as const;

export function HeroSection({
  phase,
  lang,
  t,
  heroVideoRef,
}: {
  phase: "sealed" | "opening" | "open";
  lang: Lang;
  t: Copy;
  heroVideoRef: RefObject<HTMLVideoElement | null>;
}) {
  const [now, setNow] = useState<number | null>(null);
  const [videoReady, setVideoReady] = useState(false);
  const revealed = phase === "open";
  const clock = now === null ? null : remaining(now);
  const labelClass =
    lang === "en"
      ? "font-cinzel text-[10px] uppercase tracking-[0.18em]"
      : "font-padauk text-[12px] leading-tight";

  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const video = heroVideoRef.current;
    if (!video) return;
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.setAttribute("playsinline", "true");
    video.setAttribute("webkit-playsinline", "true");
    video.preload = "auto";
    if (video.readyState >= 2) setVideoReady(true);
    else video.load();
  }, [heroVideoRef]);

  useEffect(() => {
    if (phase !== "open") return;
    const video = heroVideoRef.current;
    if (!video) return;
    video.muted = true;
    video.defaultMuted = true;
    void video.play().catch(() => undefined);
  }, [phase, heroVideoRef]);

  const units = [
    { value: clock ? pad(clock.days) : "––", label: t.days },
    { value: clock ? pad(clock.hours) : "––", label: t.hours },
    { value: clock ? pad(clock.mins) : "––", label: t.mins },
    { value: clock ? pad(clock.secs) : "––", label: t.secs },
  ];

  return (
    <section className="relative h-[100dvh] overflow-hidden bg-[#140f0c] text-[#f8f1e4]">
      <div className="hero-fallback absolute inset-0">
        <div className="flex h-full items-center justify-center pb-24">
          <p className="font-cinzel text-5xl tracking-[0.28em] text-[#f3e6c4]/25">N & L</p>
        </div>
      </div>
      <div
        className={`hero-poster absolute inset-0 transition-opacity duration-700 ${
          revealed ? "opacity-100" : "opacity-0"
        }`}
      />
      <video
        ref={heroVideoRef}
        className={`absolute inset-0 h-full w-full object-cover object-[center_35%] ${
          videoReady ? "opacity-100" : "opacity-0"
        }`}
        muted
        loop
        playsInline
        preload="auto"
        poster="/hero-poster.png"
        aria-hidden
        {...inlineVideo}
        onLoadedData={(event) => {
          event.currentTarget.muted = true;
          setVideoReady(true);
        }}
        onCanPlay={(event) => {
          event.currentTarget.muted = true;
          setVideoReady(true);
        }}
        onError={() => setVideoReady(false)}
      >
        <source src="/hero-video.mp4" type="video/mp4" />
      </video>
      <div className="hero-scrim absolute inset-0" />

      <motion.div
        inert={revealed ? undefined : true}
        className="absolute inset-x-0 bottom-0 z-10 px-6 pb-[max(1.75rem,env(safe-area-inset-bottom))]"
        initial={{ opacity: 0, y: 28 }}
        animate={revealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 28 }}
        transition={{ duration: 0.9, delay: revealed ? 0.35 : 0, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="mx-auto flex w-full max-w-md flex-col items-center text-center">
          <p className={`${labelClass} text-[#e7d3a1]`}>{t.kicker}</p>
          <h1
            className={`mt-3 text-balance text-[#f8f1e3] drop-shadow-[0_2px_16px_rgba(0,0,0,0.45)] ${
              lang === "en"
                ? "font-playfair text-[2.65rem] leading-[1.05] sm:text-6xl"
                : "font-padauk text-[2rem] font-bold leading-[1.35]"
            }`}
          >
            {t.names}
          </h1>
          <p
            className={`mt-4 text-[#f0e2c2] ${
              lang === "en"
                ? "font-cinzel text-[13px] tracking-[0.22em] uppercase"
                : "font-padauk text-base"
            }`}
          >
            {t.datePlace}
          </p>

          <div className="mt-6 grid w-full grid-cols-4 gap-2">
            {units.map((unit) => (
              <div key={unit.label} className="count-box rounded-md px-1 py-2.5">
                <div className="font-playfair text-[1.55rem] leading-none text-[#f8f1df] tabular-nums">
                  {unit.value}
                </div>
                <div className={`mt-1.5 text-[#e6d3a1] ${labelClass}`}>{unit.label}</div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => document.getElementById("moments")?.scrollIntoView({ behavior: "smooth" })}
            className={`mt-7 flex flex-col items-center gap-1 text-[#f6ead2]/85 ${
              lang === "en"
                ? "font-cinzel text-[10px] uppercase tracking-[0.28em]"
                : "font-padauk text-sm"
            }`}
          >
            {t.scroll}
            <motion.span
              aria-hidden
              animate={{ y: [0, 6, 0] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
            >
              <ChevronDown strokeWidth={1.5} />
            </motion.span>
          </button>
        </div>
      </motion.div>
    </section>
  );
}
