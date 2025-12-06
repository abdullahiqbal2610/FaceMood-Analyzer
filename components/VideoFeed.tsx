import React, { useEffect, useRef, useState, useCallback } from 'react';
import { AnalysisStatus } from '../types';

interface VideoFeedProps {
  onFrameCapture: (base64: string) => void;
  status: AnalysisStatus;
}

const VideoFeed: React.FC<VideoFeedProps> = ({ onFrameCapture, status }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [streamActive, setStreamActive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isActive = status === AnalysisStatus.RUNNING || status === AnalysisStatus.ANALYZING;
  const isPaused = status === AnalysisStatus.PAUSED;

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: 'user'
        } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setStreamActive(true);
        setError(null);
      }
    } catch (err) {
      console.error("Camera error:", err);
      setError("Unable to access camera. Please allow permissions.");
    }
  };

  useEffect(() => {
    startCamera();
    return () => {
      // Cleanup stream
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const captureFrame = useCallback(() => {
    if (!videoRef.current || !canvasRef.current || !streamActive) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');

    if (!context) return;

    // Draw video to canvas
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
    const base64 = dataUrl.split(',')[1];
    
    onFrameCapture(base64);
  }, [streamActive, onFrameCapture]);

  // Capture loop
  useEffect(() => {
    if (!streamActive) return;

    const intervalId = setInterval(() => {
      // Only capture if running
      if (status === AnalysisStatus.RUNNING) {
        captureFrame();
      }
    }, 1000); // Check every 1s

    return () => clearInterval(intervalId);
  }, [streamActive, status, captureFrame]);

  return (
    <div className="relative w-full h-full rounded-2xl overflow-hidden bg-black shadow-2xl border-2 border-slate-800 group">
      {error && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-900 text-red-400 p-4 text-center z-20">
          {error}
        </div>
      )}
      
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className={`w-full h-full object-cover transform scale-x-[-1] transition-all duration-700 
            ${streamActive ? 'opacity-100' : 'opacity-0'} 
            ${isPaused || status === AnalysisStatus.IDLE ? 'grayscale opacity-40 blur-sm' : ''}
        `}
      />
      
      <canvas ref={canvasRef} className="hidden" />

      {/* CV Overlay Effect */}
      <div className="absolute inset-0 pointer-events-none">
        <div className={`absolute top-4 left-4 w-16 h-16 border-t-2 border-l-2 transition-colors duration-300 ${isActive ? 'border-cyan-500' : 'border-slate-600'} opacity-50`}></div>
        <div className={`absolute top-4 right-4 w-16 h-16 border-t-2 border-r-2 transition-colors duration-300 ${isActive ? 'border-cyan-500' : 'border-slate-600'} opacity-50`}></div>
        <div className={`absolute bottom-4 left-4 w-16 h-16 border-b-2 border-l-2 transition-colors duration-300 ${isActive ? 'border-cyan-500' : 'border-slate-600'} opacity-50`}></div>
        <div className={`absolute bottom-4 right-4 w-16 h-16 border-b-2 border-r-2 transition-colors duration-300 ${isActive ? 'border-cyan-500' : 'border-slate-600'} opacity-50`}></div>
        
        {/* Scanning Line */}
        {isActive && (
            <div className="absolute top-0 left-0 w-full h-1 bg-cyan-400 opacity-30 shadow-[0_0_15px_rgba(34,211,238,0.8)] animate-scan"></div>
        )}

        {/* Status Overlay Text */}
        {!isActive && !error && (
            <div className="absolute inset-0 flex items-center justify-center">
                <div className="bg-slate-950/80 backdrop-blur-md px-6 py-3 rounded-xl border border-slate-700 text-slate-300 font-mono tracking-widest text-sm uppercase">
                    {status === AnalysisStatus.PAUSED ? 'Session Paused' : 'System Standby'}
                </div>
            </div>
        )}
      </div>

      <div className="absolute bottom-4 left-0 right-0 flex justify-center space-x-2">
        <div className={`flex items-center px-3 py-1 backdrop-blur-md rounded-full border transition-colors duration-300 ${isActive ? 'bg-cyan-950/60 border-cyan-700' : 'bg-slate-900/60 border-slate-700'}`}>
           <div className={`w-2 h-2 rounded-full mr-2 ${isActive ? 'bg-cyan-400 animate-pulse' : 'bg-slate-500'}`}></div>
           <span className={`text-xs font-mono tracking-widest uppercase ${isActive ? 'text-cyan-200' : 'text-slate-400'}`}>
             {isActive ? 'Processing Feed' : 'Camera Ready'}
           </span>
        </div>
      </div>

      <style>{`
        @keyframes scan {
          0% { top: 0%; opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
        .animate-scan {
          animation: scan 2s linear infinite;
        }
      `}</style>
    </div>
  );
};

export default VideoFeed;