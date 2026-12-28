import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { GENERATED_IMAGES } from '../data/listings';

interface FurnitureLayer {
  id: string;
  label: string;
  clipPath: string;
  delay: number;
  dropY: number;
}

const FURNITURE_LAYERS: FurnitureLayer[] = [
  {
    id: 'plant-console',
    label: 'Potted Monstera & Console',
    clipPath: 'polygon(0% 50%, 17% 50%, 17% 96%, 0% 96%)',
    delay: 0.08,
    dropY: -42,
  },
  {
    id: 'wall-art',
    label: 'Wall Art & Shelf Decor',
    clipPath: 'polygon(58% 24%, 100% 24%, 100% 52%, 58% 52%)',
    delay: 0.18,
    dropY: -36,
  },
  {
    id: 'pendant-lights',
    label: 'Hanging Pendant Lights',
    clipPath: 'polygon(72% 0%, 86% 0%, 86% 42%, 72% 42%)',
    delay: 0.28,
    dropY: -48,
  },
  {
    id: 'sofa-rug',
    label: 'L-Shaped Sofa & Jute Rug',
    clipPath: 'polygon(17% 49%, 64% 49%, 64% 85%, 17% 85%)',
    delay: 0.38,
    dropY: -54,
  },
  {
    id: 'coffee-table',
    label: 'Walnut Coffee Table',
    clipPath: 'polygon(25% 53%, 49% 53%, 49% 80%, 25% 80%)',
    delay: 0.5,
    dropY: -48,
  },
  {
    id: 'dining-set',
    label: 'Walnut Dining Table & Chairs',
    clipPath: 'polygon(55% 53%, 100% 53%, 100% 100%, 55% 100%)',
    delay: 0.62,
    dropY: -56,
  },
];

export function FurnishingDropRoom() {
  const containerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { amount: 0.35 });

  return (
    <div
      ref={containerRef}
      className="relative rounded-2xl overflow-hidden border border-[#E6DDD3] bg-[#F2EAE1] shadow-[0_14px_36px_rgba(5,19,32,0.08)] aspect-[16/10]"
    >
      {/* Base Layer: Completely Empty Unfurnished Room */}
      <img
        src="/assets/images/features/empty_room.jpg"
        alt="Empty unfurnished sunlit apartment room"
        className="w-full h-full object-cover select-none"
        draggable={false}
      />

      {/* Sequential Drop-Down Furniture Layers (replays every time scrolled into view) */}
      {FURNITURE_LAYERS.map((layer) => (
        <motion.div
          key={layer.id}
          initial={false}
          animate={
            isInView
              ? { y: 0, opacity: 1 }
              : { y: layer.dropY, opacity: 0 }
          }
          transition={{
            type: 'spring',
            stiffness: 170,
            damping: 20,
            mass: 0.9,
            delay: isInView ? layer.delay : 0,
          }}
          style={{
            clipPath: layer.clipPath,
            WebkitClipPath: layer.clipPath,
          }}
          className="absolute inset-0 pointer-events-none will-change-transform"
        >
          <img
            src={GENERATED_IMAGES.hsr}
            alt={layer.label}
            className="w-full h-full object-cover select-none"
            draggable={false}
          />
        </motion.div>
      ))}

      {/* Final Seamless Full-Room Shadow Blend */}
      <motion.img
        src={GENERATED_IMAGES.hsr}
        alt="Furnished modern direct-owner apartment living space"
        initial={false}
        animate={isInView ? { opacity: 1 } : { opacity: 0 }}
        transition={{ duration: 0.4, delay: isInView ? 0.88 : 0 }}
        className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none"
        draggable={false}
      />
    </div>
  );
}
