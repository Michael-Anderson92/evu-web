'use client';

import { useState } from 'react';

export default function GlobeGridMapper() {
  const [latSegments, setLatSegments] = useState(60);
  const [lonSegments, setLonSegments] = useState(60);
  
  const [selectedCells, setSelectedCells] = useState<Set<string>>(new Set());
  const [isDragging, setIsDragging] = useState(false);
  const [dragMode, setDragMode] = useState<'add' | 'remove'>('add');

  const handleMouseDown = (lat: number, lon: number) => {
    const key = `${lat},${lon}`;
    const isCurrentlySelected = selectedCells.has(key);
    
    // Determine drag mode based on first cell clicked
    setDragMode(isCurrentlySelected ? 'remove' : 'add');
    setIsDragging(true);
    
    // Toggle the first cell
    setSelectedCells(prev => {
      const newSet = new Set(prev);
      if (isCurrentlySelected) {
        newSet.delete(key);
      } else {
        newSet.add(key);
      }
      return newSet;
    });
  };

  const handleMouseEnter = (lat: number, lon: number) => {
    if (!isDragging) return;
    
    const key = `${lat},${lon}`;
    setSelectedCells(prev => {
      const newSet = new Set(prev);
      if (dragMode === 'add') {
        newSet.add(key);
      } else {
        newSet.delete(key);
      }
      return newSet;
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const clearAll = () => {
    setSelectedCells(new Set());
  };

  const handleGridSizeChange = (newLat: number, newLon: number) => {
    setLatSegments(newLat);
    setLonSegments(newLon);
    setSelectedCells(new Set());
  };

  const exportPattern = () => {
    const pattern: [number, number][] = Array.from(selectedCells)
      .map(key => {
        const [lat, lon] = key.split(',').map(Number);
        return [lat, lon] as [number, number];
      })
      .sort((a, b) => a[0] - b[0] || a[1] - b[1]);

    const code = `// Grid Size: ${latSegments}x${lonSegments}
const greenPoints = new Set<string>();
const pattern: [number, number][] = ${JSON.stringify(pattern, null, 2)};
pattern.forEach(([lat, lon]) => {
  greenPoints.add(\`\${lat},\${lon}\`);
});`;

    console.log(code);
    navigator.clipboard.writeText(code);
    alert(`Pattern copied to clipboard!\nGrid: ${latSegments}x${lonSegments}\nCells: ${pattern.length}`);
  };

  return (
    <div style={{
      width: '100vw',
      height: '100vh',
      background: 'linear-gradient(to bottom, #0a0a0a, #000000)',
      padding: '20px',
      overflow: 'auto'
    }}>
      {/* Header */}
      <div style={{
        marginBottom: '20px',
        color: '#fff',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '15px'
      }}>
        <div>
          <h1 style={{ margin: '0 0 10px 0', fontSize: '24px' }}>Globe Grid Mapper</h1>
          <p style={{ margin: 0, color: '#999', fontSize: '14px' }}>
            Click and drag to paint • Selected: {selectedCells.size} cells
          </p>
        </div>
        
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            onClick={clearAll}
            style={{
              padding: '10px 20px',
              background: '#ff4444',
              border: 'none',
              borderRadius: '6px',
              color: '#fff',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '500'
            }}
          >
            Clear All
          </button>
          <button
            onClick={exportPattern}
            style={{
              padding: '10px 20px',
              background: '#4444ff',
              border: 'none',
              borderRadius: '6px',
              color: '#fff',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '500'
            }}
          >
            Export Code
          </button>
        </div>
      </div>

      {/* Legend */}
      <div style={{
        marginBottom: '20px',
        padding: '15px',
        background: 'rgba(255,255,255,0.05)',
        borderRadius: '8px',
        color: '#fff',
        fontSize: '14px',
        display: 'flex',
        gap: '30px',
        flexWrap: 'wrap',
        alignItems: 'flex-start'
      }}>
        <div style={{ flex: '1', minWidth: '300px' }}>
          <strong>Coordinate System:</strong>
          <ul style={{ margin: '10px 0 0 0', paddingLeft: '20px' }}>
            <li><strong>Latitude (Rows)</strong>: 0 = North Pole (top) → {latSegments - 1} = South Pole (bottom)</li>
            <li><strong>Longitude (Columns)</strong>: 0-{lonSegments - 1} wraps around the globe horizontally</li>
            <li><strong>Front center</strong> (where camera looks): Around lon 0-5 or {lonSegments - 5}-{lonSegments - 1}, lat {Math.floor(latSegments * 0.42)}-{Math.floor(latSegments * 0.58)}</li>
            <li><strong>Equator</strong>: Around lat {Math.floor(latSegments / 2)}</li>
          </ul>
        </div>

        <div style={{ 
          padding: '15px',
          background: 'rgba(0,0,0,0.3)',
          borderRadius: '6px',
          minWidth: '250px'
        }}>
          <strong style={{ display: 'block', marginBottom: '15px' }}>Grid Size</strong>
          
          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontSize: '13px' }}>
              Latitude Segments: {latSegments}
            </label>
            <input
              type="range"
              min="10"
              max="100"
              step="5"
              value={latSegments}
              onChange={(e) => handleGridSizeChange(Number(e.target.value), lonSegments)}
              style={{ width: '100%' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontSize: '13px' }}>
              Longitude Segments: {lonSegments}
            </label>
            <input
              type="range"
              min="10"
              max="100"
              step="5"
              value={lonSegments}
              onChange={(e) => handleGridSizeChange(latSegments, Number(e.target.value))}
              style={{ width: '100%' }}
            />
          </div>

          <div style={{ 
            marginTop: '15px', 
            fontSize: '12px', 
            color: '#999',
            paddingTop: '10px',
            borderTop: '1px solid rgba(255,255,255,0.1)'
          }}>
            ⚠️ Changing grid size clears your pattern
          </div>
        </div>
      </div>

      {/* Grid */}
      <div 
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        style={{
          display: 'inline-block',
          background: '#1a1a1a',
          padding: '10px',
          borderRadius: '8px',
          userSelect: 'none'
        }}
      >
        {/* Column labels */}
        <div style={{ display: 'flex', marginBottom: '5px', marginLeft: '40px' }}>
          {Array.from({ length: lonSegments }).map((_, lon) => (
            <div
              key={lon}
              style={{
                width: '12px',
                fontSize: '9px',
                color: '#666',
                textAlign: 'center',
                fontFamily: 'monospace'
              }}
            >
              {lon % 10 === 0 ? lon : ''}
            </div>
          ))}
        </div>

        {/* Grid rows */}
        {Array.from({ length: latSegments }).map((_, lat) => (
          <div key={lat} style={{ display: 'flex', alignItems: 'center' }}>
            {/* Row label */}
            <div
              style={{
                width: '35px',
                fontSize: '10px',
                color: '#666',
                textAlign: 'right',
                paddingRight: '5px',
                fontFamily: 'monospace'
              }}
            >
              {lat}
            </div>

            {/* Grid cells */}
            {Array.from({ length: lonSegments }).map((_, lon) => {
              const key = `${lat},${lon}`;
              const isSelected = selectedCells.has(key);
              
              return (
                <div
                  key={lon}
                  onMouseDown={() => handleMouseDown(lat, lon)}
                  onMouseEnter={() => handleMouseEnter(lat, lon)}
                  style={{
                    width: '12px',
                    height: '12px',
                    background: isSelected ? '#00ff00' : '#333',
                    border: '1px solid #1a1a1a',
                    cursor: 'pointer',
                    transition: 'background 0.05s'
                  }}
                  title={`lat: ${lat}, lon: ${lon}`}
                />
              );
            })}
          </div>
        ))}
      </div>

      {/* Helper guides */}
      <div style={{
        marginTop: '20px',
        padding: '15px',
        background: 'rgba(68, 68, 255, 0.1)',
        borderRadius: '8px',
        color: '#aaf',
        fontSize: '13px',
        maxWidth: '800px'
      }}>
        <strong>💡 Tips:</strong>
        <ul style={{ margin: '10px 0 0 0', paddingLeft: '20px' }}>
          <li>Click and drag to paint cells green</li>
          <li>Click and drag on green cells to erase them</li>
          <li>Adjust grid size with sliders (clears your pattern)</li>
          <li>Click "Export Code" when done - paste into your globe component</li>
        </ul>
      </div>
    </div>
  );
}