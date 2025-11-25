import React, { useRef, useEffect } from 'react';
import { Language } from '../types';

interface ScannerProps {
  onScanComplete: () => void;
  language: Language;
}

const Scanner: React.FC<ScannerProps> = ({ onScanComplete, language }) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    let stream: MediaStream | null = null;

    const startCamera = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: true });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err) {
        console.error("Camera access denied", err);
        // Fallback for demo if no camera
        setTimeout(onScanComplete, 3000); 
      }
    };

    startCamera();

    // Simulate scan duration
    const timer = setTimeout(() => {
      onScanComplete();
    }, 4000);

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
      clearTimeout(timer);
    };
  }, [onScanComplete]);

  const texts = {
      target: language === 'zh' ? "目标：获取模式" : "TARGET: ACQUISITION_MODE",
      scanning: language === 'zh' ? "扫描中..." : "SCANNING...",
      res: "RES: 4096x2160",
      iso: "ISO: 800"
  }

  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <div className="relative w-full max-w-2xl aspect-video border-2 border-cyan-500 rounded-lg overflow-hidden shadow-[0_0_30px_rgba(0,255,255,0.3)]">
        <video 
          ref={videoRef} 
          autoPlay 
          muted 
          playsInline 
          className="w-full h-full object-cover opacity-60 grayscale contrast-125"
        />
        
        {/* Scanning UI Overlays */}
        <div className="absolute inset-0 pointer-events-none">
            <div className="scan-line"></div>
            <div className="absolute top-4 left-4 text-cyan-400 font-mono text-sm">
                {texts.target}<br/>
                {texts.res}<br/>
                {texts.iso}
            </div>
            <div className="absolute bottom-4 right-4 text-cyan-400 font-mono text-xl animate-pulse">
                {texts.scanning}
            </div>
            
            {/* Corners */}
            <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-cyan-400"></div>
            <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-cyan-400"></div>
            <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-cyan-400"></div>
            <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-cyan-400"></div>
            
            <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-64 h-64 border border-cyan-500/30 rounded-full animate-[spin_3s_linear_infinite]"></div>
                <div className="absolute w-48 h-48 border border-red-500/30 rounded-full animate-[spin_5s_linear_infinite_reverse]"></div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default Scanner;