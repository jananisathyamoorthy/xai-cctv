import React, { useState, useEffect, useRef } from 'react';
import { Camera, Activity, ShieldCheck, BoxSelect, AlertTriangle } from 'lucide-react';

const LiveCamera = () => {
  const [activeCam, setActiveCam] = useState(1);
  const [showHeatmap, setShowHeatmap] = useState(true);
  const [showBoxes, setShowBoxes] = useState(true);
  const [streamActive, setStreamActive] = useState(false);
  const [backendImage, setBackendImage] = useState(null);
  const [explanation, setExplanation] = useState("Waiting for AI analysis...");
  const [latestStats, setLatestStats] = useState({ objects: 0, humans: 0, faces: 0, threatLevel: "Low" });
  
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const intervalRef = useRef(null);

  useEffect(() => {
    // Start webcam
    const startCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setStreamActive(true);
      } catch (err) {
        console.error("Error accessing webcam:", err);
      }
    };

    startCamera();

    return () => {
      // Cleanup
      if (videoRef.current && videoRef.current.srcObject) {
        videoRef.current.srcObject.getTracks().forEach(track => track.stop());
      }
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const isProcessing = useRef(false);

  useEffect(() => {
    if (!streamActive) return;
    
    let isActive = true;

    const processLoop = async () => {
      if (!isActive) return;
      
      if (!isProcessing.current) {
        isProcessing.current = true;
        await captureAndSendFrame();
        isProcessing.current = false;
      }
      
      // Request next frame as fast as possible, but only after current finishes
      setTimeout(processLoop, 50);
    };
    
    processLoop();

    return () => { isActive = false; };
  }, [streamActive, showBoxes, showHeatmap]);

  const captureAndSendFrame = async () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    
    // Set canvas dimensions to match video
    if (video.videoWidth === 0 || video.videoHeight === 0) return;
    
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Convert to Blob and return Promise to await the fetch
    return new Promise((resolve) => {
      canvas.toBlob(async (blob) => {
        if (!blob) return resolve();

        const formData = new FormData();
        formData.append('file', blob, 'frame.jpg');
        formData.append('heatmap', showHeatmap ? 'true' : 'false');

        try {
          const res = await fetch('http://localhost:8000/api/camera_frame', {
            method: 'POST',
            body: formData,
          });
          
          const data = await res.json();
          
          if (data.image) {
            setBackendImage(data.image); // Display annotated image
          }
          if (data.detections) {
            const allObjects = Array.isArray(data.detections.objects) ? data.detections.objects : [];
            const humansCount = allObjects.filter(obj => obj.label === 'person').length;
            const objectsCount = allObjects.filter(obj => obj.label !== 'person').length;
            
            const facesCount = Array.isArray(data.detections.faces) ? data.detections.faces.length : 0;
            let threat = "Low";
            if (objectsCount > 3 || humansCount > 2) threat = "Medium";
            if (humansCount > 5) threat = "High";
            
            setLatestStats({
              objects: objectsCount,
              humans: humansCount,
              faces: facesCount,
              threatLevel: threat
            });
          }
          if (data.explanation) {
            setExplanation(data.explanation);
          }
        } catch (err) {
          console.error("Backend error:", err);
        }
        resolve();
      }, 'image/jpeg', 0.8);
    });
  };

  return (
    <div className="space-y-6 h-full flex flex-col animate-in fade-in duration-500">
      <header>
        <h1 className="text-3xl font-bold tracking-tight text-white mb-1">Live Feed Analysis</h1>
        <p className="text-slate-400">Real-time object detection and anomaly highlighting</p>
      </header>

      {latestStats.threatLevel === 'High' && (
        <div className="p-4 bg-rose-600 rounded-xl border-2 border-rose-400 shadow-lg animate-pulse flex items-center gap-4 text-white">
           <AlertTriangle className="w-8 h-8" />
           <div className="flex-1">
              <h2 className="font-black uppercase text-lg italic">Critical Emergency!</h2>
              <p className="text-rose-100 text-sm font-bold">Air Crash / Major Fire / Medical Emergency detected. Alerting authorities.</p>
           </div>
           <button className="bg-white text-rose-600 px-4 py-2 rounded-lg font-black uppercase text-xs">Notify Hospital</button>
        </div>
      )}

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-6 min-h-[500px]">
        {/* Main Feed */}
        <div className="lg:col-span-3 glass-panel p-4 flex flex-col relative overflow-hidden group border border-slate-700/60 shadow-2xl">
          {/* Controls Bar */}
          <div className="absolute top-6 right-6 z-20 flex gap-2">
            <button 
              onClick={() => setShowBoxes(!showBoxes)}
              className={`p-2 rounded-lg backdrop-blur-md border transition-colors ${showBoxes ? 'bg-indigo-500/30 border-indigo-500 text-indigo-300' : 'bg-black/40 border-slate-700 text-slate-400'}`}
              title="Toggle Bounding Boxes"
            >
              <BoxSelect className="w-5 h-5" />
            </button>
            <button 
              onClick={() => setShowHeatmap(!showHeatmap)}
              className={`p-2 rounded-lg backdrop-blur-md border transition-colors ${showHeatmap ? 'bg-purple-500/30 border-purple-500 text-purple-300' : 'bg-black/40 border-slate-700 text-slate-400'}`}
              title="Toggle XAI Heatmap"
            >
              <Activity className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 bg-slate-900 rounded-lg overflow-hidden relative border border-slate-800 flex items-center justify-center mt-2 group-hover:border-slate-700 transition-colors duration-300">
             
             {/* Hidden original video used for capture */}
             <video ref={videoRef} autoPlay playsInline muted className="hidden" />
             <canvas ref={canvasRef} className="hidden" />

             {/* Display either the returned AI annotated image, or a placeholder */}
             {backendImage ? (
                <img src={backendImage} alt="Annotated Feed" className="w-full h-full object-contain" />
             ) : (
                <div className="flex flex-col items-center opacity-50">
                   <Camera className="w-16 h-16 text-slate-700 animate-pulse mb-3" />
                   <p className="text-sm">Waiting for live feed & AI initialization...</p>
                </div>
             )}

             <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur border border-white/10 px-3 py-1.5 rounded-lg text-sm text-slate-300 flex items-center gap-2">
               <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
               Camera {activeCam} - AI Processing
             </div>
          </div>
        </div>

        {/* Sidebar Controls */}
        <div className="space-y-4">
          <div className="glass-card p-5">
            <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-4 border-b border-slate-700/50 pb-2">Camera Selection</h3>
            <div className="space-y-2">
              {[1, 2, 3, 4].map(num => (
                <button
                  key={num}
                  onClick={() => setActiveCam(num)}
                  className={`w-full text-left px-4 py-3 rounded-lg text-sm transition-all duration-200 border ${
                    activeCam === num 
                      ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-200 font-medium' 
                      : 'bg-slate-800/50 border-transparent text-slate-400 hover:bg-slate-800'
                  }`}
                >
                  Entrance {num}
                </button>
              ))}
            </div>
          </div>

          <div className={`glass-card p-5 border-l-2 transition-colors ${latestStats.threatLevel === 'High' ? 'border-l-rose-500' : latestStats.threatLevel === 'Medium' ? 'border-l-amber-500' : 'border-l-emerald-500'}`}>
             <div className="flex items-start gap-3">
                {latestStats.threatLevel === 'Low' ? (
                  <ShieldCheck className="text-emerald-500 w-5 h-5 shrink-0" />
                ) : (
                  <AlertTriangle className={`${latestStats.threatLevel === 'High' ? 'text-rose-500' : 'text-amber-500'} w-5 h-5 shrink-0`} />
                )}
                <div>
                   <h4 className="font-medium text-slate-200">
                     {latestStats.threatLevel === 'High' ? 'Critical Alert' : latestStats.threatLevel === 'Medium' ? 'Suspicious Activity' : 'System Secure'}
                   </h4>
                   <p className="text-xs text-slate-400 mt-1">
                     Humans Detected: <span className="text-white font-bold">{latestStats.humans}</span><br />
                     Objects Detected: <span className="text-white font-bold">{latestStats.objects}</span><br />
                     Faces Recognized: <span className="text-white font-bold">{latestStats.faces}</span>
                   </p>
                </div>
             </div>
          </div>
          
          <div className="glass-card p-5 border-l-2 border-l-purple-500">
            <h4 className="text-sm font-semibold text-slate-200 mb-2 truncate">XAI Explanation</h4>
            <div className="h-24 rounded bg-slate-900/50 border border-slate-700/50 flex items-center justify-center p-4 text-center text-xs text-slate-300 relative overflow-hidden">
              {backendImage && showHeatmap && (
                 <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-purple-500/10 to-transparent animate-pulse-glow pointer-events-none"></div>
              )}
              <span className="opacity-90 z-10 font-medium">
                {explanation}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiveCamera;
