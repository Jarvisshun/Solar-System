import React, { useRef, useState, useMemo, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Sphere, Stars, Points, PointMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { SystemState } from '../types';

// Global JSX definitions
declare global {
  namespace JSX {
    interface IntrinsicElements {
      group: any;
      mesh: any;
      meshBasicMaterial: any;
      meshStandardMaterial: any;
      ringGeometry: any;
      planeGeometry: any;
      pointLight: any;
      ambientLight: any;
      gridHelper: any;
      fog: any;
      color: any;
    }
  }
  namespace React {
    namespace JSX {
      interface IntrinsicElements {
        group: any;
        mesh: any;
        meshBasicMaterial: any;
        meshStandardMaterial: any;
        ringGeometry: any;
        planeGeometry: any;
        pointLight: any;
        ambientLight: any;
        gridHelper: any;
        fog: any;
        color: any;
      }
    }
  }
}

interface HologramProps {
  systemState: SystemState;
  printProgress: number;
  rotation?: { x: number; y: number };
  scale?: number;
}

const AsteroidBelt: React.FC<{ count: number; radius: number; width: number }> = ({ count, radius, width }) => {
    const points = useMemo(() => {
        const p = new Float32Array(count * 3);
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const r = radius + (Math.random() - 0.5) * width;
            const y = (Math.random() - 0.5) * 0.5; // slight vertical spread
            p[i * 3] = Math.cos(angle) * r;
            p[i * 3 + 1] = y;
            p[i * 3 + 2] = Math.sin(angle) * r;
        }
        return p;
    }, [count, radius, width]);

    return (
        <Points positions={points} stride={3} frustumCulled={false}>
            <PointMaterial
                transparent
                color="#888888"
                size={0.05}
                sizeAttenuation={true}
                depthWrite={false}
                opacity={0.6}
            />
        </Points>
    )
}

const Planet: React.FC<{
  size: number;
  distance: number;
  color: string;
  speed: number;
  name: string;
  hasRing?: boolean;
  moons?: number;
}> = ({ size, distance, color, speed, hasRing, moons = 0 }) => {
  const planetRef = useRef<THREE.Mesh>(null);
  const orbitRef = useRef<THREE.Group>(null);
  const moonRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (orbitRef.current) {
      orbitRef.current.rotation.y = state.clock.getElapsedTime() * speed * 0.1;
    }
    if (planetRef.current) {
        planetRef.current.rotation.y += 0.005;
    }
    if (moonRef.current) {
        moonRef.current.rotation.y += 0.02;
    }
  });

  return (
    <group ref={orbitRef}>
        {/* Orbit Path */}
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[distance - 0.03, distance + 0.03, 128]} />
            <meshBasicMaterial color="#ffffff" opacity={0.05} transparent side={THREE.DoubleSide} />
        </mesh>

        {/* Planet Group */}
        <group position={[distance, 0, 0]}>
            <Sphere ref={planetRef} args={[size, 64, 64]}>
                <meshStandardMaterial color={color} roughness={0.5} metalness={0.1} />
            </Sphere>
            
            {/* Atmosphere Glow for Earth/Venus */}
            {size > 0.3 && (
                <Sphere args={[size * 1.05, 32, 32]}>
                    <meshBasicMaterial color={color} transparent opacity={0.15} blending={THREE.AdditiveBlending} />
                </Sphere>
            )}

            {/* Ring System */}
            {hasRing && (
                <group rotation={[-Math.PI / 3, 0, 0]}>
                    <mesh>
                        <ringGeometry args={[size * 1.4, size * 2.5, 64]} />
                        <meshStandardMaterial color="#c0c0a0" opacity={0.4} transparent side={THREE.DoubleSide} />
                    </mesh>
                    <mesh>
                        <ringGeometry args={[size * 1.6, size * 1.8, 64]} />
                        <meshStandardMaterial color="#887766" opacity={0.3} transparent side={THREE.DoubleSide} />
                    </mesh>
                </group>
            )}

            {/* Moons */}
            {moons > 0 && (
                <group ref={moonRef}>
                    <group position={[size * 2, 0, 0]}>
                         <Sphere args={[size * 0.2, 16, 16]}>
                            <meshStandardMaterial color="#dddddd" />
                        </Sphere>
                    </group>
                </group>
            )}
        </group>
    </group>
  );
};

