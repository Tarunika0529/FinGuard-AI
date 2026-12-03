import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

function ScanningRings({ phase, animate }) {
  const ringGroup = useRef(null);
  const verticalRing = useRef(null);
  const beam = useRef(null);
  const warningGroup = useRef(null);
  const isScanning = phase === 1 || phase === 2;

  useFrame(({ clock }) => {
    if (!animate) return;
    const time = clock.elapsedTime;

    if (ringGroup.current) {
      ringGroup.current.rotation.z = time * 0.16;
      ringGroup.current.rotation.x = Math.sin(time * 0.24) * 0.09;
    }

    if (verticalRing.current) {
      verticalRing.current.rotation.y = time * 0.25;
      verticalRing.current.rotation.z = -time * 0.11;
    }

    if (beam.current) {
      const progress = (time * 0.55) % 2;
      beam.current.position.y = -1.2 + progress * 1.2;
      beam.current.material.opacity = isScanning ? 0.28 : 0.09;
    }

    if (warningGroup.current) {
      const pulse = 0.75 + Math.sin(time * 3.1) * 0.15;
      warningGroup.current.scale.setScalar(pulse);
    }
  });

  return (
    <group>
      <group ref={ringGroup}>
        <mesh>
          <torusGeometry args={[2.38, 0.012, 8, 160]} />
          <meshBasicMaterial color="#25bff5" transparent opacity={0.68} />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[2.12, 0.008, 8, 144, Math.PI * 1.38]} />
          <meshBasicMaterial color="#76eaff" transparent opacity={0.48} />
        </mesh>
        <mesh rotation={[0, 0, -Math.PI / 3]}>
          <torusGeometry args={[2.52, 0.006, 6, 144, Math.PI * 0.62]} />
          <meshBasicMaterial color="#178bdd" transparent opacity={0.62} />
        </mesh>
      </group>

      <group ref={verticalRing} position={[0, 0, -0.28]} scale={[0.82, 1, 0.58]}>
        <mesh>
          <torusGeometry args={[1.95, 0.008, 8, 128]} />
          <meshBasicMaterial color="#50d8ff" transparent opacity={0.35} />
        </mesh>
      </group>

      <mesh position={[0, -0.2, 0.32]} ref={beam}>
        <planeGeometry args={[3.8, 0.1]} />
        <meshBasicMaterial color="#68eaff" transparent opacity={0.12} depthWrite={false} />
      </mesh>

      <group position={[0, -1.43, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <mesh>
          <torusGeometry args={[1.75, 0.035, 10, 112]} />
          <meshStandardMaterial color="#167db4" metalness={0.72} roughness={0.3} emissive="#087bb7" emissiveIntensity={0.8} />
        </mesh>
        <mesh position={[0, 0, -0.045]}>
          <torusGeometry args={[1.45, 0.014, 8, 96]} />
          <meshBasicMaterial color="#5fe4ff" transparent opacity={0.72} />
        </mesh>
      </group>
      <mesh position={[0, -1.48, -0.18]}>
        <cylinderGeometry args={[1.32, 1.32, 0.08, 96]} />
        <meshStandardMaterial color="#102c43" metalness={0.72} roughness={0.36} transparent opacity={0.72} />
      </mesh>

      {phase >= 4 && (
        <group ref={warningGroup} position={[1.92, 0.96, 0.32]}>
          <mesh>
            <sphereGeometry args={[0.095, 20, 20]} />
            <meshStandardMaterial color="#ffb24d" emissive="#ff8b25" emissiveIntensity={2.2} />
          </mesh>
          <mesh>
            <torusGeometry args={[0.17, 0.008, 6, 36]} />
            <meshBasicMaterial color="#ffb24d" transparent opacity={0.85} />
          </mesh>
          <pointLight color="#ff9d38" intensity={1.3} distance={1.2} />
        </group>
      )}
    </group>
  );
}

export default ScanningRings;
