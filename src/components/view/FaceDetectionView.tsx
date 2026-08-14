import React, { useRef, useCallback, useState, useEffect } from "react";
import {
  camera,
  faceDetectionAdapter,
  loadFaceDetectorModels,
} from "@biopassid/face-sdk";
import { useNavigate } from "react-router-dom";

// Types for the SDK (you may need to adjust these based on actual SDK types)
interface CameraSDK {
  takePicture: (config: TakePictureConfig) => Promise<CaptureResponse>;
}

interface TakePictureConfig {
  element: HTMLDivElement | null;
  faceDetectionAdapter: typeof faceDetectionAdapter;
  i18n: Record<string, string>;
  options: {
    mask: {
      enabled: boolean;
      type: string;
      backgroundColor: string;
      backgroundOpacity: number;
      frameColor: string;
      frameThickness: number;
    };
    faceDetection: {
      enabled: boolean;
      autoCapture: boolean;
      timeToCapture: number;
      timeToCaptureFeedbackColor: string;
      multipleFacesEnabled: boolean;
      scoreThreshold: number;
    };
    width: string;
    height: string;
    modelsDirectory: string;
    cameraPresets: {
      aspectRatio: number;
      preferredResolution: number;
      deviceId: string | null;
      facingMode: string;
    };
    formatImage: string;
  };
}

interface CaptureResponse {
  base64: string;
  // Add other response properties as needed
}

// Detection utility types
interface DetectionMetrics {
  eyeBrightness: number;
  eyeVariance: number;
  eyeEdges: number;
  foreheadBrightness: number;
  reflectionSpots: number;
}

interface SunglassesDetectionResult {
  isSunglasses: boolean;
  isTransparent: boolean;
  metrics: DetectionMetrics | null;
}

interface CapDetectionMetrics {
  edges: number;
  topBrightness: number;
  faceBrightness: number;
}

interface CapDetectionResult {
  isCap: boolean;
  metrics: CapDetectionMetrics | null;
}

interface LightingCheckResult {
  isLowLight: boolean;
  isTooBright: boolean;
  avgBrightness: number;
  darkPercentage: number;
  brightPercentage: number;
}

