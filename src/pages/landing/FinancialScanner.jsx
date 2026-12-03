import { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Circle, Sparkles } from '@react-three/drei';
import CreditCard3D from './CreditCard3D';
import ScanningRings from './ScanningRings';
import TransactionPanels from './TransactionPanels';
import AIAnalysisPanel from './AIAnalysisPanel';
import './FinancialScanner.css';

const phaseBoundaries = [3, 6, 9, 12, 15, 19];

function getReducedMotionPreference() {
  return typeof window !== 'undefined'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function ScannerScene({ phase, reducedMotion, onPhaseChange }) {
  const particles = useRef(null);
  const previousPhase = useRef(phase);
  const viewportWidth = useThree((state) => state.size.width);
  const particleCount = viewportWidth < 560 ? 8 : viewportWidth < 780 ? 16 : 34;

  useFrame(({ clock }) => {
    if (reducedMotion) return;

    const elapsed = clock.elapsedTime % 19;
    const nextPhase = phaseBoundaries.findIndex((boundary) => elapsed < boundary);
    const resolvedPhase = nextPhase === -1 ? 0 : nextPhase;
    if (previousPhase.current !== resolvedPhase) {
      previousPhase.current = resolvedPhase;
      onPhaseChange(resolvedPhase);
    }

    if (particles.current) {
      particles.current.rotation.y = clock.elapsedTime * 0.018;
      particles.current.rotation.z = Math.sin(clock.elapsedTime * 0.12) * 0.025;
    }
  });

  return (
    <>
      <color attach="background" args={['#0b1725']} />
      <fog attach="fog" args={['#0b1725', 8, 17]} />
      <ambientLight intensity={0.75} />
      <directionalLight position={[-3.5, 5, 6]} intensity={2.2} color="#c5edff" />
      <pointLight position={[4, 2.5, 3]} intensity={48} distance={9} color="#078bff" />
      <pointLight position={[-4, -2, 1]} intensity={32} distance={8} color="#35d6f5" />
      <pointLight position={[0, -3, 2]} intensity={22} distance={6} color="#168ac8" />
      <Suspense fallback={null}>
        <CreditCard3D animate={!reducedMotion} />
        <ScanningRings phase={phase} animate={!reducedMotion} />
        {!reducedMotion && (
          <group ref={particles}>
            <Sparkles count={particleCount} scale={[7.4, 4.8, 2]} size={1.6} speed={0.16} opacity={0.44} color="#66dff9" />
            <Circle args={[2.8, 80]} position={[0, 0, -1.3]}>
              <meshBasicMaterial color="#078bff" transparent opacity={0.025} />
            </Circle>
          </group>
        )}
      </Suspense>
    </>
  );
}

function FinancialScanner() {
  const [reducedMotion, setReducedMotion] = useState(getReducedMotionPreference);
  const [phase, setPhase] = useState(() => getReducedMotionPreference() ? 5 : 0);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updatePreference = (event) => {
      setReducedMotion(event.matches);
      setPhase(event.matches ? 5 : 0);
    };

    mediaQuery.addEventListener('change', updatePreference);
    return () => mediaQuery.removeEventListener('change', updatePreference);
  }, []);

  return (
    <div className="fg-financial-scanner" aria-label="Animated 3D financial transaction scanner illustration">
      <div className="fg-scanner-glow" />
      <div className="fg-scanner-status">
        <span className="fg-scanner-live-dot" />
        <span>AI FINANCIAL INTELLIGENCE SCANNER</span>
        <i>DEMO ENVIRONMENT</i>
      </div>
      <Canvas
        className="fg-scanner-canvas"
        camera={{ position: [0, 0.75, 8.2], fov: 40 }}
        dpr={[1, 1.5]}
        frameloop={reducedMotion ? 'never' : 'always'}
        gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
        role="img"
        aria-label="Three-dimensional financial card being scanned"
        fallback={
          <div className="fg-scanner-fallback" role="img" aria-label="Illustrative FinGuard AI transaction scanning visualization">
            <div className="fg-fallback-rings"><div /><div /><div /></div>
            <div className="fg-fallback-card"><span>FinGuard <b>AI</b></span><i>•••• &nbsp; •••• &nbsp; •••• &nbsp; 4829</i></div>
            <span className="fg-fallback-caption">Transaction scanning illustration</span>
          </div>
        }
      >
        <ScannerScene
          phase={phase}
          reducedMotion={reducedMotion}
          onPhaseChange={setPhase}
        />
      </Canvas>
      <TransactionPanels phase={phase} reducedMotion={reducedMotion} />
      <AIAnalysisPanel phase={phase} reducedMotion={reducedMotion} />
      <div className="fg-scanner-floor-glow" />
      <div className="fg-scanner-caption"><span className="fg-scanner-caption-dot" /> Illustrative transaction data <i /> No live model predictions</div>
    </div>
  );
}

export default FinancialScanner;
