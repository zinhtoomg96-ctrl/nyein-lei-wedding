"use client";

import { motion } from "framer-motion";
import { dust } from "@/lib/particles";

export function GoldDust() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {dust.map((speck) => (
        <motion.span
          key={speck.id}
          className="absolute rounded-full bg-[#f6e7bf]"
          style={{
            left: `${speck.left}%`,
            top: `${speck.top}%`,
            width: `${speck.size}px`,
            height: `${speck.size}px`,
            boxShadow: "0 0 6px rgba(243, 226, 176, 0.8)",
          }}
          initial={{ opacity: speck.opacity * 0.4 }}
          animate={{
            y: [0, -18, 0],
            x: [0, speck.drift, 0],
            opacity: [speck.opacity * 0.35, speck.opacity, speck.opacity * 0.4],
          }}
          transition={{
            duration: speck.duration,
            delay: speck.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}
