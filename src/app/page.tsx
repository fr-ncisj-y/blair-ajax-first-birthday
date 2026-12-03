import Image from "next/image";
import { JungleExperience } from "@/components/JungleExperience";
import { invitation } from "@/data/invitation";

export default function Home() {
  return (
    <main className="fixed inset-0 flex w-full items-center justify-center overflow-hidden bg-[var(--jungle-edge)] sm:bg-[var(--studio-bg)]">
      {/* Desktop-only full-screen blurred botanical backdrop behind the mobile card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden overflow-hidden select-none sm:block"
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_65%_at_50%_45%,#faf7ee_0%,#e2ddd0_58%,#cfd5c7_100%)]" />
        <div className="absolute -top-[12%] -left-[6%] w-[46vw] max-w-[680px] rotate-[128deg] opacity-65 blur-[42px] saturate-110">
          <Image
            src="/assets/leaf2.webp"
            alt=""
            width={784}
            height={1000}
            loading="lazy"
            className="h-auto w-full object-contain"
            sizes="50vw"
          />
        </div>
        <div className="absolute -top-[10%] -right-[6%] w-[48vw] max-w-[700px] -rotate-[122deg] opacity-60 blur-[44px] saturate-110">
          <Image
            src="/assets/leaf1.webp"
            alt=""
            width={750}
            height={1000}
            loading="lazy"
            className="h-auto w-full object-contain"
            sizes="50vw"
          />
        </div>
        <div className="absolute -bottom-[16%] -left-[4%] w-[44vw] max-w-[640px] rotate-[24deg] opacity-60 blur-[44px] saturate-110">
          <Image
            src="/assets/leaf11.webp"
            alt=""
            width={769}
            height={1000}
            loading="lazy"
            className="h-auto w-full object-contain"
            sizes="45vw"
          />
        </div>
        <div className="absolute -bottom-[14%] -right-[4%] w-[46vw] max-w-[660px] -rotate-[22deg] opacity-55 blur-[44px] saturate-110">
          <Image
            src="/assets/leaf6.webp"
            alt=""
            width={781}
            height={1000}
            loading="lazy"
            className="h-auto w-full object-contain"
            sizes="45vw"
          />
        </div>
        <div className="absolute top-[22%] left-[22%] h-[40vh] w-[40vw] rounded-full bg-[oklch(0.78_0.08_85/0.22)] blur-[80px]" />
        <div className="absolute inset-0 bg-[oklch(0.97_0.01_90/0.35)] backdrop-blur-[28px]" />
      </div>

      {/* Mobile full-screen view / Desktop centered mobile view */}
      <div className="relative z-[10] flex h-full w-full items-center justify-center sm:p-6">
        <JungleExperience config={invitation} />
      </div>
    </main>
  );
}
