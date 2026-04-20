import React, { useRef, useMemo, useEffect, useState, forwardRef, useImperativeHandle } from 'react';
import { Canvas, useFrame, useThree, extend, createPortal } from '@react-three/fiber';
import { useFBO, Text, shaderMaterial, OrthographicCamera } from '@react-three/drei';
import * as THREE from 'three';
import fragmentShader from '../shaders/fragment.glsl?raw';
import vertexShader from '../shaders/vertex.glsl?raw';
import './WebGLCanvas.css';

const hexToRgb = (hex) => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? new THREE.Vector3(
    parseInt(result[1], 16) / 255,
    parseInt(result[2], 16) / 255,
    parseInt(result[3], 16) / 255
  ) : new THREE.Vector3(1, 1, 1);
};

// Define the custom shader material
const AsciiEffectMaterial = shaderMaterial(
  {
    u_image: new THREE.Texture(),
    u_fontAtlas: new THREE.Texture(),
    u_resolution: new THREE.Vector2(0, 0),
    u_matrixCharSize: 20.0,
    u_backgroundCharSize: 0.5,
    u_depthIntensity: 1.0,
    u_threshold: 0.5,
    u_symbolBalance: 0.5,
    u_blackPoint: 0.5,
    u_brightness: 1.0,
    u_contrast: 1.0,
    u_transparent: 0.0,
    u_backgroundColor: new THREE.Vector3(0, 0, 0),
    u_backgroundCharColor: new THREE.Vector3(0.2, 0.2, 0.2),
    u_backgroundEnabled: 1.0,
    u_objectColor1: new THREE.Vector3(0.2, 0.2, 0.2),
    u_objectColor2: new THREE.Vector3(0.5, 0.5, 0.5),
    u_objectColor3: new THREE.Vector3(1.0, 1.0, 1.0),
  },
  vertexShader,
  fragmentShader
);

extend({ AsciiEffectMaterial });

const FontAtlas = ({ textureRef }) => {
  const fbo = useFBO(2048, 1024, {
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    format: THREE.RGBAFormat,
  });
  
  const scene = useMemo(() => new THREE.Scene(), []);
  const camera = useMemo(() => new THREE.OrthographicCamera(-1, 1, 0.5, -0.5, 0, 10), []);
  
  // Render the font scene to the FBO
  useFrame(({ gl }) => {
    gl.setRenderTarget(fbo);
    gl.clear();
    gl.render(scene, camera);
    gl.setRenderTarget(null);
    
    // Pass the texture to the parent via ref
    if (textureRef) {
      textureRef.current = fbo.texture;
    }
  });

  // Font URL - using a Google Font that looks like Geist (Inter or Roboto Mono)
  // or trying to link nicely. 
  // Let's use Roboto Mono as a safe fallback that looks technical.
  // The user asked for Geist. I'll try to use a CDN for Geist Mono.
  const fontUrl = "https://cdn.jsdelivr.net/npm/@fontsource/geist-mono@5.0.1/files/geist-mono-latin-400-normal.woff";

  return createPortal(
    <>
      {/* Background - Black */}
      <mesh position={[0, 0, -1]}>
        <planeGeometry args={[2, 1]} />
        <meshBasicMaterial color="black" />
      </mesh>
      
      {/* Character 0 - Left side */}
      <Text
        font={fontUrl}
        fontSize={0.8}
        position={[-0.5, 0, 0]}
        color="white"
        anchorX="center"
        anchorY="middle"
      >
        0
      </Text>
      
      {/* Character 1 - Right side */}
      <Text
        font={fontUrl}
        fontSize={0.8}
        position={[0.5, 0, 0]}
        color="white"
        anchorX="center"
        anchorY="middle"
      >
        1
      </Text>
    </>,
    scene
  );
};

