'use client';

import React, { useRef, useEffect, useState } from 'react';
import * as THREE from 'three';

const EVUGlobe: React.FC = () => {
  const mountRef = useRef<HTMLDivElement>(null);
  const globeRef = useRef<THREE.Mesh | null>(null);
  const grayPointsRef = useRef<THREE.Points | null>(null);
  const greenPointsRef = useRef<THREE.Points | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  
  // Camera position controls
  const [cameraX, setCameraX] = useState(-20);
  const [cameraY, setCameraY] = useState(-5);
  const [cameraZ, setCameraZ] = useState(15);
  
  // Store camera ref to update position without rebuilding scene
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);

  // Update camera position when controls change (NO scene rebuild)
  useEffect(() => {
    if (cameraRef.current) {
      cameraRef.current.position.set(cameraX, cameraY, cameraZ);
      cameraRef.current.lookAt(0, 0, 0);
    }
  }, [cameraX, cameraY, cameraZ]);

  useEffect(() => {
    if (!mountRef.current) return;

    // Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // Camera
    const camera = new THREE.PerspectiveCamera(
      45,
      mountRef.current.clientWidth / mountRef.current.clientHeight,
      0.1,
      1000
    );
    camera.position.set(cameraX, cameraY, cameraZ);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    // Renderer with transparent background
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setClearColor(0x000000, 0); // Transparent
    renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    mountRef.current.appendChild(renderer.domElement);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.5);
    directionalLight.position.set(5, 5, 10);
    scene.add(directionalLight);

    // Dark gray globe
    const globeGeometry = new THREE.SphereGeometry(5, 64, 64);
    const globeMaterial = new THREE.MeshPhongMaterial({
      color: 0x262624,
      shininess: 10
    });
    const globe = new THREE.Mesh(globeGeometry, globeMaterial);
    scene.add(globe);
    globeRef.current = globe;

    // Atmosphere (glowing outer shell)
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

    // Gray grid points (base layer)
    const latSegments = 100;
    const lonSegments = 100;
    const atmosphereRadius = 5.3;
    const totalPoints = latSegments * lonSegments;
    const positions = new Float32Array(totalPoints * 3);
    let index = 0;

    for (let lat = 0; lat < latSegments; lat++) {
      for (let lon = 0; lon < lonSegments; lon++) {
        const phi = (lat / latSegments) * Math.PI;
        const theta = -(lon / lonSegments) * Math.PI * 2; // Negative to flip horizontal

        const x = atmosphereRadius * Math.sin(phi) * Math.cos(theta);
        const y = atmosphereRadius * Math.cos(phi);
        const z = atmosphereRadius * Math.sin(phi) * Math.sin(theta);

        positions[index * 3] = x;
        positions[index * 3 + 1] = y;
        positions[index * 3 + 2] = z;
        index++;
      }
    }

    const pointsGeometry = new THREE.BufferGeometry();
    pointsGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const pointsMaterial = new THREE.PointsMaterial({
      color: 0x666666,
      size: 0.08,
      sizeAttenuation: true
    });

    const grayPoints = new THREE.Points(pointsGeometry, pointsMaterial);
    scene.add(grayPoints);
    grayPointsRef.current = grayPoints;

    // GREEN EVU VENTURES LOGO POINTS - Elevated and larger
    const greenPattern: [number, number][] = [
  [40,1],[40,5],[40,6],[40,8],[40,9],[40,10],[40,11],[40,12],[40,13],[40,15],[40,16],[40,19],[40,20],[40,22],[40,23],[40,24],[40,25],[40,26],[40,29],[40,30],[40,31],[40,32],[40,33],[40,34],[40,36],[40,37],[40,38],[40,39],[40,40],[40,41],[40,64],[40,65],[40,66],[40,67],[40,68],[40,69],[40,71],[40,72],[40,75],[40,76],[40,78],[40,79],[40,82],[40,83],[40,87],[40,88],[40,91],[40,92],[40,94],[40,95],[40,96],[40,97],[40,98],[40,99],
  [41,1],[41,5],[41,6],[41,8],[41,9],[41,10],[41,11],[41,12],[41,13],[41,15],[41,16],[41,19],[41,20],[41,22],[41,23],[41,24],[41,25],[41,26],[41,27],[41,29],[41,30],[41,31],[41,32],[41,33],[41,34],[41,36],[41,37],[41,38],[41,39],[41,40],[41,41],[41,64],[41,65],[41,66],[41,67],[41,68],[41,69],[41,71],[41,72],[41,75],[41,76],[41,78],[41,79],[41,82],[41,83],[41,87],[41,88],[41,91],[41,92],[41,94],[41,95],[41,96],[41,97],[41,98],[41,99],
  [42,1],[42,2],[42,5],[42,6],[42,8],[42,9],[42,10],[42,11],[42,12],[42,13],[42,15],[42,16],[42,19],[42,20],[42,22],[42,23],[42,26],[42,27],[42,29],[42,30],[42,31],[42,32],[42,33],[42,34],[42,36],[42,37],[42,40],[42,41],[42,64],[42,65],[42,66],[42,67],[42,68],[42,69],[42,71],[42,72],[42,75],[42,76],[42,78],[42,79],[42,82],[42,83],[42,87],[42,88],[42,91],[42,92],[42,94],[42,95],[42,96],[42,97],[42,98],[42,99],
  [43,1],[43,2],[43,5],[43,6],[43,10],[43,11],[43,15],[43,16],[43,19],[43,20],[43,22],[43,23],[43,26],[43,27],[43,29],[43,30],[43,36],[43,37],[43,40],[43,41],[43,71],[43,72],[43,75],[43,76],[43,78],[43,79],[43,82],[43,83],[43,87],[43,88],[43,91],[43,92],[43,94],[43,95],
  [44,1],[44,2],[44,3],[44,5],[44,6],[44,10],[44,11],[44,15],[44,16],[44,19],[44,20],[44,22],[44,23],[44,26],[44,27],[44,29],[44,30],[44,36],[44,37],[44,71],[44,72],[44,75],[44,76],[44,78],[44,79],[44,82],[44,83],[44,87],[44,88],[44,91],[44,92],[44,94],[44,95],
  [45,1],[45,2],[45,3],[45,5],[45,6],[45,10],[45,11],[45,15],[45,16],[45,19],[45,20],[45,22],[45,23],[45,24],[45,25],[45,26],[45,27],[45,29],[45,30],[45,31],[45,32],[45,33],[45,34],[45,36],[45,37],[45,64],[45,65],[45,66],[45,67],[45,68],[45,69],[45,71],[45,72],[45,75],[45,76],[45,78],[45,79],[45,82],[45,83],[45,87],[45,88],[45,91],[45,92],[45,94],[45,95],[45,96],[45,97],[45,98],[45,99],
  [46,1],[46,2],[46,3],[46,4],[46,5],[46,6],[46,10],[46,11],[46,15],[46,16],[46,19],[46,20],[46,22],[46,23],[46,24],[46,25],[46,26],[46,29],[46,30],[46,31],[46,32],[46,33],[46,34],[46,36],[46,37],[46,38],[46,39],[46,40],[46,41],[46,64],[46,65],[46,66],[46,67],[46,68],[46,69],[46,71],[46,72],[46,75],[46,76],[46,78],[46,79],[46,82],[46,83],[46,87],[46,88],[46,91],[46,92],[46,94],[46,95],[46,96],[46,97],[46,98],[46,99],
  [47,1],[47,2],[47,3],[47,4],[47,5],[47,6],[47,10],[47,11],[47,15],[47,16],[47,19],[47,20],[47,22],[47,23],[47,24],[47,25],[47,29],[47,30],[47,31],[47,32],[47,33],[47,34],[47,36],[47,37],[47,38],[47,39],[47,40],[47,41],[47,64],[47,65],[47,66],[47,67],[47,68],[47,69],[47,71],[47,72],[47,75],[47,76],[47,78],[47,79],[47,82],[47,83],[47,87],[47,88],[47,91],[47,92],[47,94],[47,95],[47,96],[47,97],[47,98],[47,99],
  [48,1],[48,2],[48,4],[48,5],[48,6],[48,10],[48,11],[48,15],[48,16],[48,19],[48,20],[48,22],[48,23],[48,25],[48,26],[48,29],[48,30],[48,31],[48,32],[48,33],[48,34],[48,40],[48,41],[48,64],[48,65],[48,66],[48,67],[48,68],[48,69],[48,71],[48,72],[48,75],[48,76],[48,78],[48,79],[48,82],[48,83],[48,87],[48,88],[48,91],[48,92],[48,94],[48,95],[48,96],[48,97],[48,98],[48,99],
  [49,1],[49,2],[49,4],[49,5],[49,6],[49,10],[49,11],[49,15],[49,16],[49,19],[49,20],[49,22],[49,23],[49,26],[49,27],[49,29],[49,30],[49,40],[49,41],[49,71],[49,72],[49,75],[49,76],[49,78],[49,79],[49,82],[49,83],[49,87],[49,88],[49,91],[49,92],[49,94],[49,95],
  [50,1],[50,2],[50,5],[50,6],[50,10],[50,11],[50,15],[50,16],[50,19],[50,20],[50,22],[50,23],[50,26],[50,27],[50,29],[50,30],[50,36],[50,37],[50,40],[50,41],[50,72],[50,75],[50,78],[50,79],[50,80],[50,81],[50,82],[50,83],[50,88],[50,89],[50,90],[50,91],[50,94],[50,95],
  [51,1],[51,2],[51,5],[51,6],[51,10],[51,11],[51,15],[51,16],[51,19],[51,20],[51,22],[51,23],[51,26],[51,27],[51,29],[51,30],[51,31],[51,32],[51,33],[51,34],[51,36],[51,37],[51,40],[51,41],[51,64],[51,65],[51,66],[51,67],[51,68],[51,69],[51,72],[51,73],[51,74],[51,75],[51,78],[51,79],[51,80],[51,81],[51,82],[51,83],[51,88],[51,89],[51,90],[51,91],[51,94],[51,95],[51,96],[51,97],[51,98],[51,99],
  [52,1],[52,2],[52,6],[52,10],[52,11],[52,16],[52,17],[52,18],[52,19],[52,22],[52,23],[52,26],[52,27],[52,29],[52,30],[52,31],[52,32],[52,33],[52,34],[52,36],[52,37],[52,38],[52,39],[52,40],[52,41],[52,64],[52,65],[52,66],[52,67],[52,68],[52,69],[52,73],[52,74],[52,79],[52,80],[52,81],[52,82],[52,89],[52,90],[52,94],[52,95],[52,96],[52,97],[52,98],[52,99],
  [53,1],[53,2],[53,6],[53,10],[53,11],[53,16],[53,17],[53,18],[53,19],[53,22],[53,23],[53,26],[53,27],[53,29],[53,30],[53,31],[53,32],[53,33],[53,34],[53,36],[53,37],[53,38],[53,39],[53,40],[53,41],[53,64],[53,65],[53,66],[53,67],[53,68],[53,69],[53,73],[53,74],[53,79],[53,80],[53,81],[53,82],[53,89],[53,90],[53,94],[53,95],[53,96],[53,97],[53,98],[53,99]
];

    const elevatedRadius = 5.38; // Elevated above gray points
    const greenPositions = new Float32Array(greenPattern.length * 3);
    greenPattern.forEach(([lat, lon], idx) => {
      const phi = (lat / latSegments) * Math.PI;
      const theta = -(lon / lonSegments) * Math.PI * 2; // Negative to flip horizontal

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
      size: 0.15, // Larger than gray dots
      sizeAttenuation: true
    });

    const greenPoints = new THREE.Points(greenGeometry, greenMaterial);
    scene.add(greenPoints);
    greenPointsRef.current = greenPoints;
    
    // INITIAL ROTATION: Position logo at front of globe
    const logoRotationOffset = (0 / lonSegments) * Math.PI * 2;
    globe.rotation.y = logoRotationOffset;
    atmosphere.rotation.y = logoRotationOffset;
    grayPoints.rotation.y = logoRotationOffset;
    greenPoints.rotation.y = logoRotationOffset;

    // Store refs for rotation
    const grayPointsAnimRef = grayPoints;
    const greenPointsAnimRef = greenPoints;
    const atmosphereRef = atmosphere;

    // Animation loop
    const animate = () => {
  requestAnimationFrame(animate);
  
  if (globeRef.current) {
    globeRef.current.rotation.y -= 0.003; // Faster rotation
  }
  
  atmosphereRef.rotation.y -= 0.003;
  grayPointsAnimRef.rotation.y -= 0.003;
  greenPointsAnimRef.rotation.y -= 0.003;

  renderer.render(scene, camera);
};

    animate();

    // Handle resize
    const handleResize = () => {
      if (!mountRef.current) return;
      camera.aspect = mountRef.current.clientWidth / mountRef.current.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
    };

    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      window.removeEventListener('resize', handleResize);
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  return (
    <div style={{ width: '100%', height: '100vh', position: 'relative', background: 'transparent' }}>
      <div 
        ref={mountRef} 
        style={{ 
          width: '100%', 
          height: '100%',
          background: 'transparent'
        }} 
      />
      
      Camera Controls
      {/* <div style={{
        position: 'absolute',
        top: '20px',
        left: '20px',
        background: 'rgba(0,0,0,0.8)',
        border: '1px solid #333',
        borderRadius: '8px',
        padding: '20px',
        color: '#fff',
        zIndex: 10,
        minWidth: '250px'
      }}>
        <h3 style={{ margin: '0 0 15px 0', fontSize: '16px' }}>Camera Position</h3>
        
        <div style={{ marginBottom: '15px' }}>
          <label style={{ display: 'block', marginBottom: '5px', fontSize: '14px' }}>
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

        <div style={{ marginBottom: '15px' }}>
          <label style={{ display: 'block', marginBottom: '5px', fontSize: '14px' }}>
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

        <div style={{ marginBottom: '0' }}>
          <label style={{ display: 'block', marginBottom: '5px', fontSize: '14px' }}>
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
      </div> */}
    </div>
  );
};

export default EVUGlobe;