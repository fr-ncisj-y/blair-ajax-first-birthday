"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  BG_MUSIC_SRC,
  EXPLORER_SPRITE_SHEETS,
  INVITATION_IMAGE_ASSETS,
} from "@/data/assets";
import type { InvitationConfig } from "@/data/invitation";
import { SafariAdventureGame } from "./game/SafariAdventureGame";
import { InvitationCard } from "./InvitationCard";

type ExperiencePhase =
  | "loading"
  | "ready"
  | "unlocking"
  | "clearing"
  | "entered";

interface InteractiveLeaf {
  id: string;
  clusterId: string;
  src: string;
  width: number;
  height: number;
  defaultSide: "left" | "right";
  baseRotate: number;
  positionClass: string;
  zIndex: number;
  sway?: "a" | "b";
  exitTiltOffset?: number;
}

interface ClearedCluster {
  tx: number;
  ty: number;
  rotDir: number;
}

const CLUSTER_ORDER = [
  "cluster-center",
  "cluster-mid-right",
  "cluster-mid-left",
  "cluster-bottom-right",
  "cluster-bottom-left",
  "cluster-upper-mid",
  "cluster-top-right",
  "cluster-top-left",
] as const;

// 16 dense edge-to-edge watercolor leaves grouped into 8 overlapping clusters
const INTERACTIVE_LEAVES: InteractiveLeaf[] = [
  // Cluster 1: Top-left canopy
  {
    id: "tl-monstera",
    clusterId: "cluster-top-left",
    src: "/assets/leaf2.webp",
    width: 784,
    height: 1000,
    defaultSide: "left",
    baseRotate: 136,
    positionClass: "top-[-14%] left-[-18%] w-[82%]",
    zIndex: 41,
    sway: "a",
  },
  {
    id: "tl-palm",
    clusterId: "cluster-top-left",
    src: "/assets/leaf1.webp",
    width: 750,
    height: 1000,
    defaultSide: "left",
    baseRotate: 158,
    positionClass: "top-[-10%] left-[4%] w-[74%]",
    zIndex: 42,
    exitTiltOffset: -10,
  },

  // Cluster 2: Top-right canopy
  {
    id: "tr-sage-palm",
    clusterId: "cluster-top-right",
    src: "/assets/leaf10.webp",
    width: 808,
    height: 1000,
    defaultSide: "right",
    baseRotate: -136,
    positionClass: "top-[-14%] right-[-18%] w-[84%]",
    zIndex: 41,
    sway: "b",
  },
  {
    id: "tr-monstera",
    clusterId: "cluster-top-right",
    src: "/assets/leaf2.webp",
    width: 784,
    height: 1000,
    defaultSide: "right",
    baseRotate: -152,
    positionClass: "top-[-8%] right-[2%] w-[76%]",
    zIndex: 42,
    exitTiltOffset: 10,
  },

  // Cluster 3: Upper-middle crown
  {
    id: "um-fern",
    clusterId: "cluster-upper-mid",
    src: "/assets/leaf8.webp",
    width: 800,
    height: 1000,
    defaultSide: "left",
    baseRotate: 176,
    positionClass: "top-[-16%] left-[18%] w-[76%]",
    zIndex: 43,
  },
  {
    id: "um-spray",
    clusterId: "cluster-upper-mid",
    src: "/assets/leaf14.webp",
    width: 749,
    height: 1000,
    defaultSide: "left",
    baseRotate: 146,
    positionClass: "top-[2%] left-[12%] w-[78%]",
    zIndex: 44,
    sway: "a",
    exitTiltOffset: -8,
  },

  // Cluster 4: Mid-left thicket + center-left edge coverage
  {
    id: "ml-banana",
    clusterId: "cluster-mid-left",
    src: "/assets/leaf11.webp",
    width: 769,
    height: 1000,
    defaultSide: "left",
    baseRotate: 76,
    positionClass: "top-[18%] left-[-20%] w-[84%]",
    zIndex: 44,
  },
  {
    id: "ml-edge-monstera",
    clusterId: "cluster-mid-left",
    src: "/assets/leaf2.webp",
    width: 784,
    height: 1000,
    defaultSide: "left",
    baseRotate: 92,
    positionClass: "top-[36%] left-[-26%] w-[86%]",
    zIndex: 45,
    sway: "a",
    exitTiltOffset: -8,
  },
  {
    id: "ml-calathea",
    clusterId: "cluster-mid-left",
    src: "/assets/leaf5.webp",
    width: 750,
    height: 1000,
    defaultSide: "left",
    baseRotate: 56,
    positionClass: "top-[32%] left-[-10%] w-[74%]",
    zIndex: 46,
    sway: "b",
    exitTiltOffset: -12,
  },

  // Cluster 5: Mid-right thicket + center-right edge coverage
  {
    id: "mr-banana",
    clusterId: "cluster-mid-right",
    src: "/assets/leaf4.webp",
    width: 699,
    height: 1000,
    defaultSide: "right",
    baseRotate: -78,
    positionClass: "top-[16%] right-[-18%] w-[82%]",
    zIndex: 44,
  },
  {
    id: "mr-edge-monstera",
    clusterId: "cluster-mid-right",
    src: "/assets/leaf2.webp",
    width: 784,
    height: 1000,
    defaultSide: "right",
    baseRotate: -94,
    positionClass: "top-[36%] right-[-26%] w-[88%]",
    zIndex: 45,
    sway: "b",
    exitTiltOffset: 8,
  },
  {
    id: "mr-eucalyptus",
    clusterId: "cluster-mid-right",
    src: "/assets/leaf16.webp",
    width: 687,
    height: 1000,
    defaultSide: "right",
    baseRotate: -58,
    positionClass: "top-[28%] right-[-8%] w-[76%]",
    zIndex: 46,
    sway: "a",
    exitTiltOffset: 12,
  },

  // Cluster 6: Center foreground foliage
  {
    id: "ct-monstera",
    clusterId: "cluster-center",
    src: "/assets/leaf2.webp",
    width: 784,
    height: 1000,
    defaultSide: "left",
    baseRotate: 16,
    positionClass: "top-[24%] left-[10%] w-[80%]",
    zIndex: 47,
    sway: "b",
  },
  {
    id: "ct-taro",
    clusterId: "cluster-center",
    src: "/assets/leaf9.webp",
    width: 789,
    height: 1000,
    defaultSide: "left",
    baseRotate: -22,
    positionClass: "top-[34%] right-[8%] w-[76%]",
    zIndex: 48,
    exitTiltOffset: 14,
  },

  // Cluster 7: Bottom-left undergrowth + center-bottom bush
  {
    id: "bl-sunpalm",
    clusterId: "cluster-bottom-left",
    src: "/assets/leaf6.webp",
    width: 781,
    height: 1000,
    defaultSide: "left",
    baseRotate: 28,
    positionClass: "bottom-[-14%] left-[-18%] w-[86%]",
    zIndex: 45,
    sway: "a",
  },
  {
    id: "bl-philo",
    clusterId: "cluster-bottom-left",
    src: "/assets/leaf7.webp",
    width: 765,
    height: 1000,
    defaultSide: "left",
    baseRotate: 12,
    positionClass: "bottom-[2%] left-[-6%] w-[76%]",
    zIndex: 46,
    exitTiltOffset: -10,
  },

  // Cluster 8: Bottom-right undergrowth + dense center-bottom bush
  {
    id: "bc-center-monstera",
    clusterId: "cluster-bottom-right",
    src: "/assets/leaf2.webp",
    width: 784,
    height: 1000,
    defaultSide: "right",
    baseRotate: 8,
    positionClass: "bottom-[-18%] left-[10%] w-[84%]",
    zIndex: 47,
    sway: "a",
    exitTiltOffset: -6,
  },
  {
    id: "bc-center-fern",
    clusterId: "cluster-bottom-right",
    src: "/assets/leaf8.webp",
    width: 800,
    height: 1000,
    defaultSide: "right",
    baseRotate: -16,
    positionClass: "bottom-[-14%] left-[22%] w-[76%]",
    zIndex: 48,
    sway: "b",
    exitTiltOffset: 14,
  },
  {
    id: "br-palm",
    clusterId: "cluster-bottom-right",
    src: "/assets/leaf1.webp",
    width: 750,
    height: 1000,
    defaultSide: "right",
    baseRotate: -32,
    positionClass: "bottom-[-14%] right-[-16%] w-[84%]",
    zIndex: 45,
    sway: "b",
  },
  {
    id: "br-bouquet",
    clusterId: "cluster-bottom-right",
    src: "/assets/leaf13.webp",
    width: 749,
    height: 1000,
    defaultSide: "right",
    baseRotate: -6,
    positionClass: "bottom-[-6%] left-[18%] w-[76%]",
    zIndex: 46,
    exitTiltOffset: 10,
  },
];

