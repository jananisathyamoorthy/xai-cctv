import React, { useState } from 'react';
import { ShieldAlert, Filter, Search, Download, Trash2, ExternalLink } from 'lucide-react';

const mockAlerts = [
  { id: 1, day: 'Today', time: '14:23:45', location: 'Main Entrance', description: 'Unauthorized individual detected loitering for >3 minutes.', severity: 'High', status: 'Pending' },
  { id: 2, day: 'Today', time: '11:05:12', location: 'North Parking', description: 'Vehicle collision detected near Zone B. No injuries reported.', severity: 'Medium', status: 'Resolved' },
  { id: 3, day: 'Today', time: '09:45:00', location: 'Back Alley', description: 'Movement detected in high-security zone during lockdown.', severity: 'Critical', status: 'In Progress' },
  { id: 4, day: 'Yesterday', time: '22:15:30', location: 'Storage Wing', description: 'Unidentified object left abandoned for over 10 minutes.', severity: 'Low', status: 'Ignored' },
  { id: 5, day: 'Yesterday', time: '18:30:10', location: 'Main Lobby', description: 'Crowd density exceeded safety threshold (8+ people).', severity: 'Medium', status: 'Resolved' },
  { id: 6, day: '20-04-2026', time: '04:12:00', location: 'Perimeter Fence', description: 'Fence breach attempt detected via vibration sensors.', severity: 'Critical', status: 'Resolved' },
  { id: 7, day: '19-04-2026', time: '15:20:44', location: 'Main Entrance', description: 'Known VIP identified (Identity: Admin). System logged entry.', severity: 'Info', status: 'Logged' },
];

const AlertsPanel = () => {
  const [filter, setFilter] = useState('Recent');
  const [searchTerm, setSearchTerm] = useState('');

  // Filtering Logic
  const filteredAlerts = mockAlerts.filter(alert => {
    // 1. Filter by Timeframe
    let matchesTimeframe = true;
    if (filter === 'Recent') matchesTimeframe = alert.day === 'Today';
    else if (filter === 'Week') matchesTimeframe = alert.day === 'Today' || alert.day === 'Yesterday';
    else if (filter === 'Month') matchesTimeframe = true; // All mock data is within a month
    
    // 2. Filter by Search Term
    const matchesSearch = 
      alert.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      alert.location.toLowerCase().includes(searchTerm.toLowerCase());
      
    return matchesTimeframe && matchesSearch;
  });

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'Critical': return 'text-rose-400 bg-rose-400/10 border-rose-400/20';
      case 'High': return 'text-orange-400 bg-orange-400/10 border-orange-400/20';
      case 'Medium': return 'text-amber-400 bg-amber-400/10 border-amber-400/20';
      case 'Low': return 'text-blue-400 bg-blue-400/10 border-blue-400/20';
      default: return 'text-slate-400 bg-slate-400/10 border-slate-400/20';
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white mb-1">Alerts Panel</h1>
          <p className="text-slate-400">Manage and review all system-generated security alerts</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="relative group">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-hover:text-indigo-400 transition-colors" />
            <select 
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="pl-10 pr-4 py-2 bg-slate-900/50 border border-slate-700 rounded-lg text-sm text-slate-300 focus:outline-none focus:border-indigo-500 transition-all cursor-pointer appearance-none min-w-[160px]"
            >
              <option value="Recent">Recent Alerts</option>
              <option value="Week">Past Week</option>
              <option value="Month">Past Month</option>
              <option value="Overall">Overall Alerts</option>
            </select>
          </div>
          <button className="p-2 bg-slate-900/50 border border-slate-700 rounded-lg text-slate-400 hover:text-white hover:border-slate-500 transition-all">
            <Download className="w-5 h-5" />
          </button>
        </div>
      </header>

      <div className="glass-panel overflow-hidden border border-slate-700/50 shadow-2xl">
        <div className="p-4 border-b border-slate-700/50 bg-slate-800/30 flex items-center justify-between">
          <div className="relative max-w-sm w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input 
              type="text" 
              placeholder="Search alerts by location or description..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-950/50 border border-slate-700 rounded-lg text-sm text-slate-300 focus:outline-none focus:border-indigo-500 transition-all"
            />
          </div>
          <div className="text-xs text-slate-500">
            Showing {filteredAlerts.length} alerts
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-900/80 text-slate-400 text-xs uppercase tracking-wider font-semibold">
                <th className="px-6 py-4 border-b border-slate-700/50">Day</th>
                <th className="px-6 py-4 border-b border-slate-700/50">Time</th>
                <th className="px-6 py-4 border-b border-slate-700/50">Location</th>
                <th className="px-6 py-4 border-b border-slate-700/50">Description</th>
                <th className="px-6 py-4 border-b border-slate-700/50 text-center">Severity</th>
                <th className="px-6 py-4 border-b border-slate-700/50 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/30">
              {filteredAlerts.map((alert) => (
                <tr key={alert.id} className="hover:bg-indigo-500/5 transition-colors group">
                  <td className="px-6 py-4 text-sm text-slate-300 font-medium whitespace-nowrap">{alert.day}</td>
                  <td className="px-6 py-4 text-sm text-slate-400 whitespace-nowrap">{alert.time}</td>
                  <td className="px-6 py-4 text-sm font-medium text-indigo-300 whitespace-nowrap">
                    <span className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-indigo-500"></div>
                      {alert.location}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-400 max-w-md truncate group-hover:text-slate-200 transition-colors" title={alert.description}>
                    {alert.description}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase border ${getSeverityColor(alert.severity)}`}>
                      {alert.severity}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button className="p-1.5 hover:bg-slate-700 rounded-md text-slate-400 hover:text-indigo-400 transition-colors" title="View Recording">
                        <ExternalLink className="w-4 h-4" />
                      </button>
                      <button className="p-1.5 hover:bg-slate-700 rounded-md text-slate-400 hover:text-rose-400 transition-colors" title="Delete Alert">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        <div className="p-4 border-t border-slate-700/50 bg-slate-900/30 flex items-center justify-center">
          <button className="text-sm text-slate-500 hover:text-indigo-400 transition-colors font-medium">
            Load More Alerts
          </button>
        </div>
      </div>
    </div>
  );
};

export default AlertsPanel;
