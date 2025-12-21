import { Suspense } from 'react';
import EVUHero from './components/EvuHero';
import StarfieldBackground from './components/Starfieldbackground';

export default function Home() {
  return (
    <main style={{ 
      width: '100vw', 
      minHeight: '100vh', 
      overflow: 'hidden',
      position: 'relative'
    }}>
      {/* Pulsing starfield background */}
      <StarfieldBackground />
      
      {/* Hero section with globe */}
      <Suspense fallback={<GlobeLoadingFallback />}>
        <EVUHero />
      </Suspense>
    </main>
  );
}

function GlobeLoadingFallback() {
  return (
    <div style={{
      width: '100%',
      height: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'column',
      gap: '20px'
    }}>
      {/* Spinner */}
      <div style={{
        width: '60px',
        height: '60px',
        border: '4px solid rgba(0, 255, 0, 0.2)',
        borderTop: '4px solid rgba(0, 255, 0, 0.8)',
        borderRadius: '50%',
        animation: 'spin 1s linear infinite'
      }} />
      
      {/* Loading text */}
      <div style={{
        color: 'rgba(255, 255, 255, 0.7)',
        fontSize: '16px',
        fontWeight: '500'
      }}>
        Loading Globe...
      </div>

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}