function preloadImage(src: string): Promise<void> {
  return new Promise((resolve) => {
    const img = new window.Image();
    let settled = false;
    const done = () => {
      if (settled) return;
      settled = true;
      resolve();
    };
    const timer = window.setTimeout(done, 8000);
    img.onload = () => {
      window.clearTimeout(timer);
      if (typeof img.decode === "function") {
        img.decode().catch(() => {}).finally(done);
      } else {
        done();
      }
    };
    img.onerror = () => {
      window.clearTimeout(timer);
      done();
    };
    img.src = src;
  });
}

async function preloadAudioWithProgress(
  src: string,
  onProgress: (ratio: number) => void
): Promise<string> {
  try {
    const response = await fetch(src);
    if (!response.ok || !response.body) {
      onProgress(1);
      return src;
    }

    const contentLengthHeader = response.headers.get("content-length");
    const totalBytes = contentLengthHeader
      ? Number.parseInt(contentLengthHeader, 10)
      : 0;
    const reader = response.body.getReader();
    const chunks: Uint8Array<ArrayBuffer>[] = [];
    let receivedBytes = 0;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        chunks.push(new Uint8Array(value));
        receivedBytes += value.byteLength;
        if (totalBytes > 0) {
          onProgress(Math.min(1, receivedBytes / totalBytes));
        }
      }
    }

    onProgress(1);
    const blob = new Blob(chunks, {
      type: response.headers.get("content-type") ?? "audio/mpeg",
    });
    return URL.createObjectURL(blob);
  } catch {
    onProgress(1);
    return src;
  }
}

