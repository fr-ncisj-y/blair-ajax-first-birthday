import Image from "next/image";

export function AnimalParade() {
  return (
    <div
      className="animate-animals-enter pointer-events-none absolute inset-x-0 bottom-[env(safe-area-inset-bottom,0px)] h-[48%] overflow-hidden"
      aria-label="Watercolor safari animals: baby giraffe, elephant, rhino, lion cub, and zebra"
    >
      {/* Giraffe — far left, tall neck framing the lower-left */}
      <div className="animal-giraffe absolute bottom-[-1%] left-[-2.5%] z-[12] w-[30%] origin-bottom">
        <Image
          src="/assets/giraffe.webp"
          alt="Watercolor baby giraffe"
          width={676}
          height={1000}
          preload
          className="h-auto w-full object-contain"
          sizes="(max-width: 640px) 32vw, 200px"
        />
      </div>

      {/* Zebra — far right behind the lion cub, ears & face clear */}
      <div className="animal-zebra absolute right-[-2.5%] bottom-[6%] z-[13] w-[30.5%] origin-bottom">
        <Image
          src="/assets/zebra.webp"
          alt="Watercolor baby zebra"
          width={730}
          height={1000}
          preload
          className="h-auto w-full object-contain"
          sizes="(max-width: 640px) 32vw, 200px"
        />
      </div>

      {/* Baby Elephant — nestled next to giraffe */}
      <div className="animal-elephant absolute bottom-[-1.5%] left-[11%] z-[15] w-[39%] origin-bottom">
        <Image
          src="/assets/elephant.webp"
          alt="Watercolor baby elephant"
          width={1000}
          height={786}
          preload
          className="h-auto w-full object-contain"
          sizes="(max-width: 640px) 42vw, 250px"
        />
      </div>

      {/* Baby Rhino — center, facing left toward the elephant */}
      <div className="animal-rhino absolute bottom-[-2%] left-[41%] z-[14] w-[31.5%] origin-bottom">
        <Image
          src="/assets/rhino.webp"
          alt="Watercolor baby rhino"
          width={969}
          height={1000}
          preload
          className="h-auto w-full object-contain"
          sizes="(max-width: 640px) 34vw, 210px"
        />
      </div>

      {/* Sitting Lion Cub — center-right, in front of zebra */}
      <div className="animal-lion absolute bottom-[-2.5%] left-[60.5%] z-[16] w-[30%] origin-bottom">
        <Image
          src="/assets/lion.webp"
          alt="Watercolor baby lion"
          width={774}
          height={1000}
          preload
          className="h-auto w-full object-contain"
          sizes="(max-width: 640px) 32vw, 200px"
        />
      </div>

      {/* Botanical meadow tufts tucked gently behind animals */}
      <div
        aria-hidden="true"
        className="sway-a absolute bottom-[-10%] left-[21%] z-[10] w-[16%] origin-bottom rotate-[-8deg] opacity-85"
      >
        <Image
          src="/assets/leaf13.webp"
          alt=""
          width={749}
          height={1000}
          className="h-auto w-full object-contain"
          sizes="100px"
        />
      </div>
      <div
        aria-hidden="true"
        className="sway-b absolute right-[-2%] bottom-[-11%] z-[10] w-[16%] origin-bottom rotate-[18deg] opacity-85"
      >
        <Image
          src="/assets/leaf12.webp"
          alt=""
          width={468}
          height={1000}
          className="h-auto w-full object-contain"
          sizes="90px"
        />
      </div>
    </div>
  );
}
