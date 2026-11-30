"use client";

import React, { useEffect, useState } from "react";
import { Wifi, Battery } from "lucide-react";

interface PhoneFrameProps {
  children: React.ReactNode;
}

export function PhoneFrame({ children }: PhoneFrameProps) {
  const [clock, setClock] = useState("9:41");

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setClock(
        now.toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        })
      );
    };
    updateClock();
    const id = setInterval(updateClock, 30000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="w-full min-h-[100dvh] md:min-h-0 md:w-auto flex items-center justify-center">
      {/* On < md: full-bleed 100dvh native viewport; on md+: crisp flat-vector hardware chassis */}
      <div className="relative w-full min-h-[100dvh] md:min-h-0 md:h-[min(844px,calc(100vh-36px))] md:aspect-[390/844] md:rounded-[48px] md:bg-[#0F3D3A] md:border-2 md:border-[#1E5652] md:p-[11px] md:phone-chassis-shadow">
        {/* Hardware side buttons (desktop only) */}
        <div
          aria-hidden="true"
          className="hidden md:block absolute -left-[5px] top-[104px] w-[5px] h-7 rounded-l bg-[#4B6B68]"
        />
        <div
          aria-hidden="true"
          className="hidden md:block absolute -left-[5px] top-[148px] w-[5px] h-12 rounded-l bg-[#4B6B68]"
        />
        <div
          aria-hidden="true"
          className="hidden md:block absolute -left-[5px] top-[208px] w-[5px] h-12 rounded-l bg-[#4B6B68]"
        />
        <div
          aria-hidden="true"
          className="hidden md:block absolute -right-[5px] top-[165px] w-[5px] h-16 rounded-r bg-[#4B6B68]"
        />

        {/* Inner Mobile Screen */}
        <div className="relative w-full h-[100dvh] md:h-full md:rounded-[38px] bg-[#FFFDF7] text-[#0F3D3A] overflow-hidden flex flex-col">
          {/* Simulated Smartphone Status Bar + Dynamic Island (md+ only) */}
          <div className="hidden md:flex items-center justify-between px-6 pt-2.5 pb-1.5 bg-[#FFFDF7] shrink-0 select-none z-20">
            <span className="font-display text-[11px] font-semibold tracking-tight text-[#0F3D3A] w-12">
              {clock}
            </span>

            {/* Dynamic Island */}
            <div className="w-[92px] h-[22px] rounded-full bg-[#0F3D3A] flex items-center justify-between px-2.5">
              <span className="w-2 h-2 rounded-full bg-[#1E5652]" />
              <span className="w-2 h-2 rounded-full bg-[#1CB063]" />
            </div>

            <div className="flex items-center gap-1.5 text-[#0F3D3A] w-12 justify-end">
              <span className="font-display text-[10px] font-semibold">5G</span>
              <Wifi className="w-3 h-3" />
              <Battery className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* App Viewport Content */}
          <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
            {children}
          </div>

          {/* Simulated Bottom Home Indicator (md+ only) */}
          <div className="hidden md:flex items-center justify-center py-1.5 bg-white border-t-2 border-[#E3ECE7] shrink-0">
            <span className="w-28 h-1 rounded-full bg-[#0F3D3A]/20" />
          </div>
        </div>
      </div>
    </div>
  );
}
