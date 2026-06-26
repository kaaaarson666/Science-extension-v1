import React, { useEffect, useRef } from 'react';

interface LiveBackgroundProps {
  theme?: string;
}

export const LiveBackground: React.FC<LiveBackgroundProps> = ({ theme = 'theme-forest' }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0, active: false, speed: 0 });
  const trailRef = useRef<{ x: number; y: number }[]>([]);
  const particlesRef = useRef<{
    x: number;
    y: number;
    vx: number;
    vy: number;
    size: number;
    color: string;
    life: number;
    maxLife: number;
  }[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // Theme identification
    const isOcean = theme === 'theme-ocean';
    const isSolar = theme === 'theme-solar';

    // Watch for window resize
    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    // Watch mouse movement
    let lastX = 0;
    let lastY = 0;
    const handleMouseMove = (e: MouseEvent) => {
      const mouse = mouseRef.current;
      mouse.targetX = e.clientX;
      mouse.targetY = e.clientY;
      mouse.active = true;

      // Calculate instant speed to scale glowing flare effects
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      mouse.speed = Math.sqrt(dx * dx + dy * dy);
      lastX = e.clientX;
      lastY = e.clientY;

      // Spawn glowing stellar stardust sparks based on speed
      const spawnCount = Math.min(4, Math.floor(mouse.speed / 4) + 1);
      if (!prefersReducedMotion && mouse.speed > 1) {
        for (let i = 0; i < spawnCount; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = Math.random() * 1.5 + 0.5;
          let colors = [
            'rgba(52, 211, 153, 0.85)', // Mint Green
            'rgba(110, 231, 183, 0.8)',  // Fresh Lime Light
            'rgba(16, 185, 129, 0.75)',  // Emerald Green
            'rgba(251, 191, 36, 0.7)'    // Sun Gold Accent
          ];
          if (isOcean) {
            colors = [
              'rgba(56, 189, 248, 0.85)', // Sky Blue
              'rgba(14, 165, 233, 0.8)',  // Ocean Blue
              'rgba(6, 182, 212, 0.75)',  // Cyan Accent
              'rgba(99, 102, 241, 0.7)'   // Lavendar Star
            ];
          } else if (isSolar) {
            colors = [
              'rgba(251, 191, 36, 0.85)', // Gold Yellow
              'rgba(245, 158, 11, 0.8)',  // Pure Sun Amber
              'rgba(249, 115, 22, 0.75)', // Radiant Orange
              'rgba(239, 68, 68, 0.7)'    // Warm Red Fire
            ];
          }

          const color = colors[Math.floor(Math.random() * colors.length)];
          particlesRef.current.push({
            x: e.clientX,
            y: e.clientY,
            vx: Math.cos(angle) * speed + (dx * 0.1),
            vy: Math.sin(angle) * speed + (dy * 0.1),
            size: Math.random() * 2.8 + 1.2,
            color,
            life: 1.0,
            maxLife: 0.012 + Math.random() * 0.015, // decay speed
          });
        }
      }
    };

    const handleMouseLeave = () => {
      mouseRef.current.active = false;
    };
    window.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseleave', handleMouseLeave);

    // Check if user prefers reduced motion
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Define floating quantum orbs
    interface Orb {
      x: number;
      y: number;
      vx: number;
      vy: number;
      radius: number;
      color: string;
      alpha: number;
      pulseSpeed: number;
      pulsePhase: number;
    }

    const orbs: Orb[] = [
      {
        x: width * 0.25,
        y: height * 0.35,
        vx: 0.14,
        vy: -0.1,
        radius: Math.min(width, height) * 0.3,
        color: isOcean ? 'rgba(14, 165, 233, 0.09)' : isSolar ? 'rgba(245, 158, 11, 0.09)' : 'rgba(52, 211, 153, 0.09)',
        alpha: 0.8,
        pulseSpeed: 0.004,
        pulsePhase: 0,
      },
      {
        x: width * 0.75,
        y: height * 0.25,
        vx: -0.1,
        vy: 0.14,
        radius: Math.min(width, height) * 0.34,
        color: isOcean ? 'rgba(6, 182, 212, 0.07)' : isSolar ? 'rgba(251, 191, 36, 0.07)' : 'rgba(16, 185, 129, 0.07)',
        alpha: 0.7,
        pulseSpeed: 0.003,
        pulsePhase: Math.PI / 3,
      },
      {
        x: width * 0.5,
        y: height * 0.75,
        vx: 0.08,
        vy: 0.08,
        radius: Math.min(width, height) * 0.28,
        color: isOcean ? 'rgba(99, 102, 241, 0.05)' : isSolar ? 'rgba(239, 68, 68, 0.05)' : 'rgba(163, 230, 53, 0.05)',
        alpha: 0.6,
        pulseSpeed: 0.004,
        pulsePhase: Math.PI / 1.5,
      },
      {
        x: width * 0.15,
        y: height * 0.85,
        vx: -0.11,
        vy: -0.07,
        radius: Math.min(width, height) * 0.22,
        color: isOcean ? 'rgba(14, 116, 144, 0.05)' : isSolar ? 'rgba(249, 115, 22, 0.05)' : 'rgba(6, 182, 212, 0.05)',
        alpha: 0.5,
        pulseSpeed: 0.005,
        pulsePhase: Math.PI * 1.2,
      },
    ];

    // Define bio-leaves / elements
    interface BioLeaf {
      x: number;
      y: number;
      vx: number;
      vy: number;
      rotation: number;
      spinSpeed: number;
      swayPhase: number;
      swaySpeed: number;
      size: number;
      depth: number; // 0.15 (deep/blurred) to 1.0 (close/crisp)
      color: string;
      borderColor: string;
      veinColor: string;
    }

    const leaves: BioLeaf[] = [];
    const leafCount = 14;
    for (let i = 0; i < leafCount; i++) {
      const depth = 0.2 + (i / leafCount) * 0.8; // Structured layering
      
      let leafColor = `rgba(16, 185, 129, ${0.03 + depth * 0.1})`; // Lush organic emerald
      let borderColor = `rgba(52, 211, 153, ${0.08 + depth * 0.16})`; // Mint outlines
      let veinColor = `rgba(110, 231, 183, ${0.06 + depth * 0.12})`; // Midrib highlights
      
      if (isOcean) {
        leafColor = `rgba(6, 182, 212, ${0.03 + depth * 0.15})`; // Translucent underwater seaweed
        borderColor = `rgba(14, 165, 233, ${0.08 + depth * 0.2})`; // Ocean blue
        veinColor = `rgba(56, 189, 248, ${0.06 + depth * 0.15})`; // Aqua midrib
      } else if (isSolar) {
        leafColor = `rgba(245, 158, 11, ${0.03 + depth * 0.15})`; // Golden sunshine foliage
        borderColor = `rgba(251, 191, 36, ${0.08 + depth * 0.2})`; // Solar yellow outlines
        veinColor = `rgba(249, 115, 22, ${0.06 + depth * 0.15})`; // Harvest orange veins
      }

      leaves.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() * 0.16 - 0.08) * depth,
        vy: (0.12 + Math.random() * 0.2) * (1.1 - depth), // Closer ones fall a bit standard
        rotation: Math.random() * Math.PI * 2,
        spinSpeed: (Math.random() * 0.003 - 0.0015) * (1.3 - depth),
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: 0.001 + Math.random() * 0.003,
        size: (24 + Math.random() * 32) * depth,
        depth,
        color: leafColor,
        borderColor: borderColor,
        veinColor: veinColor
      });
    }

    // Glowing bio-spores
    interface BioSpore {
      x: number;
      y: number;
      vx: number;
      vy: number;
      radius: number;
      color: string;
      pulsePhase: number;
      pulseSpeed: number;
      depth: number;
    }

    const spores: BioSpore[] = [];
    const sporeCount = 22;
    for (let i = 0; i < sporeCount; i++) {
      const depth = 0.3 + Math.random() * 0.7;
      let sporeColor = Math.random() > 0.4 ? 'rgba(52, 211, 153, 0.35)' : 'rgba(251, 191, 36, 0.25)';
      
      if (isOcean) {
        sporeColor = Math.random() > 0.4 ? 'rgba(6, 182, 212, 0.35)' : 'rgba(59, 130, 246, 0.25)';
      } else if (isSolar) {
        sporeColor = Math.random() > 0.4 ? 'rgba(251, 191, 36, 0.35)' : 'rgba(249, 115, 22, 0.25)';
      }

      spores.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() * 0.1 - 0.05) * depth,
        vy: -(0.08 + Math.random() * 0.14) * depth, // gentle upward heat drift
        radius: (3.5 + Math.random() * 7) * depth,
        color: sporeColor,
        pulsePhase: Math.random() * Math.PI * 2,
        pulseSpeed: 0.008 + Math.random() * 0.015,
        depth
      });
    }

    // Animation loop
    const animate = () => {
      // Clear backdrop based on eco theme
      let bgStyle = '#010502';
      if (isOcean) bgStyle = '#01030a';
      else if (isSolar) bgStyle = '#0c0601';

      ctx.fillStyle = bgStyle;
      ctx.fillRect(0, 0, width, height);

      // Smooth pointer glow tracking (lerp positioning)
      const mouse = mouseRef.current;
      const speedCoeff = prefersReducedMotion ? 0 : 0.11;
      mouse.x += (mouse.targetX - mouse.x) * speedCoeff;
      mouse.y += (mouse.targetY - mouse.y) * speedCoeff;
      
      // Decay speed variable slowly
      mouse.speed *= 0.94;

      // 1. Draw large deep neon orbs
      orbs.forEach((orb) => {
        if (!prefersReducedMotion) {
          orb.x += orb.vx;
          orb.y += orb.vy;
          orb.pulsePhase += orb.pulseSpeed;

          // Boundary checks & soft wrapping
          if (orb.x - orb.radius > width) orb.x = -orb.radius;
          if (orb.x + orb.radius < 0) orb.x = width + orb.radius;
          if (orb.y - orb.radius > height) orb.y = -orb.radius;
          if (orb.y + orb.radius < 0) orb.y = height + orb.radius;
        }

        const sizeOffset = Math.sin(orb.pulsePhase) * 15;
        const currentRadius = Math.max(10, orb.radius + sizeOffset);

        // Render radial blur gradient for organic light
        const radialGradient = ctx.createRadialGradient(
          orb.x,
          orb.y,
          0,
          orb.x,
          orb.y,
          currentRadius
        );
        radialGradient.addColorStop(0, orb.color);
        radialGradient.addColorStop(0.5, orb.color.replace('0.09', '0.02').replace('0.07', '0.015').replace('0.05', '0.01'));
        radialGradient.addColorStop(1, 'rgba(1, 5, 2, 0)');

        ctx.fillStyle = radialGradient;
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, currentRadius, 0, Math.PI * 2);
        ctx.fill();
      });

      // 2. Draw Bio-Leaves (With physical glass-depth blurs)
      const sortedLeaves = [...leaves].sort((a, b) => a.depth - b.depth);
      sortedLeaves.forEach((leaf) => {
        if (!prefersReducedMotion) {
          leaf.x += leaf.vx;
          leaf.y += leaf.vy;
          leaf.rotation += leaf.spinSpeed;
          leaf.swayPhase += leaf.swaySpeed;

          // Gentle sway using sine-wave velocity
          leaf.x += Math.sin(leaf.swayPhase) * 0.18;

          // Boundary wrapping
          if (leaf.x - leaf.size > width) leaf.x = -leaf.size;
          if (leaf.x + leaf.size < 0) leaf.x = width + leaf.size;
          if (leaf.y - leaf.size > height) leaf.y = -leaf.size;
          if (leaf.y + leaf.size < 0) leaf.y = height + leaf.size;
        }

        ctx.save();

        // High-end glass depth blurring using native canvas-filters if supported
        if ('filter' in ctx && !prefersReducedMotion) {
          const blurPx = Math.max(0, Math.floor((1.0 - leaf.depth) * 10));
          ctx.filter = `blur(${blurPx}px)`;
        } else {
          ctx.globalAlpha = leaf.depth * 0.8;
        }

        ctx.translate(leaf.x, leaf.y);
        ctx.rotate(leaf.rotation);

        // Draw leafy biology silhouettes
        ctx.fillStyle = leaf.color;
        ctx.strokeStyle = leaf.borderColor;
        ctx.lineWidth = 1.3;

        ctx.beginPath();
        ctx.moveTo(0, leaf.size * 0.5);
        ctx.bezierCurveTo(
          -leaf.size * 0.45, leaf.size * 0.2,
          -leaf.size * 0.5, -leaf.size * 0.35,
          0, -leaf.size * 0.5
        );
        ctx.bezierCurveTo(
          leaf.size * 0.5, -leaf.size * 0.35,
          leaf.size * 0.45, leaf.size * 0.2,
          0, leaf.size * 0.5
        );
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Main vein
        ctx.beginPath();
        ctx.moveTo(0, leaf.size * 0.45);
        ctx.lineTo(0, -leaf.size * 0.4);
        ctx.strokeStyle = leaf.veinColor;
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.restore();
      });

      // Reset canvas filter
      if ('filter' in ctx) ctx.filter = 'none';
      ctx.globalAlpha = 1.0;

      // 3. Update & Draw bioluminescent spores
      spores.forEach((spore) => {
        if (!prefersReducedMotion) {
          spore.x += spore.vx;
          spore.y += spore.vy;
          spore.pulsePhase += spore.pulseSpeed;

          // Wrapping
          if (spore.x - spore.radius > width) spore.x = -spore.radius;
          if (spore.x + spore.radius < 0) spore.x = width + spore.radius;
          if (spore.y - spore.radius > height) spore.y = -spore.radius;
          if (spore.y + spore.radius < 0) spore.y = height + spore.radius;
        }

        ctx.save();
        if ('filter' in ctx && !prefersReducedMotion) {
          const blurPx = Math.max(0, Math.floor((1.0 - spore.depth) * 5));
          ctx.filter = `blur(${blurPx}px)`;
        }

        const pulseSize = Math.sin(spore.pulsePhase) * (spore.radius * 0.12);
        const currentRadius = Math.max(0.5, spore.radius + pulseSize);

        ctx.beginPath();
        ctx.arc(spore.x, spore.y, currentRadius * 1.5, 0, Math.PI * 2);
        
        const grad = ctx.createRadialGradient(
          spore.x, spore.y, 0,
          spore.x, spore.y, currentRadius * 1.5
        );
        grad.addColorStop(0, spore.color);
        grad.addColorStop(0.5, spore.color.replace('0.35', '0.08').replace('0.25', '0.05'));
        grad.addColorStop(1, 'rgba(1, 5, 2, 0)');

        ctx.fillStyle = grad;
        ctx.fill();
        ctx.restore();
      });

      if ('filter' in ctx) ctx.filter = 'none';

      // 4. Update and Draw active interactive stardust particles on mouse drag/speed
      const particles = particlesRef.current;
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy -= 0.012; // float up anti-gravity
        p.life -= p.maxLife;

        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.shadowBlur = p.size * 5;
        ctx.shadowColor = p.color;
        ctx.fillStyle = p.color.replace('0.85', (p.life * 0.9).toString()).replace('0.8', (p.life * 0.8).toString()).replace('0.75', (p.life * 0.75).toString());
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 5. Add to mouse trail history for liquid light follow
      if (mouse.active && !prefersReducedMotion) {
        trailRef.current.push({ x: mouse.x, y: mouse.y });
        if (trailRef.current.length > 20) {
          trailRef.current.shift();
        }
      } else {
        if (trailRef.current.length > 0) {
          trailRef.current.shift();
        }
      }

      // Draw continuous tapered glowing aqua-fluid trail
      if (trailRef.current.length > 1) {
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        // Wide background transparent biological fluid glow
        ctx.beginPath();
        ctx.moveTo(trailRef.current[0].x, trailRef.current[0].y);
        for (let i = 1; i < trailRef.current.length; i++) {
          const pt = trailRef.current[i];
          ctx.lineTo(pt.x, pt.y);
        }
        ctx.strokeStyle = isOcean ? 'rgba(14, 165, 233, 0.018)' : isSolar ? 'rgba(245, 158, 11, 0.018)' : 'rgba(52, 211, 153, 0.018)';
        ctx.lineWidth = 42;
        ctx.stroke();

        // Multi-layered electric core
        for (let i = 1; i < trailRef.current.length; i++) {
          const prev = trailRef.current[i - 1];
          const curr = trailRef.current[i];
          const progress = i / trailRef.current.length;

          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(curr.x, curr.y);

          const lineWidth = progress * 6.0;
          ctx.lineWidth = Math.max(0.5, lineWidth);
          ctx.strokeStyle = isOcean ? `rgba(56, 189, 248, ${progress * 0.22})` : isSolar ? `rgba(251, 191, 36, ${progress * 0.22})` : `rgba(110, 231, 183, ${progress * 0.22})`; // Lime/sky/sun gold light
          ctx.stroke();

          ctx.save();
          // High glow neon accent core
          ctx.shadowBlur = 10;
          ctx.shadowColor = isOcean ? '#0ea5e9' : isSolar ? '#f59e0b' : '#34d399';
          ctx.lineWidth = Math.max(0.1, lineWidth * 0.35);
          ctx.strokeStyle = `rgba(255, 255, 255, ${progress * 0.5})`;
          ctx.stroke();
          ctx.restore();
        }
      }

      // 6. Custom Mouse Glow Spotlight Flare
      if (mouse.active && !prefersReducedMotion) {
        const speedBoost = Math.min(50, mouse.speed * 1.3);
        const glowRadius = 230 + speedBoost;
        const radialGlow = ctx.createRadialGradient(
          mouse.x,
          mouse.y,
          0,
          mouse.x,
          mouse.y,
          glowRadius
        );
        if (isOcean) {
          radialGlow.addColorStop(0, 'rgba(14, 165, 233, 0.09)'); // Sky center
          radialGlow.addColorStop(0.35, 'rgba(6, 182, 212, 0.04)'); // Cyan inner halo
          radialGlow.addColorStop(0.7, 'rgba(99, 102, 241, 0.015)'); // Indigo bleed
        } else if (isSolar) {
          radialGlow.addColorStop(0, 'rgba(251, 191, 36, 0.09)'); // Solar gold center
          radialGlow.addColorStop(0.35, 'rgba(245, 158, 11, 0.04)'); // Gold-amber inner halo
          radialGlow.addColorStop(0.7, 'rgba(239, 68, 68, 0.015)'); // Fire-red bleed
        } else {
          radialGlow.addColorStop(0, 'rgba(52, 211, 153, 0.09)'); // Mint center
          radialGlow.addColorStop(0.35, 'rgba(16, 185, 129, 0.04)'); // Emerald inner halo
          radialGlow.addColorStop(0.7, 'rgba(251, 191, 36, 0.015)'); // Warm Sun Gold background bleed
        }
        radialGlow.addColorStop(1, 'rgba(1, 5, 2, 0)');

        ctx.fillStyle = radialGlow;
        ctx.beginPath();
        ctx.arc(mouse.x, mouse.y, glowGlowArea(glowRadius), 0, Math.PI * 2);
        ctx.fill();
      }

      // 7. Panoramic Dome Glass Pane Curved Reflections (Gives "Showcasing Under Glass" look)
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.009)';
      ctx.lineWidth = 1.8;
      
      // Top left arc
      ctx.beginPath();
      ctx.arc(width * 0.2, -height * 0.3, Math.max(width, height) * 0.8, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();

      // Mirror reflection right arc
      ctx.strokeStyle = isOcean ? 'rgba(14, 165, 233, 0.006)' : isSolar ? 'rgba(245, 158, 11, 0.006)' : 'rgba(52, 211, 153, 0.006)';
      ctx.beginPath();
      ctx.arc(width * 0.85, -height * 0.5, Math.max(width, height) * 1.2, Math.PI * 0.2, Math.PI * 0.9);
      ctx.stroke();
      ctx.restore();

      // 8. Subtle horizon grid lines for depth anchor
      const step = 85;
      const gridYStart = height * 0.45;
      for (let y = gridYStart; y < height; y += step) {
        const fade = (y - gridYStart) / (height - gridYStart);
        let gridColor = 'rgba(52, 211, 153, ';
        if (isOcean) gridColor = 'rgba(14, 165, 233, ';
        else if (isSolar) gridColor = 'rgba(245, 158, 11, ';
        ctx.strokeStyle = `${gridColor}${fade * 0.035})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      animationFrameId = requestAnimationFrame(animate);
    };

    const glowGlowArea = (max: number) => {
      return max + Math.sin(Date.now() * 0.0018) * 12;
    };

    animate();

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      cancelAnimationFrame(animationFrameId);
    };
  }, [theme]);

  return (
    <canvas
      id="cosmic-live-background"
      ref={canvasRef}
      className="fixed inset-0 w-full h-full -z-50 pointer-events-none block animate-fade-in"
      style={{ opacity: 0.95 }}
    />
  );
};
