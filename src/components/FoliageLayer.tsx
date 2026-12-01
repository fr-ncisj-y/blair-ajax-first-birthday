import Image from "next/image";

interface LeafPlacement {
  id: string;
  src: string;
  width: number;
  height: number;
  className: string;
  sway: "a" | "b" | "c" | "d";
  origin?: string;
  preload?: boolean;
}

const TOP_AND_SIDE_LEAVES: LeafPlacement[] = [
  // Top-left canopy
  {
    id: "tl-sage-palm",
    src: "/assets/leaf10.webp",
    width: 808,
    height: 1000,
    className:
      "top-[-9%] left-[-9%] w-[40%] rotate-[135deg] opacity-80 z-[2]",
    sway: "a",
    origin: "top left",
    preload: true,
  },
  {
    id: "tl-eucalyptus-spray",
    src: "/assets/leaf14.webp",
    width: 749,
    height: 1000,
    className:
      "top-[-7%] left-[8%] w-[36%] rotate-[158deg] opacity-90 z-[3]",
    sway: "b",
    origin: "top center",
  },
  {
    id: "tl-calathea",
    src: "/assets/leaf5.webp",
    width: 750,
    height: 1000,
    className:
      "top-[1%] left-[-12%] w-[28%] rotate-[108deg] opacity-85 z-[3]",
    sway: "c",
    origin: "left center",
  },
  {
    id: "tl-monstera",
    src: "/assets/leaf2.webp",
    width: 784,
    height: 1000,
    className:
      "top-[-9%] left-[7%] w-[32%] rotate-[146deg] opacity-95 z-[5]",
    sway: "d",
    origin: "top left",
    preload: true,
  },
  {
    id: "tl-dark-palm",
    src: "/assets/leaf1.webp",
    width: 750,
    height: 1000,
    className:
      "top-[-5%] left-[-6%] w-[34%] rotate-[124deg] opacity-95 z-[4]",
    sway: "a",
    origin: "top left",
  },
  {
    id: "tl-banana-side",
    src: "/assets/leaf4.webp",
    width: 699,
    height: 1000,
    className:
      "top-[11%] left-[-11%] w-[30%] rotate-[82deg] opacity-95 z-[6]",
    sway: "b",
    origin: "left center",
  },
  {
    id: "tl-gold-sprig",
    src: "/assets/leaf12.webp",
    width: 468,
    height: 1000,
    className:
      "top-[-3%] left-[23%] w-[17%] rotate-[168deg] opacity-85 z-[4]",
    sway: "c",
    origin: "top center",
  },

  // Top-center canopy — lush crown framing "wild ONE"
  {
    id: "tc-fern",
    src: "/assets/leaf8.webp",
    width: 800,
    height: 1000,
    className:
      "top-[-14%] left-[25%] w-[27%] rotate-[192deg] opacity-75 z-[2]",
    sway: "d",
    origin: "top center",
  },
  {
    id: "tc-sage-drape",
    src: "/assets/leaf15.webp",
    width: 673,
    height: 1000,
    className:
      "top-[-14%] left-[44%] w-[28%] rotate-[158deg] opacity-80 z-[3]",
    sway: "b",
    origin: "top center",
  },
  {
    id: "tc-palm-soft",
    src: "/assets/leaf10.webp",
    width: 808,
    height: 1000,
    className:
      "top-[-13%] left-[56%] w-[30%] rotate-[208deg] opacity-75 z-[2]",
    sway: "a",
    origin: "top center",
  },

  // Top-right canopy
  {
    id: "tr-eucalyptus",
    src: "/assets/leaf16.webp",
    width: 687,
    height: 1000,
    className:
      "top-[-12%] right-[2%] w-[34%] rotate-[188deg] opacity-90 z-[3]",
    sway: "a",
    origin: "top right",
  },
  {
    id: "tr-sun-palm",
    src: "/assets/leaf6.webp",
    width: 781,
    height: 1000,
    className:
      "top-[-9%] right-[-8%] w-[36%] rotate-[-135deg] opacity-85 z-[2]",
    sway: "c",
    origin: "top right",
  },
  {
    id: "tr-dark-palm",
    src: "/assets/leaf1.webp",
    width: 750,
    height: 1000,
    className:
      "top-[-6%] right-[-6%] w-[32%] rotate-[-148deg] opacity-95 z-[4]",
    sway: "b",
    origin: "top right",
    preload: true,
  },
  {
    id: "tr-monstera",
    src: "/assets/leaf2.webp",
    width: 784,
    height: 1000,
    className:
      "top-[4%] right-[-10%] w-[32%] rotate-[-112deg] opacity-95 z-[5]",
    sway: "d",
    origin: "right center",
    preload: true,
  },
  {
    id: "tr-banana-drop",
    src: "/assets/leaf11.webp",
    width: 769,
    height: 1000,
    className:
      "top-[14%] right-[-10%] w-[28%] rotate-[-98deg] opacity-90 z-[4]",
    sway: "b",
    origin: "right center",
  },
  {
    id: "tr-delicate-sprig",
    src: "/assets/leaf3.webp",
    width: 750,
    height: 1000,
    className:
      "top-[23%] right-[-7%] w-[26%] rotate-[-118deg] opacity-85 z-[3]",
    sway: "c",
    origin: "right center",
  },

  // Mid-left & mid-right lush botanical whispers along both edges
  {
    id: "ml-fern",
    src: "/assets/leaf10.webp",
    width: 808,
    height: 1000,
    className:
      "top-[31%] left-[-10%] w-[26%] rotate-[58deg] opacity-80 z-[2]",
    sway: "b",
    origin: "left center",
  },
  {
    id: "ml-eucalyptus",
    src: "/assets/leaf3.webp",
    width: 750,
    height: 1000,
    className:
      "top-[42%] left-[-12%] w-[25%] rotate-[72deg] opacity-85 z-[3]",
    sway: "d",
    origin: "left center",
  },
  {
    id: "ml-lower-sprig",
    src: "/assets/leaf12.webp",
    width: 468,
    height: 1000,
    className:
      "top-[52%] left-[-6%] w-[16%] rotate-[44deg] opacity-75 z-[2]",
    sway: "a",
    origin: "left center",
  },
  {
    id: "mr-eucalyptus",
    src: "/assets/leaf14.webp",
    width: 749,
    height: 1000,
    className:
      "top-[36%] right-[-11%] w-[26%] rotate-[-64deg] opacity-80 z-[2]",
    sway: "c",
    origin: "right center",
  },
  {
    id: "mr-palm",
    src: "/assets/leaf8.webp",
    width: 800,
    height: 1000,
    className:
      "top-[47%] right-[-9%] w-[26%] rotate-[-46deg] opacity-85 z-[3]",
    sway: "a",
    origin: "right center",
  },
  {
    id: "mr-sage-lower",
    src: "/assets/leaf15.webp",
    width: 673,
    height: 1000,
    className:
      "top-[56%] right-[-10%] w-[22%] rotate-[-38deg] opacity-75 z-[2]",
    sway: "d",
    origin: "right center",
  },
];

