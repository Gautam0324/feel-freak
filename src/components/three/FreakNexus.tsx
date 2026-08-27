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

    // 1. Scene & Camera
    const scene = new THREE.Scene();
    const bgColor = isLight ? 0xf8fafc : 0x06070b;
    scene.fog = new THREE.FogExp2(bgColor, 0.002);

    const camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      1,
      2000
    );
    camera.position.z = 400;

    // 2. Renderer
    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setClearColor(bgColor, 1);
      container.appendChild(renderer.domElement);
    } catch (e) {
      console.warn('WebGL not supported, falling back to ambient CSS background:', e);
      return;
    }

    // 3. Central "Freak Core" - Holographic energetic polyhedron
    const coreGroup = new THREE.Group();
    scene.add(coreGroup);

    // Inner Icosahedron wireframe
    const icosaGeometry = new THREE.IcosahedronGeometry(75, 2);
    const icosaMaterial = new THREE.MeshBasicMaterial({
      color: 0x8b5cf6, // Violet
      wireframe: true,
      transparent: true,
      opacity: 0.18,
    });
    const icosaMesh = new THREE.Mesh(icosaGeometry, icosaMaterial);
    coreGroup.add(icosaMesh);

    // Outer Octahedron
    const octaGeometry = new THREE.OctahedronGeometry(95, 1);
    const octaMaterial = new THREE.MeshBasicMaterial({
      color: 0xf59e0b, // Amber / Orange
      wireframe: true,
      transparent: true,
      opacity: 0.12,
    });
    const octaMesh = new THREE.Mesh(octaGeometry, octaMaterial);
    coreGroup.add(octaMesh);

    // Core Glowing Nucleus Ring
    const torusGeometry = new THREE.TorusGeometry(110, 1.2, 16, 100);
    const torusMaterial = new THREE.MeshBasicMaterial({
      color: 0xd946ef, // Magenta / Pink
      transparent: true,
      opacity: 0.25,
    });
    const torusMesh = new THREE.Mesh(torusGeometry, torusMaterial);
    torusMesh.rotation.x = Math.PI / 3;
    coreGroup.add(torusMesh);

    // 4. Particle Network (Points & Connection Lines)
    const isMobile = window.innerWidth < 768;
    const particleCount = isMobile ? 65 : 180;
    const maxDistance = isMobile ? 90 : 130;

    const particlesGeometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const velocities: { x: number; y: number; z: number }[] = [];
    const colors = new Float32Array(particleCount * 3);

    const colorPalette = [
      new THREE.Color(0x8b5cf6), // Violet
      new THREE.Color(0xf59e0b), // Amber
      new THREE.Color(0xd946ef), // Magenta
      new THREE.Color(0x06b6d4), // Cyan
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
      gradient.addColorStop(0.3, 'rgba(217,70,239,0.8)');
      gradient.addColorStop(0.8, 'rgba(139,92,246,0.2)');
      gradient.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 64, 64);
    }
    const particleTexture = new THREE.CanvasTexture(canvas);

    const particlesMaterial = new THREE.PointsMaterial({
      size: 6,
      map: particleTexture,
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const particleSystem = new THREE.Points(particlesGeometry, particlesMaterial);
    scene.add(particleSystem);

    // Dynamic Connections Buffer Geometry
    const maxLines = particleCount * 6;
    const linePositions = new Float32Array(maxLines * 6);
    const lineColors = new Float32Array(maxLines * 6);
    const linesGeometry = new THREE.BufferGeometry();
    linesGeometry.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
    linesGeometry.setAttribute('color', new THREE.BufferAttribute(lineColors, 3));

    const linesMaterial = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const linesMesh = new THREE.LineSegments(linesGeometry, linesMaterial);
    scene.add(linesMesh);

    // 5. Mouse Interaction
    let mouseX = 0;
    let mouseY = 0;
    let targetMouseX = 0;
    let targetMouseY = 0;

    const onMouseMove = (e: MouseEvent) => {
      targetMouseX = (e.clientX - window.innerWidth / 2) * 0.35;
      targetMouseY = (e.clientY - window.innerHeight / 2) * 0.35;
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });

    // Resize Handler
    const onResize = () => {
      if (!renderer) return;
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', onResize);

    // 6. Animation Loop
    const startTime = performance.now();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      const elapsedTime = (performance.now() - startTime) * 0.001;

      // Smooth mouse parallax
      mouseX += (targetMouseX - mouseX) * 0.05;
      mouseY += (targetMouseY - mouseY) * 0.05;

      camera.position.x = mouseX * 0.4;
      camera.position.y = -mouseY * 0.4;
      camera.lookAt(scene.position);

      if (!reducedMotion) {
        // Rotate Core
        coreGroup.rotation.y = elapsedTime * 0.12;
        coreGroup.rotation.x = Math.sin(elapsedTime * 0.08) * 0.15;
        torusMesh.rotation.z = elapsedTime * 0.2;
        octaMesh.rotation.y = -elapsedTime * 0.09;

        // Subtle Core Pulse
        const scale = 1 + Math.sin(elapsedTime * 1.5) * 0.04;
        coreGroup.scale.set(scale, scale, scale);
      }

      // Update Particle Positions & Calculate Lines
      const posAttr = particlesGeometry.attributes.position as THREE.BufferAttribute;
      const currentPos = posAttr.array as Float32Array;

      let lineVertexIndex = 0;

      for (let i = 0; i < particleCount; i++) {
        const i3 = i * 3;

        if (!reducedMotion) {
          currentPos[i3] += velocities[i].x;
          currentPos[i3 + 1] += velocities[i].y;
          currentPos[i3 + 2] += velocities[i].z;

          // Boundary bounce
          if (currentPos[i3] < -450 || currentPos[i3] > 450) velocities[i].x *= -1;
          if (currentPos[i3 + 1] < -350 || currentPos[i3 + 1] > 350) velocities[i].y *= -1;
          if (currentPos[i3 + 2] < -300 || currentPos[i3 + 2] > 300) velocities[i].z *= -1;
        }

        // Connect nearby particles
        for (let j = i + 1; j < particleCount; j++) {
          const j3 = j * 3;
          const dx = currentPos[i3] - currentPos[j3];
          const dy = currentPos[i3 + 1] - currentPos[j3 + 1];
          const dz = currentPos[i3 + 2] - currentPos[j3 + 2];
          const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

          if (dist < maxDistance && lineVertexIndex < maxLines * 6 - 6) {
            const alpha = 1 - dist / maxDistance;

            linePositions[lineVertexIndex] = currentPos[i3];
            linePositions[lineVertexIndex + 1] = currentPos[i3 + 1];
            linePositions[lineVertexIndex + 2] = currentPos[i3 + 2];

            lineColors[lineVertexIndex] = 0.55 * alpha;
            lineColors[lineVertexIndex + 1] = 0.36 * alpha;
            lineColors[lineVertexIndex + 2] = 0.96 * alpha;

            linePositions[lineVertexIndex + 3] = currentPos[j3];
            linePositions[lineVertexIndex + 4] = currentPos[j3 + 1];
            linePositions[lineVertexIndex + 5] = currentPos[j3 + 2];

            lineColors[lineVertexIndex + 3] = 0.96 * alpha;
            lineColors[lineVertexIndex + 4] = 0.62 * alpha;
            lineColors[lineVertexIndex + 5] = 0.12 * alpha;

            lineVertexIndex += 6;
          }
        }
      }

      posAttr.needsUpdate = true;

      const linePosAttr = linesGeometry.attributes.position as THREE.BufferAttribute;
      const lineColAttr = linesGeometry.attributes.color as THREE.BufferAttribute;
      linePosAttr.needsUpdate = true;
      lineColAttr.needsUpdate = true;
      linesGeometry.setDrawRange(0, lineVertexIndex / 3);

      if (renderer) {
        renderer.render(scene, camera);
      }
    };

    animate();

    // 7. Cleanup
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('resize', onResize);

      if (renderer && renderer.domElement) {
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
      particleTexture.dispose();
      linesGeometry.dispose();
      linesMaterial.dispose();
    };
  }, [reducedMotion]);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-[#06070b]"
      style={{
        background: 'radial-gradient(ellipse at center, #0c0d16 0%, #06070b 80%, #040407 100%)',
      }}
    />
  );
};
