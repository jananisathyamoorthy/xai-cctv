import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend, AreaChart, Area 
} from 'recharts';
import { Activity, TrendingUp, AlertCircle, CheckCircle2 } from 'lucide-react';

const detectionData = [
  { name: '00:00', humans: 4, vehicles: 12, anomalies: 1 },
  { name: '04:00', humans: 2, vehicles: 5, anomalies: 0 },
  { name: '08:00', humans: 45, vehicles: 85, anomalies: 3 },
  { name: '12:00', humans: 120, vehicles: 150, anomalies: 8 },
  { name: '16:00', humans: 85, vehicles: 110, anomalies: 12 },
  { name: '20:00', humans: 35, vehicles: 45, anomalies: 2 },
];

const threatTypeData = [
  { name: 'Unauthorized Entry', value: 45 },
  { name: 'Suspicious Loitering', value: 30 },
  { name: 'Object Abandonment', value: 15 },
  { name: 'Perimeter Breach', value: 10 },
];

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f43f5e'];

const AnalyticsCard = ({ title, children, icon: Icon }) => (
  <div className="glass-panel p-6 animate-in fade-in slide-in-from-bottom-4 duration-700 fill-mode-both">
    <div className="flex items-center gap-2 mb-6">
      <div className="p-2 bg-indigo-500/10 rounded-lg text-indigo-400">
        <Icon className="w-5 h-5" />
      </div>
      <h3 className="text-lg font-semibold text-slate-200">{title}</h3>
    </div>
    <div className="h-[300px] w-full">
      {children}
    </div>
  </div>
);

const Analytics = () => {
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white mb-1">System Analytics</h1>
          <p className="text-slate-400">Data-driven insights from surveillance intelligence</p>
        </div>
        <div className="flex gap-4">
          <div className="glass-panel px-4 py-2 flex items-center gap-2 text-sm border-emerald-500/20 text-emerald-400">
            <CheckCircle2 className="w-4 h-4" />
            Accuracy: 98.4%
          </div>
        </div>
      </header>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-panel p-6 border-l-4 border-l-indigo-500">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-400 text-sm font-medium">Total Detections</p>
              <h3 className="text-2xl font-bold mt-1">2,840</h3>
            </div>
            <Activity className="text-indigo-400 w-5 h-5" />
          </div>
          <p className="text-xs text-emerald-400 mt-2 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> +14.2% vs last week
          </p>
        </div>
        
        <div className="glass-panel p-6 border-l-4 border-l-purple-500">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-400 text-sm font-medium">Alert Confidence</p>
              <h3 className="text-2xl font-bold mt-1">94.8%</h3>
            </div>
            <TrendingUp className="text-purple-400 w-5 h-5" />
          </div>
          <p className="text-xs text-slate-500 mt-2">Historical Average: 92.1%</p>
        </div>

        <div className="glass-panel p-6 border-l-4 border-l-rose-500">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-400 text-sm font-medium">False Positives</p>
              <h3 className="text-2xl font-bold mt-1">1.2%</h3>
            </div>
            <AlertCircle className="text-rose-400 w-5 h-5" />
          </div>
          <p className="text-xs text-emerald-400 mt-2">Improved by 0.5%</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Detection Trends */}
        <AnalyticsCard title="Detection Activity (24h)" icon={TrendingUp}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={detectionData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
              <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '8px' }}
                itemStyle={{ color: '#f1f5f9' }}
              />
              <Legend verticalAlign="top" height={36} iconType="circle" />
              <Bar dataKey="humans" fill="#6366f1" radius={[4, 4, 0, 0]} name="Humans" />
              <Bar dataKey="vehicles" fill="#8b5cf6" radius={[4, 4, 0, 0]} name="Vehicles" />
            </BarChart>
          </ResponsiveContainer>
        </AnalyticsCard>

        {/* Threat Distribution */}
        <AnalyticsCard title="Threat Classification" icon={AlertCircle}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={threatTypeData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {threatTypeData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '8px' }}
              />
              <Legend verticalAlign="middle" align="right" layout="vertical" />
            </PieChart>
          </ResponsiveContainer>
        </AnalyticsCard>

        {/* Anomalies vs Normal Activity */}
        <div className="lg:col-span-2 glass-panel p-6 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-300 fill-mode-both">
          <div className="flex items-center gap-2 mb-6">
            <div className="p-2 bg-indigo-500/10 rounded-lg text-indigo-400">
              <Activity className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-semibold text-slate-200">System Intelligence - Anomaly Detection Trend</h3>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={detectionData}>
                <defs>
                  <linearGradient id="colorAnomalies" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '8px' }}
                />
                <Area type="monotone" dataKey="anomalies" stroke="#f43f5e" fillOpacity={1} fill="url(#colorAnomalies)" name="Anomaly Index" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