const SolarSystem: React.FC<{ 
    isPrinting: boolean; 
    printProgress: number; 
    rotation: {x: number, y: number};
    scale: number; 
}> = ({ isPrinting, printProgress, rotation, scale }) => {
  const groupRef = useRef<THREE.Group>(null);

  // Smoothly interpolate rotation and scale
  useFrame(() => {
    if (groupRef.current) {
        groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, rotation.x, 0.1);
        groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, rotation.y, 0.1);
        
        // Smooth scale
        groupRef.current.scale.x = THREE.MathUtils.lerp(groupRef.current.scale.x, scale, 0.1);
        groupRef.current.scale.y = THREE.MathUtils.lerp(groupRef.current.scale.y, scale, 0.1);
        groupRef.current.scale.z = THREE.MathUtils.lerp(groupRef.current.scale.z, scale, 0.1);
    }
  });

  const planets = useMemo(() => [
      { name: "Mercury", size: 0.2, distance: 4, color: "#a5a5a5", speed: 1.5, moons: 0 },
      { name: "Venus", size: 0.4, distance: 6, color: "#e3bb76", speed: 1.2, moons: 0 },
      { name: "Earth", size: 0.45, distance: 8, color: "#2233ff", speed: 1.0, moons: 1 },
      { name: "Mars", size: 0.25, distance: 10.5, color: "#dd4422", speed: 0.8, moons: 2 },
      { name: "Jupiter", size: 1.2, distance: 15, color: "#d9a066", speed: 0.4, moons: 4 },
      { name: "Saturn", size: 1.0, distance: 20, color: "#fae5bf", speed: 0.3, hasRing: true, moons: 5 },
      { name: "Uranus", size: 0.7, distance: 25, color: "#aaddff", speed: 0.2, moons: 3 },
      { name: "Neptune", size: 0.7, distance: 29, color: "#3366ff", speed: 0.15, moons: 2 },
  ], []);

  return (
    <group ref={groupRef}>
      {/* Sun */}
      <Sphere args={[2, 64, 64]}>
        <meshBasicMaterial color="#ffaa00" />
      </Sphere>
      <pointLight intensity={2.5} distance={100} decay={1.5} color="#ffaa00" />
      
      {/* Sun Corona */}
      <Sphere args={[2.2, 32, 32]}>
         <meshBasicMaterial color="#ff5500" transparent opacity={0.2} side={THREE.BackSide} blending={THREE.AdditiveBlending} />
      </Sphere>
      <Sphere args={[4, 32, 32]}>
         <meshBasicMaterial color="#ff2200" transparent opacity={0.05} side={THREE.BackSide} blending={THREE.AdditiveBlending} />
      </Sphere>

      {planets.map((p, i) => (
          <Planet key={i} {...p} />
      ))}

      {/* Asteroid Belt (Between Mars and Jupiter) */}
      <AsteroidBelt count={1500} radius={12.5} width={1.5} />
      
      {/* Kuiper Belt (Outer) */}
      <AsteroidBelt count={2000} radius={35} width={5} />
    </group>
  );
};

const HologramCanvas: React.FC<HologramProps> = ({ systemState, printProgress, rotation = {x: 0, y: 0}, scale = 1 }) => {
  return (
    <div className="w-full h-full absolute top-0 left-0 z-0">
      <Canvas camera={{ position: [0, 20, 35], fov: 45 }}>
        <color attach="background" args={['#000000']} />
        
        <ambientLight intensity={0.1} color="#ffffff" />
        <Stars radius={150} depth={60} count={8000} factor={4} saturation={0} fade speed={0.5} />
        
        {systemState === SystemState.IDLE ? (
             <group>
                 {/* Idle Animation: Stark Schematic */}
                <Sphere args={[1, 32, 32]}>
                    <meshBasicMaterial color="#003344" wireframe transparent opacity={0.3} />
                </Sphere>
                 <OrbitControls autoRotate autoRotateSpeed={2} enableZoom={false} />
            </group>
        ) : (
             <group>
                <SolarSystem 
                    isPrinting={systemState === SystemState.PRINTING} 
                    printProgress={printProgress}
                    rotation={rotation}
                    scale={scale}
                />
                 {/* OrbitControls disabled during gesture mode to avoid conflict? 
                     Actually we can keep them enabled for mouse fallback */}
                 <OrbitControls 
                    enableDamping 
                    dampingFactor={0.05} 
                    minDistance={5}
                    maxDistance={100}
                    enabled={true} 
                />
            </group>
        )}
        
        <gridHelper args={[100, 100, 0x003344, 0x000811]} position={[0, -5, 0]} />
        <fog attach="fog" args={['#000000', 30, 120]} />
      </Canvas>
    </div>
  );
};

export default HologramCanvas;