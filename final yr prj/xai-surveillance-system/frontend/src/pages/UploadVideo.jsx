import React, { useState } from 'react';
import { UploadCloud, FileVideo, Activity, AlertCircle, CheckCircle2 } from 'lucide-react';

const UploadVideo = () => {
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState(null);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleAnalyze = async () => {
    if (!file) return;
    
    setAnalyzing(true);
    setProgress(0);
    setResult(null);
    
    // Simulate progress bar while waiting for backend
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 90) return 90; // Wait at 90% until backend returns
        return prev + 5;
      });
    }, 200);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("http://localhost:8000/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await response.json();
      
      clearInterval(interval);
      setProgress(100);
      setAnalyzing(false);
      setResult({
        threatLevel: data.level,
        anomalies: data.anomalies,
        objectsDetected: data.objects_detected,
        message: data.message
      });
    } catch (err) {
      console.error("Backend upload error:", err);
      clearInterval(interval);
      setAnalyzing(false);
      alert("Failed to connect to AI processing server.");
    }
  };

  return (
    <div className="space-y-6 h-full flex flex-col animate-in fade-in duration-500 max-w-4xl mx-auto w-full">
      <header className="mb-8">
         <h1 className="text-3xl font-bold tracking-tight text-white mb-2">Upload Footage</h1>
         <p className="text-slate-400">Process recorded CCTV video files for threat detection and anomaly scanning.</p>
      </header>

      {!file ? (
        <div 
          className={`flex-1 min-h-[400px] border-2 border-dashed rounded-2xl flex flex-col items-center justify-center p-12 text-center transition-all duration-300 ${isDragging ? 'border-indigo-500 bg-indigo-500/10' : 'border-slate-700 bg-slate-800/20 hover:bg-slate-800/40 hover:border-slate-600'}`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <div className="w-20 h-20 bg-slate-800/80 rounded-full flex items-center justify-center mb-6 shadow-xl border border-slate-700/50">
            <UploadCloud className="w-10 h-10 text-indigo-400" />
          </div>
          <h3 className="text-xl font-semibold text-slate-200 mb-2">Drag & Drop recorded video</h3>
          <p className="text-slate-400 mb-8 max-w-sm">Support for MP4, AVI, or MKV. Maximum file size 500MB.</p>
          
          <label className="btn-primary cursor-pointer inline-flex items-center gap-2">
            <FileVideo className="w-5 h-5" />
            <span>Browse Files</span>
            <input type="file" className="hidden" accept="video/mp4,video/x-m4v,video/*" onChange={handleFileChange} />
          </label>
        </div>
      ) : (
        <div className="glass-panel p-8">
          <div className="flex items-start justify-between mb-8 pb-8 border-b border-slate-700/50">
             <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-slate-800 rounded-xl flex items-center justify-center shadow-inner border border-slate-700/50">
                   <FileVideo className="w-8 h-8 text-indigo-400" />
                </div>
                <div>
                   <h3 className="text-lg font-semibold text-slate-200 truncate max-w-[300px] sm:max-w-md">{file.name}</h3>
                   <p className="text-slate-400 text-sm mt-1">{(file.size / (1024 * 1024)).toFixed(2)} MB • Ready for analysis</p>
                </div>
             </div>
             
             {!analyzing && !result && (
               <div className="space-x-3">
                 <button onClick={() => setFile(null)} className="btn-secondary text-sm">Cancel</button>
                 <button onClick={handleAnalyze} className="btn-primary inline-flex items-center gap-2 text-sm">
                   <Activity className="w-4 h-4" />
                   Start Analysis
                 </button>
               </div>
             )}
          </div>

          {analyzing && (
            <div className="py-8 animate-in fade-in slide-in-from-bottom border border-indigo-500/20 rounded-xl bg-indigo-500/5 p-6 relative overflow-hidden">
               <div className="absolute top-0 left-0 h-1 bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-300 ease-out" style={{ width: `${progress}%` }}></div>
               <div className="flex justify-between items-center mb-4">
                  <div className="flex items-center gap-3">
                     <Activity className="w-6 h-6 text-indigo-400 animate-spin" style={{ animationDuration: '3s' }} />
                     <div>
                        <h4 className="font-semibold text-slate-200">Analyzing Feed...</h4>
                        <p className="text-sm text-slate-400">{progress < 50 ? 'Extrating frames & detecting objects' : 'Generating Explainable AI insights'}</p>
                     </div>
                  </div>
                  <span className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-purple-400">{progress}%</span>
               </div>
            </div>
          )}

          {result && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in slide-in-from-bottom-8 duration-500">
               <div className="md:col-span-2 space-y-4">
                  <h3 className="text-lg font-semibold text-slate-200 mb-4">Analysis Report</h3>
                  <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl flex gap-4">
                     <AlertCircle className="w-6 h-6 text-amber-500 shrink-0" />
                     <div>
                        <h4 className="font-semibold text-amber-500">Medium Threat Detected</h4>
                        <p className="text-sm text-amber-200/80 mt-1">{result.message}</p>
                     </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 mt-6">
                     <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/50 text-center">
                        <p className="text-slate-400 text-sm mb-1">Anomalies</p>
                        <p className="text-2xl font-bold text-slate-200">{result.anomalies}</p>
                     </div>
                     <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/50 text-center">
                        <p className="text-slate-400 text-sm mb-1">Objects Detected</p>
                        <p className="text-2xl font-bold text-slate-200">{result.objectsDetected}</p>
                     </div>
                  </div>
               </div>
               
               <div className="space-y-4 text-center border-l border-slate-700/50 pl-6 flex flex-col justify-center">
                 <div className="w-16 h-16 bg-emerald-500/20 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-2">
                    <CheckCircle2 className="w-8 h-8" />
                 </div>
                 <h4 className="font-medium text-slate-200">Processing Complete</h4>
                 <p className="text-sm text-slate-400">XAI heatmaps and alert artifacts have been saved to the database.</p>
                 <div className="pt-4">
                    <button onClick={() => setFile(null)} className="btn-secondary w-full">Process Another Video</button>
                    <button className="btn-primary w-full mt-3">View Full Details</button>
                 </div>
               </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default UploadVideo;
