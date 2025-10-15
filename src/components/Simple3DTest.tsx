'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import * as THREE from 'three';
import { YantraCalculationResult } from '@/types/yantra';

interface Simple3DTestProps {
  result: YantraCalculationResult | null;
}

const createLabel3D = (text: string, position: THREE.Vector3, scene: THREE.Scene) => {
  // Use higher resolution canvas for crisp text
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d')!;
  
  // High DPI canvas for sharp text
  const pixelRatio = window.devicePixelRatio || 1;
  const canvasWidth = 512;
  const canvasHeight = 128;
  
  canvas.width = canvasWidth * pixelRatio;
  canvas.height = canvasHeight * pixelRatio;
  canvas.style.width = canvasWidth + 'px';
  canvas.style.height = canvasHeight + 'px';
  
  // Scale context for high DPI
  context.scale(pixelRatio, pixelRatio);

  // Enable text smoothing
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = 'high';

  // Background with rounded corners
  context.fillStyle = 'rgba(2, 6, 23, 0.95)';
  context.beginPath();
  context.roundRect(4, 4, canvasWidth - 8, canvasHeight - 8, 8);
  context.fill();
  
  // Border with glow effect
  context.strokeStyle = '#7dd3fc';
  context.lineWidth = 3;
  context.shadowColor = '#7dd3fc';
  context.shadowBlur = 6;
  context.beginPath();
  context.roundRect(4, 4, canvasWidth - 8, canvasHeight - 8, 8);
  context.stroke();
  
  // Reset shadow for text
  context.shadowColor = 'transparent';
  context.shadowBlur = 0;

  // High quality text
  context.fillStyle = '#ffffff';
  context.font = `bold ${28 * pixelRatio}px 'Segoe UI', 'Roboto', 'Arial', sans-serif`;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  
  // Text with subtle shadow for depth
  context.shadowColor = 'rgba(0, 0, 0, 0.5)';
  context.shadowOffsetX = 1;
  context.shadowOffsetY = 1;
  context.shadowBlur = 2;
  
  context.fillText(text, canvasWidth / 2, canvasHeight / 2);

  // Create texture with proper filtering
  const texture = new THREE.CanvasTexture(canvas);
  texture.generateMipmaps = false;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.format = THREE.RGBAFormat;
  
  const material = new THREE.SpriteMaterial({ 
    map: texture,
    transparent: true,
    alphaTest: 0.1
  });
  
  const sprite = new THREE.Sprite(material);
  sprite.position.copy(position);
  
  // Scale based on text length for better readability
  const baseScale = 1.2;
  const textLength = text.length;
  const scaleX = Math.max(baseScale, textLength * 0.08);
  const scaleY = 0.3;
  
  sprite.scale.set(scaleX, scaleY, 1);
  scene.add(sprite);
};

const createYantra3D = (result: YantraCalculationResult, scene: THREE.Scene) => {
  const yantraType = result.yantra.toLowerCase().replace(/[^a-z]/g, '');
  
  switch (yantraType) {
    case 'samratyantra':
      createSamrat3D(result, scene);
      break;
    case 'ramayantra':
      createRama3D(result, scene);
      break;
    case 'digamsayantra':
      createDigamsa3D(result, scene);
      break;
    case 'nadivalayayantra':
      createNadivalaya3D(result, scene);
      break;
    case 'bhittiyantra':
      createBhitti3D(result, scene);
      break;
    default:
      createGeneric3D(result, scene);
  }
};

