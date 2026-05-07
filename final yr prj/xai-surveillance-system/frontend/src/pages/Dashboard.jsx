import React, { useState, useEffect, useRef } from 'react';
import { Shield, Eye, AlertTriangle, Users, Camera } from 'lucide-react';

const StatCard = ({ title, value, subtext, icon: Icon, colorClass, delay }) => (
  <div 
    className={`glass-card p-6 flex items-start justify-between relative overflow-hidden group animate-in slide-in-from-bottom flex-1`}
    style={{ animationDelay: `${delay}ms`, animationFillMode: 'both' }}
  >
    <div className={`absolute top-0 right-0 w-32 h-32 blur-3xl rounded-full opacity-20 transition-opacity duration-500 group-hover:opacity-40 ${colorClass}`}></div>
    <div className="relative z-10">
      <p className="text-slate-400 font-medium text-sm">{title}</p>
      <h3 className="text-3xl font-bold mt-2 text-slate-100 tracking-tight">{value}</h3>
      <p className="text-xs text-slate-500 mt-2">{subtext}</p>
    </div>
    <div className={`p-3 rounded-xl border border-white/5 shadow-lg relative z-10 ${colorClass.replace('bg-', 'text-').replace('text-slate', 'text-indigo')}`}>
      {/* We apply styling to Icon container */}
      <Icon className="w-6 h-6 opacity-80" />
    </div>
  </div>
);

const Dashboard = () => {
  const [streamActive, setStreamActive] = useState(false);
  const [backendImage, setBackendImage] = useState(null);
  const [explanation, setExplanation] = useState("Analyzing scene...");
  
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const intervalRef = useRef(null);

  useEffect(() => {
    const startCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setStreamActive(true);
      } catch (err) {
        console.error("Error accessing webcam in Dashboard:", err);
      }
    };

    startCamera();

    return () => {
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
      
      setTimeout(processLoop, 50);
    };
    
    processLoop();

    return () => { isActive = false; };
  }, [streamActive]);

  const captureAndSendFrame = async () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    
    if (video.videoWidth === 0 || video.videoHeight === 0) return;
    
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    return new Promise((resolve) => {
      canvas.toBlob(async (blob) => {
        if (!blob) return resolve();

        const formData = new FormData();
        formData.append('file', blob, 'frame.jpg');
        formData.append('heatmap', 'true');

        try {
          const res = await fetch('http://localhost:8000/api/camera_frame', {
            method: 'POST',
            body: formData,
          });
          
          const data = await res.json();
          
          if (data.image) {
            setBackendImage(data.image);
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
    <div className="space-y-8 animate-in fade-in duration-500 h-full flex flex-col">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white mb-1">System Dashboard</h1>
          <p className="text-slate-400">Real-time overview of surveillance metrics</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-lg text-sm font-medium">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
            System Online
          </div>
        </div>
      </header>

      {/* Stats row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Active Cameras" 
          value="4" 
          subtext="Monitoring live feeds" 
          icon={Eye} 
          colorClass="bg-blue-500" 
          delay={100} 
        />
        <StatCard 
          title="Threats Detected" 
          value="12" 
          subtext="Last 24 hours" 
          icon={Shield} 
          colorClass="bg-indigo-500" 
          delay={200} 
        />
        <StatCard 
          title="Critical Alerts" 
          value="2" 
          subtext="Require immediate review" 
          icon={AlertTriangle} 
          colorClass="bg-rose-500" 
          delay={300} 
        />
        <StatCard 
          title="Faces Analyzed" 
          value="1,452" 
          subtext="+12% from yesterday" 
          icon={Users} 
          colorClass="bg-purple-500" 
          delay={400} 
        />
      </div>

      {/* Main Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-[400px]">
        {/* Live Feed Preview */}
        <div className="lg:col-span-2 glass-panel p-6 flex flex-col animate-in fade-in slide-in-from-bottom-4 duration-700 delay-300 fill-mode-both">
          <h2 className="text-xl font-semibold mb-4 text-slate-200">Live Multiview (Main Entrance)</h2>
          <div className="flex-1 bg-black/50 rounded-xl border border-slate-700/50 flex items-center justify-center overflow-hidden relative group">
            {/* Mock camera feed */}
            <div className="absolute inset-0 bg-gradient-to-b from-transparent to-slate-900/80 z-10"></div>
            <div className="absolute top-4 left-4 z-20 flex items-center gap-2">
              <div className="bg-red-500/20 border border-red-500 rounded px-2 py-1 text-xs font-bold text-red-500 flex items-center gap-1.5 backdrop-blur-md">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></span>
                REC
              </div>
              <div className="bg-black/40 backdrop-blur-md border border-white/10 rounded px-2 py-1 text-xs font-medium text-white/80">
                CAM 01
              </div>
            </div>
            {/* Active Camera Feed */}
            <video ref={videoRef} autoPlay playsInline muted className="hidden" />
            <canvas ref={canvasRef} className="hidden" />
            
            {backendImage ? (
              <img src={backendImage} alt="Annotated Feed" className="w-full h-full object-contain" />
            ) : (
              <div className="w-full h-full text-center text-slate-500 flex flex-col items-center justify-center py-10 min-h-[300px]">
                <Camera className="w-12 h-12 mb-3 opacity-20 animate-pulse" />
                <p>Initializing live camera feed...</p>
              </div>
            )}
          </div>
          
          <div className="mt-4 p-4 rounded-xl bg-slate-900/80 border border-indigo-500/30">
            <h3 className="text-sm font-semibold text-indigo-400 mb-1">Live Scene Explanation</h3>
            <p className="text-sm text-slate-300">{explanation}</p>
          </div>
        </div>

        {/* Recent Alerts Column */}
        <div className="glass-panel p-6 flex flex-col animate-in fade-in slide-in-from-bottom-4 duration-700 delay-400 fill-mode-both">
          <h2 className="text-xl font-semibold mb-4 text-slate-200">Recent Alerts</h2>
          <div className="flex-1 space-y-3 overflow-y-auto pr-2">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="bg-slate-800/40 hover:bg-slate-800/80 transition-colors border border-slate-700/50 p-4 rounded-xl flex gap-3 cursor-pointer">
                <div className={`mt-0.5 w-2 h-2 rounded-full flex-shrink-0 ${i === 1 ? 'bg-rose-500 animate-pulse shadow-[0_0_8px_rgba(244,63,94,0.8)]' : i <= 3 ? 'bg-amber-500' : 'bg-slate-600'}`}></div>
                <div>
                  <h4 className="text-sm font-medium text-slate-200">{i === 1 ? 'Unknown Person Detected' : 'Suspicious Loitering'}</h4>
                  <p className="text-xs text-slate-400 mt-1">Zone {i} • {i*12} mins ago</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
