import React, { useState, useCallback, useRef } from 'react';
import Sidebar from './components/Sidebar';
import WebGLCanvas from './components/WebGLCanvas';
import './App.css';

const App = () => {
  const [image, setImage] = useState(null);
  const [zoom, setZoom] = useState(1.0);
  const [exportTransparent, setExportTransparent] = useState(false);
  const canvasRef = useRef(null);

  const defaultControls = {
    matrixCharSize: 15,
    backgroundCharSize: 60,
    backgroundColor: '#000000',
    backgroundCharColor: '#878787',
    backgroundEnabled: true,
    objectColor1: '#444444',
    objectColor2: '#bababa',
    objectColor3: '#ffffff',
    depthIntensity: 10,
    threshold: 0,
    symbolBalance: 50,
    blackPoint: 0,
    brightness: 1.0,
    contrast: 1.0,
  };

  const [controls, setControls] = useState(defaultControls);

  const handleImageUpload = (file) => {
    // We'll create a URL for the file to use as an image source
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      setImage(img);
      setZoom(1.0); // Reset zoom when new image is uploaded
      // Reset controls to default on new image upload
      setControls(defaultControls);
    };
    img.src = url;
  };

  const handleResetControls = () => {
    setControls(defaultControls);
  };

  const handleControlChange = (key, value) => {
    setControls(prev => ({ ...prev, [key]: value }));
  };

  const handleZoomChange = useCallback((newZoom) => {
    // Clamp zoom between 0.1 and 10
    setZoom(Math.max(0.1, Math.min(10, newZoom)));
  }, []);

  const handleZoomReset = useCallback(() => {
    setZoom(1.0);
  }, []);

  const handleExport = () => {
    if (canvasRef.current) {
      canvasRef.current.saveImage();
    }
  };

  return (
    <div className="app-container">
      <Sidebar 
        controls={controls} 
        onControlChange={handleControlChange} 
        onImageUpload={handleImageUpload}
        onResetControls={handleResetControls}
        image={image}
      />
      <div className="main-content">
        <div className="export-panel">
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '4px' }}>
            <label style={{ fontSize: '0.8rem', cursor: 'pointer', display: 'flex', alignItems: 'center', color: '#ccc' }}>
              <input 
                type="checkbox" 
                checked={exportTransparent}
                onChange={(e) => setExportTransparent(e.target.checked)}
                style={{ marginRight: '8px', accentColor: '#646cff' }}
              />
              Transparent BG
            </label>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', width: '100%' }}>
            <button 
              className="zoom-btn" 
              onClick={handleExport}
              style={{ width: '100%' }}
            >
              Export PNG
            </button>
            <button 
              className="zoom-btn" 
              onClick={() => canvasRef.current?.copyImage()}
              style={{ width: '100%' }}
            >
              Copy PNG
            </button>
          </div>
        </div>

        <div className="canvas-container">
          <WebGLCanvas 
            ref={canvasRef}
            image={image} 
            controls={controls} 
            zoom={zoom}
            onZoomChange={handleZoomChange}
            transparent={exportTransparent}
          />
        </div>
        
        {/* Floating Zoom Controls */}
        <div className="zoom-panel">
          <button 
            className="zoom-btn"
            onClick={() => handleZoomChange(zoom - 0.25)}
            title="Zoom Out"
          >
            −
          </button>
          <button 
            className="zoom-btn zoom-reset"
            onClick={handleZoomReset}
            title="Reset to 100%"
          >
            {Math.round(zoom * 100)}%
          </button>
          <button 
            className="zoom-btn"
            onClick={() => handleZoomChange(zoom + 0.25)}
            title="Zoom In"
          >
            +
          </button>
        </div>
      </div>
    </div>
  );
};

export default App;
