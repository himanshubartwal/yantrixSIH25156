'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import dynamic from 'next/dynamic';
import { YantraData, YantraCalculationResult } from '@/types/yantra';
import { yantraData } from '@/lib/yantra-data';

// Dynamically import map component to avoid SSR issues
const MapComponent = dynamic(() => import('./MapComponent'), {
  ssr: false,
  loading: () => (
    <div className="h-96 bg-gray-900 rounded-cosmic-sm border border-white/25 flex items-center justify-center">
      <div className="text-muted">Loading map...</div>
    </div>
  ),
});

interface YantraCalculatorProps {
  selectedYantra: YantraData;
  onCalculationComplete?: (result: YantraCalculationResult) => void;
}

export default function YantraCalculator({ selectedYantra, onCalculationComplete }: YantraCalculatorProps) {
  const [latitude, setLatitude] = useState<string>('');
  const [longitude, setLongitude] = useState<string>('');
  const [selectedYantraId, setSelectedYantraId] = useState(selectedYantra.id);
  const [results, setResults] = useState<YantraCalculationResult | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);

  useEffect(() => {
    setSelectedYantraId(selectedYantra.id);
  }, [selectedYantra]);

  const handleLocationSelect = useCallback((lat: number, lng: number) => {
    setLatitude(lat.toFixed(6));
    setLongitude(lng.toFixed(6));
  }, []);

  const calculateDimensions = async () => {
    const lat = parseFloat(latitude);
    const lng = parseFloat(longitude);

    if (isNaN(lat) || isNaN(lng)) {
      alert('Please enter valid latitude and longitude values or select a location on the map.');
      return;
    }

    setIsCalculating(true);

    // Simulate calculation delay for better UX
    await new Promise(resolve => setTimeout(resolve, 800));

    const yantra = yantraData.find(y => y.id === selectedYantraId);
    if (!yantra) return;

    let calculationResult: YantraCalculationResult;

    switch (selectedYantraId) {
      case 'samrat':
      case 'nadivalaya': {
        const hyp = 10; // meters
        const angle = Math.abs(lat);
        const rad = (angle * Math.PI) / 180;
        const height = hyp * Math.sin(rad);
        const base = hyp * Math.cos(rad);

        calculationResult = {
          yantra: yantra.name,
          latitude: lat,
          longitude: lng,
          dimensions: {
            hypotenuse: `${hyp}m`,
            height: `${height.toFixed(2)}m`,
            base: `${base.toFixed(2)}m`,
            angle: `${angle.toFixed(2)}°`,
          },
          description: `For ${yantra.name} at latitude ${lat.toFixed(2)}°, the gnomon must be inclined at the local latitude angle. The hypotenuse represents the gnomon length, while height and base determine the shadow-casting structure.`,
        };
        break;
      }

      case 'bhitti': {
        const equatorialAngle = 90 - Math.abs(lat);
        calculationResult = {
          yantra: yantra.name,
          latitude: lat,
          longitude: lng,
          dimensions: {
            'equatorial_line_angle': `${equatorialAngle.toFixed(2)}°`,
            'wall_height': '10m (typical)',
            'arc_radius': '7m (typical)',
          },
          description: `The meridian wall must have its equatorial line inclined at ${equatorialAngle.toFixed(2)}° from vertical (90° - latitude) to properly track celestial objects at this location.`,
        };
        break;
      }

      case 'digamsa': {
        const outerRadius = 10;
        const innerRadius = outerRadius * 0.8;
        calculationResult = {
          yantra: yantra.name,
          latitude: lat,
          longitude: lng,
          dimensions: {
            'outer_radius': `${outerRadius}m`,
            'inner_radius': `${innerRadius.toFixed(1)}m`,
            'pillar_height': '8m (typical)',
          },
          description: `The concentric circles allow direct reading of solar azimuth. The pillar's shadow on the graduated circles indicates the Sun's angular position relative to cardinal directions.`,
        };
        break;
      }

      case 'rama': {
        const radius = 8;
        calculationResult = {
          yantra: yantra.name,
          latitude: lat,
          longitude: lng,
          dimensions: {
            'cylinder_radius': `${radius}m`,
            'cylinder_height': `${radius}m`,
            'wall_thickness': '0.5m (typical)',
          },
          description: `The cylindrical structure allows simultaneous measurement of altitude (from floor markings) and azimuth (from wall markings) of celestial bodies.`,
        };
        break;
      }

      default: {
        const defaultRadius = 8;
        calculationResult = {
          yantra: yantra.name,
          latitude: lat,
          longitude: lng,
          dimensions: {
            'primary_radius': `${defaultRadius}m`,
            'gnomon_height': `${(defaultRadius * 0.8).toFixed(1)}m`,
            'scale_divisions': '360° (typical)',
          },
          description: `Standard dimensions for ${yantra.name}. Specific measurements depend on the precision requirements and local astronomical conditions.`,
        };
      }
    }

    setResults(calculationResult);
    if (onCalculationComplete) {
      onCalculationComplete(calculationResult);
    }
    setIsCalculating(false);
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 0.6 }}
      className="relative z-10 max-w-6xl mx-auto my-16 p-8 glass-panel"
    >
      <motion.h2
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
      >
        <motion.h2
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="text-3xl font-bold text-center mb-8 text-gradient"
        >
          Calculate Yantra Dimensions
        </motion.h2>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Form Section */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 1 }}
            className="space-y-6"
          >
            <div>
              <label htmlFor="yantra-select" className="block text-sm font-medium mb-2">
                Select Yantra
              </label>
              <select
                id="yantra-select"
                value={selectedYantraId}
                onChange={(e) => setSelectedYantraId(e.target.value)}
                className="w-full p-3 bg-glass border border-white/25 rounded-cosmic-sm text-text focus:ring-2 focus:ring-accent focus:border-accent transition-all"
              >
                {yantraData.map((yantra) => (
                  <option key={yantra.id} value={yantra.id} className="bg-gray-900">
                    {yantra.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="latitude" className="block text-sm font-medium mb-2">
                  Latitude
                </label>
                <input
                  type="number"
                  id="latitude"
                  value={latitude}
                  onChange={(e) => setLatitude(e.target.value)}
                  placeholder="e.g., 27.0"
                  step="0.000001"
                  min="-90"
                  max="90"
                  className="w-full p-3 bg-glass border border-white/25 rounded-cosmic-sm text-text placeholder-white/50 focus:ring-2 focus:ring-accent focus:border-accent transition-all"
                />
              </div>
              <div>
                <label htmlFor="longitude" className="block text-sm font-medium mb-2">
                  Longitude
                </label>
                <input
                  type="number"
                  id="longitude"
                  value={longitude}
                  onChange={(e) => setLongitude(e.target.value)}
                  placeholder="e.g., 75.8"
                  step="0.000001"
                  min="-180"
                  max="180"
                  className="w-full p-3 bg-glass border border-white/25 rounded-cosmic-sm text-text placeholder-white/50 focus:ring-2 focus:ring-accent focus:border-accent transition-all"
                />
              </div>
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={calculateDimensions}
              disabled={isCalculating}
              className="w-full cosmic-button disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isCalculating ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Calculating...
                </span>
              ) : (
                'Calculate Dimensions'
              )}
            </motion.button>
          </motion.div>

          {/* Map Section */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 1.2 }}
          >
            <p className="text-sm text-muted mb-4">
              Click on the map to select a location:
            </p>
            <MapComponent onLocationSelect={handleLocationSelect} />
          </motion.div>
        </div>

        {/* Results Section */}
        {results && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mt-8 p-6 bg-panel rounded-cosmic border border-white/10"
          >
            <h3 className="text-xl font-semibold mb-4 text-accent">
              Calculation Results for {results.yantra}
            </h3>
        >
          <h3 className="text-xl font-semibold mb-4 text-accent">
            Calculation Results for {results.yantra}
          </h3>
          
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium mb-3 text-text">Dimensions:</h4>
              <div className="space-y-2">
                {Object.entries(results.dimensions).map(([key, value]) => (
                  <div key={key} className="flex justify-between">
                    <span className="text-muted capitalize">
                      {key.replace(/_/g, ' ')}:
                    </span>
                    <span className="text-accent font-medium">{value}</span>
                  </div>
                ))}
              </div>
              
              <div className="mt-4 text-sm text-muted">
                <strong>Location:</strong> {results.latitude.toFixed(4)}°N, {results.longitude.toFixed(4)}°E
              </div>
            </div>
            
            <div>
              <h4 className="font-medium mb-3 text-text">Description:</h4>
              <p className="text-muted text-sm leading-relaxed">
                {results.description}
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </motion.section>
  );
}
