import React, { useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';

const backgroundImages = [
  { id: 1, src: '/pic1.png', top: '8%', left: '6%', width: 260, rotate: -6, delay: 0 },
  { id: 2, src: '/pic2.png', top: '18%', left: '68%', width: 240, rotate: 8, delay: 1.2 },
  { id: 3, src: '/pic 3.png', top: '54%', left: '12%', width: 320, rotate: -4, delay: 0.8 },
  { id: 4, src: '/pic4.png', top: '38%', left: '74%', width: 220, rotate: 10, delay: 1.8 },
  { id: 5, src: '/pic5.png', top: '72%', left: '42%', width: 280, rotate: -8, delay: 1.0 },
];

const getRandomImages = (items, count) => {
  const candidates = [...items];
  for (let i = candidates.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
  }
  return candidates.slice(0, count);
};

const AnimatedImageBackground = () => {
  const location = useLocation();
  const selectedImages = useMemo(
    () => getRandomImages(backgroundImages, 3),
    [location.pathname]
  );

  return (
    <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-transparent via-transparent to-transparent" />
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(circle at top left, rgba(16,185,129,0.10), transparent 30%), ' +
            'radial-gradient(circle at bottom right, rgba(14,165,233,0.08), transparent 25%)',
          pointerEvents: 'none',
        }}
      />

      {selectedImages.map((image, index) => {
        const xOffset = image.rotate > 0 ? 12 : -12;
        return (
          <motion.img
            key={`${location.pathname}-${image.id}`}
            src={image.src}
            alt={`Animated background ${image.id}`}
            className="absolute rounded-3xl shadow-2xl border border-white/30 object-cover"
            style={{
              top: image.top,
              left: image.left,
              width: image.width,
              opacity: 0.82,
              filter: 'contrast(1.05) saturate(1.15)',
            }}
            initial={{ opacity: 0, scale: 0.96, x: 0, y: 0, rotate: image.rotate }}
            animate={{
              opacity: [0.45, 0.85, 0.55],
              y: [0, -18, 0],
              x: [0, xOffset, 0],
              rotate: [image.rotate, image.rotate + 3, image.rotate],
            }}
            transition={{
              duration: 20 + index * 2,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: image.delay,
            }}
          />
        );
      })}
    </div>
  );
};

export default AnimatedImageBackground;
