'use client';

import React, { useEffect, useRef } from 'react';
import faceDots from '@/data/halffaceDots.json';
import { generateCodeSymbolPoints, CodeSymbolPoint } from '@/data/codeSymbolPoints';

interface Particle {
  // Hero face normalized coordinates (0..1)
  fx: number;
  fy: number;
  // Morph target: bold </> code symbol relative coordinates (centered at 0, 0)
  sx: number;
  sy: number;
  part: 'left_bracket' | 'slash' | 'right_bracket';
  radius: number;
  // Radial 360° dispersion burst
  disperseAngle: number;
  disperseDist: number;
  // Lateral organic wave factor
  waveFreq: number;
  waveAmp: number;
  wobbleOffset: number;
}

// Quintic smootherstep for ultra-silky acceleration and deceleration
function smootherStep(t: number): number {
  const c = Math.min(Math.max(t, 0), 1);
  return c * c * c * (c * (c * 6 - 15) + 10);
}

export default function GlobalParticleJourney() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let viewW = window.innerWidth;
    let viewH = window.innerHeight;
    let dpr = 1;

    // Cache DOM element handles
    let heroEl = document.getElementById('hero-particle-anchor');
    let marqueeEl = document.getElementById('worked-with-section');
    let heroBaseImg = document.getElementById('hero-vector-base-img');

    // Physical initial DOM position of the hero anchor when at scroll 0
    let initialHeroTop: number | null = null;
    let cachedHeroRect = { left: viewW * 0.58, top: 120, width: 400, height: 520 };
    let cachedDockCenterY = viewH * 0.52;

    // Procedurally generate bold </> code symbol target coordinates
    const codePts: CodeSymbolPoint[] = generateCodeSymbolPoints(faceDots.length);

    // Initialize 2,454 particles with 360° omnidirectional dispersion cloud parameters
    const particles: Particle[] = (faceDots as Array<{ x: number; y: number; s: number }>).map((d, i) => {
      const codePt = codePts[i] || { x: 0, y: 0, part: 'slash' };

      const radius = Math.max(0.75, Math.min(d.s * 0.18, 1.45));

      // 360° golden-angle omnidirectional dispersion burst
      const disperseAngle = ((i * 137.5) * Math.PI) / 180;
      // Controlled dispersion radius that stays beautifully inside the viewport
      const disperseDist = 30 + (Math.sin(i * 53.1) * 0.5 + 0.5) * 65;

      const waveFreq = 1.0 + (Math.sin(i * 43.7) * 0.5 + 0.5) * 2.0;
      const waveAmp = (Math.sin(i * 71.3) * 0.5 + 0.5) * 36 - 18;
      const wobbleOffset = (Math.sin(i * 91.7) * 0.5 + 0.5) * Math.PI * 2;

      return {
        fx: d.x,
        fy: d.y,
        sx: codePt.x,
        sy: codePt.y,
        part: codePt.part,
        radius,
        disperseAngle,
        disperseDist,
        waveFreq,
        waveAmp,
        wobbleOffset,
      };
    });

    let currentProgress = 0;
    let targetProgress = 0;
    let mouseX = -9999;
    let mouseY = -9999;
    let frameCount = 0;

    const refreshLayoutBounds = () => {
      if (!heroEl) heroEl = document.getElementById('hero-particle-anchor');
      if (!marqueeEl) marqueeEl = document.getElementById('worked-with-section');
      if (!heroBaseImg) heroBaseImg = document.getElementById('hero-vector-base-img');

      if (heroEl) {
        const r = heroEl.getBoundingClientRect();
        cachedHeroRect = { left: r.left, top: r.top, width: r.width, height: r.height };
        if (initialHeroTop === null) {
          const docScroll = window.pageYOffset || window.scrollY || document.documentElement.scrollTop || 0;
          if (docScroll < 5) {
            initialHeroTop = r.top;
          }
        }
      } else {
        cachedHeroRect = { left: viewW * 0.58, top: 120, width: 400, height: 520 };
      }

      if (marqueeEl) {
        const mr = marqueeEl.getBoundingClientRect();
        cachedDockCenterY = mr.bottom + 140;
      } else {
        cachedDockCenterY = viewH * 0.52;
      }
    };

    const handleResize = () => {
      if (!canvas) return;
      viewW = window.innerWidth;
      viewH = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = viewW * dpr;
      canvas.height = viewH * dpr;
      canvas.style.width = `${viewW}px`;
      canvas.style.height = `${viewH}px`;

      ctx.scale(dpr, dpr);
      refreshLayoutBounds();
    };

    const updateScrollProgress = () => {
      // 1. Standard cross-browser document scroll
      const docScrollY =
        window.pageYOffset ||
        window.scrollY ||
        document.documentElement.scrollTop ||
        document.body.scrollTop ||
        0;

      // 2. Intrinsic DOM physical viewport measurement fallback:
      // Works 100% reliably even on mobile Android / Samsung Internet where window.scrollY is 0
      let physicalScrollY = 0;
      if (heroEl) {
        const currentHeroTop = heroEl.getBoundingClientRect().top;
        if (initialHeroTop === null && docScrollY < 5) {
          initialHeroTop = currentHeroTop;
        }
        if (initialHeroTop !== null) {
          physicalScrollY = Math.max(0, initialHeroTop - currentHeroTop);
        }
      }

      const effectiveScrollY = Math.max(docScrollY, physicalScrollY);

      // Refresh cached coordinates
      refreshLayoutBounds();

      // At rest (0px scroll), progress is strictly 0
      if (effectiveScrollY <= 0) {
        targetProgress = 0;
        if (heroBaseImg) {
          heroBaseImg.style.opacity = '1';
          heroBaseImg.style.visibility = 'visible';
          heroBaseImg.style.filter = 'invert(1) brightness(1.15) drop-shadow(0 0 35px rgba(230, 51, 41, 0.35))';
        }
        return;
      }

      // Starting from the very first 1px of scroll, immediately hide the base static image!
      if (heroBaseImg) {
        heroBaseImg.style.opacity = '0';
        heroBaseImg.style.visibility = 'hidden';
        heroBaseImg.style.pointerEvents = 'none';
      }

      const isMobile = viewW < 768;

      if (isMobile) {
        // Starts dispersing immediately from the first 1px!
        // Full local cloud dispersion reached smoothly within 260px of swipe
        const mobileJourney = 320;
        targetProgress = Math.min(effectiveScrollY / mobileJourney, 1.0);
      } else {
        if (marqueeEl) {
          const marqueeDocTop = cachedDockCenterY - 140 + effectiveScrollY;
          const desktopJourney = Math.max(marqueeDocTop - viewH * 0.38, 420);
          targetProgress = Math.min(effectiveScrollY / desktopJourney, 1.0);
        } else {
          targetProgress = Math.min(effectiveScrollY / 400, 1.0);
        }
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    };

    const handleMouseLeave = () => {
      mouseX = -9999;
      mouseY = -9999;
    };

    const handleTouchMove = (e: TouchEvent) => {
      updateScrollProgress();
      if (e.touches && e.touches[0]) {
        mouseX = e.touches[0].clientX;
        mouseY = e.touches[0].clientY;
      }
    };

    const handleTouchEnd = () => {
      updateScrollProgress();
      mouseX = -9999;
      mouseY = -9999;
    };

    handleResize();
    updateScrollProgress();

    window.addEventListener('resize', handleResize);
    window.addEventListener('scroll', updateScrollProgress, { passive: true });
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseleave', handleMouseLeave);
    window.addEventListener('touchstart', updateScrollProgress, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    window.addEventListener('touchcancel', handleTouchEnd, { passive: true });

    // Pre-allocated batch coordinate buffers to eliminate GC pressure and achieve 60-120fps
    const whiteX: number[] = [];
    const whiteY: number[] = [];
    const whiteR: number[] = [];

    const redX: number[] = [];
    const redY: number[] = [];
    const redR: number[] = [];

    // Physics render loop
    const render = () => {
      frameCount++;

      // Silky smooth exponential lerp damping
      currentProgress += (targetProgress - currentProgress) * 0.085;
      const p = currentProgress;

      ctx.clearRect(0, 0, viewW, viewH);

      const heroRect = cachedHeroRect;
      const dockCenterX = viewW / 2;
      const dockCenterY = cachedDockCenterY;

      // Responsive scale for the </> code symbol (width ~480px on desktop, ~300px on mobile)
      const objectScale = Math.min(viewW * 0.85, 520);

      // Turn off static underlying vector illustration starting from the first 1px!
      if (heroBaseImg) {
        if (p > 0.002 || targetProgress > 0) {
          heroBaseImg.style.opacity = '0';
          heroBaseImg.style.visibility = 'hidden';
          heroBaseImg.style.pointerEvents = 'none';
        } else {
          heroBaseImg.style.opacity = '1';
          heroBaseImg.style.visibility = 'visible';
          heroBaseImg.style.filter = 'invert(1) brightness(1.15) drop-shadow(0 0 35px rgba(230, 51, 41, 0.35))';
        }
      }

      // 3-PHASE BLEND SYSTEM:
      // Phase 1 (p: 0.0 -> 0.45): Face disperses locally into an ambient swirling cloud around the hero
      // Phase 2 (p: 0.45 -> 1.0): Dispersed cloud streams down into the </> symbol under Worked With
      const blendToCloud = smootherStep(p / 0.45);
      const blendToDock = smootherStep((p - 0.45) / 0.55);

      // Check visibility in proximity of viewport
      const isVisible = (heroRect.top + heroRect.height > -200 && heroRect.top < viewH + 200) || (dockCenterY > -280 && dockCenterY < viewH + 280);

      if (isVisible) {
        // Soft red cyber aura glow behind </> symbol when assembling under Worked With
        if (blendToDock > 0.2) {
          const auraAlpha = blendToDock * 0.22;
          const auraRadius = objectScale * 0.45;
          const auraGrad = ctx.createRadialGradient(
            dockCenterX,
            dockCenterY,
            10,
            dockCenterX,
            dockCenterY,
            auraRadius
          );
          auraGrad.addColorStop(0, `rgba(230, 51, 41, ${auraAlpha})`);
          auraGrad.addColorStop(0.45, `rgba(230, 51, 41, ${auraAlpha * 0.3})`);
          auraGrad.addColorStop(1, 'transparent');

          ctx.fillStyle = auraGrad;
          ctx.beginPath();
          ctx.arc(dockCenterX, dockCenterY, auraRadius, 0, Math.PI * 2);
          ctx.fill();
        }

        // Parabolic gravitational arc during stream transition
        const downwardArc = Math.sin(blendToDock * Math.PI) * 65;

        // Subtle breathing pulse for the </> symbol
        const symbolPulse = 1 + Math.sin(frameCount * 0.035) * 0.02 * blendToDock;

        const isMobileScreen = viewW < 600;
        const dotScale = isMobileScreen ? 0.90 : 1.0;

        // Clear batch buffers
        whiteX.length = 0;
        whiteY.length = 0;
        whiteR.length = 0;

        redX.length = 0;
        redY.length = 0;
        redR.length = 0;

        for (let i = 0; i < particles.length; i++) {
          const pt = particles[i];

          // 1. Stage 0: Hero face screen coordinates
          const hX = heroRect.left + pt.fx * heroRect.width;
          const hY = heroRect.top + pt.fy * heroRect.height;

          // 2. Stage 1: Dispersed Cloud screen coordinates (swirls LOCALLY around the face in viewport!)
          const swirlX = Math.sin(frameCount * 0.03 * pt.waveFreq + pt.wobbleOffset) * pt.waveAmp;
          const swirlY = Math.cos(frameCount * 0.025 * pt.waveFreq + pt.wobbleOffset) * 14;
          const cloudX = hX + Math.cos(pt.disperseAngle) * pt.disperseDist + swirlX;
          const cloudY = hY + Math.sin(pt.disperseAngle) * pt.disperseDist + swirlY;

          // Blend from Face -> Dispersed Cloud (happens right in front of user's eyes!)
          const dispersedX = hX + (cloudX - hX) * blendToCloud;
          const dispersedY = hY + (cloudY - hY) * blendToCloud;

          // 3. Stage 2: Dock screen coordinates (</> symbol under Worked With)
          let relX = pt.sx * objectScale * symbolPulse;
          let relY = pt.sy * objectScale * symbolPulse;

          // Energy shimmer along slash '/'
          if (pt.part === 'slash') {
            const energyPhase = Math.sin(frameCount * 0.08 + pt.sy * 18);
            relX += energyPhase * 1.2 * blendToDock;
          }

          const dX = dockCenterX + relX;
          const dY = dockCenterY + relY;

          // Blend from Dispersed Cloud -> Dock
          let currentX = dispersedX + (dX - dispersedX) * blendToDock;
          let currentY = dispersedY + (dY - dispersedY) * blendToDock + downwardArc;

          // Subtle floating micro-wobble
          const wobble = Math.sin(frameCount * 0.025 + pt.wobbleOffset) * 1.5 * p;
          currentX += wobble;
          currentY += wobble;

          // 4. Interactive touch/mouse repulsion
          const dx = currentX - mouseX;
          const dy = currentY - mouseY;
          const distToMouse = Math.sqrt(dx * dx + dy * dy);
          if (distToMouse < 75 && distToMouse > 0) {
            const repelForce = (1 - distToMouse / 75) * 24;
            currentX += (dx / distToMouse) * repelForce;
            currentY += (dy / distToMouse) * repelForce;
          }

          const r = pt.radius * dotScale;

          // 5. Dynamic particle styling:
          // In Hero face: pure crisp white
          // In dispersed cloud: sparkling mixture of electric red and white
          // In </> code symbol: electric red slash and crisp white brackets
          let isRed = false;
          if (blendToDock > 0.5) {
            if (pt.part === 'slash') {
              isRed = i % 8 !== 0;
            } else {
              const isApex = Math.abs(pt.sy) < 0.03 && Math.abs(pt.sx) > 0.22;
              isRed = isApex || i % 12 === 0;
            }
          } else if (blendToCloud > 0.15) {
            isRed = i % 5 === 0;
          }

          if (isRed) {
            redX.push(currentX);
            redY.push(currentY);
            redR.push(r);
          } else {
            whiteX.push(currentX);
            whiteY.push(currentY);
            whiteR.push(r);
          }
        }

        // ULTRA-FAST BATCHED CANVAS RENDERING (2 draw calls instead of 2,454!)
        // Guarantees solid 60fps on mobile without blocking JavaScript or touch clicks
        if (whiteX.length > 0) {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
          ctx.beginPath();
          for (let k = 0; k < whiteX.length; k++) {
            ctx.moveTo(whiteX[k] + whiteR[k], whiteY[k]);
            ctx.arc(whiteX[k], whiteY[k], whiteR[k], 0, Math.PI * 2);
          }
          ctx.fill();
        }

        if (redX.length > 0) {
          ctx.fillStyle = 'rgba(230, 51, 41, 0.98)';
          ctx.beginPath();
          for (let k = 0; k < redX.length; k++) {
            ctx.moveTo(redX[k] + redR[k], redY[k]);
            ctx.arc(redX[k], redY[k], redR[k], 0, Math.PI * 2);
          }
          ctx.fill();
        }
      }

      animationFrameRef.current = requestAnimationFrame(render);
    };

    animationFrameRef.current = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('scroll', updateScrollProgress);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('touchstart', updateScrollProgress);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('touchcancel', handleTouchEnd);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex: -1,
      }}
      aria-hidden="true"
    />
  );
}