const BOTTOM_BACKGROUND_LEAVES: LeafPlacement[] = [
  {
    id: "bl-banana",
    src: "/assets/leaf11.webp",
    width: 769,
    height: 1000,
    className:
      "bottom-[12%] left-[-10%] w-[30%] rotate-[22deg] opacity-95 z-[6]",
    sway: "a",
    origin: "bottom left",
  },
  {
    id: "bl-calathea",
    src: "/assets/leaf5.webp",
    width: 750,
    height: 1000,
    className:
      "bottom-[6%] left-[-8%] w-[26%] rotate-[36deg] opacity-90 z-[7]",
    sway: "c",
    origin: "bottom left",
  },
  {
    id: "bl-monstera",
    src: "/assets/leaf2.webp",
    width: 784,
    height: 1000,
    className:
      "bottom-[-3%] left-[-3%] w-[29%] rotate-[12deg] opacity-95 z-[8]",
    sway: "b",
    origin: "bottom left",
  },
  {
    id: "bl-philodendron",
    src: "/assets/leaf7.webp",
    width: 765,
    height: 1000,
    className:
      "bottom-[-4%] left-[12%] w-[25%] rotate-[-10deg] opacity-90 z-[8]",
    sway: "d",
    origin: "bottom center",
  },
  {
    id: "bc-monstera",
    src: "/assets/leaf2.webp",
    width: 784,
    height: 1000,
    className:
      "bottom-[-6%] left-[31%] w-[26%] rotate-[14deg] opacity-95 z-[9]",
    sway: "a",
    origin: "bottom center",
  },
  {
    id: "bc-taro",
    src: "/assets/leaf9.webp",
    width: 789,
    height: 1000,
    className:
      "bottom-[-6%] left-[44%] w-[24%] rotate-[-16deg] opacity-90 z-[8]",
    sway: "c",
    origin: "bottom center",
  },
  {
    id: "bc-fern",
    src: "/assets/leaf8.webp",
    width: 800,
    height: 1000,
    className:
      "bottom-[-2%] left-[26%] w-[20%] rotate-[8deg] opacity-88 z-[9]",
    sway: "b",
    origin: "bottom center",
  },
  {
    id: "bc-banana-accent",
    src: "/assets/leaf4.webp",
    width: 699,
    height: 1000,
    className:
      "bottom-[1%] left-[55%] w-[20%] rotate-[20deg] opacity-85 z-[7]",
    sway: "d",
    origin: "bottom center",
  },
  {
    id: "br-eucalyptus",
    src: "/assets/leaf13.webp",
    width: 749,
    height: 1000,
    className:
      "bottom-[1%] right-[14%] w-[26%] rotate-[-12deg] opacity-90 z-[8]",
    sway: "a",
    origin: "bottom right",
  },
  {
    id: "br-sun-palm",
    src: "/assets/leaf6.webp",
    width: 781,
    height: 1000,
    className:
      "bottom-[10%] right-[-9%] w-[30%] rotate-[-22deg] opacity-80 z-[6]",
    sway: "b",
    origin: "bottom right",
  },
  {
    id: "br-monstera",
    src: "/assets/leaf2.webp",
    width: 784,
    height: 1000,
    className:
      "bottom-[-4%] right-[-4%] w-[28%] rotate-[-26deg] opacity-95 z-[9]",
    sway: "c",
    origin: "bottom right",
  },
  {
    id: "br-dark-palm",
    src: "/assets/leaf1.webp",
    width: 750,
    height: 1000,
    className:
      "bottom-[2%] right-[-10%] w-[26%] rotate-[-40deg] opacity-90 z-[7]",
    sway: "d",
    origin: "bottom right",
  },
];

