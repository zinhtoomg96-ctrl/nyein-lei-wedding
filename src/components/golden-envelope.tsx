"use client";

import Image from "next/image";
import { useEffect, useState, type RefObject } from "react";
import { petals } from "@/lib/particles";

type Phase = "sealed" | "opening";

const inlineVideo = { "webkit-playsinline": "true" } as const;

function arm(video: HTMLVideoElement | null) {
  if (!video) return;
  video.muted = true;
  video.defaultMuted = true;
  video.playsInline = true;
  video.setAttribute("playsinline", "true");
  video.setAttribute("webkit-playsinline", "true");
}

export function GoldenEnvelope({
  phase,
  revealing,
  onOpen,
  onOpened,
  envelopeVideoRef,
  heroVideoRef,
}: {
  phase: Phase;
  revealing: boolean;
  onOpen: () => void;
  onOpened: () => void;
  envelopeVideoRef: RefObject<HTMLVideoElement | null>;
  heroVideoRef: RefObject<HTMLVideoElement | null>;
}) {
  const opening = phase === "opening";
  const [filmStarted, setFilmStarted] = useState(false);

  useEffect(() => {
    const video = envelopeVideoRef.current;
    if (!video) return;
    arm(video);
    video.preload = "auto";
    if (video.readyState < 2) video.load();
  }, [envelopeVideoRef]);

  function tapSeal() {
    if (filmStarted || revealing) return;
    const envelope = envelopeVideoRef.current;
    const hero = heroVideoRef.current;
    arm(envelope);
    arm(hero);
    if (envelope && envelope.currentTime > 0.05) {
      try {
        envelope.currentTime = 0;
      } catch {
        /* metadata may still be loading */
      }
    }
    // play() has to run inside the tap. A later effect loses the gesture on Safari.
    void envelope?.play().catch(() => undefined);
    void hero
      ?.play()
      .then(() => {
        // Both films are the same length. Letting the couple film run
        // would restart it — and stall — at the exact moment we reveal it.
        // The first painted frame stays up behind the envelope instead.
        const holdFirstFrame = () => {
          if (!hero || hero.currentTime > 0.05 || hero.readyState >= 2) {
            hero?.pause();
            return;
          }
          requestAnimationFrame(holdFirstFrame);
        };
        requestAnimationFrame(holdFirstFrame);
      })
      .catch(() => undefined);
    onOpen();
  }

  function finishFilm() {
    const hero = heroVideoRef.current;
    arm(hero);
    void hero?.play().catch(() => undefined);
    onOpened();
  }

  return (
    <div className={`blossom-stage fixed inset-0 z-30 ${revealing ? "is-revealing" : ""}`}>
      <div className="blossom-blur pointer-events-none absolute" aria-hidden />
      <div className="blossom-glow pointer-events-none absolute inset-0" />
      <PetalField front={false} />

      <div className="envelope-perspective">
        <div className="media-frame envelope-glide mx-auto max-h-[90vh] w-full max-w-md overflow-hidden rounded-3xl shadow-2xl">
          <button
            type="button"
            className="envelope-card"
            onClick={tapSeal}
            disabled={filmStarted || revealing}
            aria-label="Tap to Open"
          >
            <Image
              src="/envelope-cover.png"
              alt=""
              fill
              priority
              sizes="(max-width: 448px) 100vw, 448px"
              draggable={false}
              className="object-contain"
            />
            <span className="seal-ring" aria-hidden />
            <span className="seal-ring seal-ring-late" aria-hidden />
            <span className="tap-open font-cinzel">Tap to Open</span>
          </button>
          <video
            ref={envelopeVideoRef}
            className={`opening-film ${filmStarted ? "is-playing" : ""}`}
            src="/envelope-open.mp4"
            muted
            playsInline
            preload="auto"
            {...inlineVideo}
            onPlaying={() => setFilmStarted(true)}
            onEnded={finishFilm}
            onError={() => {
              if (opening) onOpened();
            }}
          />
        </div>
      </div>

      <PetalField front />
    </div>
  );
}

function PetalField({ front }: { front: boolean }) {
  return (
    <div className={`pointer-events-none absolute inset-0 ${front ? "z-[6]" : "z-[1]"}`} aria-hidden>
      {petals
        .filter((petal) => petal.front === front)
        .map((petal) => (
          <span
            key={petal.id}
            className="petal"
            style={{
              left: `${petal.left}%`,
              width: `${petal.size}px`,
              height: `${Math.round(petal.size * 0.72)}px`,
              animationDuration: `${petal.duration}s`,
              animationDelay: `${petal.delay}s`,
              opacity: String(petal.opacity),
              ["--drift" as string]: `${petal.drift}px`,
              ["--spin" as string]: `${petal.spin}deg`,
            }}
          />
        ))}
    </div>
  );
}
