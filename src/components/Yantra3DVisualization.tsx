'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import * as THREE from 'three';
import { YantraCalculationResult } from '@/types/yantra';

interface Yantra3DVisualizationProps {
  result: YantraCalculationResult | null;
}

export default function Yantra3DVisualization({ result }: Yantra3DVisualizationProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene>();
  const rendererRef = useRef<THREE.WebGLRenderer>();
  const cameraRef = useRef<THREE.PerspectiveCamera>();
  const yantraGroupRef = useRef<THREE.Group>();
  const labelsRef = useRef<THREE.Group>();
  const animationRef = useRef<number>();
  const [isInteracting, setIsInteracting] = useState(false);
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });

  // Mouse interaction state
  const mouseRef = useRef({ x: 0, y: 0, isDown: false });
  const rotationRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const updateDimensions = () => {
      if (mountRef.current) {
        const width = mountRef.current.clientWidth;
        const height = Math.max(400, Math.round(width * 0.6));
        setDimensions({ width, height });
      }
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, []);

  useEffect(() => {
    if (!mountRef.current || !result) return;

    // Scene setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x020617);
    sceneRef.current = scene;

    // Camera setup
    const camera = new THREE.PerspectiveCamera(
      75,
      dimensions.width / dimensions.height,
      0.1,
      1000
    );
    camera.position.set(0, 5, 10);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    // Renderer setup
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(dimensions.width, dimensions.height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    rendererRef.current = renderer;
    mountRef.current.appendChild(renderer.domElement);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0x7dd3fc, 0.4);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(10, 10, 5);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    scene.add(directionalLight);

    const pointLight = new THREE.PointLight(0xf0abfc, 0.5, 50);
    pointLight.position.set(-10, 5, 5);
    scene.add(pointLight);

    // Create yantra group
    const yantraGroup = new THREE.Group();
    const labelsGroup = new THREE.Group();
    yantraGroupRef.current = yantraGroup;
    labelsRef.current = labelsGroup;
    scene.add(yantraGroup);
    scene.add(labelsGroup);

    // Create 3D yantra based on type
    create3DYantra(result, yantraGroup, labelsGroup);

    // Mouse controls
    const handleMouseDown = (event: MouseEvent) => {
      mouseRef.current.isDown = true;
      mouseRef.current.x = event.clientX;
      mouseRef.current.y = event.clientY;
      setIsInteracting(true);
    };

    const handleMouseMove = (event: MouseEvent) => {
      if (!mouseRef.current.isDown) return;

      const deltaX = event.clientX - mouseRef.current.x;
      const deltaY = event.clientY - mouseRef.current.y;

      rotationRef.current.y += deltaX * 0.01;
      rotationRef.current.x += deltaY * 0.01;

      // Limit vertical rotation
      rotationRef.current.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, rotationRef.current.x));

      mouseRef.current.x = event.clientX;
      mouseRef.current.y = event.clientY;
    };

    const handleMouseUp = () => {
      mouseRef.current.isDown = false;
      setIsInteracting(false);
    };

    const handleWheel = (event: WheelEvent) => {
      event.preventDefault();
      const zoom = event.deltaY * 0.01;
      camera.position.multiplyScalar(1 + zoom);
      camera.position.clampLength(5, 50);
    };

    renderer.domElement.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    renderer.domElement.addEventListener('wheel', handleWheel);

    // Animation loop
    const animate = () => {
      if (yantraGroupRef.current) {
        yantraGroupRef.current.rotation.x = rotationRef.current.x;
        yantraGroupRef.current.rotation.y = rotationRef.current.y;
      }

      if (labelsRef.current) {
        // Keep labels facing the camera
        labelsRef.current.lookAt(camera.position);
      }

      renderer.render(scene, camera);
      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    // Cleanup
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
      renderer.domElement.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      renderer.domElement.removeEventListener('wheel', handleWheel);
      renderer.dispose();
    };
  }, [result, dimensions]);

  const create3DYantra = (
    result: YantraCalculationResult,
    yantraGroup: THREE.Group,
    labelsGroup: THREE.Group
  ) => {
    const yantraType = result.yantra.toLowerCase().replace(/[^a-z]/g, '');

    switch (yantraType) {
      case 'samratyantra':
        createSamrat3D(result, yantraGroup, labelsGroup);
        break;
      case 'ramayantra':
        createRama3D(result, yantraGroup, labelsGroup);
        break;
      case 'digamsayantra':
        createDigamsa3D(result, yantraGroup, labelsGroup);
        break;
      case 'nadivalayayantra':
        createNadivalaya3D(result, yantraGroup, labelsGroup);
        break;
      case 'bhittiyantra':
        createBhitti3D(result, yantraGroup, labelsGroup);
        break;
      default:
        createGeneric3D(result, yantraGroup, labelsGroup);
    }
  };

  const createLabel = (text: string, position: THREE.Vector3, labelsGroup: THREE.Group) => {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d')!;
    canvas.width = 256;
    canvas.height = 64;

    context.fillStyle = 'rgba(2, 6, 23, 0.8)';
    context.fillRect(0, 0, canvas.width, canvas.height);
    
    context.strokeStyle = '#7dd3fc';
    context.lineWidth = 2;
    context.strokeRect(2, 2, canvas.width - 4, canvas.height - 4);

    context.fillStyle = '#f8fafc';
    context.font = '16px Montserrat, sans-serif';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(text, canvas.width / 2, canvas.height / 2);

    const texture = new THREE.CanvasTexture(canvas);
    const material = new THREE.SpriteMaterial({ map: texture });
    const sprite = new THREE.Sprite(material);
    sprite.position.copy(position);
    sprite.scale.set(2, 0.5, 1);
    labelsGroup.add(sprite);
  };

  const createSamrat3D = (result: YantraCalculationResult, yantraGroup: THREE.Group, labelsGroup: THREE.Group) => {
    const lat = result.latitude;
    const angle = Math.abs(lat) * Math.PI / 180;
    
    // Base platform
    const baseGeometry = new THREE.BoxGeometry(8, 0.2, 6);
    const baseMaterial = new THREE.MeshLambertMaterial({ color: 0x4a5568 });
    const base = new THREE.Mesh(baseGeometry, baseMaterial);
    base.position.y = -0.1;
    base.receiveShadow = true;
    yantraGroup.add(base);

    // Gnomon (triangular wall)
    const gnomonGeometry = new THREE.BufferGeometry();
    const height = 4;
    const baseWidth = height / Math.tan(angle);
    
    const vertices = new Float32Array([
      0, 0, 0,           // Origin
      baseWidth, 0, 0,   // Base point
      0, height, 0,      // Top point
      0, 0, 0,           // Back face origin
      0, height, 0,      // Back face top
      baseWidth, 0, 0,   // Back face base
    ]);

    const indices = [
      0, 1, 2,  // Front face
      3, 5, 4   // Back face
    ];

    gnomonGeometry.setIndex(indices);
    gnomonGeometry.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
    gnomonGeometry.computeVertexNormals();

    const gnomonMaterial = new THREE.MeshLambertMaterial({ 
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.8,
      side: THREE.DoubleSide
    });
    
    const gnomon = new THREE.Mesh(gnomonGeometry, gnomonMaterial);
    gnomon.castShadow = true;
    gnomon.rotation.z = angle;
    yantraGroup.add(gnomon);

    // Scale markings on base
    for (let i = 0; i <= 12; i++) {
      const markGeometry = new THREE.BoxGeometry(0.05, 0.1, 3);
      const markMaterial = new THREE.MeshLambertMaterial({ color: 0xf0abfc });
      const mark = new THREE.Mesh(markGeometry, markMaterial);
      mark.position.set(i * 0.5 - 3, 0.05, 0);
      yantraGroup.add(mark);
    }

    // Labels
    createLabel('Gnomon', new THREE.Vector3(baseWidth/2, height/2 + 1, 1), labelsGroup);
    createLabel(`Latitude: ${lat.toFixed(1)}°`, new THREE.Vector3(-2, height + 1, 0), labelsGroup);
    createLabel('Scale Markings', new THREE.Vector3(0, -0.5, 2), labelsGroup);
  };

  const createRama3D = (result: YantraCalculationResult, yantraGroup: THREE.Group, labelsGroup: THREE.Group) => {
    // Outer cylinder
    const outerGeometry = new THREE.CylinderGeometry(4, 4, 0.5, 32);
    const outerMaterial = new THREE.MeshLambertMaterial({ 
      color: 0x4a5568,
      transparent: true,
      opacity: 0.7
    });
    const outerCylinder = new THREE.Mesh(outerGeometry, outerMaterial);
    outerCylinder.receiveShadow = true;
    yantraGroup.add(outerCylinder);

    // Inner cylinder
    const innerGeometry = new THREE.CylinderGeometry(2.4, 2.4, 0.6, 32);
    const innerMaterial = new THREE.MeshLambertMaterial({ 
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.6
    });
    const innerCylinder = new THREE.Mesh(innerGeometry, innerMaterial);
    innerCylinder.position.y = 0.05;
    yantraGroup.add(innerCylinder);

    // Central pillar
    const pillarGeometry = new THREE.CylinderGeometry(0.1, 0.1, 6, 8);
    const pillarMaterial = new THREE.MeshLambertMaterial({ color: 0xf0abfc });
    const pillar = new THREE.Mesh(pillarGeometry, pillarMaterial);
    pillar.position.y = 3;
    pillar.castShadow = true;
    yantraGroup.add(pillar);

    // Graduated markings
    for (let i = 0; i < 24; i++) {
      const angle = (i / 24) * Math.PI * 2;
      const markGeometry = new THREE.BoxGeometry(0.05, 0.2, 0.5);
      const markMaterial = new THREE.MeshLambertMaterial({ color: 0xffffff });
      const mark = new THREE.Mesh(markGeometry, markMaterial);
      mark.position.set(
        Math.cos(angle) * 3.5,
        0.35,
        Math.sin(angle) * 3.5
      );
      mark.rotation.y = -angle;
      yantraGroup.add(mark);
    }

    // Labels
    createLabel('Central Pillar', new THREE.Vector3(0.5, 4, 0), labelsGroup);
    createLabel('Outer Cylinder', new THREE.Vector3(3, 1, 2), labelsGroup);
    createLabel('Inner Cylinder', new THREE.Vector3(-2, 1, 2), labelsGroup);
    createLabel('Azimuth Scale', new THREE.Vector3(4, 0.5, 0), labelsGroup);
  };

  const createDigamsa3D = (result: YantraCalculationResult, yantraGroup: THREE.Group, labelsGroup: THREE.Group) => {
    // Outer circle wall
    const outerGeometry = new THREE.RingGeometry(3.8, 4, 32);
    const outerMaterial = new THREE.MeshLambertMaterial({ color: 0x4a5568 });
    const outerRing = new THREE.Mesh(outerGeometry, outerMaterial);
    outerRing.rotation.x = -Math.PI / 2;
    outerRing.receiveShadow = true;
    yantraGroup.add(outerRing);

    // Inner circle wall
    const innerGeometry = new THREE.RingGeometry(2.8, 3, 32);
    const innerMaterial = new THREE.MeshLambertMaterial({ color: 0x7dd3fc });
    const innerRing = new THREE.Mesh(innerGeometry, innerMaterial);
    innerRing.rotation.x = -Math.PI / 2;
    innerRing.position.y = 0.05;
    yantraGroup.add(innerRing);

    // Central pillar
    const pillarGeometry = new THREE.CylinderGeometry(0.15, 0.15, 5, 8);
    const pillarMaterial = new THREE.MeshLambertMaterial({ color: 0xf0abfc });
    const pillar = new THREE.Mesh(pillarGeometry, pillarMaterial);
    pillar.position.y = 2.5;
    pillar.castShadow = true;
    yantraGroup.add(pillar);

    // Degree markings
    for (let i = 0; i < 36; i++) {
      const angle = (i / 36) * Math.PI * 2;
      const markGeometry = new THREE.BoxGeometry(0.03, 0.1, 0.2);
      const markMaterial = new THREE.MeshLambertMaterial({ color: 0xffffff });
      const mark = new THREE.Mesh(markGeometry, markMaterial);
      mark.position.set(
        Math.cos(angle) * 3.9,
        0.05,
        Math.sin(angle) * 3.9
      );
      mark.rotation.y = -angle;
      yantraGroup.add(mark);
    }

    // Labels
    createLabel('Central Pillar', new THREE.Vector3(0.5, 3, 0), labelsGroup);
    createLabel('Azimuth Circle', new THREE.Vector3(4.5, 0.5, 0), labelsGroup);
    createLabel('Inner Circle', new THREE.Vector3(-3.5, 0.5, 0), labelsGroup);
  };

  const createNadivalaya3D = (result: YantraCalculationResult, yantraGroup: THREE.Group, labelsGroup: THREE.Group) => {
    const lat = result.latitude;
    
    // Dial base
    const baseGeometry = new THREE.CylinderGeometry(4, 4, 0.3, 32);
    const baseMaterial = new THREE.MeshLambertMaterial({ color: 0x4a5568 });
    const base = new THREE.Mesh(baseGeometry, baseMaterial);
    base.receiveShadow = true;
    yantraGroup.add(base);

    // Hour lines (24 lines, 15° apart)
    for (let i = 0; i < 24; i++) {
      const angle = (i / 24) * Math.PI * 2;
      const lineGeometry = new THREE.BoxGeometry(0.02, 0.2, 3.8);
      const lineMaterial = new THREE.MeshLambertMaterial({ color: 0x7dd3fc });
      const line = new THREE.Mesh(lineGeometry, lineMaterial);
      line.position.set(
        Math.cos(angle) * 1.9,
        0.25,
        Math.sin(angle) * 1.9
      );
      line.rotation.y = -angle;
      yantraGroup.add(line);
    }

    // Gnomon (tilted at latitude)
    const gnomonGeometry = new THREE.CylinderGeometry(0.05, 0.05, 6, 8);
    const gnomonMaterial = new THREE.MeshLambertMaterial({ color: 0xf0abfc });
    const gnomon = new THREE.Mesh(gnomonGeometry, gnomonMaterial);
    gnomon.position.y = 3;
    gnomon.rotation.z = lat * Math.PI / 180;
    gnomon.castShadow = true;
    yantraGroup.add(gnomon);

    // Labels
    createLabel('Gnomon', new THREE.Vector3(1, 4, 0), labelsGroup);
    createLabel('Hour Lines (15°)', new THREE.Vector3(3, 1, 2), labelsGroup);
    createLabel(`Tilt: ${lat.toFixed(1)}°`, new THREE.Vector3(-2, 2, 0), labelsGroup);
  };

  const createBhitti3D = (result: YantraCalculationResult, yantraGroup: THREE.Group, labelsGroup: THREE.Group) => {
    const lat = result.latitude;
    const equatorialAngle = (90 - Math.abs(lat)) * Math.PI / 180;

    // Meridian wall
    const wallGeometry = new THREE.BoxGeometry(0.3, 8, 6);
    const wallMaterial = new THREE.MeshLambertMaterial({ color: 0x4a5568 });
    const wall = new THREE.Mesh(wallGeometry, wallMaterial);
    wall.position.y = 4;
    wall.receiveShadow = true;
    yantraGroup.add(wall);

    // Equatorial line
    const lineGeometry = new THREE.BoxGeometry(0.35, 0.1, 5);
    const lineMaterial = new THREE.MeshLambertMaterial({ color: 0x7dd3fc });
    const equatorialLine = new THREE.Mesh(lineGeometry, lineMaterial);
    equatorialLine.position.y = 4;
    equatorialLine.rotation.z = equatorialAngle;
    yantraGroup.add(equatorialLine);

    // Altitude arc
    const arcGeometry = new THREE.TorusGeometry(3, 0.1, 8, 32, Math.PI);
    const arcMaterial = new THREE.MeshLambertMaterial({ color: 0xf0abfc });
    const arc = new THREE.Mesh(arcGeometry, arcMaterial);
    arc.position.set(0.5, 2, 0);
    arc.rotation.z = Math.PI / 2;
    yantraGroup.add(arc);

    // Labels
    createLabel('Meridian Wall', new THREE.Vector3(-1, 6, 0), labelsGroup);
    createLabel(`Equatorial Line (${(90-Math.abs(lat)).toFixed(1)}°)`, new THREE.Vector3(2, 5, 0), labelsGroup);
    createLabel('Altitude Arc', new THREE.Vector3(3, 2, 1), labelsGroup);
  };

  const createGeneric3D = (result: YantraCalculationResult, yantraGroup: THREE.Group, labelsGroup: THREE.Group) => {
    // Generic circular yantra
    const baseGeometry = new THREE.CylinderGeometry(3, 3, 0.5, 32);
    const baseMaterial = new THREE.MeshLambertMaterial({ color: 0x4a5568 });
    const base = new THREE.Mesh(baseGeometry, baseMaterial);
    base.receiveShadow = true;
    yantraGroup.add(base);

    // Central gnomon
    const gnomonGeometry = new THREE.CylinderGeometry(0.1, 0.1, 4, 8);
    const gnomonMaterial = new THREE.MeshLambertMaterial({ color: 0x7dd3fc });
    const gnomon = new THREE.Mesh(gnomonGeometry, gnomonMaterial);
    gnomon.position.y = 2.25;
    gnomon.castShadow = true;
    yantraGroup.add(gnomon);

    // Scale markings
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      const markGeometry = new THREE.BoxGeometry(0.05, 0.3, 0.5);
      const markMaterial = new THREE.MeshLambertMaterial({ color: 0xf0abfc });
      const mark = new THREE.Mesh(markGeometry, markMaterial);
      mark.position.set(
        Math.cos(angle) * 2.5,
        0.4,
        Math.sin(angle) * 2.5
      );
      mark.rotation.y = -angle;
      yantraGroup.add(mark);
    }

    // Labels
    createLabel('Central Gnomon', new THREE.Vector3(0.5, 3, 0), labelsGroup);
    createLabel('Scale Markings', new THREE.Vector3(3, 1, 0), labelsGroup);
  };

  if (!result) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="mt-8 p-6 glass-panel"
    >
      <h3 className="text-xl font-semibold mb-4 text-accent">
        3D Interactive Model: {result.yantra}
      </h3>
      
      <div className="bg-gray-900 rounded-cosmic-sm border border-white/25 p-4 relative">
        <div
          ref={mountRef}
          className="w-full h-auto max-w-full cursor-grab active:cursor-grabbing"
          style={{ height: dimensions.height }}
        />
        
        <div className="absolute top-4 right-4 text-xs text-muted bg-black/50 p-3 rounded-cosmic-sm border border-white/20">
          <p className="flex items-center gap-2"><span>🖱️</span> Click & drag to rotate</p>
          <p className="flex items-center gap-2"><span>🔄</span> Scroll to zoom</p>
          {isInteracting && <p className="text-accent">🎯 Rotating...</p>}
        </div>

        <div className="absolute bottom-4 left-4 text-xs text-muted bg-black/50 p-3 rounded-cosmic-sm border border-white/20">
          <p className="text-accent font-medium">Location: {result.latitude.toFixed(2)}°N, {result.longitude.toFixed(2)}°E</p>
          <p>Calculations applied to 3D model</p>
        </div>
      </div>
      
      <div className="mt-4 grid md:grid-cols-2 gap-4 text-sm">
        <div>
          <h4 className="font-medium text-accent mb-2">Interactive Features:</h4>
          <ul className="text-muted space-y-1">
            <li>• Rotate the model by clicking and dragging</li>
            <li>• Zoom in/out using mouse wheel</li>
            <li>• View detailed 3D structure and components</li>
            <li>• Labeled parts for educational reference</li>
          </ul>
        </div>
        <div>
          <h4 className="font-medium text-accent mb-2">Model Details:</h4>
          <ul className="text-muted space-y-1">
            <li>• Accurate geometric proportions</li>
            <li>• Location-specific calculations applied</li>
            <li>• Real-time 3D rendering with Three.js</li>
            <li>• Educational labels and annotations</li>
          </ul>
        </div>
      </div>
    </motion.div>
  );
}
