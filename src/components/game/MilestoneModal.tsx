"use client";

/* eslint-disable @next/next/no-img-element */
import { useState } from "react";
import { MILESTONE_STATIONS, type MilestoneStation } from "@/data/milestones";

interface MilestoneModalProps {
  station: MilestoneStation | null;
  albumOpen: boolean;
  visitedIds: Set<string>;
  onSelectStation: (station: MilestoneStation) => void;
  onClose: () => void;
}

function IllustratedMilestoneFrame({ station }: { station: MilestoneStation }) {
  const [imgFailed, setImgFailed] = useState(false);
  const showRealPhoto = Boolean(station.photoSrc) && !imgFailed;

  if (showRealPhoto) {
    return (
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-black/10 bg-[#f4efe4]">
        <img
          src={station.photoSrc}
          alt={station.title}
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover"
        />
        <span className="absolute top-2.5 left-2.5 rounded-full bg-[var(--ink-charcoal)]/80 px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.12em] text-[#faf8f2] uppercase backdrop-blur-xs">
          {station.ageBadge}
        </span>
      </div>
    );
  }

  return (
    <div
      className="relative flex aspect-[4/3] w-full flex-col items-center justify-center overflow-hidden rounded-xl border border-black/10 px-4 py-3 text-center"
      style={{
        background: `radial-gradient(circle at 50% 38%, #ffffff 0%, ${station.themeBg} 72%)`,
      }}
    >
      {/* Decorative botanical corners */}
      <img
        src="/assets/leaf13.webp"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute -top-4 -left-4 h-20 w-20 rotate-[140deg] object-contain opacity-35"
      />
      <img
        src="/assets/leaf13.webp"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute -right-4 -bottom-4 h-20 w-20 -rotate-[40deg] object-contain opacity-35"
      />

      {/* Station & Age Ribbon */}
      <div
        className="mb-1.5 inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-[10px] font-semibold tracking-[0.14em] text-white uppercase shadow-2xs"
        style={{ backgroundColor: station.themeAccent }}
      >
        <span>Station {station.stationNumber}</span>
        <span>&middot;</span>
        <span>{station.ageBadge}</span>
      </div>

      {/* Partner Watercolor Illustration */}
      <div className="relative flex h-[56%] items-center justify-center">
        <img
          src={station.partnerSrc}
          alt={station.partnerName}
          className="h-full w-auto max-w-[140px] object-contain drop-shadow-[0_6px_12px_rgba(32,40,26,0.14)]"
        />
      </div>

      <p className="mt-1.5 text-[11px] font-medium tracking-[0.06em] text-[var(--ink-muted)]">
        {station.keepsakeIcon} Illustrated Keepsake &middot; Photo Ready
      </p>
    </div>
  );
}

export function MilestoneModal({
  station,
  albumOpen,
  visitedIds,
  onSelectStation,
  onClose,
}: MilestoneModalProps) {
  if (!station && !albumOpen) return null;

  if (albumOpen && !station) {
    const preBirthdayDone = MILESTONE_STATIONS.slice(0, 12).filter((s) =>
      visitedIds.has(s.id)
    ).length;

    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Milestone Scrapbook Album"
        className="absolute inset-0 z-[40] flex items-center justify-center bg-[oklch(0.18_0.025_138/0.58)] p-3 backdrop-blur-sm"
      >
        <div className="relative flex max-h-[90%] w-full max-w-[560px] flex-col overflow-hidden rounded-2xl border border-[oklch(0.75_0.018_120/0.75)] bg-[var(--card-paper)] shadow-2xl">
          <div className="flex items-center justify-between border-b border-[var(--sage-rule)]/35 px-4 py-3">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.18em] text-[var(--leaf-moss)] uppercase">
                First-Year Scrapbook
              </p>
              <h2 className="font-serif-display text-base font-semibold text-[var(--ink-charcoal)]">
                Milestone Album ({visitedIds.size} / {MILESTONE_STATIONS.length})
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close album"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[var(--sage-rule)]/45 text-lg text-[var(--ink-charcoal)] transition-colors hover:bg-black/5"
            >
              &times;
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5 overflow-y-auto p-3.5 sm:grid-cols-3">
            {MILESTONE_STATIONS.map((s) => {
              const unlocked = visitedIds.has(s.id);
              const isBirthday = s.stationNumber === 13;
              return (
                <button
                  key={s.id}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => unlocked && onSelectStation(s)}
                  className={`group flex flex-col items-center rounded-xl border p-2.5 text-center transition-all ${
                    unlocked
                      ? "cursor-pointer border-[var(--sage-rule)]/55 bg-white shadow-xs hover:-translate-y-0.5 hover:border-[var(--gold-foil)]"
                      : "cursor-not-allowed border-dashed border-[var(--sage-rule)]/45 bg-[#f2eee3]/75 opacity-80"
                  }`}
                >
                  <div
                    className="flex h-16 w-full items-center justify-center overflow-hidden rounded-lg"
                    style={{
                      backgroundColor: unlocked ? s.themeBg : "#e7e2d4",
                    }}
                  >
                    {unlocked ? (
                      s.photoSrc ? (
                        <img
                          src={s.photoSrc}
                          alt={s.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <img
                          src={s.partnerSrc}
                          alt={s.partnerName}
                          className="h-14 w-auto object-contain"
                        />
                      )
                    ) : (
                      <span className="text-lg font-semibold text-[var(--ink-muted)]">
                        {isBirthday ? "🎂" : `#${s.stationNumber}`}
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-[10px] font-semibold tracking-[0.1em] text-[var(--leaf-moss)] uppercase">
                    {s.stationNumber}. {s.monthLabel}
                  </p>
                  <p className="mt-0.5 line-clamp-1 text-[11px] font-medium text-[var(--ink-charcoal)]">
                    {unlocked
                      ? s.partnerName
                      : isBirthday
                        ? `${preBirthdayDone}/12 to unlock`
                        : s.biome}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  if (!station) return null;

  const unlockedStations = MILESTONE_STATIONS.filter((s) =>
    visitedIds.has(s.id)
  );
  const currentIdx = unlockedStations.findIndex((s) => s.id === station.id);
  const prevStation = currentIdx > 0 ? unlockedStations[currentIdx - 1] : null;
  const nextStation =
    currentIdx >= 0 && currentIdx < unlockedStations.length - 1
      ? unlockedStations[currentIdx + 1]
      : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${station.monthLabel}: ${station.title}`}
      className="absolute inset-0 z-[40] flex items-center justify-center bg-[oklch(0.18_0.025_138/0.58)] p-3 backdrop-blur-sm"
    >
      <div className="relative flex max-h-[92%] w-full max-w-[400px] flex-col overflow-hidden rounded-2xl border border-[oklch(0.75_0.018_120/0.75)] bg-[var(--card-paper)] p-4 shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.16em] text-[var(--leaf-moss)] uppercase">
              Station {station.stationNumber} of 13 &middot; {station.biome}
            </p>
            <h2 className="font-serif-display mt-0.5 text-lg leading-snug font-semibold text-[var(--ink-charcoal)]">
              {station.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close milestone card"
            className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--sage-rule)]/45 text-base text-[var(--ink-charcoal)] transition-colors hover:bg-black/5"
          >
            &times;
          </button>
        </div>

        {/* Polaroid / Illustrated Frame */}
        <div className="mt-3 overflow-y-auto pr-0.5">
          <div className="rounded-2xl border border-[var(--sage-rule)]/40 bg-white p-2.5 shadow-xs">
            <IllustratedMilestoneFrame station={station} />
            <p className="font-hand mt-2.5 px-1 text-center text-base leading-snug text-[var(--ink-charcoal)]">
              {station.monthLabel} &mdash; {station.caption}
            </p>
          </div>

          {/* Partner Animal Quote */}
          <div className="mt-3 flex items-center gap-2.5 rounded-xl border border-[var(--sage-rule)]/40 bg-[#f3efe3]/85 px-3 py-2">
            <img
              src={station.partnerSrc}
              alt={station.partnerName}
              className="h-10 w-10 shrink-0 object-contain"
            />
            <div className="min-w-0">
              <p className="text-[10px] font-semibold tracking-[0.12em] text-[var(--gold-foil)] uppercase">
                {station.partnerName} says
              </p>
              <p className="text-xs leading-snug text-[var(--ink-charcoal)]">
                &ldquo;{station.partnerQuote}&rdquo;
              </p>
            </div>
          </div>

          <p className="mt-2 px-1 text-center text-[11px] text-[var(--ink-muted)] italic">
            {station.activityHint}
          </p>
        </div>

        {/* Footer Controls */}
        <div className="mt-3 flex items-center justify-between gap-2 border-t border-[var(--sage-rule)]/30 pt-2.5">
          <div className="flex items-center gap-1.5">
            {prevStation && (
              <button
                type="button"
                onClick={() => onSelectStation(prevStation)}
                className="cursor-pointer rounded-full border border-[var(--sage-rule)]/55 px-2.5 py-1 text-[11px] font-medium text-[var(--ink-charcoal)] hover:bg-black/5"
              >
                &larr; #{prevStation.stationNumber}
              </button>
            )}
            {nextStation && (
              <button
                type="button"
                onClick={() => onSelectStation(nextStation)}
                className="cursor-pointer rounded-full border border-[var(--sage-rule)]/55 px-2.5 py-1 text-[11px] font-medium text-[var(--ink-charcoal)] hover:bg-black/5"
              >
                #{nextStation.stationNumber} &rarr;
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-full bg-[var(--leaf-moss)] px-4 py-1.5 text-[11px] font-semibold tracking-[0.12em] text-[#faf8f2] uppercase shadow-xs transition-opacity hover:opacity-95"
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  );
}
