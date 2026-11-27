import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import type { ActiveVfxEvent, OverlayPosition } from '../types/kabaddi';
import { ThreeVfxCanvas } from './ThreeVfxCanvas';

interface VfxOverlayProps {
  activeEvent: ActiveVfxEvent | null;
  position: OverlayPosition;
  scale: number;
}

function getPositionClasses(position: OverlayPosition): string {
  switch (position) {
    case 'top-center':
      return 'top-[5%] left-1/2 -translate-x-1/2 items-start justify-center';
    case 'bottom-left':
      return 'bottom-[5%] left-[4%] items-end justify-start';
    case 'bottom-right':
      return 'bottom-[5%] right-[4%] items-end justify-end';
    case 'bottom-center':
    default:
      return 'bottom-[5%] left-1/2 -translate-x-1/2 items-end justify-center';
  }
}

function getTransformOrigin(position: OverlayPosition): string {
  switch (position) {
    case 'top-center':
      return 'top center';
    case 'bottom-left':
      return 'bottom left';
    case 'bottom-right':
      return 'bottom right';
    case 'bottom-center':
    default:
      return 'bottom center';
  }
}

export function VfxOverlay({ activeEvent, position, scale }: VfxOverlayProps) {
  const [remainingSec, setRemainingSec] = useState<number>(0);

  useEffect(() => {
    if (!activeEvent || activeEvent.durationSec <= 0) {
      setRemainingSec(0);
      return;
    }

    const update = () => {
      const elapsed = (Date.now() - activeEvent.triggeredAt) / 1000;
      const left = Math.max(0, activeEvent.durationSec - elapsed);
      setRemainingSec(left);
    };

    update();
    const interval = setInterval(update, 100);
    return () => clearInterval(interval);
  }, [activeEvent]);

  const positionClass = getPositionClasses(position);
  const transformOrigin = getTransformOrigin(position);

  const progressRatio =
    activeEvent && activeEvent.durationSec > 0
      ? Math.max(0, Math.min(1, remainingSec / activeEvent.durationSec))
      : 1;

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      aria-live="polite"
    >
      <div
        className={`absolute flex ${positionClass}`}
        style={{
          width: '55cqw',
          transform: `scale(${scale / 100})`,
          transformOrigin,
        }}
      >
        <div className="relative w-full aspect-[960/320] flex items-center justify-center">
          {/* Persistent Zero-Lag 3D Shockwave & Shard Engine */}
          <div className="pointer-events-none absolute -inset-x-[5%] -inset-y-[12%] z-10">
            <ThreeVfxCanvas
              eventKey={activeEvent?.id ?? null}
              triggerType={activeEvent?.type ?? 'do_or_die'}
            />
          </div>

          <AnimatePresence>
            {/* =========================================================
                1. DO OR DIE — INTERNATIONAL BROADCAST OBSIDIAN & CRIMSON
                ========================================================= */}
            {activeEvent?.type === 'do_or_die' && (
              <motion.div
                key={activeEvent.id}
                initial={{ opacity: 1 }}
                exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.16, ease: 'easeIn' } }}
                className="absolute inset-0 z-20 flex items-center justify-center"
              >
                <div className="anim-recoil-impact relative flex w-[88%] flex-col items-center">
                  {/* Subtle Horizon Strike Line */}
                  <div
                    className="anim-laser-split pointer-events-none absolute top-[56%] left-[6%] right-[6%] z-30 h-[0.22cqw] -translate-y-1/2 rounded-full"
                    style={{
                      background:
                        'linear-gradient(90deg, transparent 0%, #ef4444 22%, #ffffff 50%, #ef4444 78%, transparent 100%)',
                    }}
                  />

                  {/* Top Integrated Crimson Tag: 3RD RAID */}
                  <div className="anim-crest-drop relative z-30 -mb-[0.12cqw]">
                    <div
                      className="clip-crest-crown relative overflow-hidden px-[2.4cqw] py-[0.28cqw] shadow-[0_0.3cqw_1cqw_rgba(0,0,0,0.65)]"
                      style={{
                        background:
                          'linear-gradient(180deg, #dc2626 0%, #991b1b 100%)',
                        borderTop: '1px solid rgba(254, 202, 202, 0.6)',
                      }}
                    >
                      <div className="texture-brushed-metal pointer-events-none absolute inset-0 opacity-75" />
                      <span className="font-display relative z-10 block text-[1.32cqw] leading-none font-bold tracking-[0.28em] text-white uppercase">
                        3rd Raid
                      </span>
                    </div>
                  </div>

                  {/* Sculpted Obsidian & Surgical Crimson Chassis */}
                  <div
                    className="anim-blade-unfold relative w-full"
                    style={{ filter: 'drop-shadow(0 0.6cqw 1.6cqw rgba(0, 0, 0, 0.72))' }}
                  >
                    {/* Fine Brushed Metallic Rim */}
                    <div
                      className="clip-blade-wing p-[0.14cqw]"
                      style={{
                        background:
                          'linear-gradient(90deg, rgba(185,28,28,0.5) 0%, rgba(239,68,68,0.95) 25%, rgba(255,255,255,0.82) 50%, rgba(239,68,68,0.95) 75%, rgba(185,28,28,0.5) 100%)',
                      }}
                    >
                      {/* Matte Obsidian Body */}
                      <div
                        className="clip-blade-wing relative flex items-center justify-center overflow-hidden px-[4.8cqw] py-[1.15cqw]"
                        style={{
                          background:
                            'linear-gradient(180deg, #181c26 0%, #0a0c12 52%, #14090e 100%)',
                          boxShadow:
                            'inset 0 1px 0 rgba(255,255,255,0.16), inset 0 -2px 6px rgba(0,0,0,0.85)',
                        }}
                      >
                        {/* Layer 1: Carbon Fiber Cross-Weave */}
                        <div className="texture-carbon-weave pointer-events-none absolute inset-0 opacity-95" />

                        {/* Layer 2: Brushed Anodized Gunmetal Micro-Grain */}
                        <div className="texture-brushed-metal pointer-events-none absolute inset-0 opacity-85" />

                        {/* Layer 3: Optical Broadcast Scanlines */}
                        <div className="texture-scanlines pointer-events-none absolute inset-0 opacity-60" />

                        {/* Layer 4: Outer Wing HUD Dot-Matrix (Masked cleanly into center) */}
                        <div
                          className="texture-hud-dots pointer-events-none absolute inset-y-0 left-0 w-[26%]"
                          style={{
                            WebkitMaskImage:
                              'linear-gradient(90deg, rgba(0,0,0,0.85) 0%, transparent 100%)',
                            maskImage:
                              'linear-gradient(90deg, rgba(0,0,0,0.85) 0%, transparent 100%)',
                          }}
                        />
                        <div
                          className="texture-hud-dots pointer-events-none absolute inset-y-0 right-0 w-[26%]"
                          style={{
                            WebkitMaskImage:
                              'linear-gradient(270deg, rgba(0,0,0,0.85) 0%, transparent 100%)',
                            maskImage:
                              'linear-gradient(270deg, rgba(0,0,0,0.85) 0%, transparent 100%)',
                          }}
                        />

                        {/* Layer 5: Top & Bottom Precision Instrumentation Tick Tracks */}
                        <div
                          className="texture-tick-track pointer-events-none absolute top-[0.18cqw] right-[10%] left-[10%] h-[0.22cqw] opacity-45"
                          style={{
                            WebkitMaskImage:
                              'linear-gradient(90deg, rgba(0,0,0,0.9) 0%, transparent 25%, transparent 75%, rgba(0,0,0,0.9) 100%)',
                            maskImage:
                              'linear-gradient(90deg, rgba(0,0,0,0.9) 0%, transparent 25%, transparent 75%, rgba(0,0,0,0.9) 100%)',
                          }}
                        />
                        <div
                          className="texture-tick-track pointer-events-none absolute right-[10%] bottom-[0.38cqw] left-[10%] h-[0.2cqw] opacity-35"
                          style={{
                            WebkitMaskImage:
                              'linear-gradient(90deg, rgba(0,0,0,0.9) 0%, transparent 25%, transparent 75%, rgba(0,0,0,0.9) 100%)',
                            maskImage:
                              'linear-gradient(90deg, rgba(0,0,0,0.9) 0%, transparent 25%, transparent 75%, rgba(0,0,0,0.9) 100%)',
                          }}
                        />

                        {/* Architectural Broadcast Glass Split */}
                        <div
                          className="pointer-events-none absolute inset-0"
                          style={{
                            background:
                              'linear-gradient(118deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.015) 46%, transparent 46.5%)',
                          }}
                        />

                        {/* Left & Right Precision Crimson Edge Brackets */}
                        <div className="pointer-events-none absolute inset-y-[18%] left-[2.8cqw] flex gap-[0.35cqw]">
                          <div className="h-full w-[0.35cqw] -skew-x-[20deg] bg-red-600 shadow-[0_0_0.6cqw_rgba(220,38,38,0.6)]" />
                          <div className="h-full w-[0.16cqw] -skew-x-[20deg] bg-white/45" />
                        </div>
                        <div className="pointer-events-none absolute inset-y-[18%] right-[2.8cqw] flex gap-[0.35cqw]">
                          <div className="h-full w-[0.16cqw] skew-x-[20deg] bg-white/45" />
                          <div className="h-full w-[0.35cqw] skew-x-[20deg] bg-red-600 shadow-[0_0_0.6cqw_rgba(220,38,38,0.6)]" />
                        </div>

                        {/* Subtle Core Crimson Undertone */}
                        <div
                          className="pointer-events-none absolute inset-0"
                          style={{
                            background:
                              'radial-gradient(ellipse at center, rgba(220,38,38,0.22) 0%, transparent 62%)',
                          }}
                        />

                        {/* Clean Broadcast Typography */}
                        <div className="relative z-10 flex items-baseline justify-center gap-[1.35cqw] px-[2.4cqw] font-display text-[6.1cqw] leading-[0.86] font-black italic tracking-tight">
                          <span
                            className="anim-slam-left inline-block text-white"
                            style={{ textShadow: '0 0.25cqw 0.55cqw rgba(0,0,0,0.95)' }}
                          >
                            DO
                          </span>
                          <span
                            className="anim-punch-center inline-block text-red-500"
                            style={{
                              textShadow:
                                '0 0 1cqw rgba(239,68,68,0.5), 0 0.25cqw 0.55cqw rgba(0,0,0,0.95)',
                            }}
                          >
                            OR
                          </span>
                          <span
                            className="anim-slam-right inline-block text-white"
                            style={{ textShadow: '0 0.25cqw 0.55cqw rgba(0,0,0,0.95)' }}
                          >
                            DIE
                          </span>
                        </div>

                        {/* Refined Metallic Sheen */}
                        <div className="pointer-events-none absolute inset-0 overflow-hidden">
                          <div className="h-full w-[10cqw] bg-gradient-to-r from-transparent via-white/18 to-transparent animate-sheen" />
                        </div>

                        {/* Precision Bottom Depletion Rail */}
                        <div className="absolute right-[5%] bottom-0 left-[5%] h-[0.24cqw] bg-white/10">
                          <div
                            className="h-full w-full origin-left bg-gradient-to-r from-red-600 via-red-400 to-white transition-transform duration-100 ease-linear"
                            style={{
                              transform: `scaleX(${activeEvent.durationSec > 0 ? progressRatio : 1})`,
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* =========================================================
                2. SUPER TACKLE — COBALT BLADE & GOLD +2 PTS STAMP
                ========================================================= */}
            {activeEvent?.type === 'super_tackle' && (
              <motion.div
                key={activeEvent.id}
                initial={{ opacity: 1 }}
                exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.16, ease: 'easeIn' } }}
                className="absolute inset-0 z-20 flex items-center justify-center"
              >
                <div className="anim-recoil-impact relative flex w-[92%] items-center justify-center">
                  {/* Electric Horizon Flash */}
                  <div
                    className="anim-laser-split pointer-events-none absolute top-1/2 left-[4%] right-[4%] z-30 h-[0.28cqw] -translate-y-1/2 rounded-full blur-[0.06cqw]"
                    style={{
                      background:
                        'linear-gradient(90deg, transparent 0%, #38bdf8 20%, #fef08a 50%, #38bdf8 80%, transparent 100%)',
                    }}
                  />
                  <div
                    className="anim-flash-pop pointer-events-none absolute top-1/2 left-1/2 z-30 h-[6.5cqw] w-[15cqw] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[0.8cqw]"
                    style={{
                      background:
                        'radial-gradient(circle, rgba(255,255,255,0.75) 0%, rgba(56,189,248,0.38) 45%, transparent 78%)',
                    }}
                  />

                  {/* Main Sculpted Cobalt Metallic Shield Blade */}
                  <div className="anim-blade-unfold relative flex-1">
                    <div
                      className="clip-tackle-shield p-[0.18cqw]"
                      style={{
                        background:
                          'linear-gradient(90deg, #0284c7 0%, #38bdf8 40%, #facc15 80%, #f59e0b 100%)',
                      }}
                    >
                      <div
                        className="clip-tackle-shield relative overflow-hidden py-[1.1cqw] pr-[5.2cqw] pl-[3.6cqw]"
                        style={{
                          background:
                            'linear-gradient(180deg, #0a1936 0%, #050c1d 55%, #091530 100%)',
                        }}
                      >
                        <div className="texture-carbon-weave pointer-events-none absolute inset-0 opacity-90" />
                        <div className="texture-brushed-metal pointer-events-none absolute inset-0 opacity-75" />
                        <div className="texture-scanlines pointer-events-none absolute inset-0 opacity-50" />
                        <div
                          className="pointer-events-none absolute inset-0"
                          style={{
                            background:
                              'linear-gradient(118deg, rgba(255,255,255,0.07) 0%, rgba(255,255,255,0.01) 44%, transparent 44.5%)',
                          }}
                        />
                        <div
                          className="pointer-events-none absolute inset-0"
                          style={{
                            background:
                              'radial-gradient(ellipse at left center, rgba(56,189,248,0.18) 0%, transparent 65%)',
                          }}
                        />

                        <div className="relative z-10 flex flex-col">
                          <div
                            className="anim-slam-left font-display text-[3.4cqw] leading-[0.86] font-black italic tracking-[0.06em] text-white"
                            style={{ textShadow: '0 0.3cqw 0.65cqw rgba(0,0,0,0.95)' }}
                          >
                            SUPER
                          </div>
                          <div
                            className="anim-slam-right font-display text-[5.5cqw] leading-[0.84] font-black italic tracking-tight text-yellow-300"
                            style={{
                              textShadow:
                                '0 0 1.4cqw rgba(250,204,21,0.38), 0 0.35cqw 0.7cqw rgba(0,0,0,0.96)',
                            }}
                          >
                            TACKLE
                          </div>
                        </div>

                        <div className="pointer-events-none absolute inset-0 overflow-hidden">
                          <div className="h-full w-[11cqw] bg-gradient-to-r from-transparent via-sky-200/25 to-transparent animate-sheen" />
                        </div>

                        {/* Bottom Depletion Rail */}
                        <div className="absolute right-[4.5%] bottom-0 left-[1.5%] h-[0.34cqw] bg-blue-950/90">
                          <div
                            className="h-full w-full origin-left bg-gradient-to-r from-sky-400 via-yellow-300 to-amber-400 transition-transform duration-100 ease-linear"
                            style={{
                              transform: `scaleX(${activeEvent.durationSec > 0 ? progressRatio : 1})`,
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Overlapping +2 PTS Championship Gold Stamp */}
                  <div className="anim-stamp-slam relative z-30 -ml-[3.4cqw] shrink-0">
                    <div
                      className="clip-pts-badge border-t-2 border-yellow-100 bg-gradient-to-b from-yellow-200 via-yellow-400 to-amber-500 px-[2.4cqw] py-[1cqw] text-center shadow-[0_0.5cqw_0_#713f12,0_1cqw_2.2cqw_rgba(250,204,21,0.55)]"
                    >
                      <div className="font-display text-[4.5cqw] leading-none font-black italic text-slate-950">
                        +2
                      </div>
                      <div className="font-display text-[1.15cqw] font-extrabold tracking-[0.2em] text-slate-950 uppercase">
                        PTS
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* =========================================================
                3. TIME OUT — SPLIT-LOCK ENTRY & KINETIC ANIMATED TIMER
                ========================================================= */}
            {activeEvent?.type === 'timeout' && (
              <motion.div
                key={activeEvent.id}
                initial={{ opacity: 1 }}
                exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.16, ease: 'easeIn' } }}
                className="absolute inset-0 z-20 flex items-center justify-center"
              >
                <div className="relative flex w-[88%] flex-col items-center">
                  {/* Top & Bottom Expanding Emerald Laser Seams */}
                  <div
                    className="anim-timeout-rim pointer-events-none mb-[0.15cqw] h-[0.16cqw] w-[72%] origin-center rounded-full"
                    style={{
                      background:
                        'linear-gradient(90deg, transparent 0%, #10b981 25%, #a7f3d0 50%, #10b981 75%, transparent 100%)',
                    }}
                  />

                  <div
                    className="anim-timeout-entry relative w-full"
                    style={{ filter: 'drop-shadow(0 0.6cqw 1.6cqw rgba(0, 0, 0, 0.72))' }}
                  >
                    <div
                      className="clip-blade-wing p-[0.14cqw]"
                      style={{
                        background:
                          'linear-gradient(90deg, rgba(6,95,70,0.6) 0%, rgba(52,211,153,0.95) 28%, rgba(209,250,229,0.85) 50%, rgba(52,211,153,0.95) 72%, rgba(6,95,70,0.6) 100%)',
                      }}
                    >
                      <div
                        className="clip-blade-wing relative flex items-center justify-between gap-[2cqw] overflow-hidden px-[4.2cqw] py-[1.18cqw]"
                        style={{
                          background:
                            'linear-gradient(180deg, #07201b 0%, #030f0c 55%, #041914 100%)',
                          boxShadow:
                            'inset 0 1px 0 rgba(255,255,255,0.14), inset 0 -2px 6px rgba(0,0,0,0.85)',
                        }}
                      >
                        {/* Machined Texture Layers */}
                        <div className="texture-carbon-weave pointer-events-none absolute inset-0 opacity-90" />
                        <div className="texture-brushed-metal pointer-events-none absolute inset-0 opacity-80" />
                        <div className="texture-scanlines pointer-events-none absolute inset-0 opacity-50" />

                        {/* Outer Wing HUD Dot-Matrix */}
                        <div
                          className="texture-hud-dots pointer-events-none absolute inset-y-0 left-0 w-[24%]"
                          style={{
                            WebkitMaskImage:
                              'linear-gradient(90deg, rgba(0,0,0,0.85) 0%, transparent 100%)',
                            maskImage:
                              'linear-gradient(90deg, rgba(0,0,0,0.85) 0%, transparent 100%)',
                          }}
                        />
                        <div
                          className="texture-hud-dots pointer-events-none absolute inset-y-0 right-0 w-[24%]"
                          style={{
                            WebkitMaskImage:
                              'linear-gradient(270deg, rgba(0,0,0,0.85) 0%, transparent 100%)',
                            maskImage:
                              'linear-gradient(270deg, rgba(0,0,0,0.85) 0%, transparent 100%)',
                          }}
                        />

                        {/* Architectural Glass Split */}
                        <div
                          className="pointer-events-none absolute inset-0"
                          style={{
                            background:
                              'linear-gradient(118deg, rgba(255,255,255,0.07) 0%, rgba(255,255,255,0.012) 46%, transparent 46.5%)',
                          }}
                        />

                        {/* Precision Emerald Left Wing Bracket */}
                        <div className="pointer-events-none absolute inset-y-[20%] left-[2.5cqw] flex gap-[0.3cqw]">
                          <div className="h-full w-[0.3cqw] -skew-x-[20deg] bg-emerald-400 shadow-[0_0_0.6cqw_rgba(52,211,153,0.65)]" />
                          <div className="h-full w-[0.14cqw] -skew-x-[20deg] bg-white/40" />
                        </div>

                        {/* Left Title Lockup + Animated Pulse Wave */}
                        <div className="relative z-10 flex items-center gap-[1.5cqw] pl-[1cqw]">
                          <div className="anim-slam-left flex items-baseline gap-[0.8cqw] font-display text-[5.1cqw] leading-[0.86] font-black italic tracking-tight">
                            <span
                              className="text-white"
                              style={{ textShadow: '0 0.25cqw 0.55cqw rgba(0,0,0,0.95)' }}
                            >
                              TIME
                            </span>
                            <span
                              className="text-emerald-300"
                              style={{
                                textShadow:
                                  '0 0 1cqw rgba(52,211,153,0.45), 0 0.25cqw 0.55cqw rgba(0,0,0,0.95)',
                              }}
                            >
                              OUT
                            </span>
                          </div>
                        </div>

                        {/* Right Side: Animated Pulse Equalizer + Segmented Kinetic Progress */}
                        <div className="anim-slam-right relative z-10 flex items-center gap-[1.4cqw] pr-[1cqw]">
                          {/* 4 Animated Vertical Wave Bars */}
                          <div className="flex h-[3.2cqw] items-center gap-[0.36cqw]">
                            <div className="anim-timeout-bar-1 h-full w-[0.42cqw] origin-center rounded-xs bg-emerald-300 shadow-[0_0_0.5cqw_rgba(52,211,153,0.6)]" />
                            <div className="anim-timeout-bar-2 h-full w-[0.42cqw] origin-center rounded-xs bg-white shadow-[0_0_0.5cqw_rgba(255,255,255,0.6)]" />
                            <div className="anim-timeout-bar-3 h-full w-[0.42cqw] origin-center rounded-xs bg-emerald-300 shadow-[0_0_0.5cqw_rgba(52,211,153,0.6)]" />
                            <div className="anim-timeout-bar-4 h-full w-[0.42cqw] origin-center rounded-xs bg-teal-300 shadow-[0_0_0.5cqw_rgba(94,234,212,0.6)]" />
                          </div>

                          {/* 8 Angled Depleting Kinetic Chrono Cells (No Numbers) */}
                          <div className="relative flex h-[2.4cqw] items-center gap-[0.38cqw] overflow-hidden px-[0.3cqw]">
                            {Array.from({ length: 8 }).map((_, idx) => {
                              const cellThreshold = idx / 8;
                              const isLit =
                                activeEvent.durationSec <= 0 || progressRatio > cellThreshold;
                              return (
                                <div
                                  key={idx}
                                  className="h-[1.85cqw] w-[0.92cqw] -skew-x-[18deg] transition-all duration-150"
                                  style={{
                                    background: isLit
                                      ? 'linear-gradient(180deg, #d1fae5 0%, #34d399 60%, #059669 100%)'
                                      : 'rgba(255, 255, 255, 0.1)',
                                    boxShadow: isLit
                                      ? '0 0 0.5cqw rgba(52, 211, 153, 0.55)'
                                      : 'none',
                                    opacity: isLit ? 1 : 0.35,
                                    transform: `skewX(-18deg) scaleY(${isLit ? 1 : 0.68})`,
                                  }}
                                />
                              );
                            })}

                            {/* Continuous Radar Light Sweep Across Cells */}
                            <div className="pointer-events-none absolute inset-0 overflow-hidden">
                              <div className="anim-timeout-radar h-full w-[4.5cqw] bg-gradient-to-r from-transparent via-white/45 to-transparent" />
                            </div>
                          </div>
                        </div>

                        {/* Precision Emerald Right Wing Bracket */}
                        <div className="pointer-events-none absolute inset-y-[20%] right-[2.5cqw] flex gap-[0.3cqw]">
                          <div className="h-full w-[0.14cqw] skew-x-[20deg] bg-white/40" />
                          <div className="h-full w-[0.3cqw] skew-x-[20deg] bg-emerald-400 shadow-[0_0_0.6cqw_rgba(52,211,153,0.65)]" />
                        </div>

                        {/* Subtle Continuous Sheen */}
                        <div className="pointer-events-none absolute inset-0 overflow-hidden">
                          <div className="h-full w-[10cqw] bg-gradient-to-r from-transparent via-emerald-200/18 to-transparent animate-sheen" />
                        </div>

                        {/* Smooth Continuous Bottom Progress Rail */}
                        <div className="absolute right-[5%] bottom-0 left-[5%] h-[0.26cqw] bg-white/10">
                          <div
                            className="h-full w-full origin-left bg-gradient-to-r from-emerald-400 via-teal-300 to-white transition-transform duration-100 ease-linear"
                            style={{
                              transform: `scaleX(${activeEvent.durationSec > 0 ? progressRatio : 1})`,
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Bottom Expanding Emerald Laser Seam */}
                  <div
                    className="anim-timeout-rim pointer-events-none mt-[0.15cqw] h-[0.14cqw] w-[60%] origin-center rounded-full"
                    style={{
                      background:
                        'linear-gradient(90deg, transparent 0%, #10b981 30%, #a7f3d0 50%, #10b981 70%, transparent 100%)',
                    }}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
