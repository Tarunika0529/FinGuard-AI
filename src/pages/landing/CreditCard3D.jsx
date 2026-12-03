import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import { CanvasTexture, SRGBColorSpace } from 'three';

function createCardFaceTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 640;
  const context = canvas.getContext('2d');

  if (!context) {
    throw new Error('Unable to create the financial card texture.');
  }

  const gradient = context.createLinearGradient(0, 0, 1024, 640);
  gradient.addColorStop(0, '#236b9c');
  gradient.addColorStop(0.48, '#123d61');
  gradient.addColorStop(1, '#091b31');
  context.fillStyle = gradient;
  context.fillRect(0, 0, 1024, 640);

  const reflection = context.createLinearGradient(0, 0, 760, 420);
  reflection.addColorStop(0, 'rgba(177,242,255,.21)');
  reflection.addColorStop(0.48, 'rgba(119,205,247,.04)');
  reflection.addColorStop(1, 'rgba(20,103,159,0)');
  context.fillStyle = reflection;
  context.fillRect(0, 0, 1024, 640);

  context.strokeStyle = 'rgba(130,210,239,.12)';
  context.lineWidth = 2;
  for (let x = 26; x < 1024; x += 38) {
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, 640);
    context.stroke();
  }

  context.fillStyle = '#e9f8ff';
  context.font = '600 38px Arial, sans-serif';
  context.fillText('FinGuard', 75, 96);
  context.fillStyle = '#70dcf5';
  context.font = '700 32px Arial, sans-serif';
  context.fillText('AI', 246, 96);

  context.fillStyle = 'rgba(218,241,251,.82)';
  context.font = '500 25px Arial, sans-serif';
  context.letterSpacing = '7px';
  context.fillText('FINANCIAL INTELLIGENCE', 75, 370);
  context.fillStyle = '#effaff';
  context.font = '500 39px Arial, sans-serif';
  context.letterSpacing = '6px';
  context.fillText('••••  ••••  ••••  4829', 75, 438);
  context.fillStyle = 'rgba(187,221,238,.8)';
  context.font = '600 19px Arial, sans-serif';
  context.letterSpacing = '4px';
  context.fillText('DEMONSTRATION CARD', 75, 548);
  context.fillText('FINANCIAL SCANNER', 694, 548);

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

function CreditCard3D({ animate }) {
  const cardRef = useRef(null);
  const faceTexture = useMemo(createCardFaceTexture, []);

  useEffect(() => () => faceTexture.dispose(), [faceTexture]);

  useFrame(({ clock }) => {
    if (!cardRef.current || !animate) return;
    const time = clock.elapsedTime;
    cardRef.current.position.y = Math.sin(time * 1.05) * 0.11;
    cardRef.current.rotation.x = 0.11 + Math.sin(time * 0.52) * 0.045;
    cardRef.current.rotation.y = -0.15 + Math.sin(time * 0.42) * 0.12;
    cardRef.current.rotation.z = -0.075 + Math.sin(time * 0.35) * 0.025;
  });

  return (
    <group ref={cardRef} position={[0, 0.12, 0]} rotation={[0.11, -0.15, -0.075]}>
      <RoundedBox args={[3.55, 2.2, 0.16]} radius={0.14} smoothness={5} castShadow receiveShadow>
        <meshPhysicalMaterial
          color="#82c7ed"
          metalness={0.82}
          roughness={0.24}
          clearcoat={0.95}
          clearcoatRoughness={0.18}
          envMapIntensity={1.3}
        />
      </RoundedBox>
      <mesh position={[0, 0, 0.083]}>
        <planeGeometry args={[3.48, 2.13]} />
        <meshPhysicalMaterial
          map={faceTexture}
          metalness={0.48}
          roughness={0.28}
          clearcoat={1}
          clearcoatRoughness={0.16}
        />
      </mesh>
      <group position={[-1.16, 0.26, 0.105]}>
        <mesh castShadow>
          <boxGeometry args={[0.48, 0.35, 0.028]} />
          <meshStandardMaterial color="#c6e4d7" metalness={0.88} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0, 0.016]}>
          <planeGeometry args={[0.42, 0.29]} />
          <meshStandardMaterial color="#93b9a9" metalness={0.66} roughness={0.32} />
        </mesh>
        {[-0.07, 0.07].map((x) => (
          <mesh key={`chip-v-${x}`} position={[x, 0, 0.025]}>
            <boxGeometry args={[0.009, 0.28, 0.003]} />
            <meshBasicMaterial color="#345a5a" />
          </mesh>
        ))}
        {[-0.05, 0.05].map((y) => (
          <mesh key={`chip-h-${y}`} position={[0, y, 0.026]}>
            <boxGeometry args={[0.4, 0.009, 0.003]} />
            <meshBasicMaterial color="#345a5a" />
          </mesh>
        ))}
      </group>
      <mesh position={[1.3, 0.76, 0.11]}>
        <circleGeometry args={[0.095, 32]} />
        <meshBasicMaterial color="#63dcf5" />
      </mesh>
      <mesh position={[1.43, 0.76, 0.108]}>
        <circleGeometry args={[0.095, 32]} />
        <meshBasicMaterial color="#2a98d2" transparent opacity={0.85} />
      </mesh>
      <pointLight position={[0, 0, 0.65]} color="#44d9ff" intensity={1.25} distance={3.5} />
    </group>
  );
}

export default CreditCard3D;
