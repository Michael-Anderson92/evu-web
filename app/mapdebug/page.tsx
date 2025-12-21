'use client';

import React, { useRef, useEffect, useState } from 'react';
import * as THREE from 'three';

export default function GlobeDebugPage() {
  const mountRef = useRef<HTMLDivElement>(null);
  const globeRef = useRef<THREE.Mesh | null>(null);
  const grayPointsRef = useRef<THREE.Points | null>(null);
  const greenPointsRef = useRef<THREE.Points | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  
  const [latSegments, setLatSegments] = useState(60);
  const [lonSegments, setLonSegments] = useState(60);
  const [selectedCells, setSelectedCells] = useState<Set<string>>(new Set());
  const [isDragging, setIsDragging] = useState(false);
  const [dragMode, setDragMode] = useState<'add' | 'remove'>('add');

  // Camera controls
  const [cameraX, setCameraX] = useState(0);
  const [cameraY, setCameraY] = useState(0);
  const [cameraZ, setCameraZ] = useState(15);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);

  // Lighting effects controls
  const [rimLighting, setRimLighting] = useState(false);
  const [orbitingLights, setOrbitingLights] = useState(false);
  const [pulsingLogo, setPulsingLogo] = useState(false);
  const [atmosphereIntensity, setAtmosphereIntensity] = useState(0.2);
  
  const orbitLightsRef = useRef<THREE.PointLight[]>([]);
  const rimMeshRef = useRef<THREE.Mesh | null>(null);

  // Update atmosphere intensity
  useEffect(() => {
    if (!sceneRef.current) return;
    
    // Find and update atmosphere material
    sceneRef.current.traverse((object) => {
      if (object instanceof THREE.Mesh && object.geometry instanceof THREE.SphereGeometry) {
        const geom = object.geometry as THREE.SphereGeometry;
        if (geom.parameters.radius === 5.3) { // This is the atmosphere
          const mat = object.material as THREE.MeshPhongMaterial;
          mat.opacity = atmosphereIntensity;
          mat.emissiveIntensity = atmosphereIntensity * 0.5;
        }
      }
    });
  }, [atmosphereIntensity]);

  // Update rim lighting
  useEffect(() => {
    if (!sceneRef.current) return;

    // Remove existing rim mesh
    if (rimMeshRef.current) {
      sceneRef.current.remove(rimMeshRef.current);
      rimMeshRef.current.geometry.dispose();
      (rimMeshRef.current.material as THREE.Material).dispose();
      rimMeshRef.current = null;
    }

    // Add rim lighting if enabled
    if (rimLighting) {
      const rimGeometry = new THREE.SphereGeometry(5.35, 64, 64);
      const rimMaterial = new THREE.ShaderMaterial({
        transparent: true,
        side: THREE.BackSide,
        vertexShader: `
          varying vec3 vNormal;
          void main() {
            vNormal = normalize(normalMatrix * normal);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          varying vec3 vNormal;
          void main() {
            float intensity = pow(0.7 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 2.0);
            gl_FragColor = vec4(0.2, 0.6, 1.0, 1.0) * intensity;
          }
        `
      });
      const rimMesh = new THREE.Mesh(rimGeometry, rimMaterial);
      sceneRef.current.add(rimMesh);
      rimMeshRef.current = rimMesh;
    }
  }, [rimLighting]);

  // Update orbiting lights
  useEffect(() => {
    if (!sceneRef.current) return;

    // Remove existing lights
    orbitLightsRef.current.forEach(light => {
      sceneRef.current!.remove(light);
    });
    orbitLightsRef.current = [];

    // Add lights if enabled
    if (orbitingLights) {
      const light1 = new THREE.PointLight(0x00ff00, 2, 20);
      light1.position.set(8, 3, 0);
      sceneRef.current.add(light1);
      orbitLightsRef.current.push(light1);

      const light2 = new THREE.PointLight(0x0088ff, 2, 20);
      light2.position.set(-8, -3, 0);
      sceneRef.current.add(light2);
      orbitLightsRef.current.push(light2);

      const light3 = new THREE.PointLight(0xff00ff, 2, 20);
      light3.position.set(0, 5, 8);
      sceneRef.current.add(light3);
      orbitLightsRef.current.push(light3);
    }
  }, [orbitingLights]);
  
  useEffect(() => {
    if (cameraRef.current) {
      cameraRef.current.position.set(cameraX, cameraY, cameraZ);
      cameraRef.current.lookAt(0, 0, 0);
    }
  }, [cameraX, cameraY, cameraZ]);

  // Update points when selectedCells changes
  useEffect(() => {
    if (!sceneRef.current) return;

    // Remove old gray points
    if (grayPointsRef.current) {
      sceneRef.current.remove(grayPointsRef.current);
      grayPointsRef.current.geometry.dispose();
      (grayPointsRef.current.material as THREE.Material).dispose();
      grayPointsRef.current = null;
    }

    // Remove old green points
    if (greenPointsRef.current) {
      sceneRef.current.remove(greenPointsRef.current);
      greenPointsRef.current.geometry.dispose();
      (greenPointsRef.current.material as THREE.Material).dispose();
      greenPointsRef.current = null;
    }

    // Recreate gray points EXCLUDING selected cells
    const atmosphereRadius = 5.3;
    const grayCoords: [number, number][] = [];
    
    for (let lat = 0; lat < latSegments; lat++) {
      for (let lon = 0; lon < lonSegments; lon++) {
        const key = `${lat},${lon}`;
        if (!selectedCells.has(key)) {
          grayCoords.push([lat, lon]);
        }
      }
    }

    const grayPositions = new Float32Array(grayCoords.length * 3);
    grayCoords.forEach(([lat, lon], idx) => {
      const phi = (lat / latSegments) * Math.PI;
      const theta = -(lon / lonSegments) * Math.PI * 2;

      const x = atmosphereRadius * Math.sin(phi) * Math.cos(theta);
      const y = atmosphereRadius * Math.cos(phi);
      const z = atmosphereRadius * Math.sin(phi) * Math.sin(theta);

      grayPositions[idx * 3] = x;
      grayPositions[idx * 3 + 1] = y;
      grayPositions[idx * 3 + 2] = z;
    });

    const grayGeometry = new THREE.BufferGeometry();
    grayGeometry.setAttribute('position', new THREE.BufferAttribute(grayPositions, 3));

    const grayMaterial = new THREE.PointsMaterial({
      color: 0x666666,
      size: 0.08,
      sizeAttenuation: true
    });

    const grayPoints = new THREE.Points(grayGeometry, grayMaterial);
    sceneRef.current.add(grayPoints);
    grayPointsRef.current = grayPoints;

    // Create green points for selected cells
    if (selectedCells.size > 0) {
      const greenCoords = Array.from(selectedCells).map(key => {
        const [lat, lon] = key.split(',').map(Number);
        return [lat, lon] as [number, number];
      });

      const elevatedRadius = 5.38;
      const greenPositions = new Float32Array(greenCoords.length * 3);
      
      greenCoords.forEach(([lat, lon], idx) => {
        const phi = (lat / latSegments) * Math.PI;
        const theta = -(lon / lonSegments) * Math.PI * 2;

        const x = elevatedRadius * Math.sin(phi) * Math.cos(theta);
        const y = elevatedRadius * Math.cos(phi);
        const z = elevatedRadius * Math.sin(phi) * Math.sin(theta);

        greenPositions[idx * 3] = x;
        greenPositions[idx * 3 + 1] = y;
        greenPositions[idx * 3 + 2] = z;
      });

      const greenGeometry = new THREE.BufferGeometry();
      greenGeometry.setAttribute('position', new THREE.BufferAttribute(greenPositions, 3));

      const greenMaterial = new THREE.PointsMaterial({
        color: 0x00ff00,
        size: 0.15,
        sizeAttenuation: true
      });

      const greenPoints = new THREE.Points(greenGeometry, greenMaterial);
      sceneRef.current.add(greenPoints);
      greenPointsRef.current = greenPoints;
    }

  }, [selectedCells, latSegments, lonSegments]);

  // Initialize Three.js scene
  useEffect(() => {
    if (!mountRef.current) return;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(
      45,
      mountRef.current.clientWidth / mountRef.current.clientHeight,
      0.1,
      1000
    );
    camera.position.set(cameraX, cameraY, cameraZ);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setClearColor(0x000000, 0);
    renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    mountRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.5);
    directionalLight.position.set(5, 5, 10);
    scene.add(directionalLight);

    // Globe - Foggy Dark Glass Material
    const globeGeometry = new THREE.SphereGeometry(5, 64, 64);
    const globeMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x1a1a1a,
      metalness: 0.1,
      roughness: 0.4,
      transmission: 0.3,
      thickness: 1.5,
      ior: 1.5,
      transparent: true,
      opacity: 0.6,
      clearcoat: 0.8,
      clearcoatRoughness: 0.3
    });
    const globe = new THREE.Mesh(globeGeometry, globeMaterial);
    scene.add(globe);
    globeRef.current = globe;

    // Floating "EVU" text in center
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d')!;
    canvas.width = 512;
    canvas.height = 256;
    
    // Draw text on canvas
    context.fillStyle = '#00ff00';
    context.font = 'bold 120px Arial';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText('EVU', 256, 128);
    
    // Create sprite from canvas
    const texture = new THREE.CanvasTexture(canvas);
    const spriteMaterial = new THREE.SpriteMaterial({ 
      map: texture,
      transparent: true,
      opacity: 0.8
    });
    const sprite = new THREE.Sprite(spriteMaterial);
    sprite.scale.set(3, 1.5, 1);
    sprite.position.set(0, 0, 0);
    scene.add(sprite);

    // Atmosphere
    const atmosphereGeometry = new THREE.SphereGeometry(5.3, 64, 64);
    const atmosphereMaterial = new THREE.MeshPhongMaterial({
      color: 0x4444ff,
      transparent: true,
      opacity: 0.2,
      side: THREE.BackSide,
      shininess: 100
    });
    const atmosphere = new THREE.Mesh(atmosphereGeometry, atmosphereMaterial);
    scene.add(atmosphere);

    // Create initial gray points (all cells, none selected)
    const atmosphereRadius = 5.3;
    const grayCoords: [number, number][] = [];
    
    for (let lat = 0; lat < latSegments; lat++) {
      for (let lon = 0; lon < lonSegments; lon++) {
        grayCoords.push([lat, lon]);
      }
    }

    const grayPositions = new Float32Array(grayCoords.length * 3);
    grayCoords.forEach(([lat, lon], idx) => {
      const phi = (lat / latSegments) * Math.PI;
      const theta = -(lon / lonSegments) * Math.PI * 2;

      const x = atmosphereRadius * Math.sin(phi) * Math.cos(theta);
      const y = atmosphereRadius * Math.cos(phi);
      const z = atmosphereRadius * Math.sin(phi) * Math.sin(theta);

      grayPositions[idx * 3] = x;
      grayPositions[idx * 3 + 1] = y;
      grayPositions[idx * 3 + 2] = z;
    });

    const grayGeometry = new THREE.BufferGeometry();
    grayGeometry.setAttribute('position', new THREE.BufferAttribute(grayPositions, 3));

    const grayMaterial = new THREE.PointsMaterial({
      color: 0x666666,
      size: 0.08,
      sizeAttenuation: true
    });

    const initialGrayPoints = new THREE.Points(grayGeometry, grayMaterial);
    scene.add(initialGrayPoints);
    grayPointsRef.current = initialGrayPoints;

    const atmosphereRef = atmosphere;

    // RIM LIGHTING - Outer glow shell
    if (rimLighting) {
      const rimGeometry = new THREE.SphereGeometry(5.35, 64, 64);
      const rimMaterial = new THREE.ShaderMaterial({
        transparent: true,
        side: THREE.BackSide,
        vertexShader: `
          varying vec3 vNormal;
          void main() {
            vNormal = normalize(normalMatrix * normal);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          varying vec3 vNormal;
          void main() {
            float intensity = pow(0.7 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 2.0);
            gl_FragColor = vec4(0.2, 0.6, 1.0, 1.0) * intensity;
          }
        `
      });
      const rimMesh = new THREE.Mesh(rimGeometry, rimMaterial);
      scene.add(rimMesh);
    }

    // ORBITING POINT LIGHTS
    if (orbitingLights) {
      const light1 = new THREE.PointLight(0x00ff00, 2, 20);
      light1.position.set(8, 3, 0);
      scene.add(light1);
      orbitLightsRef.current.push(light1);

      const light2 = new THREE.PointLight(0x0088ff, 2, 20);
      light2.position.set(-8, -3, 0);
      scene.add(light2);
      orbitLightsRef.current.push(light2);

      const light3 = new THREE.PointLight(0xff00ff, 2, 20);
      light3.position.set(0, 5, 8);
      scene.add(light3);
      orbitLightsRef.current.push(light3);
    }

    // Animation
    let time = 0;
    const animate = () => {
      requestAnimationFrame(animate);
      time += 0.01;
      
      if (globeRef.current) {
        globeRef.current.rotation.y -= 0.0005;
      }
      
      atmosphereRef.rotation.y -= 0.0005;
      
      if (grayPointsRef.current) {
        grayPointsRef.current.rotation.y -= 0.0005;
      }
      
      if (greenPointsRef.current) {
        greenPointsRef.current.rotation.y -= 0.0005;
        
        // Pulsing logo effect
        if (pulsingLogo) {
          const pulseScale = 1 + Math.sin(time * 2) * 0.15;
          (greenPointsRef.current.material as THREE.PointsMaterial).size = 0.15 * pulseScale;
        } else {
          (greenPointsRef.current.material as THREE.PointsMaterial).size = 0.15;
        }
      }

      // Orbit lights around the globe
      if (orbitingLights && orbitLightsRef.current.length > 0) {
        orbitLightsRef.current[0].position.x = Math.cos(time) * 8;
        orbitLightsRef.current[0].position.z = Math.sin(time) * 8;
        
        orbitLightsRef.current[1].position.x = Math.cos(time + Math.PI) * 8;
        orbitLightsRef.current[1].position.z = Math.sin(time + Math.PI) * 8;
        
        orbitLightsRef.current[2].position.x = Math.cos(time + Math.PI/2) * 8;
        orbitLightsRef.current[2].position.z = Math.sin(time + Math.PI/2) * 8;
      }

      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!mountRef.current) return;
      camera.aspect = mountRef.current.clientWidth / mountRef.current.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  // Grid handlers
  const handleMouseDown = (lat: number, lon: number) => {
    const key = `${lat},${lon}`;
    const isCurrentlySelected = selectedCells.has(key);
    
    setDragMode(isCurrentlySelected ? 'remove' : 'add');
    setIsDragging(true);
    
    setSelectedCells(prev => {
      const newSet = new Set(prev);
      if (isCurrentlySelected) {
        newSet.delete(key);
      } else {
        newSet.add(key);
      }
      return newSet;
    });
  };

  const handleMouseEnter = (lat: number, lon: number) => {
    if (!isDragging) return;
    
    const key = `${lat},${lon}`;
    setSelectedCells(prev => {
      const newSet = new Set(prev);
      if (dragMode === 'add') {
        newSet.add(key);
      } else {
        newSet.delete(key);
      }
      return newSet;
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const clearAll = () => {
    setSelectedCells(new Set());
  };

  const exportPattern = () => {
    const pattern: [number, number][] = Array.from(selectedCells)
      .map(key => {
        const [lat, lon] = key.split(',').map(Number);
        return [lat, lon] as [number, number];
      })
      .sort((a, b) => a[0] - b[0] || a[1] - b[1]);

    const code = `const greenPattern: [number, number][] = ${JSON.stringify(pattern, null, 2)};`;

    console.log(code);
    navigator.clipboard.writeText(code);
    alert(`Pattern copied to clipboard!\nCells: ${pattern.length}`);
  };

  return (
    <div style={{ 
      display: 'flex',
      width: '100vw',
      height: '100vh',
      background: 'linear-gradient(to bottom, #0a0a0a, #000000)',
      overflow: 'hidden'
    }}>
      {/* Left side - Grid Mapper */}
      <div style={{
        width: '50%',
        height: '100%',
        padding: '20px',
        overflow: 'auto',
        borderRight: '2px solid #333'
      }}>
        <div style={{ marginBottom: '15px', color: '#fff' }}>
          <h2 style={{ margin: '0 0 10px 0', fontSize: '20px' }}>Grid Mapper</h2>
          <p style={{ margin: '0 0 10px 0', color: '#999', fontSize: '13px' }}>
            Draw pattern • Selected: {selectedCells.size} cells
          </p>
          
          <div style={{ display: 'flex', gap: '10px', marginBottom: '15px' }}>
            <button
              onClick={clearAll}
              style={{
                padding: '8px 16px',
                background: '#ff4444',
                border: 'none',
                borderRadius: '6px',
                color: '#fff',
                cursor: 'pointer',
                fontSize: '13px'
              }}
            >
              Clear
            </button>
            <button
              onClick={exportPattern}
              style={{
                padding: '8px 16px',
                background: '#4444ff',
                border: 'none',
                borderRadius: '6px',
                color: '#fff',
                cursor: 'pointer',
                fontSize: '13px'
              }}
            >
              Export
            </button>
          </div>

          <div style={{ 
            marginBottom: '15px',
            padding: '10px',
            background: 'rgba(0,0,0,0.3)',
            borderRadius: '6px'
          }}>
            <label style={{ display: 'block', marginBottom: '5px', fontSize: '13px' }}>
              Grid Size: {latSegments}x{lonSegments}
            </label>
            <div style={{ display: 'flex', gap: '5px' }}>
              <button
                onClick={() => {
                  setLatSegments(60);
                  setLonSegments(60);
                  setSelectedCells(new Set());
                }}
                style={{
                  padding: '6px 12px',
                  background: latSegments === 60 ? '#4444ff' : '#333',
                  border: 'none',
                  borderRadius: '4px',
                  color: '#fff',
                  cursor: 'pointer',
                  fontSize: '12px'
                }}
              >
                60x60
              </button>
              <button
                onClick={() => {
                  setLatSegments(80);
                  setLonSegments(80);
                  setSelectedCells(new Set());
                }}
                style={{
                  padding: '6px 12px',
                  background: latSegments === 80 ? '#4444ff' : '#333',
                  border: 'none',
                  borderRadius: '4px',
                  color: '#fff',
                  cursor: 'pointer',
                  fontSize: '12px'
                }}
              >
                80x80
              </button>
              <button
                onClick={() => {
                  setLatSegments(100);
                  setLonSegments(100);
                  setSelectedCells(new Set());
                }}
                style={{
                  padding: '6px 12px',
                  background: latSegments === 100 ? '#4444ff' : '#333',
                  border: 'none',
                  borderRadius: '4px',
                  color: '#fff',
                  cursor: 'pointer',
                  fontSize: '12px'
                }}
              >
                100x100
              </button>
            </div>
          </div>
        </div>

        {/* Grid */}
        <div 
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          style={{
            display: 'inline-block',
            background: '#1a1a1a',
            padding: '10px',
            borderRadius: '8px',
            userSelect: 'none'
          }}
        >
          {/* Column labels */}
          <div style={{ display: 'flex', marginBottom: '5px', marginLeft: '40px' }}>
            {Array.from({ length: lonSegments }).map((_, lon) => (
              <div
                key={lon}
                style={{
                  width: '10px',
                  fontSize: '8px',
                  color: '#666',
                  textAlign: 'center',
                  fontFamily: 'monospace'
                }}
              >
                {lon % 10 === 0 ? lon : ''}
              </div>
            ))}
          </div>

          {/* Grid rows */}
          {Array.from({ length: latSegments }).map((_, lat) => (
            <div key={lat} style={{ display: 'flex', alignItems: 'center' }}>
              <div
                style={{
                  width: '35px',
                  fontSize: '9px',
                  color: '#666',
                  textAlign: 'right',
                  paddingRight: '5px',
                  fontFamily: 'monospace'
                }}
              >
                {lat}
              </div>

              {Array.from({ length: lonSegments }).map((_, lon) => {
                const key = `${lat},${lon}`;
                const isSelected = selectedCells.has(key);
                
                return (
                  <div
                    key={lon}
                    onMouseDown={() => handleMouseDown(lat, lon)}
                    onMouseEnter={() => handleMouseEnter(lat, lon)}
                    style={{
                      width: '10px',
                      height: '10px',
                      background: isSelected ? '#00ff00' : '#333',
                      border: '1px solid #1a1a1a',
                      cursor: 'pointer',
                      transition: 'background 0.05s'
                    }}
                    title={`lat: ${lat}, lon: ${lon}`}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Right side - Globe */}
      <div style={{
        width: '50%',
        height: '100%',
        position: 'relative'
      }}>
        <div 
          ref={mountRef} 
          style={{ 
            width: '100%', 
            height: '100%',
            background: 'transparent'
          }} 
        />
        
        {/* Camera Controls */}
        <div style={{
          position: 'absolute',
          top: '20px',
          right: '20px',
          background: 'rgba(0,0,0,0.8)',
          border: '1px solid #333',
          borderRadius: '8px',
          padding: '15px',
          color: '#fff',
          zIndex: 10,
          minWidth: '200px',
          maxHeight: '80vh',
          overflowY: 'auto'
        }}>
          <h3 style={{ margin: '0 0 10px 0', fontSize: '14px' }}>Camera Position</h3>
          
          <div style={{ marginBottom: '10px' }}>
            <label style={{ display: 'block', marginBottom: '3px', fontSize: '12px' }}>
              X: {cameraX}
            </label>
            <input
              type="range"
              min="-20"
              max="20"
              step="0.5"
              value={cameraX}
              onChange={(e) => setCameraX(Number(e.target.value))}
              style={{ width: '100%' }}
            />
          </div>

          <div style={{ marginBottom: '10px' }}>
            <label style={{ display: 'block', marginBottom: '3px', fontSize: '12px' }}>
              Y: {cameraY}
            </label>
            <input
              type="range"
              min="-20"
              max="20"
              step="0.5"
              value={cameraY}
              onChange={(e) => setCameraY(Number(e.target.value))}
              style={{ width: '100%' }}
            />
          </div>

          <div style={{ marginBottom: '15px', paddingBottom: '15px', borderBottom: '1px solid #444' }}>
            <label style={{ display: 'block', marginBottom: '3px', fontSize: '12px' }}>
              Z: {cameraZ}
            </label>
            <input
              type="range"
              min="5"
              max="30"
              step="0.5"
              value={cameraZ}
              onChange={(e) => setCameraZ(Number(e.target.value))}
              style={{ width: '100%' }}
            />
          </div>

          <h3 style={{ margin: '0 0 10px 0', fontSize: '14px' }}>Lighting Effects</h3>

          <div style={{ marginBottom: '10px' }}>
            <label style={{ display: 'flex', alignItems: 'center', fontSize: '12px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={rimLighting}
                onChange={(e) => setRimLighting(e.target.checked)}
                style={{ marginRight: '8px' }}
              />
              Rim Lighting (Glow)
            </label>
          </div>

          <div style={{ marginBottom: '10px' }}>
            <label style={{ display: 'flex', alignItems: 'center', fontSize: '12px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={orbitingLights}
                onChange={(e) => setOrbitingLights(e.target.checked)}
                style={{ marginRight: '8px' }}
              />
              Orbiting Lights
            </label>
          </div>

          <div style={{ marginBottom: '10px' }}>
            <label style={{ display: 'flex', alignItems: 'center', fontSize: '12px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={pulsingLogo}
                onChange={(e) => setPulsingLogo(e.target.checked)}
                style={{ marginRight: '8px' }}
              />
              Pulsing Logo
            </label>
          </div>

          <div style={{ marginBottom: '0' }}>
            <label style={{ display: 'block', marginBottom: '3px', fontSize: '12px' }}>
              Atmosphere Glow: {atmosphereIntensity.toFixed(2)}
            </label>
            <input
              type="range"
              min="0"
              max="0.6"
              step="0.05"
              value={atmosphereIntensity}
              onChange={(e) => setAtmosphereIntensity(Number(e.target.value))}
              style={{ width: '100%' }}
            />
          </div>
        </div>

        {/* Info Panel */}
        <div style={{
          position: 'absolute',
          bottom: '20px',
          right: '20px',
          background: 'rgba(0,0,0,0.8)',
          border: '1px solid #333',
          borderRadius: '8px',
          padding: '15px',
          color: '#fff',
          fontSize: '12px',
          maxWidth: '250px'
        }}>
          <strong>💡 How to use:</strong>
          <ul style={{ margin: '10px 0 0 0', paddingLeft: '20px' }}>
            <li>Draw on the left grid</li>
            <li>See results instantly on globe</li>
            <li>Adjust camera to view from different angles</li>
            <li>Export pattern when perfect</li>
          </ul>
        </div>
      </div>
    </div>
  );
}