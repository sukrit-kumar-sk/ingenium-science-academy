"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Sparkles } from "@react-three/drei";
import * as THREE from "three";

interface BurstParticle {
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  age: number;
  maxAge: number;
  scale: number;
  isCyan: boolean;
}

interface AtomModelProps {
  isMobile: boolean;
  onHoverChange: (hovered: boolean) => void;
}

const ORBIT_ROTATIONS: readonly [number, number, number][] = [
  [0.52, 0.28, 0.2],
  [-0.56, -0.32, 1.18],
  [1.14, 0.16, -0.78],
];

const ORBIT_RADIUS = 2.02;

function AtomModel({ isMobile, onHoverChange }: AtomModelProps) {
  const rootRef = useRef<THREE.Group | null>(null);
  const bulbGlowRef = useRef<THREE.Mesh | null>(null);
  const coreLightRef = useRef<THREE.PointLight | null>(null);
  const electronRefs = useRef<(THREE.Group | null)[]>([]);
  const burstMeshRef = useRef<THREE.InstancedMesh | null>(null);

  const hoveredRef = useRef(false);
  const speedMultiplierRef = useRef(1);
  const phaseRef = useRef(0);
  const elapsedRef = useRef(0);
  const burstParticlesRef = useRef<BurstParticle[]>([]);

  const burstCount = isMobile ? 20 : 36;
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const goldColor = useMemo(() => new THREE.Color("#FFCB5C"), []);
  const cyanColor = useMemo(() => new THREE.Color("#38D6F5"), []);

  const ringTubularSegments = isMobile ? 64 : 112;
  const ringRadialSegments = isMobile ? 12 : 20;

  useEffect(() => {
    const mesh = burstMeshRef.current;
    if (!mesh) return;
    // Hide burst particles initially
    dummy.scale.set(0, 0, 0);
    dummy.updateMatrix();
    for (let i = 0; i < burstCount; i++) {
      mesh.setMatrixAt(i, dummy.matrix);
      mesh.setColorAt(i, i % 2 === 0 ? goldColor : cyanColor);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [burstCount, cyanColor, dummy, goldColor]);

  const triggerBurst = () => {
    const particles: BurstParticle[] = [];
    for (let i = 0; i < burstCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const speed = 2.2 + Math.random() * 2.8;
      particles.push({
        position: new THREE.Vector3(0, 0, 0),
        velocity: new THREE.Vector3(
          Math.sin(phi) * Math.cos(theta) * speed,
          Math.sin(phi) * Math.sin(theta) * speed,
          Math.cos(phi) * speed
        ),
        age: 0,
        maxAge: 0.65 + Math.random() * 0.45,
        scale: 0.055 + Math.random() * 0.06,
        isCyan: i % 2 === 1,
      });
    }
    burstParticlesRef.current = particles;
    // Brief kinetic spin pulse on click
    speedMultiplierRef.current = 3.2;
  };

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    elapsedRef.current += dt;
    const elapsed = elapsedRef.current;
    const targetSpeed = hoveredRef.current ? 2.25 : 1;
    speedMultiplierRef.current = THREE.MathUtils.lerp(
      speedMultiplierRef.current,
      targetSpeed,
      dt * 4.5
    );
    phaseRef.current += dt * 1.15 * speedMultiplierRef.current;

    // Gentle idle float + smooth tilt toward pointer
    if (rootRef.current) {
      const targetRotX = -state.pointer.y * (isMobile ? 0.12 : 0.34);
      const targetRotY =
        state.pointer.x * (isMobile ? 0.15 : 0.42) +
        Math.sin(elapsed * 0.35) * 0.18;
      rootRef.current.rotation.x = THREE.MathUtils.lerp(
        rootRef.current.rotation.x,
        targetRotX,
        dt * 3.8
      );
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        targetRotY,
        dt * 3.8
      );
      rootRef.current.position.y = Math.sin(elapsed * 1.1) * 0.1;
    }

    // Subtle breathing glow on bulb filament core
    const pulse = 1 + Math.sin(elapsed * 2.4) * 0.07;
    if (bulbGlowRef.current) {
      const hoverBoost = hoveredRef.current ? 1.12 : 1;
      bulbGlowRef.current.scale.setScalar(pulse * hoverBoost);
    }
    if (coreLightRef.current) {
      coreLightRef.current.intensity = (hoveredRef.current ? 3.8 : 2.9) * pulse;
    }

    // Advance the 3 electrons around their rings
    for (let i = 0; i < 3; i++) {
      const electron = electronRefs.current[i];
      if (!electron) continue;
      const angle = phaseRef.current * (1 + i * 0.14) + (i * Math.PI * 2) / 3;
      electron.position.set(
        Math.cos(angle) * ORBIT_RADIUS,
        Math.sin(angle) * ORBIT_RADIUS,
        0
      );
    }

    // Animate click/tap burst particles
    const mesh = burstMeshRef.current;
    const particles = burstParticlesRef.current;
    if (mesh && particles.length > 0) {
      let alive = 0;
      for (let i = 0; i < burstCount; i++) {
        const p = particles[i];
        if (!p || p.age >= p.maxAge) {
          dummy.scale.set(0, 0, 0);
          dummy.updateMatrix();
          mesh.setMatrixAt(i, dummy.matrix);
          continue;
        }
        alive++;
        p.age += dt;
        p.velocity.multiplyScalar(1 - dt * 2.2);
        p.position.addScaledVector(p.velocity, dt);
        const progress = p.age / p.maxAge;
        const size = p.scale * (1 - progress * progress);
        dummy.position.copy(p.position);
        dummy.scale.setScalar(Math.max(0, size));
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
        mesh.setColorAt(i, p.isCyan ? cyanColor : goldColor);
      }
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      if (alive === 0) {
        burstParticlesRef.current = [];
      }
    }
  });

  return (
    <group
      ref={rootRef}
      onPointerOver={(e) => {
        e.stopPropagation();
        hoveredRef.current = true;
        onHoverChange(true);
      }}
      onPointerOut={() => {
        hoveredRef.current = false;
        onHoverChange(false);
      }}
      onClick={(e) => {
        e.stopPropagation();
        triggerBurst();
      }}
    >
      {/* Glowing Lightbulb Nucleus */}
      <group position={[0, 0.08, 0]}>
        {/* Inner warm filament energy core */}
        <mesh ref={bulbGlowRef} position={[0, 0.14, 0]}>
          <sphereGeometry args={[0.36, 24, 24]} />
          <meshBasicMaterial color="#FFF6CC" />
        </mesh>

        {/* Soft gold inner aura */}
        <mesh position={[0, 0.14, 0]}>
          <sphereGeometry args={[0.56, 24, 24]} />
          <meshBasicMaterial
            color="#F5B935"
            transparent
            opacity={0.28}
            depthWrite={false}
          />
        </mesh>

        {/* Translucent glass bulb dome */}
        <mesh position={[0, 0.14, 0]}>
          <sphereGeometry args={[0.78, 32, 32]} />
          <meshPhysicalMaterial
            color="#FFCB5C"
            emissive="#F5B935"
            emissiveIntensity={0.35}
            roughness={0.14}
            metalness={0.08}
            transmission={0.55}
            thickness={0.7}
            transparent
            opacity={0.82}
          />
        </mesh>

        {/* Tapering glass bulb neck */}
        <mesh position={[0, -0.56, 0]}>
          <cylinderGeometry args={[0.48, 0.34, 0.44, 24]} />
          <meshPhysicalMaterial
            color="#FFE094"
            emissive="#D99A16"
            emissiveIntensity={0.25}
            roughness={0.2}
            metalness={0.15}
            transparent
            opacity={0.78}
          />
        </mesh>

        {/* Brushed gold metallic screw base ridges */}
        <mesh position={[0, -0.84, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.31, 0.055, 12, 28]} />
          <meshStandardMaterial
            color="#F5B935"
            metalness={0.88}
            roughness={0.24}
          />
        </mesh>
        <mesh position={[0, -0.96, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.27, 0.052, 12, 28]} />
          <meshStandardMaterial
            color="#FFCB5C"
            metalness={0.88}
            roughness={0.24}
          />
        </mesh>
        <mesh position={[0, -1.07, 0]}>
          <cylinderGeometry args={[0.22, 0.11, 0.14, 20]} />
          <meshStandardMaterial
            color="#D99A16"
            metalness={0.9}
            roughness={0.28}
          />
        </mesh>

        <pointLight
          ref={coreLightRef}
          position={[0, 0.14, 0]}
          color="#FFCB5C"
          intensity={3}
          distance={7}
        />
      </group>

      {/* Three Brushed-Gold Elliptical Orbits + Luminous Cyan Electrons */}
      {ORBIT_ROTATIONS.map((rot, idx) => (
        <group key={idx} rotation={rot}>
          <mesh>
            <torusGeometry
              args={[
                ORBIT_RADIUS,
                0.042,
                ringRadialSegments,
                ringTubularSegments,
              ]}
            />
            <meshStandardMaterial
              color="#FFCB5C"
              emissive="#A16B07"
              emissiveIntensity={0.35}
              metalness={0.86}
              roughness={0.22}
            />
          </mesh>

          <group
            ref={(el) => {
              electronRefs.current[idx] = el;
            }}
          >
            {/* Bright white inner electron spark */}
            <mesh>
              <sphereGeometry args={[0.09, 16, 16]} />
              <meshBasicMaterial color="#FFFFFF" />
            </mesh>
            {/* Electric cyan electron body */}
            <mesh>
              <sphereGeometry args={[0.165, 20, 20]} />
              <meshStandardMaterial
                color="#38D6F5"
                emissive="#38D6F5"
                emissiveIntensity={1.6}
                roughness={0.1}
                metalness={0.1}
              />
            </mesh>
            {/* Soft cyan halo */}
            <mesh>
              <sphereGeometry args={[0.28, 16, 16]} />
              <meshBasicMaterial
                color="#38D6F5"
                transparent
                opacity={0.24}
                depthWrite={false}
              />
            </mesh>
          </group>
        </group>
      ))}

      {/* Click / Tap Particle Burst (InstancedMesh) */}
      <instancedMesh
        ref={burstMeshRef}
        args={[undefined, undefined, burstCount]}
        frustumCulled={false}
      >
        <sphereGeometry args={[1, 8, 8]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
    </group>
  );
}

