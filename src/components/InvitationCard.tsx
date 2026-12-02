import Image from "next/image";
import type { InvitationConfig } from "@/data/invitation";
import { AnimalParade } from "./AnimalParade";
import { FoliageLayer } from "./FoliageLayer";

interface InvitationCardProps {
  config: InvitationConfig;
  revealed?: boolean;
  canExplore?: boolean;
  onExploreMap?: () => void;
}

export function InvitationCard({
  config,
  revealed = true,
  canExplore = false,
  onExploreMap,
}: InvitationCardProps) {
  return (
    <article
      aria-label={`${config.celebrationLine} Digital Invitation`}
      className={`cotton-card relative h-full w-full overflow-hidden [container-type:inline-size] transition-[transform,opacity,filter] duration-[2150ms] delay-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        revealed
          ? "scale-100 opacity-100 blur-0"
          : "scale-[0.88] opacity-0 blur-[10px]"
      }`}
    >
      {/* Subtle cotton paper grain */}
      <div
        aria-hidden="true"
        className="paper-grain pointer-events-none absolute inset-0 z-[1]"
      />

      {/* Watercolor foliage border */}
      <FoliageLayer />

      {/* Center invitation typography — vertically balanced between safe-area canopy and animals */}
      <div
        className={`relative z-[20] flex h-full flex-col items-center justify-center px-[max(8.5cqw,env(safe-area-inset-left))] pr-[max(8.5cqw,env(safe-area-inset-right))] pt-[calc(env(safe-area-inset-top,0px)+10cqw)] pb-[calc(env(safe-area-inset-bottom,0px)+35cqw)] text-center transition-[transform,opacity] duration-[1700ms] delay-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          revealed ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0"
        }`}
      >
        {/* Soft sunlight glow behind gold foil lockup */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[22%] left-1/2 h-[34cqw] w-[72cqw] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,oklch(0.92_0.065_86/0.24)_0%,transparent_72%)]"
        />

        {/* Hero lockup: "wild ONE" with brushed gold foil & ray of light reflection */}
        <header className="relative flex flex-col items-center select-none">
          <div className="relative z-[2] -mb-[5.4cqw] flex translate-x-[1.5cqw] items-center">
            <svg
              aria-hidden="true"
              viewBox="0 0 120 20"
              className="-mr-[2.2cqw] h-[3.2cqw] w-[14cqw] translate-y-[1.4cqw] text-[var(--ink-charcoal)]"
              fill="none"
            >
              <path
                d="M2 11 C38 11, 78 10, 118 8"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
              />
            </svg>
            <span
              className="font-script text-[13.5cqw] leading-[0.88] tracking-[0.01em] text-[var(--ink-charcoal)]"
              style={{ fontWeight: 400 }}
            >
              {config.headlineTop}
            </span>
          </div>

          <h1 className="sr-only">{config.headlineMain}</h1>
          <svg
            aria-hidden="true"
            viewBox="0 0 340 112"
            className="relative z-[1] h-auto w-[56cqw] overflow-visible drop-shadow-[0_1.5px_1.5px_rgba(105,78,20,0.2)]"
          >
            <defs>
              <linearGradient
                id="gold-foil-base"
                x1="8%"
                y1="0%"
                x2="92%"
                y2="100%"
              >
                <stop offset="0%" stopColor="#946F20" />
                <stop offset="22%" stopColor="#E1C46E" />
                <stop offset="44%" stopColor="#B38A30" />
                <stop offset="66%" stopColor="#F5E6A6" />
                <stop offset="84%" stopColor="#BC9339" />
                <stop offset="100%" stopColor="#8D681D" />
              </linearGradient>

              <linearGradient
                id="gold-light-ray"
                gradientUnits="userSpaceOnUse"
                x1="-60"
                y1="0"
                x2="130"
                y2="112"
              >
                <stop offset="0%" stopColor="#FFF8DE" stopOpacity="0" />
                <stop offset="36%" stopColor="#FFF8DE" stopOpacity="0" />
                <stop offset="47%" stopColor="#FFF9E2" stopOpacity="0.68" />
                <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.92" />
                <stop offset="53%" stopColor="#FFF9E2" stopOpacity="0.65" />
                <stop offset="64%" stopColor="#FFF8DE" stopOpacity="0" />
                <stop offset="100%" stopColor="#FFF8DE" stopOpacity="0" />
                <animateTransform
                  attributeName="gradientTransform"
                  type="translate"
                  values="-260 0; 440 0; 440 0"
                  keyTimes="0; 0.42; 1"
                  dur="5.8s"
                  repeatCount="indefinite"
                />
              </linearGradient>
            </defs>

            <text
              x="170"
              y="90"
              textAnchor="middle"
              fill="url(#gold-foil-base)"
              style={{
                fontFamily: "var(--font-display-serif), Georgia, serif",
                fontWeight: 700,
                fontSize: "102px",
                letterSpacing: "4px",
              }}
            >
              {config.headlineMain}
            </text>

            <text
              x="170"
              y="90"
              textAnchor="middle"
              fill="url(#gold-light-ray)"
              style={{
                fontFamily: "var(--font-display-serif), Georgia, serif",
                fontWeight: 700,
                fontSize: "102px",
                letterSpacing: "4px",
              }}
            >
              {config.headlineMain}
            </text>
          </svg>
        </header>

        {/* Kicker */}
        <p className="mt-[2.2cqw] text-[2.5cqw] font-normal tracking-[0.19em] text-[var(--ink-charcoal)] uppercase">
          {config.kicker}
        </p>

        {/* Child's name & 1st Birthday */}
        <p className="font-hand mt-[2.6cqw] text-[5.9cqw] leading-[1.15] text-[var(--ink-charcoal)]">
          {config.celebrationLine}
        </p>

        {/* Double-ruled Date & Time row with center botanical sprig */}
        <div className="mt-[2.6cqw] grid w-[68cqw] grid-cols-[1fr_auto_1fr] items-center gap-[2.2cqw]">
          <div className="border-y border-[var(--sage-rule)] py-[1.35cqw] text-[3.3cqw] font-normal tracking-[0.14em] text-[var(--ink-charcoal)] uppercase">
            {config.dateDisplay}
          </div>

          <div
            aria-hidden="true"
            className="flex items-center justify-center"
          >
            <Image
              src="/assets/leaf13.webp"
              alt=""
              width={749}
              height={1000}
              className="h-[7.5cqw] w-[7.5cqw] rotate-[18deg] object-contain opacity-90"
              sizes="60px"
            />
          </div>

          <div className="border-y border-[var(--sage-rule)] py-[1.35cqw] text-[3.3cqw] font-normal tracking-[0.14em] text-[var(--ink-charcoal)] uppercase">
            {config.timeDisplay}
          </div>
        </div>

        {/* Venue address */}
        <p className="mt-[3cqw] text-[2.35cqw] font-normal tracking-[0.14em] text-[var(--ink-charcoal)] uppercase">
          {config.venueLine}
        </p>

        {/* Explore 2D Safari Map CTA directly below venue */}
        {onExploreMap && (
          <button
            type="button"
            disabled={!canExplore}
            onClick={onExploreMap}
            className={`mt-[3.2cqw] inline-flex items-center gap-[1.6cqw] rounded-full border border-[var(--sage-rule)]/80 bg-[oklch(0.985_0.008_90/0.9)] px-[4.4cqw] py-[1.6cqw] text-[2.3cqw] font-medium tracking-[0.16em] text-[var(--ink-charcoal)] uppercase shadow-[0_6px_18px_-6px_rgba(40,54,32,0.18)] backdrop-blur-xs transition-[transform,opacity,background-color,border-color] duration-300 ease-out hover:scale-[1.03] hover:border-[var(--gold-foil)] hover:bg-[#faf7ec] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--leaf-moss)] ${
              canExplore
                ? "cursor-pointer opacity-100"
                : "pointer-events-none opacity-0"
            }`}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-[3.2cqw] w-[3.2cqw] text-[var(--leaf-moss)]"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
            </svg>
            Explore Map
          </button>
        )}
      </div>

      {/* Bottom watercolor animal parade */}
      <AnimalParade />
    </article>
  );
}
