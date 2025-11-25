import React, { useEffect, useRef, useState } from 'react';
// @ts-ignore
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';

interface HandControllerProps {
  onGestureUpdate: (gestureData: { rotationDelta: {x: number, y: number}, scaleDelta: number, mode: 'IDLE' | 'ROTATE' | 'ZOOM' }) => void;
  language: 'en' | 'zh';
}

const HandController: React.FC<HandControllerProps> = ({ onGestureUpdate, language }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Refs for tracking movement logic
  const landmarkerRef = useRef<any>(null);
  const rafRef = useRef<number | null>(null);
  
  // State for gesture calculation
  const lastOneHandPos = useRef<{x: number, y: number} | null>(null);
  const lastTwoHandDist = useRef<number | null>(null);

  useEffect(() => {
    let mounted = true;

    const init = async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm"
        );
        
        if (!mounted) return;

        const landmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`,
            delegate: "GPU"
          },
          runningMode: "VIDEO",
          numHands: 2, // Enable 2 hands
          minHandDetectionConfidence: 0.5,
          minHandPresenceConfidence: 0.5,
          minTrackingConfidence: 0.5
        });

        if (!mounted) return;
        landmarkerRef.current = landmarker;

        // Start Camera
        const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { 
                width: 640, // Lower res for performance is fine for gesture
                height: 480, 
                facingMode: "user" 
            } 
        });
        
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.addEventListener('loadeddata', predictWebcam);
        }
        setLoading(false);

      } catch (err) {
        console.error("Failed to init hand tracking", err);
        setError("GESTURE INIT FAILED");
        setLoading(false);
      }
    };

    init();

    return () => {
      mounted = false;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (videoRef.current && videoRef.current.srcObject) {
        (videoRef.current.srcObject as MediaStream).getTracks().forEach(t => t.stop());
      }
      if (landmarkerRef.current) landmarkerRef.current.close();
    };
  }, []);

  const predictWebcam = () => {
    if (!videoRef.current || !canvasRef.current || !landmarkerRef.current) return;
    
    const startTimeMs = performance.now();
    const result = landmarkerRef.current.detectForVideo(videoRef.current, startTimeMs);
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    if (canvas.width !== videoRef.current.videoWidth) {
        canvas.width = videoRef.current.videoWidth;
        canvas.height = videoRef.current.videoHeight;
    }

    if (result.landmarks && result.landmarks.length > 0) {
        // Draw all hands
        result.landmarks.forEach((landmarks: any[]) => {
            drawHand(ctx, landmarks, canvas.width, canvas.height);
        });

        processGestures(result.landmarks);
    } else {
        // No hands
        onGestureUpdate({ rotationDelta: {x:0, y:0}, scaleDelta: 0, mode: 'IDLE' });
        lastOneHandPos.current = null;
        lastTwoHandDist.current = null;
    }

    rafRef.current = requestAnimationFrame(predictWebcam);
  };

  const isPinching = (landmarks: any[]) => {
      const thumb = landmarks[4];
      const index = landmarks[8];
      const distance = Math.sqrt(
          Math.pow(thumb.x - index.x, 2) + 
          Math.pow(thumb.y - index.y, 2)
      );
      return distance < 0.05; // Pinch threshold
  };

  const processGestures = (allLandmarks: any[][]) => {
      const handCount = allLandmarks.length;
      
      let rotationDelta = { x: 0, y: 0 };
      let scaleDelta = 0;
      let mode: 'IDLE' | 'ROTATE' | 'ZOOM' = 'IDLE';

      if (handCount === 1) {
          // ONE HAND LOGIC: ROTATION
          const landmarks = allLandmarks[0];
          const pinched = isPinching(landmarks);
          const index = landmarks[8]; // Index finger tip

          if (pinched) {
              mode = 'ROTATE';
              if (lastOneHandPos.current) {
                  // Sensitivity multiplier
                  rotationDelta.x = (index.x - lastOneHandPos.current.x) * 5; 
                  rotationDelta.y = (index.y - lastOneHandPos.current.y) * 5;
              }
              lastOneHandPos.current = { x: index.x, y: index.y };
          } else {
              lastOneHandPos.current = null;
          }
          // Reset two hand tracking
          lastTwoHandDist.current = null;

      } else if (handCount === 2) {
          // TWO HAND LOGIC: ZOOM / SCALE
          const h1 = allLandmarks[0];
          const h2 = allLandmarks[1];
          
          const h1Pinch = isPinching(h1);
          const h2Pinch = isPinching(h2);

          if (h1Pinch && h2Pinch) {
              mode = 'ZOOM';
              // Calculate distance between the two index fingers (or centroids)
              // We use index finger tips (point 8)
              const dx = h1[8].x - h2[8].x;
              const dy = h1[8].y - h2[8].y;
              const dist = Math.sqrt(dx*dx + dy*dy);

              if (lastTwoHandDist.current !== null) {
                  const diff = dist - lastTwoHandDist.current;
                  // If moving apart (diff > 0), zoom in (scale up)
                  // If moving together (diff < 0), zoom out (scale down)
                  scaleDelta = diff * 3; // Sensitivity
              }
              lastTwoHandDist.current = dist;
          } else {
              lastTwoHandDist.current = null;
          }
           // Reset one hand tracking
           lastOneHandPos.current = null;
      }

      onGestureUpdate({ rotationDelta, scaleDelta, mode });
  };

  const drawHand = (ctx: CanvasRenderingContext2D, landmarks: any[], w: number, h: number) => {
      const connections = [
          [0,1],[1,2],[2,3],[3,4],
          [0,5],[5,6],[6,7],[7,8],
          [0,9],[9,10],[10,11],[11,12],
          [0,13],[13,14],[14,15],[15,16],
          [0,17],[17,18],[18,19],[19,20],
          [5,9],[9,13],[13,17]
      ];

      const pinched = isPinching(landmarks);

      ctx.strokeStyle = pinched ? '#00ffff' : '#005577';
      ctx.lineWidth = 2;

      connections.forEach(([i, j]) => {
          const p1 = landmarks[i];
          const p2 = landmarks[j];
          ctx.beginPath();
          ctx.moveTo(p1.x * w, p1.y * h);
          ctx.lineTo(p2.x * w, p2.y * h);
          ctx.stroke();
      });

      // Joint highlights
      landmarks.forEach((p: any, i: number) => {
          if (i === 4 || i === 8) { // Thumb and Index tips
            ctx.beginPath();
            ctx.arc(p.x * w, p.y * h, pinched ? 6 : 3, 0, 2 * Math.PI);
            ctx.fillStyle = pinched ? '#ffffff' : '#00aaff';
            ctx.fill();
          }
      });
  };

  return (
    <div className="relative w-full h-full bg-black/80 rounded-lg overflow-hidden border border-cyan-800/50 shadow-[inset_0_0_20px_rgba(0,255,255,0.1)]">
        {loading && (
            <div className="absolute inset-0 flex items-center justify-center text-cyan-500 text-xs font-mono animate-pulse">
                {language === 'zh' ? "初始化视觉系统..." : "INIT OPTICAL SENSORS..."}
            </div>
        )}
        <video 
            ref={videoRef} 
            className="absolute inset-0 w-full h-full object-cover opacity-40 transform scale-x-[-1]" 
            autoPlay 
            playsInline 
            muted 
        />
        <canvas 
            ref={canvasRef} 
            className="absolute inset-0 w-full h-full transform scale-x-[-1]" 
        />
        
        {/* Decorative Camera UI */}
        <div className="absolute top-2 left-2 flex gap-1">
            <div className="w-1 h-1 bg-red-500 rounded-full animate-pulse"></div>
            <span className="text-[8px] text-cyan-500 font-mono tracking-widest">LIVE FEED</span>
        </div>
        <div className="absolute bottom-2 right-2 text-[8px] text-cyan-700 font-mono">
            MEDIA_PIPE :: v0.10
        </div>
        
        {/* Crosshair */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20">
             <div className="w-8 h-8 border border-cyan-500/50"></div>
             <div className="w-full h-[1px] bg-cyan-500/10 absolute"></div>
             <div className="h-full w-[1px] bg-cyan-500/10 absolute"></div>
        </div>
    </div>
  );
};

export default HandController;