const createSamrat3D = (result: YantraCalculationResult, scene: THREE.Scene) => {
  const lat = result.latitude;
  const angle = Math.abs(lat) * Math.PI / 180;
  
  // Get dimensions from calculation result
  const hyp = parseFloat(result.dimensions.hypotenuse?.toString().replace('m', '') || '10');
  const height = parseFloat(result.dimensions.height?.toString().replace('m', '') || '6');
  const base = parseFloat(result.dimensions.base?.toString().replace('m', '') || '8');
  
  // Scale factor for better visualization
  const scale = 1.2;
  const scaledHeight = height * scale;
  const scaledBase = base * scale;
  const scaledHyp = hyp * scale;
  
  // Base platform (larger for stability)
  const baseGeometry = new THREE.BoxGeometry(scaledBase + 2, 0.3, 4);
  const baseMaterial = new THREE.MeshLambertMaterial({ color: 0x8B7355 }); // Stone color
  const basePlatform = new THREE.Mesh(baseGeometry, baseMaterial);
  basePlatform.position.y = -0.15;
  scene.add(basePlatform);

  // Gnomon (triangular wall) - accurate geometry
  const gnomonShape = new THREE.Shape();
  gnomonShape.moveTo(0, 0);
  gnomonShape.lineTo(scaledBase, 0);
  gnomonShape.lineTo(0, scaledHeight);
  gnomonShape.lineTo(0, 0);
  
  const gnomonGeometry = new THREE.ExtrudeGeometry(gnomonShape, {
    depth: 0.2,
    bevelEnabled: false
  });
  
  const gnomonMaterial = new THREE.MeshLambertMaterial({ 
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.9
  });
  
  const gnomon = new THREE.Mesh(gnomonGeometry, gnomonMaterial);
  gnomon.position.set(-scaledBase/2, 0, -0.1);
  scene.add(gnomon);

  // Quadrant scales on both sides
  for (let side = -1; side <= 1; side += 2) {
    const quadrantGeometry = new THREE.PlaneGeometry(scaledBase, scaledHeight);
    const quadrantMaterial = new THREE.MeshLambertMaterial({ 
      color: 0xF5F5DC, 
      transparent: true, 
      opacity: 0.7,
      side: THREE.DoubleSide
    });
    const quadrant = new THREE.Mesh(quadrantGeometry, quadrantMaterial);
    quadrant.position.set(0, scaledHeight/2, side * 0.5);
    quadrant.rotation.x = Math.PI / 2;
    scene.add(quadrant);
    
    // Hour markings on quadrants
    for (let i = 0; i <= 12; i++) {
      const markGeometry = new THREE.BoxGeometry(0.05, 0.1, scaledHeight);
      const markMaterial = new THREE.MeshLambertMaterial({ color: 0x000000 });
      const mark = new THREE.Mesh(markGeometry, markMaterial);
      mark.position.set((i - 6) * scaledBase/12, 0.05, side * 0.5);
      scene.add(mark);
    }
  }

  // Create labels
  createLabel3D(`Latitude: ${lat.toFixed(1)}°`, new THREE.Vector3(-scaledBase/2, scaledHeight + 0.5, 1), scene);
  createLabel3D(`Height: ${height.toFixed(2)}m`, new THREE.Vector3(-scaledBase/2 - 1, scaledHeight/2, 0), scene);
  createLabel3D(`Base: ${base.toFixed(2)}m`, new THREE.Vector3(0, -0.5, 0), scene);
  createLabel3D(`Gnomon: ${hyp.toFixed(2)}m`, new THREE.Vector3(scaledBase/4, scaledHeight/2, 0), scene);
};

