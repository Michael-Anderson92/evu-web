'use client';

import React, { useRef, useEffect, useState } from 'react';

interface Star {
  id: number;
  percentX: number;
  percentY: number;
  pulseDuration: number;
  color: string;
  size: number;
  parallaxDepth: number; // 0-1, how much the star moves with mouse
}

const StarfieldBackground: React.FC = () => {
  const [stars, setStars] = useState<Star[]>([]);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [mousePos, setMousePos] = useState({ x: 0.5, y: 0.5 }); // Normalized 0-1
  const resizeTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Track mouse position
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({
        x: e.clientX / window.innerWidth,
        y: e.clientY / window.innerHeight
      });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Generate stars on mount and window resize
  useEffect(() => {
    const updateDimensions = () => {
      setDimensions({
        width: window.innerWidth,
        height: window.innerHeight
      });
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);

    return () => {
      window.removeEventListener('resize', updateDimensions);
    };
  }, []);

  // Regenerate stars when dimensions change
  useEffect(() => {
    if (dimensions.width === 0 || dimensions.height === 0) return;

    // Clear existing timeout
    if (resizeTimeoutRef.current) {
      clearTimeout(resizeTimeoutRef.current);
    }

    // Debounce star regeneration on resize
    resizeTimeoutRef.current = setTimeout(() => {
      generateStars();
    }, 300);

    return () => {
      if (resizeTimeoutRef.current) {
        clearTimeout(resizeTimeoutRef.current);
      }
    };
  }, [dimensions]);

  const generateStars = () => {
    const pixelDensity = 5000; // 1 star per 5000 pixels
    const totalPixels = dimensions.width * dimensions.height;
    const numberOfStars = Math.floor(totalPixels / pixelDensity);

    const newStars: Star[] = [];

    for (let i = 0; i < numberOfStars; i++) {
      const percentX = Math.random();
      const percentY = Math.random();
      const pulseDuration = 4 + Math.random() * 8; // 4-12 seconds

      // Color variations to match globe theme
      let color;
      const colorRand = Math.random();
      
      if (colorRand > 0.92) {
        // 8% subtle blue (matches atmosphere)
        color = 'rgba(100, 130, 255, 1)';
      } else if (colorRand > 0.85) {
        // 7% very subtle green hint (matches logo)
        color = 'rgba(200, 255, 220, 1)';
      } else if (colorRand > 0.80) {
        // 5% warm white
        color = 'rgba(255, 245, 235, 1)';
      } else {
        // 80% pure white/cool white
        color = 'rgba(255, 255, 255, 1)';
      }

      // Vary star sizes
      const size = Math.random() > 0.95 ? 2.5 : 2;

      // Assign parallax depth - closer stars move more
      const parallaxDepth = Math.random() * 0.5; // 0-0.5 range for subtle movement

      newStars.push({
        id: i,
        percentX,
        percentY,
        pulseDuration,
        color,
        size,
        parallaxDepth
      });
    }

    setStars(newStars);
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        background: 'linear-gradient(to bottom, #0a0a0a, #000000)',
        zIndex: -1,
        overflow: 'hidden',
        pointerEvents: 'none'
      }}
    >
      {stars.map((star) => {
        // Calculate parallax offset based on mouse position
        // Center is 0.5, so we subtract 0.5 to get -0.5 to 0.5 range
        const offsetX = (mousePos.x - 0.5) * star.parallaxDepth * 40; // Max 20px movement
        const offsetY = (mousePos.y - 0.5) * star.parallaxDepth * 40;

        return (
          <div
            key={star.id}
            style={{
              position: 'absolute',
              left: `${star.percentX * dimensions.width}px`,
              top: `${star.percentY * dimensions.height}px`,
              width: `${star.size}px`,
              height: `${star.size}px`,
              backgroundColor: star.color,
              boxShadow: `0 0 ${star.size * 3}px ${star.size * 0.5}px ${star.color.replace('1)', '0.35)')}`,
              borderRadius: '50%',
              animation: `pulse ${star.pulseDuration}s infinite ease-in-out`,
              opacity: 1,
              transform: `translate(${offsetX}px, ${offsetY}px)`,
              transition: 'transform 0.2s ease-out'
            }}
          />
        );
      })}

      <style>{`
        @keyframes pulse {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.1;
          }
        }
      `}</style>
    </div>
  );
};

export default StarfieldBackground;