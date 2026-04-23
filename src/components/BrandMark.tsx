import Image from "next/image";

export function BrandMark({ size = 40 }: { size?: number }) {
  return (
    <div className="flex items-center gap-4">
      <Image
        src="/krc-logo.png"
        alt="KRC — Kurtin Robotics Company"
        width={420}
        height={120}
        priority
        style={{ height: size, width: "auto" }}
      />
      <div className="leading-none border-l border-neutral-800 pl-4">
        <div className="text-[10px] tracking-[0.3em] text-neutral-400 font-mono">NEW HIRE</div>
        <div className="text-lg font-bold tracking-tight text-white">ONBOARDING TRAINING</div>
      </div>
    </div>
  );
}