const createRama3D = (result: YantraCalculationResult, scene: THREE.Scene) => {
  // Get dimensions from calculation result
  const radius = parseFloat(result.dimensions.cylinder_radius?.toString().replace('m', '') || '8');
  const height = parseFloat(result.dimensions.cylinder_height?.toString().replace('m', '') || '8');
  const scale = 0.5;
  const scaledRadius = radius * scale;
  const scaledHeight = height * scale;

  // Outer cylindrical wall
  const outerWallGeometry = new THREE.CylinderGeometry(scaledRadius, scaledRadius, scaledHeight, 32, 1, true);
  const outerWallMaterial = new THREE.MeshLambertMaterial({ 
    color: 0x8B7355,
    side: THREE.DoubleSide
  });
  const outerWall = new THREE.Mesh(outerWallGeometry, outerWallMaterial);
  outerWall.position.y = scaledHeight / 2;
  scene.add(outerWall);

  // Inner cylindrical wall
  const innerRadius = scaledRadius * 0.6;
  const innerWallGeometry = new THREE.CylinderGeometry(innerRadius, innerRadius, scaledHeight, 32, 1, true);
  const innerWallMaterial = new THREE.MeshLambertMaterial({ 
    color: 0x7dd3fc,
    side: THREE.DoubleSide
  });
  const innerWall = new THREE.Mesh(innerWallGeometry, innerWallMaterial);
  innerWall.position.y = scaledHeight / 2;
  scene.add(innerWall);

  // Floor with graduated markings
  const floorGeometry = new THREE.CylinderGeometry(scaledRadius, scaledRadius, 0.1, 32);
  const floorMaterial = new THREE.MeshLambertMaterial({ color: 0xF5F5DC });
  const floor = new THREE.Mesh(floorGeometry, floorMaterial);
  floor.position.y = 0.05;
  scene.add(floor);

  // Central pillar
  const pillarGeometry = new THREE.CylinderGeometry(0.05, 0.05, scaledHeight + 1, 8);
  const pillarMaterial = new THREE.MeshLambertMaterial({ color: 0xf0abfc });
  const pillar = new THREE.Mesh(pillarGeometry, pillarMaterial);
  pillar.position.y = (scaledHeight + 1) / 2;
  scene.add(pillar);

  // Altitude markings on walls (vertical lines)
  for (let i = 0; i < 24; i++) {
    const angle = (i / 24) * Math.PI * 2;
    const markGeometry = new THREE.BoxGeometry(0.02, scaledHeight, 0.1);
    const markMaterial = new THREE.MeshLambertMaterial({ color: 0x000000 });
    const mark = new THREE.Mesh(markGeometry, markMaterial);
    mark.position.set(
      Math.cos(angle) * (scaledRadius - 0.05),
      scaledHeight / 2,
      Math.sin(angle) * (scaledRadius - 0.05)
    );
    scene.add(mark);
  }

  // Azimuth markings on floor (radial lines)
  for (let i = 0; i < 36; i++) {
    const angle = (i / 36) * Math.PI * 2;
    const lineGeometry = new THREE.BoxGeometry(scaledRadius - innerRadius, 0.02, 0.05);
    const lineMaterial = new THREE.MeshLambertMaterial({ color: 0x000000 });
    const line = new THREE.Mesh(lineGeometry, lineMaterial);
    line.position.set(
      Math.cos(angle) * (innerRadius + (scaledRadius - innerRadius) / 2),
      0.1,
      Math.sin(angle) * (innerRadius + (scaledRadius - innerRadius) / 2)
    );
    line.rotation.y = angle;
    scene.add(line);
  }

  // Labels
  createLabel3D(`Outer Radius: ${radius.toFixed(1)}m`, new THREE.Vector3(scaledRadius + 0.5, scaledHeight/2, 0), scene);
  createLabel3D(`Inner Radius: ${(radius * 0.6).toFixed(1)}m`, new THREE.Vector3(-innerRadius - 0.5, scaledHeight/2, 0), scene);
  createLabel3D(`Height: ${height.toFixed(1)}m`, new THREE.Vector3(0, scaledHeight + 0.5, scaledRadius + 0.5), scene);
  createLabel3D('Central Pillar', new THREE.Vector3(0.3, scaledHeight + 0.8, 0), scene);
  createLabel3D('Azimuth Scale', new THREE.Vector3(scaledRadius/2, -0.3, 0), scene);
  createLabel3D('Altitude Scale', new THREE.Vector3(scaledRadius + 0.2, scaledHeight/4, 0), scene);
};