export interface AtomHeroSceneProps {
  isMobile: boolean;
  onContextLost?: () => void;
}

/**
 * Interactive React Three Fiber 3D Atom Hero scene (DESIGN.md §7 & §9.1).
 * Lazy-loaded client-only by AtomHero with automatic static fallback.
 */
export function AtomHeroScene({ isMobile, onContextLost }: AtomHeroSceneProps) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      className={
        hovered
          ? "h-full w-full cursor-pointer"
          : "h-full w-full cursor-grab active:cursor-grabbing"
      }
    >
      <Canvas
        dpr={isMobile ? [1, 1.5] : [1, 2]}
        camera={{ position: [0, 0.2, 6.2], fov: 42 }}
        gl={{
          antialias: !isMobile,
          alpha: true,
          powerPreference: "high-performance",
        }}
        onCreated={({ gl }) => {
          const dom = gl.domElement;
          const handleLost = (event: Event) => {
            event.preventDefault();
            onContextLost?.();
          };
          dom.addEventListener("webglcontextlost", handleLost, false);
        }}
      >
        <ambientLight intensity={0.75} color="#C7D4FF" />
        <pointLight position={[5, 4, 5]} intensity={1.8} color="#FFCB5C" />
        <pointLight position={[-5, -3, 4]} intensity={1.6} color="#38D6F5" />
        <pointLight position={[-3, 4, -4]} intensity={1.3} color="#7C5CFF" />

        <AtomModel isMobile={isMobile} onHoverChange={setHovered} />

        <Sparkles
          count={isMobile ? 20 : 40}
          scale={5.4}
          size={isMobile ? 2 : 2.6}
          speed={0.32}
          opacity={0.75}
          color="#FFCB5C"
        />
        <Sparkles
          count={isMobile ? 12 : 24}
          scale={5.8}
          size={1.8}
          speed={0.25}
          opacity={0.65}
          color="#38D6F5"
        />

        <OrbitControls
          enableZoom={false}
          enablePan={false}
          enableDamping
          dampingFactor={0.08}
          rotateSpeed={isMobile ? 0.85 : 0.55}
        />
      </Canvas>
    </div>
  );
}
