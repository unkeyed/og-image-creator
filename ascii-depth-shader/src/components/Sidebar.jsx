import React, { useState, useEffect } from 'react';
import './Sidebar.css';

const Slider = ({ label, value, min, max, step, onChangeKey, onControlChange }) => (
  <div className="control-group">
    <div className="label-row">
      <label>{label}</label>
      <span className="value">{value}</span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onControlChange(onChangeKey, parseFloat(e.target.value))}
    />
  </div>
);

const ColorPicker = ({ label, value, onChangeKey, onControlChange }) => {
  const [hexValue, setHexValue] = useState(value);

  useEffect(() => {
    setHexValue(value);
  }, [value]);

  const handleHexChange = (e) => {
    const newValue = e.target.value;
    setHexValue(newValue);
    if (/^#[0-9A-F]{6}$/i.test(newValue)) {
      onControlChange(onChangeKey, newValue);
    }
  };

  return (
    <div className="control-group">
      <div className="label-row">
        <label>{label}</label>
      </div>
      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
        <input
          type="color"
          value={value}
          onChange={(e) => onControlChange(onChangeKey, e.target.value)}
          style={{ 
            width: '40px', 
            height: '32px', 
            border: '1px solid #333', 
            borderRadius: '4px', 
            background: '#111', 
            cursor: 'pointer', 
            padding: 0 
          }}
        />
        <input 
          type="text" 
          value={hexValue} 
          onChange={handleHexChange}
          style={{
            flex: 1,
            background: '#222',
            border: '1px solid #444',
            color: '#eee',
            padding: '4px 8px',
            borderRadius: '4px',
            fontFamily: 'monospace'
          }}
        />
      </div>
    </div>
  );
};

const Sidebar = ({ controls, onControlChange, onImageUpload, onResetControls, image }) => {
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      onImageUpload(file);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) {
      onImageUpload(file);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  return (
    <div className="sidebar">
      <h2>ASCII Depth</h2>
      
      <div className="top-controls">
        <label 
          className="upload-area"
          htmlFor="file-upload"
          onDrop={handleDrop}
          onDragOver={handleDragOver}
        >
          <input 
            type="file" 
            id="file-upload" 
            accept="image/*" 
            onChange={handleFileChange} 
            style={{ display: 'none' }} 
          />
          {image ? (
            <div className="preview-container" style={{ width: '100%', height: '100%', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <img 
                src={image.src} 
                alt="Preview" 
                style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} 
              />
            </div>
          ) : (
            <span className="upload-label">
              Click or Drop Image Here
            </span>
          )}
        </label>
        
        <button 
          className="reset-button"
          onClick={onResetControls}
          title="Reset Parameters"
        >
          Reset Params
        </button>
      </div>

      <div className="section-title">Image Adjustments</div>
      <Slider 
        label="Brightness" 
        value={controls.brightness} 
        min={0} max={2} step={0.05} 
        onChangeKey="brightness"
        onControlChange={onControlChange}
      />
      <Slider 
        label="Contrast" 
        value={controls.contrast} 
        min={0} max={2} step={0.05} 
        onChangeKey="contrast"
        onControlChange={onControlChange}
      />

      <div className="section-title">Matrix</div>
      <Slider 
        label="Matrix Scale" 
        value={controls.matrixCharSize} 
        min={5} max={100} step={1} 
        onChangeKey="matrixCharSize"
        onControlChange={onControlChange}
      />

      <div className="section-title">Background</div>
      <div className="control-group">
        <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', justifyContent: 'space-between' }}>
          <span>Show Background</span>
          <input 
            type="checkbox" 
            checked={controls.backgroundEnabled}
            onChange={(e) => onControlChange('backgroundEnabled', e.target.checked)}
            style={{ width: '20px', height: '20px', accentColor: '#646cff' }}
          />
        </label>
      </div>
      <ColorPicker 
        label="Background Color" 
        value={controls.backgroundColor} 
        onChangeKey="backgroundColor" 
        onControlChange={onControlChange}
      />
      <ColorPicker 
        label="Char Color" 
        value={controls.backgroundCharColor} 
        onChangeKey="backgroundCharColor" 
        onControlChange={onControlChange}
      />
      <Slider 
        label="Char Size" 
        value={controls.backgroundCharSize} 
        min={1} max={100} step={1} 
        onChangeKey="backgroundCharSize"
        onControlChange={onControlChange}
      />

      <div className="section-title">Object</div>
      <div style={{ fontSize: '0.8rem', color: '#888', marginBottom: '8px' }}>Color Gradient (Deep → Shallow)</div>
      <ColorPicker 
        label="Deep Color" 
        value={controls.objectColor1} 
        onChangeKey="objectColor1" 
        onControlChange={onControlChange}
      />
      <ColorPicker 
        label="Mid Color" 
        value={controls.objectColor2} 
        onChangeKey="objectColor2" 
        onControlChange={onControlChange}
      />
      <ColorPicker 
        label="Shallow Color" 
        value={controls.objectColor3} 
        onChangeKey="objectColor3" 
        onControlChange={onControlChange}
      />
      <Slider 
        label="Depth Intensity" 
        value={controls.depthIntensity} 
        min={0} max={20} step={1} 
        onChangeKey="depthIntensity" 
        onControlChange={onControlChange}
      />
      <Slider 
        label="Threshold" 
        value={controls.threshold} 
        min={0} max={100} step={1} 
        onChangeKey="threshold" 
        onControlChange={onControlChange}
      />
      <Slider 
        label="Symbol Balance (1 ↔ 0)" 
        value={controls.symbolBalance} 
        min={0} max={100} step={1} 
        onChangeKey="symbolBalance" 
        onControlChange={onControlChange}
      />
      <Slider 
        label="Black Point" 
        value={controls.blackPoint} 
        min={0} max={100} step={1} 
        onChangeKey="blackPoint" 
        onControlChange={onControlChange}
      />
    </div>
  );
};

export default Sidebar;