const MainScene = ({ image, controls, shaderResolution, transparent }) => {
  const { gl, size, viewport } = useThree();
  const materialRef = useRef();
  const fontTextureRef = useRef(null);
  const [imgTexture, setImgTexture] = useState(null);

  // Load image texture
  useEffect(() => {
    if (image) {
      const loader = new THREE.TextureLoader();
      loader.load(image.src, (tex) => {
        tex.minFilter = THREE.LinearFilter;
        tex.magFilter = THREE.LinearFilter;
        setImgTexture(tex);
      });
    } else {
      setImgTexture(null);
    }
  }, [image]);

  // Update uniforms
  useFrame(() => {
    if (materialRef.current) {
      const mat = materialRef.current;
      
      // Use shaderResolution instead of screen size to decouple grid from zoom
      mat.u_resolution.set(shaderResolution.x, shaderResolution.y);
      
      if (imgTexture) {
        mat.u_image = imgTexture;
      }
      
      if (fontTextureRef.current) {
        mat.u_fontAtlas = fontTextureRef.current;
      }
      
      // Map controls to uniforms
      mat.u_matrixCharSize = controls.matrixCharSize;
      
      // Background Char Size 1-100 -> 0.1-1.0
      mat.u_backgroundCharSize = controls.backgroundCharSize / 100.0;
      
      // Depth intensity (0-20 -> factor)
      // Keep similar scale to before (0-10 -> 0-10?)
      mat.u_depthIntensity = controls.depthIntensity * 0.5; // Scale down a bit? Or match?
      
      // Threshold 0-100 -> 0.0-1.0
      mat.u_threshold = controls.threshold / 100.0;
      
      // Symbol Balance 0-100 -> 0.0-1.0
      mat.u_symbolBalance = controls.symbolBalance / 100.0;
      
      // Black Point 0-100 -> 0.0-1.0 (cutoff for invisible chars)
      mat.u_blackPoint = controls.blackPoint / 100.0;
      
      mat.u_brightness = controls.brightness;
      mat.u_contrast = controls.contrast;
      
      mat.u_transparent = transparent ? 1.0 : 0.0;

      mat.u_backgroundColor = hexToRgb(controls.backgroundColor);
      mat.u_backgroundCharColor = hexToRgb(controls.backgroundCharColor);
      mat.u_backgroundEnabled = controls.backgroundEnabled ? 1.0 : 0.0;
      mat.u_objectColor1 = hexToRgb(controls.objectColor1);
      mat.u_objectColor2 = hexToRgb(controls.objectColor2);
      mat.u_objectColor3 = hexToRgb(controls.objectColor3);
    }
  });

  return (
    <>
      <FontAtlas textureRef={fontTextureRef} />
      <mesh>
        <planeGeometry args={[2, 2]} />
        <asciiEffectMaterial ref={materialRef} transparent />
      </mesh>
    </>
  );
};

const WebGLCanvas = forwardRef(({ image, controls, zoom = 1, onZoomChange, transparent = false }, ref) => {
  const scrollContainerRef = useRef(null);

  useImperativeHandle(ref, () => ({
    saveImage: () => {
      if (scrollContainerRef.current) {
        const canvas = scrollContainerRef.current.querySelector('canvas');
        if (canvas) {
          const link = document.createElement('a');
          link.download = 'ascii-depth-export.png';
          link.href = canvas.toDataURL('image/png');
          link.click();
        }
      }
    },
    copyImage: async () => {
      if (scrollContainerRef.current) {
        const canvas = scrollContainerRef.current.querySelector('canvas');
        if (canvas) {
          try {
            const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
            await navigator.clipboard.write([
              new ClipboardItem({ 'image/png': blob })
            ]);
            alert('Image copied to clipboard!');
          } catch (err) {
            console.error('Failed to copy image: ', err);
            alert('Failed to copy image to clipboard.');
          }
        }
      }
    }
  }));
  
  // Handle wheel zoom
  const handleWheel = (e) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      const delta = e.deltaY > 0 ? -0.1 : 0.1;
      if (onZoomChange) {
        onZoomChange(zoom + delta);
      }
    }
  };

  // Calculate display dimensions
  const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
  
  // Base size at 100% zoom: image pixels / devicePixelRatio
  // This gives 1:1 physical pixel mapping
  const baseWidth = image ? image.width / dpr : 400;
  const baseHeight = image ? image.height / dpr : 400;
  
  // Apply zoom
  const displayWidth = baseWidth * zoom;
  const displayHeight = baseHeight * zoom;
  
  // Calculate resolution for shader: we want pixels of the image, not screen pixels
  // This keeps the matrix grid size constant relative to the image content
  // regardless of zoom level.
  const shaderResolution = useMemo(() => {
    const width = image ? image.width : 400;
    const height = image ? image.height : 400;
    return new THREE.Vector2(width, height);
  }, [image]);

  // CSS aspect ratio for the wrapper (ensures correct proportions)
  const aspectRatio = image ? `${image.width} / ${image.height}` : '1 / 1';

  return (
    <div 
      ref={scrollContainerRef}
      className="webgl-scroll-container"
      onWheel={handleWheel}
    >
      {/* Main Canvas */}
      <div 
        className="webgl-canvas-wrapper"
        style={{
          width: `${displayWidth}px`,
          height: `${displayHeight}px`,
          aspectRatio: aspectRatio,
        }}
      >
        <Canvas 
          gl={{ 
            antialias: true, 
            alpha: true,
            preserveDrawingBuffer: true,
            pixelRatio: dpr 
          }}
          orthographic
          camera={{ zoom: 1, position: [0, 0, 1] }}
        >
          <MainScene 
            image={image} 
            controls={controls} 
            shaderResolution={shaderResolution} 
            transparent={transparent}
          />
        </Canvas>
      </div>
    </div>
  );
});

export default WebGLCanvas;