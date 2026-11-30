"use client";

import React from "react";
import type { MascotState } from "@/lib/types";

interface MitthuMascotProps {
  state?: MascotState;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_MAP = {
  sm: 52,
  md: 86,
  lg: 122,
};

const IMAGE_BY_STATE: Record<
  MascotState,
  { src: string; width: number; height: number }
> = {
  idle: { src: "/images/mitthu-idle.webp", width: 546, height: 664 },
  thinking: { src: "/images/mitthu-idle.webp", width: 546, height: 664 },
  listening: { src: "/images/mitthu-listening.webp", width: 701, height: 663 },
  speaking: { src: "/images/mitthu-happy.webp", width: 748, height: 782 },
  celebrating: { src: "/images/mitthu-happy.webp", width: 748, height: 782 },
  retry: { src: "/images/mitthu-sad.webp", width: 544, height: 660 },
};

export function MitthuMascot({
  state = "idle",
  size = "md",
  className = "",
}: MitthuMascotProps) {
  const px = SIZE_MAP[size];
  const asset = IMAGE_BY_STATE[state] ?? IMAGE_BY_STATE.idle;

  const wrapperAnim =
    state === "celebrating"
      ? "animate-mascot-celebrate"
      : state === "listening" || state === "speaking"
        ? "animate-mascot-nod"
        : "animate-mitthu-float";

  return (
    <div
      className={`relative inline-flex items-center justify-center select-none ${wrapperAnim} ${className}`}
      style={{ width: px, height: px }}
      aria-label={`Mitthu mascot (${state})`}
    >
      {/* Expanding Saffron-to-Emerald listening halo */}
      {state === "listening" && (
        <>
          <span className="absolute inset-0 rounded-full border-4 border-[#FF8A1E] bg-[#DCFCE7]/55 animate-voice-ring pointer-events-none" />
          <span className="absolute inset-0 rounded-full border-4 border-[#1CB063] animate-voice-ring-delayed pointer-events-none" />
        </>
      )}

      {state === "speaking" && (
        <span className="absolute inset-0 rounded-full border-4 border-[#1CB063] bg-[#DCFCE7]/55 animate-voice-ring pointer-events-none" />
      )}

      {state === "celebrating" && (
        <span className="absolute -inset-1 rounded-full bg-[#DCFCE7] border-2 border-[#1CB063] animate-pulse pointer-events-none" />
      )}

      {state === "retry" && (
        <span className="absolute -inset-1 rounded-full bg-[#FFF1F4] border-2 border-[#F45D7B] pointer-events-none" />
      )}

      {/* Thinking pill */}
      {state === "thinking" && (
        <span
          aria-hidden="true"
          className="absolute -top-1 -right-1 z-20 inline-flex items-center gap-0.5 px-2 py-1 rounded-full bg-white border-2 border-[#0F3D3A]"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#FF8A1E] animate-bounce" />
          <span
            className="w-1.5 h-1.5 rounded-full bg-[#1CB063] animate-bounce"
            style={{ animationDelay: "120ms" }}
          />
          <span
            className="w-1.5 h-1.5 rounded-full bg-[#F45D7B] animate-bounce"
            style={{ animationDelay: "240ms" }}
          />
        </span>
      )}

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={asset.src}
        alt={`Mitthu parrot (${state})`}
        width={asset.width}
        height={asset.height}
        decoding="async"
        className="relative z-10 w-full h-full object-contain pointer-events-none"
      />
    </div>
  );
}