const createDigamsa3D = (result: YantraCalculationResult, scene: THREE.Scene) => {
  // Get dimensions from calculation result
  const outerRadius = parseFloat(result.dimensions.outer_radius?.toString().replace('m', '') || '10');
  const innerRadius = parseFloat(result.dimensions.inner_radius?.toString().replace('m', '') || '8');
  const pillarHeight = parseFloat(result.dimensions.pillar_height?.toString().replace('m', '') || '8');
  
  const scale = 0.6;
  const scaledOuter = outerRadius * scale;
  const scaledInner = innerRadius * scale;
  const scaledHeight = pillarHeight * scale;

  // Outer circular wall
  const outerWallGeometry = new THREE.CylinderGeometry(scaledOuter, scaledOuter, 0.3, 32, 1, true);
  const outerWallMaterial = new THREE.MeshLambertMaterial({ 
    color: 0x8B7355,
    side: THREE.DoubleSide
  });
  const outerWall = new THREE.Mesh(outerWallGeometry, outerWallMaterial);
  outerWall.position.y = 0.15;
  scene.add(outerWall);

  // Inner circular wall
  const innerWallGeometry = new THREE.CylinderGeometry(scaledInner, scaledInner, 0.4, 32, 1, true);
  const innerWallMaterial = new THREE.MeshLambertMaterial({ 
    color: 0x7dd3fc,
    side: THREE.DoubleSide
  });
  const innerWall = new THREE.Mesh(innerWallGeometry, innerWallMaterial);
  innerWall.position.y = 0.2;
  scene.add(innerWall);

  // Floor between circles
  const floorGeometry = new THREE.RingGeometry(scaledInner, scaledOuter, 32);
  const floorMaterial = new THREE.MeshLambertMaterial({ color: 0xF5F5DC });
  const floor = new THREE.Mesh(floorGeometry, floorMaterial);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0.05;
  scene.add(floor);

  // Central pillar
  const pillarGeometry = new THREE.CylinderGeometry(0.05, 0.05, scaledHeight, 8);
  const pillarMaterial = new THREE.MeshLambertMaterial({ color: 0xf0abfc });
  const pillar = new THREE.Mesh(pillarGeometry, pillarMaterial);
  pillar.position.y = scaledHeight / 2;
  scene.add(pillar);

  // Azimuth degree markings (36 marks for 10° intervals)
  for (let i = 0; i < 36; i++) {
    const angle = (i / 36) * Math.PI * 2;
    const markGeometry = new THREE.BoxGeometry(0.02, 0.2, 0.1);
    const markMaterial = new THREE.MeshLambertMaterial({ color: 0x000000 });
    const mark = new THREE.Mesh(markGeometry, markMaterial);
    mark.position.set(
      Math.cos(angle) * (scaledOuter - 0.05),
      0.25,
      Math.sin(angle) * (scaledOuter - 0.05)
    );
    scene.add(mark);
  }

  // Cardinal direction markers
  const directions = ['N', 'E', 'S', 'W'];
  for (let i = 0; i < 4; i++) {
    const angle = (i / 4) * Math.PI * 2;
    createLabel3D(directions[i], new THREE.Vector3(
      Math.cos(angle) * (scaledOuter + 0.3),
      0.3,
      Math.sin(angle) * (scaledOuter + 0.3)
    ), scene);
  }

  // Labels
  createLabel3D('Central Pillar', new THREE.Vector3(0.3, scaledHeight + 0.3, 0), scene);
  createLabel3D(`Outer: ${outerRadius.toFixed(1)}m`, new THREE.Vector3(scaledOuter + 0.2, 0.5, 0), scene);
  createLabel3D(`Inner: ${innerRadius.toFixed(1)}m`, new THREE.Vector3(-scaledInner - 0.2, 0.5, 0), scene);
  createLabel3D('Azimuth Scale', new THREE.Vector3(0, -0.3, scaledOuter + 0.2), scene);
};

const createNadivalaya3D = (result: YantraCalculationResult, scene: THREE.Scene) => {
  const lat = result.latitude;
  const radius = 2.5;
  const scale = 1.5;
  const scaledRadius = radius * scale;

  // Base dial
  const baseGeometry = new THREE.CylinderGeometry(scaledRadius, scaledRadius, 0.2, 32);
  const baseMaterial = new THREE.MeshLambertMaterial({ color: 0x8B7355 });
  const base = new THREE.Mesh(baseGeometry, baseMaterial);
  base.position.y = 0.1;
  scene.add(base);

  // Hour lines (24 lines, 15° apart)
  for (let i = 0; i < 24; i++) {
    const angle = (i / 24) * Math.PI * 2;
    const lineGeometry = new THREE.BoxGeometry(0.02, 0.05, scaledRadius * 1.8);
    const lineMaterial = new THREE.MeshLambertMaterial({ color: 0x000000 });
    const line = new THREE.Mesh(lineGeometry, lineMaterial);
    line.position.set(
      Math.cos(angle) * scaledRadius * 0.9,
      0.25,
      Math.sin(angle) * scaledRadius * 0.9
    );
    line.rotation.y = -angle;
    scene.add(line);
  }

  // Gnomon (tilted at latitude angle)
  const gnomonLength = scaledRadius * 1.5;
  const gnomonGeometry = new THREE.CylinderGeometry(0.03, 0.03, gnomonLength, 8);
  const gnomonMaterial = new THREE.MeshLambertMaterial({ color: 0xf0abfc });
  const gnomon = new THREE.Mesh(gnomonGeometry, gnomonMaterial);
  gnomon.position.y = gnomonLength / 2;
  gnomon.rotation.z = lat * Math.PI / 180; // Tilt at latitude angle
  scene.add(gnomon);

  // Labels
  createLabel3D(`Gnomon Tilt: ${lat.toFixed(1)}°`, new THREE.Vector3(1, gnomonLength * 0.8, 0), scene);
  createLabel3D('Hour Lines (15°)', new THREE.Vector3(scaledRadius + 0.3, 0.5, 0), scene);
  createLabel3D(`Radius: ${radius.toFixed(1)}m`, new THREE.Vector3(0, -0.3, scaledRadius + 0.3), scene);
};

