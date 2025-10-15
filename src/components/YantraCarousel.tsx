'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { gsap } from 'gsap';
import Image from 'next/image';
import { yantraData } from '@/lib/yantra-data';
import { YantraData } from '@/types/yantra';

interface YantraCarouselProps {
  onYantraSelect: (yantra: YantraData) => void;
}

export default function YantraCarousel({ onYantraSelect }: YantraCarouselProps) {
  const carouselRef = useRef<HTMLDivElement>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [visibleCount, setVisibleCount] = useState(3);
  
  // Create extended array for infinite loop
  const extendedYantras = [
    ...yantraData.slice(-3), // Last 3 items at the beginning
    ...yantraData,
    ...yantraData.slice(0, 3), // First 3 items at the end
  ];

  const slideWidth = 300;
  const initialIndex = 3; // Start after the duplicated items

  useEffect(() => {
    // Set initial position
    if (carouselRef.current) {
      gsap.set(carouselRef.current, {
        x: -initialIndex * slideWidth,
      });
      setCurrentIndex(initialIndex);
    }

    // Update visible count based on screen size
    const updateVisibleCount = () => {
      const width = window.innerWidth;
      if (width < 768) setVisibleCount(1);
      else if (width < 1024) setVisibleCount(2);
      else setVisibleCount(3);
    };

    updateVisibleCount();
    window.addEventListener('resize', updateVisibleCount);

    return () => window.removeEventListener('resize', updateVisibleCount);
  }, []);

  const getCenterIndex = () => {
    return currentIndex + Math.floor(visibleCount / 2);
  };

  useEffect(() => {
    // Update selected yantra when index changes
    const centerIndex = getCenterIndex();
    const actualIndex = ((centerIndex - initialIndex) % yantraData.length + yantraData.length) % yantraData.length;
    onYantraSelect(yantraData[actualIndex]);
  }, [currentIndex, visibleCount, onYantraSelect]);

  const slide = useCallback((direction: number) => {
    if (isTransitioning || !carouselRef.current) return;

    setIsTransitioning(true);
    const newIndex = currentIndex + direction;

    // Animate to new position
    gsap.to(carouselRef.current, {
      x: -newIndex * slideWidth,
      duration: 0.6,
      ease: 'power2.out',
      onComplete: () => {
        setCurrentIndex(newIndex);
        
        // Handle infinite loop
        if (newIndex < initialIndex) {
          // Jumped to beginning, snap to end
          const snapIndex = newIndex + yantraData.length;
          gsap.set(carouselRef.current, { x: -snapIndex * slideWidth });
          setCurrentIndex(snapIndex);
        } else if (newIndex >= initialIndex + yantraData.length) {
          // Jumped to end, snap to beginning
          const snapIndex = newIndex - yantraData.length;
          gsap.set(carouselRef.current, { x: -snapIndex * slideWidth });
          setCurrentIndex(snapIndex);
        }
        
        setIsTransitioning(false);
      },
    });
  }, [currentIndex, isTransitioning]);

  return (
    <motion.section
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 0.4 }}
      className="relative max-w-5xl mx-auto my-8 px-12 overflow-visible"
    >
      <div className="relative">
        {/* Previous Button */}
        <motion.button
          whileHover={{ scale: 1.1, backgroundColor: 'rgba(255,255,255,0.16)' }}
          whileTap={{ scale: 0.95 }}
          onClick={() => slide(-1)}
          disabled={isTransitioning}
          className="absolute left-0 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-glass backdrop-blur-sm border border-white/25 text-text text-xl shadow-cosmic transition-all duration-300 disabled:opacity-50"
          aria-label="Previous yantra"
        >
          ←
        </motion.button>

        {/* Carousel Container */}
        <div className="overflow-hidden">
          <div
            ref={carouselRef}
            className="flex transition-none will-change-transform"
            style={{ width: `${extendedYantras.length * slideWidth}px` }}
          >
            {extendedYantras.map((yantra, index) => {
              const isCenter = index === getCenterIndex();
              
              return (
                <motion.div
                  key={`${yantra.id}-${index}`}
                  className={`flex-shrink-0 text-center p-6 yantra-card ${
                    isCenter ? 'center' : ''
                  }`}
                  style={{ width: slideWidth }}
                  animate={{
                    scale: isCenter ? 1.1 : 0.9,
                    filter: isCenter ? 'saturate(1) brightness(1)' : 'saturate(0.7) brightness(0.8)',
                  }}
                  transition={{ duration: 0.3, ease: 'easeOut' }}
                >
                  <motion.div
                    whileHover={{ y: -10 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                  >
                    <div className="relative mb-4">
                      <Image
                        src={yantra.image}
                        alt={yantra.name}
                        width={200}
                        height={200}
                        className={`mx-auto object-cover transition-all duration-300 ${
                          isCenter 
                            ? 'w-56 h-56 border-4 border-ring shadow-cosmic-lg' 
                            : 'w-44 h-44 border-2 border-white/10 shadow-cosmic'
                        } rounded-full`}
                      />
                      {isCenter && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="absolute -top-2 -right-2 w-6 h-6 bg-accent rounded-full flex items-center justify-center"
                        >
                          <span className="text-xs text-gray-900">✦</span>
                        </motion.div>
                      )}
                    </div>
                    <h3 className={`font-semibold transition-all duration-300 ${
                      isCenter ? 'text-lg text-accent' : 'text-base text-muted'
                    }`}>
                      {yantra.name}
                    </h3>
                  </motion.div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Next Button */}
        <motion.button
          whileHover={{ scale: 1.1, backgroundColor: 'rgba(255,255,255,0.16)' }}
          whileTap={{ scale: 0.95 }}
          onClick={() => slide(1)}
          disabled={isTransitioning}
          className="absolute right-0 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-glass backdrop-blur-sm border border-white/25 text-text text-xl shadow-cosmic transition-all duration-300 disabled:opacity-50"
          aria-label="Next yantra"
        >
          →
        </motion.button>
      </div>

      {/* Dots Indicator */}
      <div className="flex justify-center mt-6 space-x-2">
        {yantraData.map((_, index) => {
          const centerIndex = getCenterIndex();
          const actualIndex = ((centerIndex - initialIndex) % yantraData.length + yantraData.length) % yantraData.length;
          const isActive = index === actualIndex;
          
          return (
            <motion.button
              key={index}
              whileHover={{ scale: 1.2 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => {
                const targetIndex = initialIndex + index;
                if (carouselRef.current && !isTransitioning) {
                  setIsTransitioning(true);
                  gsap.to(carouselRef.current, {
                    x: -targetIndex * slideWidth,
                    duration: 0.6,
                    ease: 'power2.out',
                    onComplete: () => {
                      setCurrentIndex(targetIndex);
                      setIsTransitioning(false);
                    },
                  });
                }
              }}
              className={`w-2 h-2 rounded-full transition-all duration-300 ${
                isActive ? 'bg-accent scale-125' : 'bg-white/30 hover:bg-white/50'
              }`}
              aria-label={`Go to ${yantraData[index].name}`}
            />
          );
        })}
      </div>
    </motion.section>
  );
}