const SWAY_CLASS_MAP: Record<LeafPlacement["sway"], string> = {
  a: "sway-a",
  b: "sway-b",
  c: "sway-c",
  d: "sway-d",
};

function LeafSprite({ leaf }: { leaf: LeafPlacement }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute select-none ${leaf.className}`}
    >
      <div
        className={SWAY_CLASS_MAP[leaf.sway]}
        style={{ transformOrigin: leaf.origin ?? "center center" }}
      >
        <Image
          src={leaf.src}
          alt=""
          width={leaf.width}
          height={leaf.height}
          preload={leaf.preload}
          className="h-auto w-full object-contain drop-shadow-[0_1px_1px_rgba(40,48,32,0.06)]"
          sizes="(max-width: 640px) 40vw, 240px"
        />
      </div>
    </div>
  );
}

export function FoliageLayer() {
  return (
    <div className="animate-foliage-enter pointer-events-none absolute inset-0 overflow-hidden">
      {TOP_AND_SIDE_LEAVES.map((leaf) => (
        <LeafSprite key={leaf.id} leaf={leaf} />
      ))}
      {BOTTOM_BACKGROUND_LEAVES.map((leaf) => (
        <LeafSprite key={leaf.id} leaf={leaf} />
      ))}
    </div>
  );
}
