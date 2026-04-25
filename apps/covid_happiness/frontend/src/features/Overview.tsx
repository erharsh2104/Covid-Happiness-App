import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Activity, Heart, Globe, Shield, Info, ArrowRight } from 'lucide-react';
import { cn } from '../lib/utils';

interface OverviewProps {
  stats: {
    total_cases: number;
    total_deaths: number;
    num_countries: number;
    latest_date: string;
  } | null;
  onNavigate: (view: string) => void;
}

export function Overview({ stats, onNavigate }: OverviewProps) {
  const statItems = [
    { label: 'Total Cases', value: stats?.total_cases.toLocaleString() || '---', icon: Activity, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Total Deaths', value: stats?.total_deaths.toLocaleString() || '---', icon: Shield, color: 'text-rose-600', bg: 'bg-rose-50' },
    { label: 'Countries Tracked', value: stats?.num_countries.toString() || '---', icon: Globe, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Latest Update', value: stats?.latest_date || '---', icon: Info, color: 'text-amber-600', bg: 'bg-amber-50' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Hero Section */}
      <section className="relative rounded-2xl overflow-hidden h-[400px] shadow-xl">
        <div 
          className="absolute inset-0 bg-cover bg-center transition-transform duration-700 hover:scale-105"
          style={{ backgroundImage: 'url("./assets/hero-data-visualization-1.jpg")' }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-900/90 via-slate-900/40 to-transparent" />
        <div className="relative h-full flex flex-col justify-center px-8 md:px-12 max-w-3xl space-y-4">
          <Badge variant="outline" className="w-fit border-blue-400 text-blue-400 bg-blue-950/30 backdrop-blur-sm px-3 py-1">
            Global Health & Wellbeing Analysis
          </Badge>
          <h1 className="font-heading text-4xl md:text-5xl font-bold text-white tracking-tight leading-tight">
            The Intersection of <span className="text-blue-400 text-glow">Global Health</span> and Worldwide Happiness
          </h1>
          <p className="text-slate-200 text-lg md:text-xl max-w-xl leading-relaxed">
            Exploring how the COVID-19 pandemic reshaped global wellbeing, social support, and economic resilience through data-driven insights.
          </p>
          <div className="flex flex-wrap gap-4 pt-4">
            <Button size="lg" onClick={() => onNavigate('analytics')} className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-8 shadow-lg shadow-blue-900/20">
              Explore Analytics <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
            <Button size="lg" variant="outline" onClick={() => onNavigate('explorer')} className="bg-white/10 backdrop-blur-md border-white/20 text-white hover:bg-white/20">
              View Global Data
            </Button>
          </div>
        </div>
      </section>

      {/* Stat Row */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statItems.map((item, idx) => (
          <Card key={idx} className="hover:shadow-md transition-shadow duration-200 border-slate-200/60">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div className={cn("p-2.5 rounded-xl", item.bg)}>
                  <item.icon className={cn("h-5 w-5", item.color)} />
                </div>
              </div>
              <div>
                <div className="text-2xl font-bold font-heading tracking-tight text-slate-900">{item.value}</div>
                <div className="text-sm font-medium text-slate-500">{item.label}</div>
              </div>
            </CardContent>
          </Card>
        ))}
      </section>

      {/* Feature Cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="group overflow-hidden border-none shadow-lg">
          <div className="relative h-64">
            <div 
              className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-110"
              style={{ backgroundImage: 'url("./assets/card-global-map.jpg")' }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 to-transparent" />
            <div className="absolute bottom-0 left-0 p-6">
              <div className="flex items-center gap-2 mb-2">
                <Activity className="h-5 w-5 text-blue-400" />
                <span className="text-blue-400 font-semibold uppercase tracking-wider text-xs">Analytics</span>
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">Global Health Impact</h3>
              <p className="text-slate-300 text-sm max-w-md line-clamp-2">
                Detailed metrics on COVID-19 progression and its relationship with health infrastructure across 180+ countries.
              </p>
              <Button variant="link" className="text-white p-0 h-auto mt-4 group-hover:translate-x-1 transition-transform" onClick={() => onNavigate('analytics')}>
                Explore impact reports →
              </Button>
            </div>
          </div>
        </Card>

        <Card className="group overflow-hidden border-none shadow-lg">
          <div className="relative h-64">
            <div 
              className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-110"
              style={{ backgroundImage: 'url("./assets/card-happy-people.jpg")' }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 to-transparent" />
            <div className="absolute bottom-0 left-0 p-6">
              <div className="flex items-center gap-2 mb-2">
                <Heart className="h-5 w-5 text-rose-400" />
                <span className="text-rose-400 font-semibold uppercase tracking-wider text-xs">Insights</span>
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">Happiness & Wellbeing</h3>
              <p className="text-slate-300 text-sm max-w-md line-clamp-2">
                How social support, freedom, and economic indicators correlate with national happiness levels during crises.
              </p>
              <Button variant="link" className="text-white p-0 h-auto mt-4 group-hover:translate-x-1 transition-transform" onClick={() => onNavigate('explorer')}>
                Explore wellbeing data →
              </Button>
            </div>
          </div>
        </Card>
      </section>

      {/* Info Section */}
      <section className="bg-slate-50 rounded-2xl p-8 border border-slate-200/60 flex flex-col md:flex-row items-center gap-8">
        <div className="flex-1 space-y-4">
          <h2 className="text-2xl font-bold font-heading text-slate-900">About the Datasets</h2>
          <p className="text-slate-600 leading-relaxed">
            This dashboard synthesizes data from the <strong>Johns Hopkins University COVID-19 Dashboard</strong> and the <strong>World Happiness Report</strong>. By merging these high-fidelity sources, we can observe multi-dimensional correlations between pandemic health outcomes and the underlying factors that drive human wellbeing.
          </p>
          <div className="flex items-center gap-6 pt-2">
            <div className="flex flex-col">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Primary Source</span>
              <img src="./assets/logo-who-int.png" alt="WHO" className="h-8 object-contain opacity-80" />
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Happiness Data</span>
              <img src="./assets/logo-worldhappiness-report.png" alt="WHR" className="h-8 object-contain opacity-80" />
            </div>
          </div>
        </div>
        <div className="hidden lg:block w-px h-32 bg-slate-200" />
        <div className="grid grid-cols-2 gap-4 w-full md:w-auto lg:min-w-[300px]">
          <div className="space-y-1">
            <div className="text-blue-600 font-bold text-xl">180+</div>
            <div className="text-xs text-slate-500 uppercase font-medium">Countries</div>
          </div>
          <div className="space-y-1">
            <div className="text-blue-600 font-bold text-xl">20+</div>
            <div className="text-xs text-slate-500 uppercase font-medium">Indicators</div>
          </div>
          <div className="space-y-1">
            <div className="text-blue-600 font-bold text-xl">Real-time</div>
            <div className="text-xs text-slate-500 uppercase font-medium">Updates</div>
          </div>
          <div className="space-y-1">
            <div className="text-blue-600 font-bold text-xl">100%</div>
            <div className="text-xs text-slate-500 uppercase font-medium">Verified</div>
          </div>
        </div>
      </section>
    </div>
  );
}
