import React, { useState, useRef, useEffect } from 'react';

interface Card3DProps {
  children: React.ReactNode;
  className?: string;
  glowColor?: string; // e.g. "rgba(16, 185, 129, 0.15)"
  maxTilt?: number; // max tilt degrees (default: 12)
  delay?: number; // animation stagger entry delay
}

export const Card3D: React.FC<Card3DProps> = ({
  children,
  className = '',
  glowColor = 'rgba(56, 189, 248, 0.12)', // Default sky/cyan glass flare
  maxTilt = 10,
  delay = 0,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState({ rotateX: 0, rotateY: 0 });
  const [shine, setShine] = useState({ x: 0, y: 0, opacity: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = cardRef.current;
    if (!card || prefersReducedMotion) return;

    const rect = card.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;

    // Calculate relative cursor position from the center of the card
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const xPct = (mouseX / width) - 0.5; // range: -0.5 to 0.5
    const yPct = (mouseY / height) - 0.5; // range: -0.5 to 0.5

    // Skew values based on user position (rotate around reciprocal axis)
    const rotateY = xPct * maxTilt; // Rotate around Y-axis based on horizontal deviation
    const rotateX = -yPct * maxTilt; // Rotate around X-axis based on vertical deviation

    setCoords({ rotateX, rotateY });
    setShine({
      x: mouseX,
      y: mouseY,
      opacity: 1,
    });
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setCoords({ rotateX: 0, rotateY: 0 });
    setShine((prev) => ({ ...prev, opacity: 0 }));
  };

  // Entry transitions classes combined with hover scales
  const style = {
    transform: `perspective(1000px) rotateX(${coords.rotateX}deg) rotateY(${coords.rotateY}deg) scale3d(${isHovered ? 1.02 : 1}, ${isHovered ? 1.02 : 1}, 1)`,
    transition: isHovered ? 'transform 0.1s cubic-bezier(0.25, 1, 0.5, 1)' : 'transform 0.6s cubic-bezier(0.25, 1, 0.5, 1)',
    willChange: 'transform',
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={`relative rounded-[2.5rem] overflow-hidden ${className}`}
      style={style}
    >
      {/* Dynamic interactive cursor spotlight shine */}
      {!prefersReducedMotion && (
        <div
          className="absolute pointer-events-none inset-0 z-30 transition-opacity duration-500"
          style={{
            opacity: shine.opacity,
            background: `radial-gradient(circle 180px at ${shine.x}px ${shine.y}px, ${glowColor}, rgba(255, 255, 255, 0) 80%)`,
          }}
        />
      )}

      {/* Decorative inner light reflection borders */}
      <div className="absolute inset-0 border border-white/5 rounded-[2.5rem] z-20 pointer-events-none group-hover:border-white/10 transition-colors duration-500" />
      
      {/* Outer subtle backdrop shadows */}
      <div 
        className="absolute inset-0 bg-black/40 backdrop-blur-xl -z-10 rounded-[2.5rem]" 
        style={{
          boxShadow: isHovered ? '0 30px 60px -15px rgba(0, 0, 0, 0.8), 0 0 40px -5px rgba(16, 185, 129, 0.1)' : 'none',
          transition: 'box-shadow 0.5s ease',
        }}
      />

      {children}
    </div>
  );
};
