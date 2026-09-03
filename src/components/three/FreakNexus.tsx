import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useTheme } from '../../context/ThemeContext';

interface FreakNexusProps {
  reducedMotion?: boolean;
}

export const FreakNexus: React.FC<FreakNexusProps> = ({ reducedMotion = false }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { resolvedTheme } = useTheme();
  const isLight = resolvedTheme === 'light';

  useEffect(() => {
    if (!containerRef.current || typeof window === 'undefined') return;

    const container = containerRef.current;
    let animationFrameId: number;

    // Clear previous canvases
    while (container.firstChild) {
      container.removeChild(container.firstChild);
    }

    // Check if WebGL is supported in current environment
    const isWebGLAvailable = () => {
      try {
        const testCanvas = document.createElement('canvas');
        return Boolean(
          window.WebGLRenderingContext &&
            (testCanvas.getContext('webgl') || testCanvas.getContext('experimental-webgl'))
        );
      } catch {
        return false;
      }
    };

    if (!isWebGLAvailable()) {
      return;
    }

    let renderer: THREE.WebGLRenderer | null = null;
    let scene: THREE.Scene | null = null;
    let camera: THREE.PerspectiveCamera | null = null;

    try {
      scene = new THREE.Scene();
      const bgColor = isLight ? 0xf8fafc : 0x06070b;
      scene.fog = new THREE.FogExp2(bgColor, 0.002);

      camera = new THREE.PerspectiveCamera(
        60,
        window.innerWidth / window.innerHeight,
        1,
        2000
      );
      camera.position.z = 400;

      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setClearColor(bgColor, 1);
      container.appendChild(renderer.domElement);
    } catch {
      // Graceful silent fallback to ambient CSS background
      return;
    }

    // 3. Central "Freak Core" in Turquoise Theme (#00ADA5 palette)
    const coreGroup = new THREE.Group();
    scene.add(coreGroup);

    // Inner Icosahedron wireframe
    const icosaGeometry = new THREE.IcosahedronGeometry(75, 2);
    const icosaMaterial = new THREE.MeshBasicMaterial({
      color: 0x00ADA5, // Turquoise #00ADA5
      wireframe: true,
      transparent: true,
      opacity: 0.25,
    });
    const icosaMesh = new THREE.Mesh(icosaGeometry, icosaMaterial);
    coreGroup.add(icosaMesh);

    // Outer Octahedron
    const octaGeometry = new THREE.OctahedronGeometry(95, 1);
    const octaMaterial = new THREE.MeshBasicMaterial({
      color: 0x028AC4, // Cyan-Blue #028AC4
      wireframe: true,
      transparent: true,
      opacity: 0.2,
    });
    const octaMesh = new THREE.Mesh(octaGeometry, octaMaterial);
    coreGroup.add(octaMesh);

    // Core Glowing Nucleus Ring
    const torusGeometry = new THREE.TorusGeometry(110, 1.2, 16, 100);
    const torusMaterial = new THREE.MeshBasicMaterial({
      color: 0x07D2B2, // Vibrant Turquoise #07D2B2
      transparent: true,
      opacity: 0.25,
    });
    const torusMesh = new THREE.Mesh(torusGeometry, torusMaterial);
    torusMesh.rotation.x = Math.PI / 3;
    coreGroup.add(torusMesh);

    // 4. Particle Network
    const isMobile = window.innerWidth < 768;
    const particleCount = isMobile ? 65 : 180;
    const maxDistance = isMobile ? 90 : 130;

    const particlesGeometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const velocities: { x: number; y: number; z: number }[] = [];
    const colors = new Float32Array(particleCount * 3);

    const colorPalette = [
      new THREE.Color(0x00ADA5),
      new THREE.Color(0x028AC4),
      new THREE.Color(0x07D2B2),
      new THREE.Color(0x0489E3),
    ];

    for (let i = 0; i < particleCount; i++) {
      const idx = i * 3;
      positions[idx] = (Math.random() - 0.5) * 800;
      positions[idx + 1] = (Math.random() - 0.5) * 600;
      positions[idx + 2] = (Math.random() - 0.5) * 500;

      velocities.push({
        x: (Math.random() - 0.5) * 0.45,
        y: (Math.random() - 0.5) * 0.45,
        z: (Math.random() - 0.5) * 0.45,
      });

      const color = colorPalette[Math.floor(Math.random() * colorPalette.length)];
      colors[idx] = color.r;
      colors[idx + 1] = color.g;
      colors[idx + 2] = color.b;
    }

    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particlesGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    // Particle Texture creation via 2D canvas
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
      gradient.addColorStop(0, 'rgba(255,255,255,1)');
      gradient.addColorStop(0.3, 'rgba(26,68,148,0.8)');
      gradient.addColorStop(0.8, 'rgba(15,52,115,0.2)');
      gradient.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 64, 64);
    }
    const particleTexture = new THREE.CanvasTexture(canvas);

    const particlesMaterial = new THREE.PointsMaterial({
      size: 4,
      vertexColors: true,
      map: particleTexture,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const particleSystem = new THREE.Points(particlesGeometry, particlesMaterial);
    scene.add(particleSystem);

    // 5. Lines Geometry between close particles
    const linesMaterial = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.25,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const linesGeometry = new THREE.BufferGeometry();
    const lineMesh = new THREE.LineSegments(linesGeometry, linesMaterial);
    scene.add(lineMesh);

    // 6. Interactive Mouse Parallax
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;

    const handleMouseMove = (event: MouseEvent) => {
      const windowHalfX = window.innerWidth / 2;
      const windowHalfY = window.innerHeight / 2;
      mouseX = (event.clientX - windowHalfX) * 0.15;
      mouseY = (event.clientY - windowHalfY) * 0.15;
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    // 7. Window Resize Listener
    const handleResize = () => {
      if (!camera || !renderer) return;
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener('resize', handleResize);

    // 8. Animation Loop
    const startTime = performance.now();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      if (reducedMotion) {
        if (renderer && scene && camera) renderer.render(scene, camera);
        return;
      }

      const elapsedTime = (performance.now() - startTime) * 0.001;

      // Smooth camera interpolation
      targetX += (mouseX - targetX) * 0.05;
      targetY += (mouseY - targetY) * 0.05;
      if (camera) {
        camera.position.x = targetX * 0.5;
        camera.position.y = -targetY * 0.5;
        camera.lookAt(scene.position);
      }

      // Core rotation
      coreGroup.rotation.x = elapsedTime * 0.15;
      coreGroup.rotation.y = elapsedTime * 0.22;
      torusMesh.rotation.z = -elapsedTime * 0.3;

      // Particle physics & connections
      const posAttr = particlesGeometry.getAttribute('position') as THREE.BufferAttribute;
      const posArray = posAttr.array as Float32Array;

      const linePositions: number[] = [];
      const lineColors: number[] = [];

      for (let i = 0; i < particleCount; i++) {
        const i3 = i * 3;
        const v = velocities[i];

        posArray[i3] += v.x;
        posArray[i3 + 1] += v.y;
        posArray[i3 + 2] += v.z;

        // Bounce boundaries
        if (posArray[i3] < -400 || posArray[i3] > 400) v.x = -v.x;
        if (posArray[i3 + 1] < -300 || posArray[i3 + 1] > 300) v.y = -v.y;
        if (posArray[i3 + 2] < -250 || posArray[i3 + 2] > 250) v.z = -v.z;

        // Connection Lines check
        for (let j = i + 1; j < particleCount; j++) {
          const j3 = j * 3;
          const dx = posArray[i3] - posArray[j3];
          const dy = posArray[i3 + 1] - posArray[j3 + 1];
          const dz = posArray[i3 + 2] - posArray[j3 + 2];
          const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

          if (dist < maxDistance) {
            linePositions.push(
              posArray[i3], posArray[i3 + 1], posArray[i3 + 2],
              posArray[j3], posArray[j3 + 1], posArray[j3 + 2]
            );

            const alpha = 1.0 - (dist / maxDistance);
            lineColors.push(0.06, 0.20, 0.45 * alpha);
            lineColors.push(0.10, 0.27, 0.58 * alpha);
          }
        }
      }

      posAttr.needsUpdate = true;

      // Update Lines
      linesGeometry.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
      linesGeometry.setAttribute('color', new THREE.Float32BufferAttribute(lineColors, 3));

      if (renderer && scene && camera) {
        renderer.render(scene, camera);
      }
    };

    animate();

    // 9. Cleanup
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);

      if (renderer && renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
        renderer.dispose();
      }

      icosaGeometry.dispose();
      icosaMaterial.dispose();
      octaGeometry.dispose();
      octaMaterial.dispose();
      torusGeometry.dispose();
      torusMaterial.dispose();
      particlesGeometry.dispose();
      particlesMaterial.dispose();
      linesGeometry.dispose();
      linesMaterial.dispose();
      particleTexture.dispose();
    };
  }, [isLight, reducedMotion]);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden"
      style={{ opacity: isLight ? 0.35 : 0.65 }}
    />
  );
};
