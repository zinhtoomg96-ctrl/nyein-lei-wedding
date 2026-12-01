"use client";

import { Volume2, VolumeX } from "lucide-react";
import { MotionConfig } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { GoldenEnvelope } from "@/components/golden-envelope";
import { HeroSection } from "@/components/hero-section";
import { InvitationDetails } from "@/components/invitation-details";
import { PhotoCarousel } from "@/components/photo-carousel";
import { copy, type Lang } from "@/lib/copy";
import { startSoftPiano, type PianoHandle } from "@/lib/soft-piano";

type Phase = "sealed" | "opening" | "open";

export function InvitationExperience() {
  const [phase, setPhase] = useState<Phase>("sealed");
  const [entranceVisible, setEntranceVisible] = useState(true);
  const [lang, setLang] = useState<Lang>("en");
  const [muted, setMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const pianoRef = useRef<PianoHandle | null>(null);
  const contextRef = useRef<AudioContext | null>(null);
  const envelopeVideoRef = useRef<HTMLVideoElement>(null);
  const heroVideoRef = useRef<HTMLVideoElement>(null);
  const pianoStarted = useRef(false);
  const mutedRef = useRef(muted);
  const t = copy[lang];

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  useEffect(() => {
    document.body.style.overflow = entranceVisible ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [entranceVisible]);

  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";

    function resetToEnvelope() {
      const audio = audioRef.current;
      if (audio) {
        audio.pause();
        try {
          audio.currentTime = 0;
        } catch {
          /* the file may still be opening */
        }
      }
      audioRef.current = null;
      pianoRef.current?.stop();
      pianoRef.current = null;
      pianoStarted.current = false;
      const context = contextRef.current;
      if (context && context.state !== "closed") void context.close();
      contextRef.current = null;
      heroVideoRef.current?.pause();
      envelopeVideoRef.current?.pause();
      mutedRef.current = false;
      setMuted(false);
      setPhase("sealed");
      setEntranceVisible(true);
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    }

    function onVisibilityChange() {
      if (document.hidden) resetToEnvelope();
    }

    function onPageHide() {
      resetToEnvelope();
    }

    function onPageShow(event: PageTransitionEvent) {
      if (event.persisted) window.location.reload();
    }

    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("pagehide", onPageHide);
    window.addEventListener("pageshow", onPageShow);
    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("pagehide", onPageHide);
      window.removeEventListener("pageshow", onPageShow);
      audioRef.current?.pause();
      pianoRef.current?.stop();
      if (!pianoRef.current) void contextRef.current?.close();
    };
  }, []);

  const beginPiano = useCallback((existing?: AudioContext) => {
    if (pianoStarted.current) return;
    pianoStarted.current = true;
    audioRef.current?.pause();
    audioRef.current = null;
    const piano = startSoftPiano(existing);
    pianoRef.current = piano;
    piano.mute(false);
  }, []);

  const openInvitation = useCallback(() => {
    if (phase !== "sealed") return;

    const ctx = new AudioContext();
    contextRef.current = ctx;
    void ctx.resume();

    const audio = new Audio("/music.mp3");
    audio.loop = true;
    audio.preload = "auto";
    const source = ctx.createMediaElementSource(audio);
    const gain = ctx.createGain();
    const now = ctx.currentTime;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.42, now + 1.8);
    source.connect(gain);
    gain.connect(ctx.destination);
    audioRef.current = audio;

    const playPiano = () => beginPiano(ctx);
    audio.addEventListener("error", playPiano, { once: true });
    void audio
      .play()
      .then(() => {
        audio.removeEventListener("error", playPiano);
      })
      .catch(() => playPiano());

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setPhase("open");
      setEntranceVisible(false);
      return;
    }
    setPhase("opening");
  }, [beginPiano, phase]);

  const finishOpening = useCallback(() => {
    const hero = heroVideoRef.current;
    if (hero) {
      hero.muted = true;
      hero.defaultMuted = true;
      void hero.play().catch(() => undefined);
    }
    setPhase((current) => (current === "opening" ? "open" : current));
  }, []);

  useEffect(() => {
    if (phase !== "open" || !entranceVisible) return;
    const timer = window.setTimeout(() => setEntranceVisible(false), 900);
    return () => window.clearTimeout(timer);
  }, [phase, entranceVisible]);

  function toggleMute() {
    const next = !mutedRef.current;
    mutedRef.current = next;
    setMuted(next);
    const audio = audioRef.current;
    if (audio) {
      audio.muted = next;
      if (!next) void audio.play().catch(() => undefined);
    }
    pianoRef.current?.mute(next);
  }

  return (
    <MotionConfig reducedMotion="user">
      <main className={lang === "my" ? "font-padauk" : undefined} lang={lang === "my" ? "my" : "en"}>
        <HeroSection phase={phase} lang={lang} t={t} heroVideoRef={heroVideoRef} />
        <div inert={phase === "open" ? undefined : true}>
          <PhotoCarousel />
          <InvitationDetails lang={lang} setLang={setLang} t={t} />
        </div>

        {entranceVisible && (
          <GoldenEnvelope
            phase={phase === "sealed" ? "sealed" : "opening"}
            revealing={phase === "open"}
            onOpen={openInvitation}
            onOpened={finishOpening}
            envelopeVideoRef={envelopeVideoRef}
            heroVideoRef={heroVideoRef}
          />
        )}

        {phase !== "sealed" && (
          <button
            type="button"
            onClick={toggleMute}
            aria-pressed={muted}
            aria-label={muted ? t.unmute : t.mute}
            className="pointer-events-auto fixed top-[max(1rem,env(safe-area-inset-top))] right-[max(1rem,env(safe-area-inset-right))] z-50 grid h-11 w-11 place-items-center rounded-full border border-white/35 bg-black/35 text-[#f8f1e3] shadow-[0_8px_20px_rgba(0,0,0,0.25)] backdrop-blur-md"
          >
            {muted ? <VolumeX size={18} strokeWidth={1.75} /> : <Volume2 size={18} strokeWidth={1.75} />}
          </button>
        )}
      </main>
    </MotionConfig>
  );
}