const createBhitti3D = (result: YantraCalculationResult, scene: THREE.Scene) => {
  const lat = result.latitude;
  const equatorialAngle = (90 - Math.abs(lat)) * Math.PI / 180;
  const wallHeight = 4;
  const scale = 1.2;
  const scaledHeight = wallHeight * scale;

  // Meridian wall (vertical)
  const wallGeometry = new THREE.BoxGeometry(0.2, scaledHeight, 3);
  const wallMaterial = new THREE.MeshLambertMaterial({ color: 0x8B7355 });
  const wall = new THREE.Mesh(wallGeometry, wallMaterial);
  wall.position.y = scaledHeight / 2;
  scene.add(wall);

  // Equatorial line (inclined at 90° - latitude)
  const lineLength = scaledHeight * 0.8;
  const lineGeometry = new THREE.BoxGeometry(0.25, 0.05, lineLength);
  const lineMaterial = new THREE.MeshLambertMaterial({ color: 0x7dd3fc });
  const equatorialLine = new THREE.Mesh(lineGeometry, lineMaterial);
  equatorialLine.position.set(0.15, scaledHeight / 2, 0);
  equatorialLine.rotation.x = equatorialAngle;
  scene.add(equatorialLine);

  // Altitude arc (quarter circle)
  const arcGeometry = new THREE.TorusGeometry(scaledHeight * 0.4, 0.05, 8, 32, Math.PI / 2);
  const arcMaterial = new THREE.MeshLambertMaterial({ color: 0xf0abfc });
  const arc = new THREE.Mesh(arcGeometry, arcMaterial);
  arc.position.set(0.5, scaledHeight * 0.3, 0);
  arc.rotation.z = Math.PI / 2;
  scene.add(arc);

  // Graduated markings on wall
  for (let i = 0; i <= 10; i++) {
    const markGeometry = new THREE.BoxGeometry(0.25, 0.02, 0.1);
    const markMaterial = new THREE.MeshLambertMaterial({ color: 0x000000 });
    const mark = new THREE.Mesh(markGeometry, markMaterial);
    mark.position.set(0.15, (i / 10) * scaledHeight, 1.2);
    scene.add(mark);
  }

  // Labels
  createLabel3D('Meridian Wall', new THREE.Vector3(-0.8, scaledHeight * 0.8, 0), scene);
  createLabel3D(`Equatorial Line (${(90 - Math.abs(lat)).toFixed(1)}°)`, new THREE.Vector3(1, scaledHeight * 0.6, 0), scene);
  createLabel3D('Altitude Arc', new THREE.Vector3(1.2, scaledHeight * 0.3, 0), scene);
  createLabel3D(`Wall Height: ${wallHeight.toFixed(1)}m`, new THREE.Vector3(-0.8, scaledHeight / 2, 1.5), scene);
};

const createGeneric3D = (result: YantraCalculationResult, scene: THREE.Scene) => {
  // Generic circular yantra (scaled up)
  const scale = 1.5;
  const baseRadius = 2.5 * scale;
  const gnomonHeight = 3 * scale;
  
  const baseGeometry = new THREE.CylinderGeometry(baseRadius, baseRadius, 0.3, 32);
  const baseMaterial = new THREE.MeshLambertMaterial({ color: 0x4a5568 });
  const base = new THREE.Mesh(baseGeometry, baseMaterial);
  scene.add(base);

  // Central gnomon
  const gnomonGeometry = new THREE.CylinderGeometry(0.08 * scale, 0.08 * scale, gnomonHeight, 8);
  const gnomonMaterial = new THREE.MeshLambertMaterial({ color: 0x7dd3fc });
  const gnomon = new THREE.Mesh(gnomonGeometry, gnomonMaterial);
  gnomon.position.y = gnomonHeight / 2 + 0.15;
  scene.add(gnomon);

  // Labels
  createLabel3D('Generic Yantra', new THREE.Vector3(0, 2.5, 2), scene);
  createLabel3D('Central Gnomon', new THREE.Vector3(0.5, 2, 0), scene);
};