// Enhanced detection utilities with better sunglasses detection
const DetectionUtils = {
  // Helper to convert base64 to ImageData
  async base64ToImageData(base64: string): Promise<ImageData> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Could not get canvas context"));
          return;
        }
        ctx.drawImage(img, 0, 0);
        resolve(ctx.getImageData(0, 0, img.width, img.height));
      };
      img.onerror = reject;
      img.src = base64;
    });
  },

  // Calculate brightness of a region
  calculateRegionBrightness(
    imageData: ImageData,
    x: number,
    y: number,
    width: number,
    height: number,
  ): number {
    let totalBrightness = 0;
    let pixelCount = 0;

    for (let j = y; j < y + height && j < imageData.height; j++) {
      for (let i = x; i < x + width && i < imageData.width; i++) {
        const idx = (j * imageData.width + i) * 4;
        const r = imageData.data[idx];
        const g = imageData.data[idx + 1];
        const b = imageData.data[idx + 2];

        // Use luminance formula for better brightness perception
        const brightness = 0.299 * r + 0.587 * g + 0.114 * b;
        totalBrightness += brightness;
        pixelCount++;
      }
    }

    return pixelCount > 0 ? totalBrightness / pixelCount : 0;
  },

  // Calculate brightness variance in a region (for texture detection)
  calculateRegionVariance(
    imageData: ImageData,
    x: number,
    y: number,
    width: number,
    height: number,
  ): number {
    const values: number[] = [];

    for (let j = y; j < y + height && j < imageData.height; j++) {
      for (let i = x; i < x + width && i < imageData.width; i++) {
        const idx = (j * imageData.width + i) * 4;
        const r = imageData.data[idx];
        const g = imageData.data[idx + 1];
        const b = imageData.data[idx + 2];
        const brightness = 0.299 * r + 0.587 * g + 0.114 * b;
        values.push(brightness);
      }
    }

    if (values.length === 0) return 0;

    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    const variance =
      values.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / values.length;

    return variance;
  },

  // Detect edges in a region using Sobel operator approximation
  detectEdges(
    imageData: ImageData,
    x: number,
    y: number,
    width: number,
    height: number,
  ): number {
    let edgeStrength = 0;
    let pixelCount = 0;

    // Simplified edge detection (can be enhanced with actual Sobel)
    for (let j = y + 1; j < y + height - 1 && j < imageData.height - 1; j++) {
      for (let i = x + 1; i < x + width - 1 && i < imageData.width - 1; i++) {
        // Check horizontal gradient
        const leftIdx = (j * imageData.width + (i - 1)) * 4;
        const left =
          0.299 * imageData.data[leftIdx] +
          0.587 * imageData.data[leftIdx + 1] +
          0.114 * imageData.data[leftIdx + 2];

        const rightIdx = (j * imageData.width + (i + 1)) * 4;
        const right =
          0.299 * imageData.data[rightIdx] +
          0.587 * imageData.data[rightIdx + 1] +
          0.114 * imageData.data[rightIdx + 2];

        const horizontalGradient = Math.abs(right - left);

        // Check vertical gradient
        const topIdx = ((j - 1) * imageData.width + i) * 4;
        const top =
          0.299 * imageData.data[topIdx] +
          0.587 * imageData.data[topIdx + 1] +
          0.114 * imageData.data[topIdx + 2];

        const bottomIdx = ((j + 1) * imageData.width + i) * 4;
        const bottom =
          0.299 * imageData.data[bottomIdx] +
          0.587 * imageData.data[bottomIdx + 1] +
          0.114 * imageData.data[bottomIdx + 2];

        const verticalGradient = Math.abs(bottom - top);

        edgeStrength += Math.sqrt(
          horizontalGradient * horizontalGradient +
            verticalGradient * verticalGradient,
        );
        pixelCount++;
      }
    }

    return pixelCount > 0 ? edgeStrength / pixelCount : 0;
  },

  // Main function to detect sunglasses
  async detectSunglasses(
    imageData: string,
  ): Promise<SunglassesDetectionResult> {
    try {
      const imgData = await this.base64ToImageData(imageData);

      // Define face regions (approximate based on typical face proportions)
      const faceWidth = imgData.width * 0.6; // Face is roughly 60% of image width
      const faceHeight = imgData.height * 0.8; // Face is roughly 80% of image height
      const faceX = (imgData.width - faceWidth) / 2;
      const faceY = imgData.height * 0.1; // Start from 10% down (ignore top part)

      // Eye region (approximately 20-40% down the face)
      const eyeRegionY = faceY + faceHeight * 0.2;
      const eyeRegionHeight = faceHeight * 0.2;
      const eyeRegionWidth = faceWidth * 0.8;
      const eyeRegionX = faceX + (faceWidth - eyeRegionWidth) / 2;

      // Check multiple metrics for sunglasses detection

      // 1. Check brightness in eye region (sunglasses are dark)
      const eyeBrightness = this.calculateRegionBrightness(
        imgData,
        Math.floor(eyeRegionX),
        Math.floor(eyeRegionY),
        Math.floor(eyeRegionWidth),
        Math.floor(eyeRegionHeight),
      );

      // 2. Check brightness variance (sunglasses have low variance due to uniform dark surface)
      const eyeVariance = this.calculateRegionVariance(
        imgData,
        Math.floor(eyeRegionX),
        Math.floor(eyeRegionY),
        Math.floor(eyeRegionWidth),
        Math.floor(eyeRegionHeight),
      );

      // 3. Check for edges (sunglasses have fewer edges due to smooth surface)
      const eyeEdges = this.detectEdges(
        imgData,
        Math.floor(eyeRegionX),
        Math.floor(eyeRegionY),
        Math.floor(eyeRegionWidth),
        Math.floor(eyeRegionHeight),
      );

      // 4. Compare with forehead region (control region)
      const foreheadY = faceY;
      const foreheadHeight = faceHeight * 0.15;
      const foreheadBrightness = this.calculateRegionBrightness(
        imgData,
        Math.floor(faceX),
        Math.floor(foreheadY),
        Math.floor(faceWidth),
        Math.floor(foreheadHeight),
      );

      // 5. Check for reflection spots (typical in glasses)
      const reflectionSpots = this.detectReflectionSpots(
        imgData,
        Math.floor(eyeRegionX),
        Math.floor(eyeRegionY),
        Math.floor(eyeRegionWidth),
        Math.floor(eyeRegionHeight),
      );

      // Decision logic for sunglasses detection
      const isDarkEyeRegion = eyeBrightness < 80; // Very dark
      const isMuchDarkerThanForehead = foreheadBrightness - eyeBrightness > 50;
      const isLowTexture = eyeVariance < 500; // Low variance indicates uniform surface
      const hasGlassReflections = reflectionSpots > 8; // Many bright spots indicate glass

      // Check for transparent glasses (allowed)
      const isTransparent =
        !isDarkEyeRegion &&
        eyeVariance > 300 &&
        hasGlassReflections &&
        foreheadBrightness - eyeBrightness < 30;

      // Check for sunglasses (not allowed)
      const isSunglasses =
        (isDarkEyeRegion || isMuchDarkerThanForehead) && isLowTexture;

      return {
        isSunglasses,
        isTransparent,
        metrics: {
          eyeBrightness,
          eyeVariance,
          eyeEdges,
          foreheadBrightness,
          reflectionSpots,
        },
      };
    } catch (error) {
      console.error("Error detecting sunglasses:", error);
      return { isSunglasses: false, isTransparent: false, metrics: null };
    }
  },

  // Detect bright reflection spots (typical in glasses)
  detectReflectionSpots(
    imageData: ImageData,
    x: number,
    y: number,
    width: number,
    height: number,
  ): number {
    let reflectionCount = 0;
    const threshold = 200; // Brightness threshold for reflections

    for (let j = y; j < y + height && j < imageData.height; j++) {
      for (let i = x; i < x + width && i < imageData.width; i++) {
        const idx = (j * imageData.width + i) * 4;
        const r = imageData.data[idx];
        const g = imageData.data[idx + 1];
        const b = imageData.data[idx + 2];

        const brightness = 0.299 * r + 0.587 * g + 0.114 * b;

        // Check for very bright pixels (potential reflections)
        if (brightness > threshold) {
          // Check if it's an isolated bright spot (not part of skin)
          const isIsolated = this.checkIsolatedBrightSpot(imageData, i, j);
          if (isIsolated) {
            reflectionCount++;
          }
        }
      }
    }

    return reflectionCount;
  },

  // Check if a bright pixel is isolated (surrounded by darker pixels)
  checkIsolatedBrightSpot(imageData: ImageData, x: number, y: number): boolean {
    let darkNeighbors = 0;
    let totalNeighbors = 0;

    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx === 0 && dy === 0) continue;

        const nx = x + dx;
        const ny = y + dy;

        if (
          nx >= 0 &&
          nx < imageData.width &&
          ny >= 0 &&
          ny < imageData.height
        ) {
          const idx = (ny * imageData.width + nx) * 4;
          const brightness =
            0.299 * imageData.data[idx] +
            0.587 * imageData.data[idx + 1] +
            0.114 * imageData.data[idx + 2];

          if (brightness < 150) {
            darkNeighbors++;
          }
          totalNeighbors++;
        }
      }
    }

    return totalNeighbors > 0 && darkNeighbors / totalNeighbors > 0.6;
  },

  // Detect cap/hat
  async detectCap(imageData: string): Promise<CapDetectionResult> {
    try {
      const imgData = await this.base64ToImageData(imageData);

      // Analyze top region of image (potential cap area)
      const topRegionHeight = imgData.height * 0.2;
      const topRegionWidth = imgData.width;

      // Check for horizontal lines (cap brim)
      const edges = this.detectEdges(
        imgData,
        0,
        0,
        topRegionWidth,
        topRegionHeight,
      );

      // Check for dark region at top (typical of caps)
      const topBrightness = this.calculateRegionBrightness(
        imgData,
        0,
        0,
        topRegionWidth,
        topRegionHeight,
      );

      // Compare with face region brightness
      const faceRegionY = imgData.height * 0.2;
      const faceRegionHeight = imgData.height * 0.4;
      const faceBrightness = this.calculateRegionBrightness(
        imgData,
        0,
        faceRegionY,
        imgData.width,
        faceRegionHeight,
      );

      const isCap = edges > 25 && topBrightness < faceBrightness - 30;

      return {
        isCap,
        metrics: {
          edges,
          topBrightness,
          faceBrightness,
        },
      };
    } catch (error) {
      console.error("Error detecting cap:", error);
      return { isCap: false, metrics: null };
    }
  },

  // Check lighting conditions
  async checkLighting(imageData: string): Promise<LightingCheckResult> {
    try {
      const imgData = await this.base64ToImageData(imageData);

      let totalBrightness = 0;
      let darkPixels = 0;
      let brightPixels = 0;
      const totalPixels = imgData.width * imgData.height;

      for (let i = 0; i < imgData.data.length; i += 4) {
        const r = imgData.data[i];
        const g = imgData.data[i + 1];
        const b = imgData.data[i + 2];

        const brightness = 0.299 * r + 0.587 * g + 0.114 * b;
        totalBrightness += brightness;

        if (brightness < 40) darkPixels++;
        if (brightness > 220) brightPixels++;
      }

      const avgBrightness = totalBrightness / totalPixels;
      const darkPercentage = (darkPixels / totalPixels) * 100;
      const brightPercentage = (brightPixels / totalPixels) * 100;

      const isLowLight = avgBrightness < 60 || darkPercentage > 30;
      const isTooBright = avgBrightness > 200 || brightPercentage > 20;

      return {
        isLowLight,
        isTooBright,
        avgBrightness,
        darkPercentage,
        brightPercentage,
      };
    } catch (error) {
      console.error("Error checking lighting:", error);
      return {
        isLowLight: false,
        isTooBright: false,
        avgBrightness: 0,
        darkPercentage: 0,
        brightPercentage: 0,
      };
    }
  },
};