export function JungleExperience({ config }: { config: InvitationConfig }) {
  const [phase, setPhase] = useState<ExperiencePhase>("loading");
  const [progress, setProgress] = useState(0);
  const [audioSrc, setAudioSrc] = useState<string>(BG_MUSIC_SRC);
  const [isMuted, setIsMuted] = useState(false);
  const [clearedClusters, setClearedClusters] = useState<
    Record<string, ClearedCluster>
  >({});
  const [hasTappedLeaf, setHasTappedLeaf] = useState(false);
  const [hintVisible, setHintVisible] = useState(false);
  const [isExploring, setIsExploring] = useState(false);
  const [hasMountedGame, setHasMountedGame] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const blobUrlRef = useRef<string | null>(null);
  const fadeRafRef = useRef<number | null>(null);
  const unlockTimerRef = useRef<number | null>(null);
  const finishTimerRef = useRef<number | null>(null);
  const leafRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    let cancelled = false;
    let imageProgress = 0;
    let audioProgress = 0;

    const updateTotalProgress = () => {
      if (cancelled) return;
      const pct = Math.round((imageProgress * 0.45 + audioProgress * 0.55) * 100);
      setProgress((prev) => Math.max(prev, Math.min(100, pct)));
    };

    let loadedImages = 0;
    const totalImages = INVITATION_IMAGE_ASSETS.length;

    const imagesAndFontsPromise = Promise.all([
      Promise.all(
        INVITATION_IMAGE_ASSETS.map((src) =>
          preloadImage(src).then(() => {
            loadedImages += 1;
            imageProgress = loadedImages / totalImages;
            updateTotalProgress();
          })
        )
      ),
      document.fonts?.ready.catch(() => {}) ?? Promise.resolve(),
    ]);

    const audioPromise = preloadAudioWithProgress(BG_MUSIC_SRC, (ratio) => {
      audioProgress = ratio;
      updateTotalProgress();
    });

    Promise.all([imagesAndFontsPromise, audioPromise]).then(([, resolvedSrc]) => {
      if (cancelled) {
        if (resolvedSrc.startsWith("blob:")) {
          URL.revokeObjectURL(resolvedSrc);
        }
        return;
      }
      if (resolvedSrc.startsWith("blob:")) {
        blobUrlRef.current = resolvedSrc;
      }
      setAudioSrc(resolvedSrc);
      setProgress(100);
      window.setTimeout(() => {
        if (!cancelled) {
          setPhase("ready");
        }
      }, 220);
    });

    return () => {
      cancelled = true;
      if (fadeRafRef.current !== null) {
        cancelAnimationFrame(fadeRafRef.current);
      }
      if (unlockTimerRef.current !== null) {
        clearTimeout(unlockTimerRef.current);
      }
      if (finishTimerRef.current !== null) {
        clearTimeout(finishTimerRef.current);
      }
      if (blobUrlRef.current) {
        URL.revokeObjectURL(blobUrlRef.current);
      }
    };
  }, []);

  const clearedClusterCount = Object.keys(clearedClusters).length;
  const totalClusters = CLUSTER_ORDER.length;

  // Keep iOS Safari & Android Chrome status/address/navigation bars tinted to the active scene
  useEffect(() => {
    const isLightInvitation =
      phase === "entered" ||
      (phase === "clearing" && clearedClusterCount >= totalClusters - 2);
    const targetColor = isLightInvitation ? "#faf8f2" : "#293b26";
    const targetScheme = isLightInvitation ? "light" : "dark";

    const themeMetas = document.querySelectorAll<HTMLMetaElement>(
      'meta[name="theme-color"]'
    );
    themeMetas.forEach((meta) => {
      meta.setAttribute("content", targetColor);
    });

    const msNavMeta = document.querySelector<HTMLMetaElement>(
      'meta[name="msapplication-navbutton-color"]'
    );
    if (msNavMeta) {
      msNavMeta.setAttribute("content", targetColor);
    }

    if (window.innerWidth < 640) {
      document.documentElement.style.backgroundColor = targetColor;
      document.body.style.backgroundColor = targetColor;
      document.documentElement.style.colorScheme = targetScheme;
    } else {
      document.documentElement.style.colorScheme = "light";
    }

    return () => {
      document.documentElement.style.backgroundColor = "";
      document.body.style.backgroundColor = "";
      document.documentElement.style.colorScheme = "";
    };
  }, [phase, clearedClusterCount, totalClusters]);

  useEffect(() => {
    if (phase === "clearing" && clearedClusterCount >= totalClusters) {
      finishTimerRef.current = window.setTimeout(() => {
        setPhase("entered");
      }, 780);
      return () => {
        if (finishTimerRef.current !== null) {
          clearTimeout(finishTimerRef.current);
        }
      };
    }
  }, [phase, clearedClusterCount, totalClusters]);

  // Quietly warm up explorer sprite sheets once the invitation is revealed
  useEffect(() => {
    if (phase !== "entered") return;
    preloadImage(EXPLORER_SPRITE_SHEETS.walk);
    preloadImage(EXPLORER_SPRITE_SHEETS.actions);
  }, [phase]);

  function fadeInAudio(audio: HTMLAudioElement, targetVolume = 0.58) {
    if (fadeRafRef.current !== null) {
      cancelAnimationFrame(fadeRafRef.current);
    }
    audio.volume = 0;
    const start = performance.now();
    const duration = 220;

    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      audio.volume = targetVolume * eased;
      if (t < 1) {
        fadeRafRef.current = requestAnimationFrame(step);
      }
    };
    fadeRafRef.current = requestAnimationFrame(step);
  }

  function handleAcceptMission() {
    if (phase !== "ready") return;

    const audio = audioRef.current;
    if (audio) {
      audio.muted = false;
      try {
        audio.currentTime = 1.6;
      } catch {
        // Ignore seek errors before metadata settles
      }
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === "function") {
        playPromise
          .then(() => {
            fadeInAudio(audio);
          })
          .catch(() => {
            // Gracefully continue even if browser blocks audio
          });
      }
    }

    // Smooth choreographed transition: frosted modal fades out while the blurred bush sharpens into focus
    setPhase("unlocking");
    unlockTimerRef.current = window.setTimeout(() => {
      setPhase("clearing");
      window.requestAnimationFrame(() => {
        setHintVisible(true);
      });
    }, 680);
  }

  function toggleMute() {
    const audio = audioRef.current;
    if (!audio) return;
    const nextMuted = !isMuted;
    audio.muted = nextMuted;
    if (!nextMuted && audio.paused) {
      audio.play().catch(() => {});
    }
    setIsMuted(nextMuted);
  }

  const dismissCluster = useCallback((leaf: InteractiveLeaf) => {
    setHasTappedLeaf(true);
    setClearedClusters((prev) => {
      if (prev[leaf.clusterId]) return prev;
      const dirX = leaf.defaultSide === "left" ? -1 : 1;
      return {
        ...prev,
        [leaf.clusterId]: {
          tx: dirX * 480,
          ty: -56,
          rotDir: dirX,
        },
      };
    });
  }, []);

  function findTopLeafAtPoint(
    clientX: number,
    clientY: number
  ): InteractiveLeaf | null {
    const ordered = [...INTERACTIVE_LEAVES].sort((a, b) => b.zIndex - a.zIndex);
    for (const leaf of ordered) {
      if (clearedClusters[leaf.clusterId]) continue;
      const el = leafRefs.current[leaf.id];
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      const padX = rect.width * 0.1;
      const padY = rect.height * 0.1;
      if (
        clientX >= rect.left + padX &&
        clientX <= rect.right - padX &&
        clientY >= rect.top + padY &&
        clientY <= rect.bottom - padY
      ) {
        return leaf;
      }
    }
    const nextCluster = CLUSTER_ORDER.find((cId) => !clearedClusters[cId]);
    if (!nextCluster) return null;
    return ordered.find((leaf) => leaf.clusterId === nextCluster) ?? null;
  }

  function handleOverlayTap(e: React.MouseEvent<HTMLDivElement>) {
    if (phase !== "clearing") return;
    const hit = findTopLeafAtPoint(e.clientX, e.clientY);
    if (hit) {
      dismissCluster(hit);
    }
  }

  const showAudioToggle =
    phase === "unlocking" || phase === "clearing" || phase === "entered";
  const revealFraction = clearedClusterCount / totalClusters;
  const isBushBlurred = phase === "loading" || phase === "ready";
  const showMissionModal =
    phase === "loading" || phase === "ready" || phase === "unlocking";
  const isModalExiting = phase === "unlocking";
  const showInvitationBehind =
    phase === "clearing" || phase === "entered";

  return (
    <div
      className={`cotton-card relative h-full w-full overflow-hidden rounded-none [container-type:inline-size] transition-[width] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] sm:h-[min(92dvh,800px)] sm:rounded-[26px] sm:ring-1 sm:ring-[oklch(0.75_0.02_95/0.45)] ${
        isExploring ? "sm:w-[min(760px,94vw)]" : "sm:w-[min(430px,90vw)]"
      } ${
        isBushBlurred || (phase === "clearing" && clearedClusterCount < totalClusters - 1)
          ? "bg-[var(--jungle-edge)] sm:bg-[var(--card-paper)]"
          : ""
      }`}
    >
      {/* Background audio element */}
      <audio ref={audioRef} src={audioSrc} loop playsInline preload="auto" />

      {/* Invitation card revealed underneath as jungle clusters are tapped away */}
      <div
        className={`relative h-full w-full transition-[transform,filter,opacity] duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
          !showInvitationBehind
            ? "scale-[0.94] opacity-0 blur-[8px]"
            : phase === "clearing"
              ? revealFraction < 0.35
                ? "scale-[0.97] opacity-100 blur-[2.5px]"
                : "scale-100 opacity-100 blur-0"
              : "scale-100 opacity-100 blur-0"
        }`}
      >
        <InvitationCard
          config={config}
          revealed={phase === "clearing" || phase === "entered"}
          canExplore={phase === "entered" && !isExploring}
          onExploreMap={() => {
            setHasMountedGame(true);
            setIsExploring(true);
          }}
        />
      </div>

      {/* Dense interactive bush layer — blurred on initial screen, sharpens smoothly on Accept Mission */}
      {phase !== "entered" && (
        <div
          onClick={handleOverlayTap}
          className={`absolute inset-0 z-[40] overflow-hidden ${
            phase === "clearing" ? "cursor-pointer select-none" : ""
          }`}
        >
          {/* Undergrowth backdrop behind the 16 bush leaves so zero bald gaps show */}
          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_46%,oklch(0.32_0.055_140/0.92)_0%,oklch(0.24_0.048_142/0.95)_58%,oklch(0.18_0.04_144/0.98)_100%)] transition-opacity duration-600 ease-out"
            style={{
              opacity:
                phase === "clearing"
                  ? Math.max(0, 0.92 - revealFraction * 1.2)
                  : 1,
            }}
          />

          {/* The actual 16-leaf interactive bush — blurred initially, transitions to sharp focus */}
          <div
            className={`pointer-events-none absolute inset-0 transition-[filter,transform] duration-[850ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
              isBushBlurred
                ? "scale-[1.06] blur-[11px]"
                : "scale-100 blur-0"
            }`}
          >
            {INTERACTIVE_LEAVES.map((leaf) => {
              const cleared = clearedClusters[leaf.clusterId];
              const rot = cleared
                ? leaf.baseRotate +
                  cleared.rotDir * 34 +
                  (leaf.exitTiltOffset ?? 0)
                : leaf.baseRotate;
              const transformStyle = cleared
                ? `translate3d(${cleared.tx}px, ${cleared.ty}px, 0) rotate(${rot}deg) scale(1.22)`
                : `translate3d(0, 0, 0) rotate(${leaf.baseRotate}deg) scale(1)`;

              return (
                <div
                  key={leaf.id}
                  ref={(node) => {
                    leafRefs.current[leaf.id] = node;
                  }}
                  style={{
                    zIndex: leaf.zIndex,
                    transform: transformStyle,
                  }}
                  className={`pointer-events-none absolute select-none transition-[transform,opacity,filter] duration-[920ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${leaf.positionClass} ${
                    cleared ? "opacity-0 blur-[8px]" : "opacity-100 blur-0"
                  }`}
                >
                  <div
                    className={
                      !cleared && leaf.sway === "a"
                        ? "sway-a"
                        : !cleared && leaf.sway === "b"
                          ? "sway-b"
                          : undefined
                    }
                  >
                    <Image
                      src={leaf.src}
                      alt=""
                      width={leaf.width}
                      height={leaf.height}
                      draggable={false}
                      className="h-auto w-full object-contain drop-shadow-[0_14px_26px_rgba(14,22,12,0.35)]"
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Compact frosted-glass Mission prompt (no top icon, fades cleanly on Accept Mission) */}
          {showMissionModal && (
            <div
              className={`relative z-[55] flex h-full w-full flex-col items-center justify-center px-[12cqw] pt-[env(safe-area-inset-top,0px)] pb-[env(safe-area-inset-bottom,0px)] text-center transition-[opacity,transform,filter] duration-[560ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
                isModalExiting
                  ? "pointer-events-none scale-95 opacity-0 blur-[6px]"
                  : "scale-100 opacity-100 blur-0"
              }`}
            >
              <div className="flex w-full max-w-[66cqw] flex-col items-center rounded-[20px] border border-white/25 bg-[oklch(0.22_0.025_138/0.32)] px-[5.5cqw] py-[5.2cqw] shadow-[0_20px_48px_-12px_rgba(10,18,10,0.5)] backdrop-blur-xl backdrop-saturate-150">
                <h2 className="font-serif-display text-[3.8cqw] font-semibold tracking-[0.14em] text-[#f2de9b] uppercase drop-shadow-[0_1px_4px_rgba(10,18,10,0.4)]">
                  Blair&apos;s First-Year Safari
                </h2>

                <p className="font-hand mt-[1.6cqw] text-[4.5cqw] leading-[1.24] text-[#faf8f2] drop-shadow-[0_1px_4px_rgba(10,18,10,0.45)]">
                  Ready to explore 12 months of wild milestones?
                </p>

                <div className="mt-[4.2cqw] flex min-h-[8.5cqw] w-full flex-col items-center justify-center">
                  {phase === "loading" ? (
                    <div className="w-[82%]" role="status" aria-live="polite">
                      <div className="h-[3.5px] w-full overflow-hidden rounded-full bg-white/20">
                        <div
                          className="h-full rounded-full bg-[#f2de9b] transition-[width] duration-200 ease-out"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                      <p className="mt-[1.8cqw] text-[2.2cqw] tracking-[0.16em] text-white/80 uppercase">
                        Loading &middot; {progress}%
                      </p>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAcceptMission();
                      }}
                      className="cursor-pointer rounded-full border border-white/30 bg-white/20 px-[6.2cqw] py-[2.5cqw] text-[2.5cqw] font-medium tracking-[0.2em] text-[#faf8f2] uppercase shadow-[0_8px_24px_-6px_rgba(8,14,8,0.45)] backdrop-blur-md transition-[transform,background-color,border-color] duration-200 ease-out hover:scale-[1.03] hover:border-white/45 hover:bg-white/28 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/75"
                    >
                      START SAFARI
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Background-free little tapping hand + "tap to reveal" hint */}
          {phase === "clearing" && (
            <div
              aria-live="polite"
              className={`pointer-events-none relative z-[55] flex h-full w-full flex-col items-center justify-center text-center transition-[opacity,transform] duration-500 ease-out ${
                hasTappedLeaf
                  ? "scale-95 opacity-0"
                  : hintVisible
                    ? "translate-y-0 scale-100 opacity-100"
                    : "translate-y-2 scale-95 opacity-0"
              }`}
            >
              <div className="relative flex items-center justify-center">
                <span className="animate-tap-ring absolute -top-[1.2cqw] h-[9cqw] w-[9cqw] rounded-full border-2 border-[var(--card-paper)] drop-shadow-[0_1px_4px_rgba(14,22,12,0.65)]" />
                <div className="animate-tap-hand text-[var(--card-paper)] drop-shadow-[0_2px_10px_rgba(12,20,10,0.75)]">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    className="h-[10.5cqw] w-[10.5cqw]"
                    fill="currentColor"
                  >
                    <path d="M10.5 3.25a1.5 1.5 0 0 1 1.5 1.5v5.6a1.45 1.45 0 0 1 2.25.55 1.45 1.45 0 0 1 2.25.65 1.45 1.45 0 0 1 2.25 1.2v2.5c0 3.31-2.69 6-6 6h-1.25c-2.2 0-4.23-1.18-5.32-3.09l-1.93-3.38a1.45 1.45 0 0 1 2.47-1.52l1.28 1.92V4.75a1.5 1.5 0 0 1 1.5-1.5Z" />
                  </svg>
                </div>
              </div>
              <p className="mt-[2.2cqw] text-[3cqw] font-medium tracking-[0.22em] text-[var(--card-paper)] uppercase drop-shadow-[0_2px_10px_rgba(12,20,10,0.85)]">
                Tap to reveal
              </p>
            </div>
          )}
        </div>
      )}

      {/* 2D Jungle Adventure Map overlay */}
      {hasMountedGame && (
        <div
          aria-hidden={!isExploring}
          className={`absolute inset-0 z-[50] transition-[opacity,transform] duration-400 ease-out ${
            isExploring
              ? "pointer-events-auto scale-100 opacity-100"
              : "pointer-events-none scale-[0.98] opacity-0"
          }`}
        >
          <SafariAdventureGame
            config={config}
            isMuted={isMuted}
            onExit={() => setIsExploring(false)}
          />
        </div>
      )}

      {/* Subtle audio mute/unmute control */}
      {showAudioToggle && (
        <button
          type="button"
          onClick={toggleMute}
          aria-label={isMuted ? "Unmute background music" : "Mute background music"}
          title={isMuted ? "Unmute music" : "Mute music"}
          className="absolute top-[max(14px,env(safe-area-inset-top))] right-[max(14px,env(safe-area-inset-right))] z-[60] flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[oklch(0.75_0.018_120/0.6)] bg-[oklch(0.985_0.008_90/0.82)] text-[var(--ink-charcoal)] shadow-xs backdrop-blur-sm transition-colors hover:bg-[var(--card-paper)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--leaf-moss)]"
        >
          {isMuted ? (
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M11 5L6 9H2v6h4l5 4V5z" />
              <line x1="22" y1="9" x2="16" y2="15" />
              <line x1="16" y1="9" x2="22" y2="15" />
            </svg>
          ) : (
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M11 5L6 9H2v6h4l5 4V5z" />
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
              <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
            </svg>
          )}
        </button>
      )}
    </div>
  );
}