export default function Simple3DTest({ result }: Simple3DTestProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [lastValidResult, setLastValidResult] = useState<YantraCalculationResult | null>(null);

  // Keep track of the last valid result
  useEffect(() => {
    if (result) {
      console.log('Storing valid result:', result.yantra);
      setLastValidResult(result);
    }
  }, [result]);

  useEffect(() => {
    console.log('Simple3DTest received result:', result);
    console.log('Last valid result:', lastValidResult);
    
    const resultToUse = result || lastValidResult;
    if (!mountRef.current || !resultToUse) return;

    console.log('Creating 3D scene for:', resultToUse.yantra);

    // Basic Three.js setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x020617);

    const camera = new THREE.PerspectiveCamera(75, 800 / 600, 0.1, 1000);
    camera.position.set(0, 2, 8);
    camera.lookAt(0, 1, 0);

    // Renderer setup with enhanced quality
    const renderer = new THREE.WebGLRenderer({ 
      antialias: true, 
      alpha: true,
      powerPreference: 'high-performance'
    });
    renderer.setSize(800, 600);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    
    // Enhanced rendering settings for better text quality
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;

    mountRef.current.appendChild(renderer.domElement);

    // Add some basic lighting
    const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(10, 10, 5);
    scene.add(directionalLight);

    // Create yantra based on type
    createYantra3D(resultToUse, scene);

    // Mouse controls for rotation
    let mouseDown = false;
    let mouseX = 0;
    let mouseY = 0;
    let targetRotationX = 0;
    let targetRotationY = 0;
    let rotationX = 0;
    let rotationY = 0;

    const yantraGroup = new THREE.Group();
    scene.add(yantraGroup);

    const onMouseDown = (event: MouseEvent) => {
      mouseDown = true;
      mouseX = event.clientX;
      mouseY = event.clientY;
    };

    const onMouseMove = (event: MouseEvent) => {
      if (!mouseDown) return;
      
      const deltaX = event.clientX - mouseX;
      const deltaY = event.clientY - mouseY;
      
      targetRotationY += deltaX * 0.01;
      targetRotationX += deltaY * 0.01;
      
      mouseX = event.clientX;
      mouseY = event.clientY;
    };

    const onMouseUp = () => {
      mouseDown = false;
    };

    renderer.domElement.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);

    // Animation loop
    let animationId: number;
    const animate = () => {
      // Smooth rotation interpolation
      rotationX += (targetRotationX - rotationX) * 0.1;
      rotationY += (targetRotationY - rotationY) * 0.1;
      
      // Apply rotation to all yantra objects
      scene.children.forEach(child => {
        if (child instanceof THREE.Mesh || child instanceof THREE.Group) {
          child.rotation.x = rotationX;
          child.rotation.y = rotationY;
        }
      });

      renderer.render(scene, camera);
      animationId = requestAnimationFrame(animate);
    };

    animate();

    // Cleanup
    return () => {
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [result, lastValidResult]);

  const resultToDisplay = result || lastValidResult;
  
  if (!resultToDisplay) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mt-8 p-6 glass-panel"
      >
        <h3 className="text-xl font-semibold mb-4 text-accent">
          3D Visualization
        </h3>
        <p className="text-muted mb-4">Calculate yantra dimensions to see 3D model</p>
        
        <div className="bg-gray-900 rounded-cosmic-sm border border-white/25 p-4">
          <div className="h-96 flex items-center justify-center text-muted">
            <div className="text-center">
              <div className="text-4xl mb-4">🏛️</div>
              <p>Interactive 3D yantra models will appear here</p>
              <p className="text-sm mt-2">Use the calculator above to generate a model</p>
            </div>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="mt-8 p-6 glass-panel"
    >
      <h3 className="text-xl font-semibold mb-4 text-accent">
        3D Test Model: {resultToDisplay.yantra}
      </h3>
      
      <div className="bg-gray-900 rounded-cosmic-sm border border-white/25 p-4">
        <div
          ref={mountRef}
          className="w-full flex justify-center"
          style={{ minHeight: '600px' }}
        />
      </div>
      
      <div className="mt-4 text-sm text-muted">
        <p className="mb-2"><strong>Interactive 3D Model:</strong> Click and drag to rotate the yantra</p>
        <p className="mb-2"><strong>Location:</strong> {resultToDisplay.latitude.toFixed(2)}°N, {resultToDisplay.longitude.toFixed(2)}°E</p>
        <p><strong>Type:</strong> {resultToDisplay.yantra} - Geometric structure based on your location</p>
      </div>
    </motion.div>
  );
}