const FaceDetectionView: React.FC = () => {
  const cameraRef = useRef<HTMLDivElement>(null);
  const sdkRef = useRef<CameraSDK | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isCapturing, setIsCapturing] = useState<boolean>(false);
  const [detectionError, setDetectionError] = useState<string | null>(null);
  const [lightingWarning, setLightingWarning] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const navigate = useNavigate();

  useEffect(() => {
    sdkRef.current = camera() as unknown as CameraSDK;
    loadFaceDetectorModels().catch(console.error);
  }, []);

  const handleTakePicture = useCallback(async () => {
    if (!sdkRef.current?.takePicture || !cameraRef.current) return;

    setIsCapturing(true);
    setCapturedImage(null);
    setDetectionError(null);
    setLightingWarning(null);

    try {
      const resp = await sdkRef.current.takePicture({
        element: cameraRef.current,
        faceDetectionAdapter: faceDetectionAdapter,
        i18n: {
          noFacesDetected: "No face detected",
          multipleFacesDetected: "Multiple faces detected",
          moveFaceLeft: "Move face left",
          moveFaceRight: "Move face right",
          moveFaceUp: "Move face up",
          moveFaceDown: "Move face down",
          moveFaceBack: "Move face back",
          moveFaceCloser: "Move face closer",
          keepStill: "Keep face still",
        },
        options: {
          mask: {
            enabled: true,
            type: "face",
            backgroundColor: "black",
            backgroundOpacity: 0.6,
            frameColor: "white",
            frameThickness: 2,
          },
          faceDetection: {
            enabled: true,
            autoCapture: true,
            timeToCapture: 3000,
            timeToCaptureFeedbackColor: "#34C759",
            multipleFacesEnabled: false,
            scoreThreshold: 0.7,
          },
          width: "100%",
          height: "100%",
          modelsDirectory: "/models",
          cameraPresets: {
            aspectRatio: 16 / 9,
            preferredResolution: 720,
            deviceId: null,
            facingMode: "user",
          },
          formatImage: "image/jpeg",
        },
      });

      if (resp && resp.base64) {
        setIsAnalyzing(true);

        // Perform all checks
        const [sunglassesCheck, capCheck, lightingCheck] = await Promise.all([
          DetectionUtils.detectSunglasses(resp.base64),
          DetectionUtils.detectCap(resp.base64),
          DetectionUtils.checkLighting(resp.base64),
        ]);

        // Check lighting first
        if (lightingCheck.isLowLight) {
          setLightingWarning(
            `Lighting is too low (${Math.round(lightingCheck.avgBrightness)}/255). ` +
              `Please move to a well-lit area.`,
          );
          return;
        }

        if (lightingCheck.isTooBright) {
          setLightingWarning(
            `Lighting is too bright (${Math.round(lightingCheck.avgBrightness)}/255). ` +
              `Please reduce glare or move to a shaded area.`,
          );
          return;
        }

        // Check for sunglasses (not allowed)
        if (sunglassesCheck.isSunglasses && sunglassesCheck.metrics) {
          setDetectionError(
            `Please remove sunglasses. ` +
              `(Eye region too dark: ${Math.round(sunglassesCheck.metrics.eyeBrightness)}/255)`,
          );
          return;
        }

        // Check for cap (not allowed)
        if (capCheck.isCap && capCheck.metrics) {
          setDetectionError(
            `Please remove cap/hat. ` +
              `(Top region too dark: ${Math.round(capCheck.metrics.topBrightness)}/255)`,
          );
          return;
        }

        // If all checks pass, accept the image
        setCapturedImage(resp.base64);
      }
    } catch (error) {
      console.error("Face capture failed:", error);
      setDetectionError(
        "Capture failed: " +
          (error instanceof Error ? error.message : String(error)),
      );
    } finally {
      setIsAnalyzing(false);
      setIsCapturing(false);
    }
  }, []);

  const handleRetake = useCallback(() => {
    setCapturedImage(null);
    setDetectionError(null);
    setLightingWarning(null);
    handleTakePicture();
  }, [handleTakePicture]);

  const handleConfirm = useCallback(() => {
    navigate("/stepper/success");
    // Add your upload logic here
  }, [navigate]);

  const handleCancel = useCallback(() => {
    setCapturedImage(null);
    setDetectionError(null);
    setLightingWarning(null);
  }, []);

  return (
    <div
      className="face-capture min-h-[calc(100dvh-72px)] w-full py-2 sm:py-4 md:min-h-0"
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily:
          "'SF Pro Display', -apple-system, BlinkMacSystemFont, sans-serif",
        overflow: "auto",
      }}
    >
      <div
        className="h-[calc(100dvh-92px)] min-h-[500px] w-full max-w-[500px] rounded-2xl p-3 sm:h-[calc(100dvh-110px)] sm:rounded-[32px] sm:p-6 md:h-[85vh] md:max-h-[800px]"
        style={{
          display: "flex",
          flexDirection: "column",
          background: "rgba(255, 255, 255, 0.1)",
          backdropFilter: "blur(10px)",
        }}
      >
        {/* Camera/Preview Container */}
        <div
          style={{
            flex: 1,
            minHeight: 0,
            width: "100%",
            borderRadius: "24px",
            overflow: "hidden",
            background: "linear-gradient(145deg, #1a1a2e 0%, #16213e 100%)",
            position: "relative",
            boxShadow: "inset 0 2px 4px rgba(0,0,0,0.3)",
          }}
        >
          {/* Camera View */}
          <div
            ref={cameraRef}
            style={{
              width: "100%",
              height: "100%",
              display: capturedImage ? "none" : "block",
              background: "#000",
            }}
          />

          {/* Image Preview */}
          {capturedImage && (
            <div
              style={{
                width: "100%",
                height: "100%",
                position: "relative",
              }}
            >
              <img
                src={capturedImage}
                alt="Captured face"
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  top: "16px",
                  right: "16px",
                  background: "rgba(52, 199, 89, 0.9)",
                  color: "white",
                  padding: "8px 16px",
                  borderRadius: "30px",
                  fontSize: "14px",
                  fontWeight: "600",
                  backdropFilter: "blur(4px)",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
                }}
              >
                ✓ Face Captured
              </div>
            </div>
          )}

          {/* Guidelines Overlay */}
          {!capturedImage && !isCapturing && (
            <div
              style={{
                position: "absolute",
                top: "20px",
                left: "20px",
                right: "20px",
                background: "rgba(0, 0, 0, 0.7)",
                color: "white",
                padding: "12px",
                borderRadius: "12px",
                fontSize: "12px",
                backdropFilter: "blur(4px)",
                border: "1px solid rgba(255,255,255,0.2)",
                zIndex: 5,
              }}
            >
              <div style={{ fontWeight: "600", marginBottom: "8px" }}>
                📋 Requirements:
              </div>
              <ul style={{ margin: 0, paddingLeft: "20px" }}>
                <li>✓ No sunglasses allowed</li>
                <li>✓ No caps/hats allowed</li>
                <li>✓ Good lighting required</li>
                <li>✓ Transparent glasses OK</li>
              </ul>
            </div>
          )}

          {/* Error/Warning Messages */}
          {(detectionError || lightingWarning || isAnalyzing) && (
            <div
              style={{
                position: "absolute",
                bottom: "20px",
                left: "20px",
                right: "20px",
                background: isAnalyzing
                  ? "rgba(0, 122, 255, 0.95)"
                  : detectionError
                    ? "rgba(255, 59, 48, 0.95)"
                    : "rgba(255, 149, 0, 0.95)",
                color: "white",
                padding: "16px",
                borderRadius: "16px",
                fontSize: "14px",
                fontWeight: "500",
                backdropFilter: "blur(8px)",
                boxShadow: "0 8px 20px rgba(0,0,0,0.3)",
                border: "1px solid rgba(255,255,255,0.2)",
                zIndex: 10,
              }}
            >
              <div
                style={{ display: "flex", alignItems: "center", gap: "8px" }}
              >
                <span style={{ fontSize: "20px" }}>
                  {isAnalyzing ? "🔍" : detectionError ? "⚠️" : "💡"}
                </span>
                <span>
                  {isAnalyzing
                    ? "Analyzing image for compliance..."
                    : detectionError || lightingWarning}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div
          style={{
            marginTop: "20px",
            flexShrink: 0,
          }}
        >
          {!capturedImage ? (
            <button
              onClick={handleTakePicture}
              disabled={isCapturing || isAnalyzing}
              style={{
                width: "100%",
                background:
                  isCapturing || isAnalyzing
                    ? "linear-gradient(135deg, #a8a8a8 0%, #8a8a8a 100%)"
                    : "linear-gradient(135deg, #00d2ff 0%, #3a7bd5 100%)",
                color: "white",
                border: "none",
                borderRadius: "20px",
                padding: "18px 32px",
                fontSize: "18px",
                fontWeight: "600",
                cursor: isCapturing || isAnalyzing ? "not-allowed" : "pointer",
                boxShadow:
                  isCapturing || isAnalyzing
                    ? "none"
                    : "0 8px 20px rgba(0, 210, 255, 0.4)",
                transition: "all 0.3s ease",
                position: "relative",
                overflow: "hidden",
                letterSpacing: "0.5px",
              }}
            >
              {isCapturing ? (
                <span
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "8px",
                  }}
                >
                  <span
                    style={{
                      width: "20px",
                      height: "20px",
                      border: "3px solid rgba(255,255,255,0.3)",
                      borderTopColor: "white",
                      borderRadius: "50%",
                      animation: "spin 1s linear infinite",
                    }}
                  />
                  Capturing...
                </span>
              ) : isAnalyzing ? (
                <span
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "8px",
                  }}
                >
                  <span
                    style={{
                      width: "20px",
                      height: "20px",
                      border: "3px solid rgba(255,255,255,0.3)",
                      borderTopColor: "white",
                      borderRadius: "50%",
                      animation: "spin 1s linear infinite",
                    }}
                  />
                  Analyzing...
                </span>
              ) : (
                "Start Face Capture"
              )}
            </button>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr 1fr",
                gap: "10px",
              }}
            >
              <button
                onClick={handleCancel}
                style={{
                  background:
                    "linear-gradient(135deg, #ff6b6b 0%, #ee5253 100%)",
                  color: "white",
                  border: "none",
                  borderRadius: "16px",
                  padding: "14px 8px",
                  fontSize: "14px",
                  fontWeight: "600",
                  cursor: "pointer",
                  boxShadow: "0 4px 12px rgba(238, 82, 83, 0.3)",
                  transition: "all 0.3s ease",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "4px",
                }}
              >
                <span style={{ fontSize: "20px" }}>✕</span>
                Cancel
              </button>
              <button
                onClick={handleRetake}
                style={{
                  background:
                    "linear-gradient(135deg, #feca57 0%, #ff9f43 100%)",
                  color: "white",
                  border: "none",
                  borderRadius: "16px",
                  padding: "14px 8px",
                  fontSize: "14px",
                  fontWeight: "600",
                  cursor: "pointer",
                  boxShadow: "0 4px 12px rgba(255, 159, 67, 0.3)",
                  transition: "all 0.3s ease",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "4px",
                }}
              >
                <span style={{ fontSize: "20px" }}>↻</span>
                Retake
              </button>
              <button
                onClick={handleConfirm}
                style={{
                  background:
                    "linear-gradient(135deg, #6ab04c 0%, #44bd32 100%)",
                  color: "white",
                  border: "none",
                  borderRadius: "16px",
                  padding: "14px 8px",
                  fontSize: "14px",
                  fontWeight: "600",
                  cursor: "pointer",
                  boxShadow: "0 4px 12px rgba(68, 189, 50, 0.3)",
                  transition: "all 0.3s ease",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "4px",
                }}
              >
                <span style={{ fontSize: "20px" }}>✓</span>
                Confirm
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Global styles for animations */}
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        
        .face-capture button:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 12px 24px rgba(0,0,0,0.3) !important;
        }
        
        .face-capture button:active:not(:disabled) {
          transform: translateY(0);
        }
        
        .face-capture button:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }
      `}</style>
    </div>
  );
};

export default FaceDetectionView;
