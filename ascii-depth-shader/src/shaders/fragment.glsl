precision mediump float;

varying vec2 v_texCoord;

uniform sampler2D u_image;
uniform sampler2D u_fontAtlas;

uniform vec2 u_resolution;

// Controls
uniform float u_matrixCharSize;
uniform float u_backgroundCharSize;
uniform float u_depthIntensity;
uniform float u_threshold;
uniform float u_symbolBalance;
uniform float u_blackPoint;
uniform float u_brightness;
uniform float u_contrast;
uniform float u_transparent;

uniform vec3 u_backgroundColor;
uniform vec3 u_backgroundCharColor;
uniform float u_backgroundEnabled;
uniform vec3 u_objectColor1;
uniform vec3 u_objectColor2;
uniform vec3 u_objectColor3;

// Hash function without sine (more stable)
float random(vec2 p) {
	vec3 p3  = fract(vec3(p.xyx) * .1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
}

// Get depth and alpha from texture
// Returns vec2(depth, alpha)
vec2 getDepthAndAlpha(vec2 uv) {
    vec4 color = texture2D(u_image, uv);
    
    // Apply Contrast and Brightness to RGB
    color.rgb = (color.rgb - 0.5) * u_contrast + 0.5;
    color.rgb *= u_brightness;
    
    // Clamp to valid range
    color.rgb = clamp(color.rgb, 0.0, 1.0);

    // Use luminance for depth instead of just Red channel
    float luminance = dot(color.rgb, vec3(0.299, 0.587, 0.114));
    return vec2(luminance, color.a);
}

// Sample character from atlas with scaling
float sampleCharacter(vec2 cellUV, float charIndex, float scale) {
    // If scale is too small, character is invisible
    if (scale < 0.01) return 0.0;

    // Center the UV
    vec2 centeredUV = cellUV - 0.5;
    
    // Apply scale (smaller scale = smaller character, centered)
    // Clamp scale to reasonable range to avoid division issues (handled by early return above)
    scale = max(scale, 0.01);
    centeredUV /= scale;
    
    // Map back to 0..1
    vec2 scaledUV = centeredUV + 0.5;
    
    // If outside the character bounds, return 0 (transparent)
    float edgeSoftness = 0.02 / scale;
    float mask = smoothstep(0.0 - edgeSoftness, 0.0 + edgeSoftness, scaledUV.x) 
               * smoothstep(1.0 + edgeSoftness, 1.0 - edgeSoftness, scaledUV.x)
               * smoothstep(0.0 - edgeSoftness, 0.0 + edgeSoftness, scaledUV.y) 
               * smoothstep(1.0 + edgeSoftness, 1.0 - edgeSoftness, scaledUV.y);
    
    scaledUV = clamp(scaledUV, 0.0, 1.0);
    
    // Sample atlas: "0" at x=0..0.5, "1" at x=0.5..1.0
    vec2 fontUV = scaledUV;
    fontUV.x = (fontUV.x * 0.5) + (charIndex * 0.5);
    
    vec4 charColor = texture2D(u_fontAtlas, fontUV);
    
    return charColor.r * mask;
}

void main() {
    float aspect = u_resolution.x / u_resolution.y;

    // --- Matrix Grid ---
    float charSize = max(u_matrixCharSize, 1.0);
    // Background char size used ONLY for matrix holes (background)
    float bgCharScale = max(u_backgroundCharSize, 0.1);
    
    vec2 p = v_texCoord;
    p.x *= aspect;
    
    // Cell size is determined solely by u_matrixCharSize
    float cellSize = charSize;
    vec2 gridIndex = floor(p * u_resolution.y / cellSize);
    vec2 cellUV = fract(p * u_resolution.y / cellSize);
    
    // Apply Random Position Jitter
    // Only apply if it's NOT an object (so background jitters?)
    // Wait, requirement is "only for the object: add a backlash... Backlash should not affect the matrix"
    // The previous implementation was inside the Object block, which is correct.
    // This global block here affects everything, including background.
    // Let's remove this global block and rely on the local object jitter.
    
    /* REMOVED GLOBAL JITTER BLOCK
    if (u_randomness > 0.0) {
        vec2 jitter = (vec2(random(gridIndex), random(gridIndex + 1.23)) - 0.5);
        cellUV -= jitter * u_randomness * 1.5;
    }
    */

    // Sample texture at cell center
    vec2 cellCenterUV = (gridIndex + 0.5) * cellSize / u_resolution.y;
    cellCenterUV.x /= aspect;
    cellCenterUV = clamp(cellCenterUV, 0.0, 1.0);
    
    vec2 cellDepthAlpha = getDepthAndAlpha(cellCenterUV);
    float cellDepth = cellDepthAlpha.x;
    float cellAlpha = cellDepthAlpha.y;
    
    vec3 finalColor = u_backgroundColor;
    float charMask = 0.0;
    vec3 charColor = u_objectColor1; // Default to deepest color
    
    // Decide between Background and Object
    // We use alpha threshold 0.1 to detect object presence
    if (cellAlpha < 0.1) {
        // --- Background ---
        if (u_backgroundEnabled < 0.5) {
            // Background is disabled: Transparency
            charMask = 0.0;
            // Force alpha to 0 in composite step by handling it here or later
            // We can just return transparent immediately for this pixel
            gl_FragColor = vec4(0.0, 0.0, 0.0, 0.0);
            return;
        }
        
        // Character '0'
        charMask = sampleCharacter(cellUV, 0.0, bgCharScale);
        charColor = u_backgroundCharColor;
    } else {
        // --- Object ---
        // Check threshold
        if (cellDepth < u_threshold) {
             // Below threshold -> No characters (void)
             charMask = 0.0;
             // charColor doesn't matter
        } else {
             // Above threshold -> Object
             // Character '1'
             // Scale based on depth and intensity
             // Intensity (0..10 roughly)
             // Map depth (threshold..1.0) to scale (0.2..1.0)
             
             // Normalize depth above threshold
             float normalizedDepth = (cellDepth - u_threshold) / (1.0 - u_threshold + 0.001);
             normalizedDepth = clamp(normalizedDepth, 0.0, 1.0);
             
             // Black Point: determines the cutoff below which characters become invisible
             // u_blackPoint 0.0 -> all depths show chars
             // u_blackPoint 1.0 -> only brightest show chars
             float adjustedDepth = (normalizedDepth - u_blackPoint) / (1.0 - u_blackPoint + 0.001);
             adjustedDepth = clamp(adjustedDepth, 0.0, 1.0);
             
             if (normalizedDepth < u_blackPoint) {
                 charMask = 0.0;
             } else {
                 // Scale based on adjusted depth and intensity
                 // Independent scale logic for object
                 float scale = adjustedDepth * u_depthIntensity;
                 
                 // Clamp max size to 1.0 (standard full cell size)
                 scale = clamp(scale, 0.0, 1.0);
                 
                 // Symbol Balance Selection (Depth Based)
                 float charChoice = (normalizedDepth > u_symbolBalance) ? 1.0 : 0.0;
                 
                 charMask = sampleCharacter(cellUV, charChoice, scale);
             }
             
             // 3-Color Gradient based on normalized depth
             // normalizedDepth 0.0 -> Color1 (Deep)
             // normalizedDepth 0.5 -> Color2 (Mid)
             // normalizedDepth 1.0 -> Color3 (Shallow)
             
             if (normalizedDepth < 0.5) {
                 float t = normalizedDepth * 2.0;
                 charColor = mix(u_objectColor1, u_objectColor2, t);
             } else {
                 float t = (normalizedDepth - 0.5) * 2.0;
                 charColor = mix(u_objectColor2, u_objectColor3, t);
             }
        }
    }
    
    // Composite
    if (u_transparent > 0.5) {
        // Transparent background mode
        // Output character color with alpha = charMask
        // This ensures background characters are visible (charMask > 0)
        // and empty areas are transparent (charMask == 0)
        finalColor = charColor;
        gl_FragColor = vec4(finalColor, charMask);
    } else {
        // Standard mode
        // Mix background color and character color
        finalColor = mix(u_backgroundColor, charColor, charMask);
        gl_FragColor = vec4(finalColor, 1.0);
    }
}