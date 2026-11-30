"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PhoneFrame } from "./PhoneFrame";
import { VaakyaMobileApp } from "@/components/mobile/VaakyaMobileApp";

/**
 * Pure mobile-like workspace centered cleanly around the phone frame.
 * No SaaS telemetry tables or cluttered desktop bars—real-world mobile learning experience.
 */
export function AppWorkspace() {
  return (
    <div className="min-h-[100dvh] md:h-screen md:overflow-hidden bg-[#0B2D2B] text-white flex flex-col items-center justify-center relative md:p-4">
      {/* Subtle Back Link on Desktop Only */}
      <div className="hidden md:flex fixed top-4 left-4 z-20">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#0F3D3A] border-2 border-[#1E5652] hover:border-[#1CB063] font-display text-xs font-semibold text-white transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Home</span>
        </Link>
      </div>

      {/* Centered Mobile App Experience */}
      <main className="w-full md:w-auto flex items-center justify-center">
        <PhoneFrame>
          <VaakyaMobileApp />
        </PhoneFrame>
      </main>
    </div>
  );
}
