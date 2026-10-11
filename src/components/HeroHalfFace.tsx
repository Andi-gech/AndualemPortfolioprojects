'use client';

import React, { useEffect, useRef } from 'react';
import Image from 'next/image';
import faceDots from '@/data/halffaceDots.json';
import morph1Dots from '@/data/morphShape1.json';
import morph2Dots from '@/data/morphShape2.json';
import styles from './HeroHalfFace.module.css';

interface Particle {
  // Shape 0: Face (upper zone: Y 0..0.52)
  x0: number;
  y0: number;
  // Shape 1: 3D Wireframe Cube & Orbital Rings (lower zone: Y ~0.80)
  x1: number;
  y1: number;
  // Shape 2: Developer Code Symbol </> (lower zone: Y ~0.82)
  x2: number;
  y2: number;
  // Current interpolated position
  x: number;
  y: number;
  radius: number;
  speed: number;
  wobbleOffset: number;
  wobbleSpeed: number;
}

export default function HeroHalfFace() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const baseImgRef = useRef<HTMLImageElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 440;
    let height = 860;
    let dpr = 1;

    // Build the 2,454 particles
    // Shape 0 rests in the UPPER portion of the canvas (Y: 0..0.52)
    // Shape 1 & 2 form distinctly UNDER it in the LOWER portion (Y: ~0.80)
    const particles: Particle[] = (faceDots as Array<{ x: number; y: number; s: number }>).map((d, i) => {
      const m1 = (morph1Dots as Array<{ x: number; y: number }>)[i] || { x: d.x, y: d.y };
      const m2 = (morph2Dots as Array<{ x: number; y: number }>)[i] || { x: d.x, y: d.y };

      const radius = Math.max(0.65, Math.min(d.s * 0.17, 1.35));
      const speed = 0.07 + (Math.sin(i * 37.3) * 0.5 + 0.5) * 0.04;
      const wobbleOffset = (Math.sin(i * 91.7) * 0.5 + 0.5) * Math.PI * 2;
      const wobbleSpeed = 0.02 + (Math.sin(i * 13.1) * 0.5 + 0.5) * 0.03;

      // Scale Face Y into the upper 52% of the tall canvas so it matches baseImgRef
      const faceNormY = d.y * 0.54;

      return {
        x0: d.x,
        y0: faceNormY,
        x1: m1.x,
        y1: m1.y,
        x2: m2.x,
        y2: m2.y,
        x: d.x * width,
        y: faceNormY * height,
        radius,
        speed,
        wobbleOffset,
        wobbleSpeed,
      };
    });

    let currentProgress = 0;
    let targetProgress = 0;
    let mouseX = -9999;
    let mouseY = -9999;
    let frameCount = 0;

    const handleResize = () => {
      if (!canvas || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      width = Math.min(rect.width || 440, 480);
      height = Math.round(width * 1.95); // Tall canvas (860px) so the object forms distinctly UNDER the face

      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.scale(dpr, dpr);
    };

    const handleScroll = () => {
      const scrollY = window.scrollY;
      // Scroll range 0 to 750px drives the downward particle journey
      targetProgress = Math.min(scrollY / 750, 1.0);
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      mouseX = e.clientX - rect.left;
      mouseY = e.clientY - rect.top;
    };

    const handleMouseLeave = () => {
      mouseX = -9999;
      mouseY = -9999;
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    window.addEventListener('scroll', handleScroll, { passive: true });
    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mouseleave', handleMouseLeave);

    // 60-120fps render loop
    const render = () => {
      frameCount++;
      // Smooth physics lerp on scroll progress
      currentProgress += (targetProgress - currentProgress) * 0.09;
      const p = currentProgress;

      // Softly dissolve the base vector image as the dots start flowing downward
      if (baseImgRef.current) {
        const baseOpacity = Math.max(0, 1 - p * 2.2);
        const blurAmount = (p * 7).toFixed(1);
        baseImgRef.current.style.opacity = `${baseOpacity}`;
        baseImgRef.current.style.filter = `invert(1) brightness(1.15) blur(${blurAmount}px) drop-shadow(0 0 35px rgba(230, 51, 41, 0.35))`;
      }

      ctx.clearRect(0, 0, width, height);

      // Subtle atmospheric red aura that travels downward with the morphing object
      const glowCenterY = height * (0.26 + p * 0.54);
      const grad = ctx.createRadialGradient(
        width * 0.5,
        glowCenterY,
        width * 0.08,
        width * 0.5,
        glowCenterY,
        width * 0.65
      );
      grad.addColorStop(0, 'rgba(230, 51, 41, 0.18)');
      grad.addColorStop(0.6, 'rgba(230, 51, 41, 0.03)');
      grad.addColorStop(1, 'rgba(10, 10, 10, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Interpolate each particle between Face (top) and New Objects (distinctly down below)
      for (let i = 0; i < particles.length; i++) {
        const pt = particles[i];

        let targetNormX: number;
        let targetNormY: number;
        let downwardStream = 0;

        if (p <= 0.52) {
          // STAGE 0 -> STAGE 1: Morph from Face (top) to 3D Wireframe Cube (down below at Y ~0.80)
          const t = Math.max(0, Math.min(p / 0.52, 1));
          const easeT = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

          targetNormX = pt.x0 + (pt.x1 - pt.x0) * easeT;
          targetNormY = pt.y0 + (pt.y1 - pt.y0) * easeT;

          // Downward waterfall stream velocity as dots travel from top to bottom
          downwardStream = Math.sin(t * Math.PI) * (42 + (i % 30));
        } else {
          // STAGE 1 -> STAGE 2: Morph from 3D Cube to Developer Code Symbol </> (down below)
          const t = Math.max(0, Math.min((p - 0.52) / 0.48, 1));
          const easeT = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

          targetNormX = pt.x1 + (pt.x2 - pt.x1) * easeT;
          targetNormY = pt.y1 + (pt.y2 - pt.y1) * easeT;

          downwardStream = Math.sin(t * Math.PI) * (24 + (i % 20));
        }

        // Orbital floating wobble
        const wobble = Math.sin(frameCount * pt.wobbleSpeed + pt.wobbleOffset) * (p * 2.4);

        let finalTargetX = targetNormX * width + wobble;
        let finalTargetY = targetNormY * height + downwardStream;

        // Interactive mouse repulsion
        const dx = finalTargetX - mouseX;
        const dy = finalTargetY - mouseY;
        const distToMouse = Math.sqrt(dx * dx + dy * dy);
        if (distToMouse < 65 && distToMouse > 0) {
          const repelForce = (1 - distToMouse / 65) * 22;
          finalTargetX += (dx / distToMouse) * repelForce;
          finalTargetY += (dy / distToMouse) * repelForce;
        }

        // Smooth physics lerp
        pt.x += (finalTargetX - pt.x) * pt.speed;
        pt.y += (finalTargetY - pt.y) * pt.speed;

        // Color styling:
        // Face at top: clean crisp white
        // Downward object: glowing white with electric red accents on wireframe edges
        const isMorphed = p > 0.08;
        if (isMorphed && (i % 6 === 0 || p > 0.45 && i % 3 === 0)) {
          ctx.fillStyle = 'rgba(230, 51, 41, 0.95)';
        } else {
          ctx.fillStyle = isMorphed ? 'rgba(255, 245, 245, 0.92)' : 'rgba(255, 255, 255, 0.85)';
        }

        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      animationFrameRef.current = requestAnimationFrame(render);
    };

    animationFrameRef.current = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('scroll', handleScroll);
      if (canvas) {
        canvas.removeEventListener('mousemove', handleMouseMove);
        canvas.removeEventListener('mouseleave', handleMouseLeave);
      }
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, []);

  return (
    <div ref={containerRef} className={styles.wrapper}>
      {/* Background glow aura */}
      <div className={styles.glowAura} aria-hidden="true" />

      {/* High-Resolution Detailed Vector Base Image at the Top of the Canvas */}
      <Image
        ref={baseImgRef}
        src="/image.svg"
        alt="Andualem Getachew"
        width={440}
        height={480}
        priority
        className={styles.vectorBase}
      />

      {/* High-Performance Canvas: Dots Stream Downward into Objects Created UNDER it */}
      <canvas
        ref={canvasRef}
        className={styles.particleCanvas}
        aria-label="Interactive particle morphing portrait"
        role="img"
      />
    </div>
  );
}
