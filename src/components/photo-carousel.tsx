"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";

const PHOTOS = [
  { src: "/IMG_7875.JPG", alt: "Nyein Ko Ko and Lei Yee Win together" },
  { src: "/IMG_7876.JPG", alt: "Nyein Ko Ko and Lei Yee Win beneath the cherry blossoms" },
  { src: "/IMG_7877.JPG", alt: "Nyein Ko Ko and Lei Yee Win on their wedding day" },
  { src: "/IMG_7878.JPG", alt: "Nyein Ko Ko and Lei Yee Win outdoors" },
];

export function PhotoCarousel() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setIndex((current) => (current + 1) % PHOTOS.length);
    }, 3500);
    return () => window.clearTimeout(timer);
  }, [index]);

  return (
    <motion.section
      id="moments"
      className="ivory-stage scroll-mt-6 px-5 pt-16 pb-4 sm:pt-20"
      aria-label="Our Cherished Moments"
      initial={{ opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="mx-auto w-full max-w-md">
        <h2 className="text-center font-cinzel text-sm tracking-[0.22em] text-[#8d7044]">
          Our Cherished Moments
        </h2>
        <div className="relative mt-6 aspect-[4/5] overflow-hidden rounded-2xl border border-[#e4cf9a] shadow-[0_22px_50px_rgba(90,56,32,0.14)]">
          {PHOTOS.map((photo, photoIndex) => (
            <Image
              key={photo.src}
              src={photo.src}
              alt={photo.alt}
              fill
              sizes="(max-width: 448px) 100vw, 448px"
              className={`moment-photo object-cover transition-opacity duration-1000 ease-out ${
                photoIndex === index ? "is-active opacity-100" : "opacity-0"
              }`}
            />
          ))}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/40 to-transparent" />
          <div className="absolute inset-x-0 bottom-4 flex items-center justify-center gap-2.5">
            {PHOTOS.map((photo, photoIndex) => (
              <button
                key={photo.src}
                type="button"
                aria-label={`Show photo ${photoIndex + 1}`}
                aria-current={photoIndex === index ? "true" : undefined}
                onClick={() => setIndex(photoIndex)}
                className={`h-2.5 w-2.5 rounded-full transition-all duration-500 ${
                  photoIndex === index
                    ? "scale-110 bg-[#f6e7c2] shadow-[0_0_12px_rgba(246,231,194,0.95)]"
                    : "bg-white/55 hover:bg-white/80"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </motion.section>
  );
}
