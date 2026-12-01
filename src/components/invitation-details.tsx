"use client";

import { MapPin } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useState, type FormEvent } from "react";
import { ADDRESS_EN, ADDRESS_JA, MAPS_URL, VENUE_PLACE, type Copy, type Lang } from "@/lib/copy";
import { confetti } from "@/lib/particles";

type Attendance = "accept" | "decline" | "";

type Reply = {
  name: string;
  attendance: Exclude<Attendance, "">;
};

function Rule() {
  return (
    <div className="flex items-center justify-center gap-3" aria-hidden>
      <span className="h-px w-14 bg-gradient-to-r from-transparent to-[#c6a15b]" />
      <svg width="8" height="8" viewBox="0 0 10 10" className="text-[#c6a15b]">
        <path d="M5 0 L10 5 L5 10 L0 5 Z" fill="currentColor" />
      </svg>
      <span className="h-px w-14 bg-gradient-to-l from-transparent to-[#c6a15b]" />
    </div>
  );
}

const reveal = {
  initial: { opacity: 0, y: 36 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.85, ease: [0.22, 1, 0.36, 1] as const },
};

function labelClass(lang: Lang) {
  return lang === "en"
    ? "font-cinzel text-[11px] uppercase tracking-[0.2em] text-[#8d7044]"
    : "font-padauk text-sm text-[#8d7044]";
}

