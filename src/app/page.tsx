'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import Starfield from '@/components/Starfield';
import Header from '@/components/Header';
import YantraCarousel from '@/components/YantraCarousel';
import YantraCalculator from '@/components/YantraCalculatorSimple';
import Simple3DTest from '@/components/Simple3DTest';
import { YantraData, YantraCalculationResult } from '@/types/yantra';
import { yantraData } from '@/lib/yantra-data';

export default function Home() {
  const [selectedYantra, setSelectedYantra] = useState<YantraData>(yantraData[0]);
  const [calculationResult, setCalculationResult] = useState<YantraCalculationResult | null>(null);
  const [yantraInfo, setYantraInfo] = useState<string>(yantraData[0].description);

  const handleYantraSelect = (yantra: YantraData) => {
    setSelectedYantra(yantra);
    setYantraInfo(yantra.description);
    // Clear previous calculation when yantra changes
    setCalculationResult(null);
  };

  const handleCalculationComplete = (result: YantraCalculationResult) => {
    console.log('Main page received calculation result:', result);
    setCalculationResult(result);
  };

  return (
    <main className="relative min-h-screen">
      {/* Animated Starfield Background */}
      <Starfield count={300} speed={0.0003} />
      
      {/* Main Content */}
      <div className="relative z-10">
        {/* Header */}
        <Header />

        {/* Hero Section */}
        <motion.section
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-center py-12 px-4"
        >
          <motion.h1
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="text-4xl md:text-5xl lg:text-6xl font-bold mb-4 text-gradient"
          >
            Discover Yantras
          </motion.h1>
          
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="text-lg md:text-xl text-muted max-w-4xl mx-auto leading-relaxed px-4"
          >
            Explore ancient astronomical instruments through interactive visualizations. 
            Scroll through the collection to view details and calculate precise dimensions for your location.
          </motion.p>
        </motion.section>

        {/* Yantra Carousel */}
        <YantraCarousel onYantraSelect={handleYantraSelect} />

        {/* Yantra Information Panel */}
        <motion.section
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.8 }}
          className="max-w-5xl mx-auto my-8 px-4"
        >
          <motion.div
            key={selectedYantra.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="glass-panel p-6 md:p-8"
          >
            <h2 className="text-2xl md:text-3xl font-bold mb-4 text-accent">
              {selectedYantra.name}
            </h2>
            <p className="text-muted leading-relaxed text-base md:text-lg">
              {yantraInfo}
            </p>
          </motion.div>
        </motion.section>

        {/* Yantra Calculator */}
        <YantraCalculator 
          selectedYantra={selectedYantra}
          onCalculationComplete={handleCalculationComplete}
        />

        {/* 3D Yantra Visualization */}
        <div className="max-w-6xl mx-auto px-4">
          <Simple3DTest result={calculationResult} />
        </div>

        {/* Footer */}
        <motion.footer
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 1.2 }}
          className="text-center py-16 px-4 mt-16"
        >
          <div className="max-w-4xl mx-auto">
            <motion.div
              whileHover={{ scale: 1.02 }}
              className="glass-panel p-8 mb-8"
            >
              <h3 className="text-2xl font-bold mb-4 text-gradient">
                About Yantrix
              </h3>
              <p className="text-muted leading-relaxed">
                Yantrix is an interactive exploration of ancient astronomical instruments, 
                bringing the precision and beauty of historical observatories into the digital age. 
                These instruments, primarily found at Jantar Mantar observatories across India, 
                represent the pinnacle of pre-telescopic astronomical measurement.
              </p>
            </motion.div>
            
            <motion.p
              whileHover={{ color: '#7dd3fc' }}
              className="text-muted text-sm transition-colors duration-300"
            >
              Built with love for heritage science · © {new Date().getFullYear()} Yantrix
            </motion.p>
          </div>
        </motion.footer>
      </div>

      {/* Floating Action Button for Scroll to Top */}
      <motion.button
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 2 }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className="fixed bottom-8 right-8 z-50 w-12 h-12 bg-accent text-gray-900 rounded-full shadow-cosmic-lg flex items-center justify-center font-bold text-lg hover:shadow-2xl transition-all duration-300"
        aria-label="Scroll to top"
      >
        ↑
      </motion.button>
    </main>
  );
}
