'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';

export default function WelcomeAnimation({ onComplete }) {
  const containerRef = useRef(null);
  const logoRef = useRef(null);
  const textRef = useRef(null);
  const subtextRef = useRef(null);
  const lineRef = useRef(null);
  const glowRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Set initial states
      gsap.set(logoRef.current, { scale: 0.8, opacity: 0 });
      gsap.set(textRef.current, { y: 20, opacity: 0 });
      gsap.set(subtextRef.current, { y: 20, opacity: 0 });
      gsap.set(lineRef.current, { scaleX: 0, opacity: 0 });
      gsap.set(glowRef.current, { scale: 0.5, opacity: 0 });

      // Main timeline - smooth and minimal
      const tl = gsap.timeline({
        onComplete: () => {
          // Wait 1 second, then fade out
          setTimeout(() => {
            gsap.to(containerRef.current, {
              opacity: 0,
              duration: 0.8,
              ease: 'power2.inOut',
              onComplete: () => {
                if (onComplete) onComplete();
              },
            });
          }, 1000);
        },
      });

      // Glow fades in softly
      tl.to(glowRef.current, {
        scale: 1,
        opacity: 0.3,
        duration: 1,
        ease: 'power2.out',
      });

      // Logo fades in and scales up smoothly
      tl.to(
        logoRef.current,
        {
          scale: 1,
          opacity: 1,
          duration: 0.8,
          ease: 'power2.out',
        },
        '-=0.5'
      );

      // Line draws in
      tl.to(
        lineRef.current,
        {
          scaleX: 1,
          opacity: 1,
          duration: 0.6,
          ease: 'power2.inOut',
        },
        '-=0.3'
      );

      // Text fades in
      tl.to(
        textRef.current,
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          ease: 'power2.out',
        },
        '-=0.2'
      );

      // Subtext fades in
      tl.to(
        subtextRef.current,
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          ease: 'power2.out',
        },
        '-=0.4'
      );

      // Subtle glow pulse
      tl.to(glowRef.current, {
        opacity: 0.4,
        duration: 1.5,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: 1,
      });
    }, containerRef);

    return () => ctx.revert();
  }, [onComplete]);

  return (
    <div
      ref={containerRef}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #0a0a0c 0%, #1a0f2e 100%)',
        overflow: 'hidden',
      }}
    >
      {/* Subtle grid overlay */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(139,92,246,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(139,92,246,0.02) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
          opacity: 0.4,
        }}
      />

      {/* Soft glow */}
      <div
        ref={glowRef}
        style={{
          position: 'absolute',
          width: '600px',
          height: '600px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(124,58,237,0.2) 0%, transparent 70%)',
          filter: 'blur(80px)',
        }}
      />

      {/* Main content */}
      <div style={{ position: 'relative', textAlign: 'center', zIndex: 10 }}>
        {/* Logo */}
        <div
          ref={logoRef}
          style={{
            width: '80px',
            height: '80px',
            margin: '0 auto 40px',
            borderRadius: '20px',
            background: 'linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 20px 60px rgba(124,58,237,0.4)',
            position: 'relative',
          }}
        >
          {/* House icon */}
          <svg
            width="40"
            height="40"
            viewBox="0 0 24 24"
            fill="white"
            style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.2))' }}
          >
            <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
          </svg>
        </div>

        {/* Decorative line */}
        <div
          ref={lineRef}
          style={{
            width: '80px',
            height: '2px',
            margin: '0 auto 32px',
            background: 'linear-gradient(90deg, transparent, #8b5cf6, transparent)',
            transformOrigin: 'center',
          }}
        />

        {/* Welcome text */}
        <div ref={textRef}>
          <h2
            style={{
              fontSize: '2rem',
              fontWeight: 700,
              letterSpacing: '-0.02em',
              color: '#fff',
              marginBottom: '12px',
            }}
          >
            Welcome to WashingtonHomes
          </h2>
        </div>

        {/* Subtext */}
        <div ref={subtextRef}>
          <p
            style={{
              fontSize: '0.9375rem',
              color: 'rgba(196,181,253,0.6)',
              fontWeight: 400,
              letterSpacing: '0.01em',
            }}
          >
            AI-powered property valuation
          </p>
        </div>
      </div>
    </div>
  );
}