export function InvitationDetails({
  lang,
  setLang,
  t,
}: {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: Copy;
}) {
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [attendance, setAttendance] = useState<Attendance>("");
  const [guests, setGuests] = useState(1);
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<{ name?: string; contact?: string; attendance?: string }>({});
  const [reply, setReply] = useState<Reply | null>(null);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: typeof errors = {};
    if (!name.trim()) nextErrors.name = t.nameRequired;
    if (!contact.trim()) nextErrors.contact = t.contactRequired;
    if (!attendance) nextErrors.attendance = t.attendanceRequired;
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0 || !attendance) return;
    setReply({ name: name.trim(), attendance });
  }

  const thanks =
    reply === null
      ? ""
      : (reply.attendance === "accept" ? t.thanksAccept : t.thanksDecline).replace(
          "{name}",
          reply.name,
        );

  return (
    <section id="details" className="ivory-stage px-5 py-16 sm:py-20">
      <div className="mx-auto flex w-full max-w-md flex-col gap-8">
        <motion.div className="flex flex-col gap-8" {...reveal}>
        <div className="z-20 flex justify-center">
          <div
            role="group"
            aria-label={t.language}
            className="lang-pill inline-flex rounded-full border border-[#c6a15b]/45 bg-[#fffaf3]/85 p-1 shadow-[0_8px_24px_rgba(70,48,18,0.08)] backdrop-blur-md"
          >
            <button
              type="button"
              aria-pressed={lang === "my"}
              onClick={() => setLang("my")}
              className="font-padauk rounded-full px-4 py-2 text-sm text-[#5c4b34]"
            >
              မြန်မာ
            </button>
            <button
              type="button"
              aria-pressed={lang === "en"}
              onClick={() => setLang("en")}
              className="font-cinzel rounded-full px-4 py-2 text-[12px] tracking-[0.14em] text-[#5c4b34]"
            >
              English
            </button>
          </div>
        </div>

        <header className="text-center">
          <p className={labelClass(lang)}>{t.families}</p>
          <h2
            className={`mt-3 text-balance text-[#2a2318] ${
              lang === "en" ? "font-playfair text-4xl leading-tight" : "font-padauk text-3xl font-bold leading-snug"
            }`}
          >
            {t.names}
          </h2>
          <p
            className={`mx-auto mt-4 max-w-sm text-[#5c5146] ${
              lang === "en" ? "font-playfair text-lg italic leading-relaxed" : "font-padauk text-base leading-8"
            }`}
          >
            {t.honour}
          </p>
        </header>

        <Rule />

        <div className="invite-card rounded-2xl px-5 py-6">
          <p className={`text-center ${labelClass(lang)}`}>{t.dateLine}</p>
          <ol className="mt-6 space-y-6 border-l border-[#c6a15b]/45 pl-5">
            <li className="relative">
              <span className="absolute -left-[1.42rem] top-1.5 h-2.5 w-2.5 rounded-full bg-[#c6a15b] ring-4 ring-[#f7f1e6]" />
              <p className={labelClass(lang)}>{t.ceremony}</p>
              <p className={`mt-1 text-[#2a2318] ${lang === "en" ? "font-playfair text-2xl" : "font-padauk text-xl font-bold"}`}>
                {t.ceremonyTime}
              </p>
            </li>
            <li className="relative">
              <span className="absolute -left-[1.42rem] top-1.5 h-2.5 w-2.5 rounded-full bg-[#c6a15b] ring-4 ring-[#f7f1e6]" />
              <p className={labelClass(lang)}>{t.reception}</p>
              <p className={`mt-1 text-[#2a2318] ${lang === "en" ? "font-playfair text-2xl" : "font-padauk text-xl font-bold"}`}>
                {t.receptionTime}
              </p>
              <p className={`mt-1 text-[#6a5c4c] ${lang === "en" ? "text-sm italic" : "font-padauk text-sm leading-7"}`}>
                {t.receptionNote}
              </p>
            </li>
          </ol>

          <div className="mt-6 border-t border-[#e4d3b4] pt-5 text-center">
            <p className="font-playfair text-2xl text-[#2a2318]">{t.venue}</p>
            <p className={`mt-1 text-[#6a5c4c] ${lang === "en" ? "text-sm" : "font-padauk text-sm leading-7"}`}>
              {t.locatedIn} {VENUE_PLACE}
            </p>
            <div className="mt-4 space-y-2">
              <a
                href={MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="block select-text text-sm leading-relaxed text-[#5c5146] underline decoration-[#c6a15b]/50 underline-offset-4"
              >
                {ADDRESS_EN}
              </a>
              <a
                href={MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="block select-text text-sm leading-relaxed text-[#5c5146] underline decoration-[#c6a15b]/50 underline-offset-4"
                style={{ fontFamily: "system-ui, sans-serif" }}
              >
                {ADDRESS_JA}
              </a>
            </div>
            <p
              className={`mx-auto mt-4 max-w-xs text-[#6d5e4e] ${
                lang === "en" ? "text-sm italic leading-relaxed" : "font-padauk text-sm leading-7"
              }`}
            >
              {t.access}
            </p>
            <p className={`mt-3 ${labelClass(lang)}`}>
              {t.attireLabel}
              <span className={`ml-2 text-[#2a2318] ${lang === "en" ? "normal-case tracking-normal" : ""}`}>
                {t.attire}
              </span>
            </p>
            <a
              href={MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={`gold-button mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3.5 ${
                lang === "en"
                  ? "font-cinzel text-[12px] uppercase tracking-[0.16em]"
                  : "font-padauk text-base"
              }`}
            >
              <MapPin size={16} strokeWidth={1.75} aria-hidden />
              {t.maps}
            </a>
          </div>
        </div>
        </motion.div>

        <motion.div id="rsvp" className="invite-card relative overflow-hidden rounded-2xl px-5 py-7" {...reveal}>
          <AnimatePresence mode="wait">
            {reply === null ? (
              <motion.div
                key="form"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35 }}
              >
              <form onSubmit={submit} noValidate className="flex flex-col gap-6">
                <div className="text-center">
                  <h2
                    className={
                      lang === "en"
                        ? "font-playfair text-4xl text-[#2a2318]"
                        : "font-padauk text-3xl font-bold text-[#2a2318]"
                    }
                  >
                    {t.rsvpTitle}
                  </h2>
                  <p className={`mt-2 text-[#6a5c4c] ${lang === "en" ? "italic" : "font-padauk text-sm leading-7"}`}>
                    {t.rsvpSubtitle}
                  </p>
                </div>

                <label className="block">
                  <span className={labelClass(lang)}>{t.fullName}</span>
                  <input
                    className={`invite-field ${lang === "my" ? "font-padauk" : "font-playfair"}`}
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder={t.fullNamePh}
                    autoComplete="name"
                    maxLength={80}
                  />
                  {errors.name && <span className="mt-1 block text-sm text-[#8d4b32]">{errors.name}</span>}
                </label>

                <label className="block">
                  <span className={labelClass(lang)}>{t.contact}</span>
                  <input
                    className={`invite-field ${lang === "my" ? "font-padauk" : "font-playfair"}`}
                    value={contact}
                    onChange={(event) => setContact(event.target.value)}
                    placeholder={t.contactPh}
                    autoComplete="tel"
                    maxLength={60}
                  />
                  {errors.contact && (
                    <span className="mt-1 block text-sm text-[#8d4b32]">{errors.contact}</span>
                  )}
                </label>

                <fieldset>
                  <legend className={labelClass(lang)}>{t.attendance}</legend>
                  <div className="mt-3 grid gap-2">
                    {(
                      [
                        ["accept", t.accept],
                        ["decline", t.decline],
                      ] as const
                    ).map(([value, label]) => (
                      <button
                        key={value}
                        type="button"
                        role="radio"
                        aria-checked={attendance === value}
                        onClick={() => setAttendance(value)}
                        className={`choice rounded-full px-4 py-3 text-center ${
                          lang === "en" ? "font-playfair text-base" : "font-padauk text-base"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  {errors.attendance && (
                    <span className="mt-2 block text-sm text-[#8d4b32]">{errors.attendance}</span>
                  )}
                </fieldset>

                <fieldset>
                  <legend className={labelClass(lang)}>{t.guests}</legend>
                  <div className="mt-3 grid grid-cols-5 gap-2">
                    {[1, 2, 3, 4, 5].map((count) => (
                      <button
                        key={count}
                        type="button"
                        aria-pressed={guests === count}
                        onClick={() => setGuests(count)}
                        className={`rounded-full py-2.5 font-playfair text-lg ${
                          guests === count
                            ? "bg-gradient-to-b from-[#f2d9a0] to-[#a07c3a] text-[#2a2116]"
                            : "border border-[#c6a15b]/50 bg-[#fffaf3] text-[#3a3126]"
                        }`}
                      >
                        {count}
                      </button>
                    ))}
                  </div>
                </fieldset>

                <label className="block">
                  <span className={labelClass(lang)}>{t.notes}</span>
                  <textarea
                    className={`invite-field resize-none ${lang === "my" ? "font-padauk" : "font-playfair"}`}
                    rows={3}
                    value={notes}
                    onChange={(event) => setNotes(event.target.value)}
                    placeholder={t.notesPh}
                    maxLength={400}
                  />
                </label>

                <button
                  type="submit"
                  className={`gold-button rounded-full px-5 py-3.5 ${
                    lang === "en"
                      ? "font-cinzel text-[12px] uppercase tracking-[0.18em]"
                      : "font-padauk text-base"
                  }`}
                >
                  {t.submit}
                </button>
              </form>
              </motion.div>
            ) : (
              <motion.div
                key="thanks"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
                className="relative px-2 py-6 text-center"
                role="status"
              >
                <div className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-full border border-[#d4af37] font-cinzel text-sm tracking-[0.12em] text-[#8a6a2f]">
                  N & L
                </div>
                <h2
                  className={
                    lang === "en"
                      ? "font-playfair text-4xl text-[#2a2318]"
                      : "font-padauk text-3xl font-bold text-[#2a2318]"
                  }
                >
                  {t.thanksTitle}
                </h2>
                <p
                  className={`mx-auto mt-4 max-w-sm text-[#5c5146] ${
                    lang === "en" ? "text-lg leading-relaxed" : "font-padauk text-base leading-8"
                  }`}
                >
                  {thanks}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        <p
          className={`pb-6 text-center text-[#8d7044] ${
            lang === "en" ? "font-cinzel text-[11px] uppercase tracking-[0.22em]" : "font-padauk text-sm"
          }`}
        >
          {t.closing}
        </p>
      </div>

      {reply !== null && (
        <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden>
          {confetti.map((piece) => (
            <motion.span
              key={piece.id}
              className="absolute top-0"
              style={{
                left: `${piece.x}%`,
                width: piece.w,
                height: piece.h,
                background: piece.color,
                borderRadius: piece.round ? 999 : 1,
              }}
              initial={{ y: -24, x: 0, rotate: 0, opacity: 1 }}
              animate={{ y: "105vh", x: piece.drift, rotate: piece.spin, opacity: [1, 1, 0] }}
              transition={{ duration: piece.duration, delay: piece.delay, ease: "easeIn" }}
            />
          ))}
        </div>
      )}
    </section>
  );
}
