'use client';

import React from 'react';
import EVUGlobe from './evuglobe'; // Import your globe component

const EVUHero: React.FC = () => {
  return (
    <div style={{
      width: '100%',
      minHeight: '100vh',
      position: 'relative',
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 60px',
      gap: '40px'
    }}>
      {/* Hero Content - Left Side */}
      <div style={{
        width: '45%',
        maxWidth: '600px',
        textAlign: 'left',
        zIndex: 10,
        position: 'relative',
        flexShrink: 0,
        paddingLeft: '80px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center'
      }}>
        {/* EVU Logo/Text */}
        <h1 style={{
          fontSize: 'clamp(4rem, 10vw, 8rem)',
          fontWeight: '900',
          margin: '0 0 30px 0',
          letterSpacing: '0.15em',
          color: '#ffffff',
          textShadow: '0 0 60px rgba(0, 255, 0, 0.5), 0 0 30px rgba(0, 255, 0, 0.3)',
          fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
          lineHeight: '1'
        }}>
          EVU
        </h1>

        {/* Tagline */}
        <p style={{
          fontSize: 'clamp(1.5rem, 3.5vw, 2.5rem)',
          fontWeight: '600',
          margin: '0 0 50px 0',
          color: 'rgba(255, 255, 255, 0.95)',
          letterSpacing: '0.02em',
          lineHeight: '1.3',
          fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
        }}>
          <span style={{ 
            display: 'inline-block',
            background: 'linear-gradient(90deg, #ffffff 0%, rgba(255, 255, 255, 0.8) 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text'
          }}>
            Build.
          </span>
          {' '}
          <span style={{ 
            display: 'inline-block',
            background: 'linear-gradient(90deg, #ffffff 0%, rgba(255, 255, 255, 0.8) 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text'
          }}>
            Ship.
          </span>
          {' '}
          <span style={{ 
            display: 'inline-block',
            background: 'linear-gradient(90deg, #00ff00 0%, #00cc00 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            fontWeight: '700'
          }}>
            Earn Equity.
          </span>
        </p>

        {/* CTA Button */}
        <button style={{
          fontSize: '1.25rem',
          fontWeight: '700',
          padding: '20px 56px',
          background: 'linear-gradient(135deg, #00ff00 0%, #00dd00 100%)',
          color: '#000000',
          border: 'none',
          borderRadius: '50px',
          cursor: 'pointer',
          transition: 'all 0.3s ease',
          boxShadow: '0 10px 40px rgba(0, 255, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.3)',
          letterSpacing: '0.05em',
          position: 'relative',
          overflow: 'hidden',
          fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
          textTransform: 'uppercase',
          alignSelf: 'flex-start'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-3px) scale(1.02)';
          e.currentTarget.style.boxShadow = '0 15px 50px rgba(0, 255, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.4)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0) scale(1)';
          e.currentTarget.style.boxShadow = '0 10px 40px rgba(0, 255, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.3)';
        }}>
          Join the Ecosystem →
        </button>
      </div>

      {/* Globe - Right Side (Centered) */}
      <div style={{
        width: '55%',
        height: '100vh',
        position: 'relative',
        overflow: 'visible',
        zIndex: 5,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <div style={{
          width: '100%',
          height: '100%',
          position: 'relative',
          transform: 'scale(1.4)',
          transformOrigin: 'center center'
        }}>
          <EVUGlobe />
        </div>
      </div>
    </div>
  );
};

export default EVUHero;