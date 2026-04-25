import React, { useState, useEffect, useCallback } from 'react';
import { Overview } from './features/Overview';
import { Analytics } from './features/Analytics';
import { DataExplorer } from './features/DataExplorer';
import { Button } from './components/ui/button';
import { Separator } from './components/ui/separator';
import { rpcCall } from './api';
import { LayoutDashboard, BarChart3, Database, Heart, Activity, Github } from 'lucide-react';
import { SiReact, SiPython, SiPandas } from 'react-icons/si';
import { cn } from './lib/utils';

type View = 'overview' | 'analytics' | 'explorer';

export default function App() {
  const [activeView, setActiveView] = useState<View>('overview');
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = useCallback(async () => {
    try {
      const data = await rpcCall({ func: 'get_summary_stats' });
      setStats(data);
    } catch (err) {
      console.error("Fetch Stats failed:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    console.log("RENDER_SUCCESS");
    fetchStats();
  }, [fetchStats]);

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'explorer', label: 'Data Explorer', icon: Database },
  ];

  return (
    <div className="min-h-screen flex flex-col font-sans selection:bg-blue-100 selection:text-blue-900 bg-slate-50 relative overflow-hidden">
      {/* Background Texture Wash */}
      <div 
        className="absolute inset-0 pointer-events-none opacity-5 bg-repeat"
        style={{ backgroundImage: 'url("./assets/texture-mesh-gradient-1.jpg")' }}
      />

      {/* Header */}
      <header className="sticky top-0 z-50 border-b bg-white/80 backdrop-blur-xl supports-[backdrop-filter]:bg-white/60">
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3 group cursor-pointer" onClick={() => setActiveView('overview')}>
            <div className="bg-blue-600 p-2 rounded-xl group-hover:scale-110 transition-transform">
              <Activity className="h-5 w-5 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="font-heading font-bold text-slate-900 leading-none">CovidHappiness</span>
              <span className="text-[10px] font-bold text-blue-600 uppercase tracking-widest mt-0.5">Global Analysis</span>
            </div>
          </div>

          <nav className="hidden md:flex items-center bg-slate-100/50 border border-slate-200 p-1 rounded-xl">
            {navItems.map(item => (
              <button
                key={item.id}
                onClick={() => setActiveView(item.id as View)}
                className={cn(
                  "flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-semibold transition-all",
                  activeView === item.id 
                    ? "bg-white text-blue-600 shadow-sm" 
                    : "text-slate-500 hover:text-slate-900"
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <Badge variant="outline" className="hidden sm:flex bg-blue-50/50 border-blue-100 text-blue-600 text-[10px] uppercase font-bold tracking-widest">
              Live Data
            </Badge>
            <Button variant="ghost" size="icon" className="md:hidden">
              <BarChart3 className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 md:px-6 py-8 relative">
        {activeView === 'overview' && <Overview stats={stats} onNavigate={(v) => setActiveView(v as View)} />}
        {activeView === 'analytics' && <Analytics />}
        {activeView === 'explorer' && <DataExplorer />}
      </main>

      {/* Footer */}
      <footer className="border-t bg-white py-12">
        <div className="max-w-7xl mx-auto px-4 md:px-6 flex flex-col md:flex-row justify-between items-start gap-8">
          <div className="space-y-4 max-w-sm">
            <div className="flex items-center gap-3">
              <div className="bg-blue-600 p-2 rounded-xl">
                <Activity className="h-5 w-5 text-white" />
              </div>
              <span className="font-heading font-bold text-slate-900">CovidHappiness Analysis</span>
            </div>
            <p className="text-sm text-slate-500 leading-relaxed">
              Professional-grade data analytics platform exploring the intersection of global health outcomes and worldwide wellbeing indicators. Built with research-verified data from WHO and WHR.
            </p>
            <div className="flex items-center gap-4 text-slate-400">
              <SiReact className="h-5 w-5 hover:text-blue-500 transition-colors" />
              <SiPython className="h-5 w-5 hover:text-blue-600 transition-colors" />
              <SiPandas className="h-5 w-5 hover:text-blue-900 transition-colors" />
              <Separator orientation="vertical" className="h-4" />
              <Github className="h-5 w-5 hover:text-slate-900 transition-colors" />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-12">
            <div className="space-y-4">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-widest">Platform</h4>
              <ul className="space-y-2 text-sm text-slate-500">
                <li><button onClick={() => setActiveView('overview')} className="hover:text-blue-600 transition-colors">Overview</button></li>
                <li><button onClick={() => setActiveView('analytics')} className="hover:text-blue-600 transition-colors">Analytics</button></li>
                <li><button onClick={() => setActiveView('explorer')} className="hover:text-blue-600 transition-colors">Data Explorer</button></li>
              </ul>
            </div>
            <div className="space-y-4">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-widest">Research</h4>
              <ul className="space-y-2 text-sm text-slate-500">
                <li className="hover:text-blue-600 transition-colors cursor-help">Methodology</li>
                <li className="hover:text-blue-600 transition-colors cursor-help">Data Sources</li>
                <li className="hover:text-blue-600 transition-colors cursor-help">Privacy Policy</li>
              </ul>
            </div>
            <div className="space-y-4 hidden sm:block">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-widest">Connect</h4>
              <ul className="space-y-2 text-sm text-slate-500">
                <li className="hover:text-blue-600 transition-colors cursor-help">API Docs</li>
                <li className="hover:text-blue-600 transition-colors cursor-help">Contact Team</li>
                <li className="hover:text-blue-600 transition-colors cursor-help">Support</li>
              </ul>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 md:px-6 pt-12">
          <Separator className="bg-slate-100" />
          <div className="pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-slate-400 font-medium">
            <p>© 2026 CovidHappiness Analytics. Global Health Rights Reserved.</p>
            <div className="flex items-center gap-6">
              <span className="flex items-center gap-1.5"><div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" /> System Operational</span>
              <span>Version 2.4.0-prod</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-xl border-t z-50 px-4 py-3">
        <div className="flex justify-around items-center">
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => setActiveView(item.id as View)}
              className={cn(
                "flex flex-col items-center gap-1 transition-all",
                activeView === item.id ? "text-blue-600" : "text-slate-400"
              )}
            >
              <item.icon className="h-5 w-5" />
              <span className="text-[10px] font-bold uppercase tracking-widest">{item.label.split(' ')[0]}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}

function Badge({ children, variant = 'default', className }: { children: React.ReactNode, variant?: 'default' | 'outline' | 'secondary', className?: string }) {
  const variants = {
    default: 'bg-blue-600 text-white border-transparent',
    outline: 'border-slate-200 text-slate-900',
    secondary: 'bg-slate-100 text-slate-900 border-transparent'
  };
  return (
    <div className={cn("inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2", variants[variant], className)}>
      {children}
    </div>
  );
}
