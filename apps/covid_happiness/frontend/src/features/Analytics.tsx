import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../components/ui/tabs';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '../components/ui/select';
import { Badge } from '../components/ui/badge';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ScatterChart, Scatter, ZAxis, Cell, Legend } from 'recharts';
import { rpcCall } from '../api';
import { BarChart3, ScatterChart as ScatterIcon, Grid3X3, Filter } from 'lucide-react';
import { cn } from '../lib/utils';

export function Analytics() {
  const [topMetric, setTopMetric] = useState('Total Cases');
  const [topData, setTopData] = useState<any[]>([]);
  const [mergedData, setMergedData] = useState<any[]>([]);
  const [corrMatrix, setCorrMatrix] = useState<any>(null);
  const [scatterX, setScatterX] = useState('Score');
  const [scatterY, setScatterY] = useState('Total Cases');
  const [loading, setLoading] = useState(true);

  const happinessMetrics = ['Score', 'GDP per capita', 'Social support', 'Healthy life expectancy', 'Freedom to make life choices', 'Generosity', 'Perceptions of corruption'];
  const covidMetrics = ['Total Cases', 'Total Deaths'];

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [top, merged, corr] = await Promise.all([
          rpcCall({ func: 'get_top_countries', args: { metric: topMetric, limit: 10 } }),
          rpcCall({ func: 'get_merged_data' }),
          rpcCall({ func: 'get_correlation_matrix' })
        ]);
        setTopData(top);
        setMergedData(merged);
        setCorrMatrix(corr);
      } catch (err) {
        console.error("Fetch Analytics failed:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [topMetric]);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white/95 backdrop-blur-md shadow-xl rounded-lg border border-slate-200 p-4 animate-in zoom-in-95 duration-200">
          <p className="font-bold text-slate-900 mb-2">{label || payload[0].payload.Country || payload[0].payload.country}</p>
          {payload.map((item: any, i: number) => (
            <div key={i} className="flex items-center justify-between gap-6 text-sm">
              <span className="text-slate-500">{item.name}:</span>
              <span className="font-mono font-semibold text-slate-900">{typeof item.value === 'number' ? item.value.toLocaleString() : item.value}</span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  const renderTopTen = () => (
    <Card className="shadow-lg border-slate-200/60 overflow-hidden">
      <CardHeader className="bg-slate-50/50 border-b border-slate-100 pb-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-blue-100 p-2 rounded-lg">
              <BarChart3 className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <CardTitle className="font-heading text-lg">Top 10 Rankings</CardTitle>
              <CardDescription>Global leaders by selected health and wellbeing metric</CardDescription>
            </div>
          </div>
          <Select value={topMetric} onValueChange={setTopMetric}>
            <SelectTrigger className="w-full sm:w-48 bg-white">
              <SelectValue placeholder="Select Metric" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Total Cases">Total Cases</SelectItem>
              <SelectItem value="Total Deaths">Total Deaths</SelectItem>
              <SelectItem value="Happiness Score">Happiness Score</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent className="pt-8">
        <div className="h-[400px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={topData} layout="vertical" margin={{ left: 40, right: 40, top: 10, bottom: 10 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="hsl(var(--slate-200))" />
              <XAxis type="number" hide />
              <YAxis 
                dataKey="country" 
                type="category" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 13, fontWeight: 500, fill: 'hsl(var(--slate-600))' }}
                width={120}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'hsl(var(--slate-50))' }} />
              <Bar 
                dataKey="value" 
                name={topMetric}
                radius={[0, 4, 4, 0]} 
                barSize={24}
              >
                {topData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={topMetric.includes('Happiness') ? 'hsl(var(--rose-500))' : 'hsl(var(--blue-500))'} fillOpacity={1 - index * 0.05} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );

  const renderCorrelationMatrix = () => {
    if (!corrMatrix) return null;
    const { columns, data } = corrMatrix;
    
    // Normalize correlation value (0-1) for color mapping
    const getColor = (val: number) => {
      const alpha = Math.abs(val);
      if (val > 0) return `rgba(2, 132, 199, ${alpha})`; // Blue for positive
      return `rgba(225, 29, 72, ${alpha})`; // Red for negative
    };

    return (
      <Card className="shadow-lg border-slate-200/60 overflow-hidden">
        <CardHeader className="bg-slate-50/50 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="bg-emerald-100 p-2 rounded-lg">
              <Grid3X3 className="h-5 w-5 text-emerald-600" />
            </div>
            <div>
              <CardTitle className="font-heading text-lg">Correlation Matrix</CardTitle>
              <CardDescription>Visualizing relationships between health outcomes and wellbeing indicators</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="overflow-x-auto">
            <div className="min-w-[800px] pb-4">
              <div className="grid grid-cols-10 border-b border-slate-200 pb-2">
                <div className="col-span-2"></div>
                {columns.map((col: string, i: number) => (
                  <div key={i} className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter text-center px-1 truncate rotate-[-45deg] origin-bottom-left h-20 mb-2">
                    {col}
                  </div>
                ))}
              </div>
              <div className="mt-4">
                {data.map((row: number[], i: number) => (
                  <div key={i} className="grid grid-cols-10 h-12 border-b border-slate-50 last:border-none">
                    <div className="col-span-2 flex items-center pr-4 font-semibold text-[11px] text-slate-600 truncate uppercase tracking-tighter">
                      {columns[i]}
                    </div>
                    {row.map((val: number, j: number) => (
                      <div 
                        key={j} 
                        className="flex items-center justify-center text-[10px] font-mono font-bold transition-all hover:scale-105 cursor-help"
                        style={{ backgroundColor: getColor(val), color: Math.abs(val) > 0.4 ? 'white' : 'rgba(0,0,0,0.6)' }}
                        title={`${columns[i]} vs ${columns[j]}: ${val.toFixed(3)}`}
                      >
                        {val.toFixed(2)}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="mt-6 flex justify-center gap-6">
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-sm bg-blue-600" />
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Positively Correlated</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-sm bg-rose-600" />
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Negatively Correlated</span>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  const renderScatterPlot = () => (
    <Card className="shadow-lg border-slate-200/60 overflow-hidden">
      <CardHeader className="bg-slate-50/50 border-b border-slate-100 pb-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-amber-100 p-2 rounded-lg">
              <ScatterIcon className="h-5 w-5 text-amber-600" />
            </div>
            <div>
              <CardTitle className="font-heading text-lg">Global Scatter Explorer</CardTitle>
              <CardDescription>Explore multi-dimensional correlations across countries</CardDescription>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">X-Axis</span>
              <Select value={scatterX} onValueChange={setScatterX}>
                <SelectTrigger className="h-8 w-32 text-xs bg-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[...happinessMetrics, ...covidMetrics].map(m => <SelectItem key={m} value={m} className="text-xs">{m}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Y-Axis</span>
              <Select value={scatterY} onValueChange={setScatterY}>
                <SelectTrigger className="h-8 w-32 text-xs bg-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[...happinessMetrics, ...covidMetrics].map(m => <SelectItem key={m} value={m} className="text-xs">{m}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-8">
        <div className="h-[500px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={true} horizontal={true} stroke="hsl(var(--slate-200))" />
              <XAxis 
                type="number" 
                dataKey={scatterX} 
                name={scatterX} 
                unit="" 
                stroke="hsl(var(--slate-500))" 
                tick={{ fontSize: 11 }}
                label={{ value: scatterX, position: 'insideBottom', offset: -10, fontSize: 12, fill: 'hsl(var(--slate-400))', fontWeight: 'bold' }}
              />
              <YAxis 
                type="number" 
                dataKey={scatterY} 
                name={scatterY} 
                unit="" 
                stroke="hsl(var(--slate-500))" 
                tick={{ fontSize: 11 }}
                label={{ value: scatterY, angle: -90, position: 'insideLeft', offset: 0, fontSize: 12, fill: 'hsl(var(--slate-400))', fontWeight: 'bold' }}
              />
              <ZAxis range={[50, 400]} />
              <Tooltip content={<CustomTooltip />} />
              <Scatter 
                name="Countries" 
                data={mergedData} 
                fill="hsl(var(--blue-500))" 
                fillOpacity={0.6}
                stroke="hsl(var(--blue-600))"
                strokeWidth={1}
              />
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold font-heading text-slate-900">Health & Happiness Analytics</h2>
          <p className="text-slate-500">Cross-referencing pandemic data with wellbeing metrics</p>
        </div>
        <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100 border-none font-semibold">
          183 Countries Processed
        </Badge>
      </div>

      <Tabs defaultValue="rankings" className="space-y-6">
        <TabsList className="bg-slate-100/50 border border-slate-200 p-1 h-auto">
          <TabsTrigger value="rankings" className="data-[state=active]:bg-white data-[state=active]:shadow-sm px-6 py-2">
            <BarChart3 className="h-4 w-4 mr-2" /> Global Rankings
          </TabsTrigger>
          <TabsTrigger value="correlation" className="data-[state=active]:bg-white data-[state=active]:shadow-sm px-6 py-2">
            <Grid3X3 className="h-4 w-4 mr-2" /> Correlation Matrix
          </TabsTrigger>
          <TabsTrigger value="explorer" className="data-[state=active]:bg-white data-[state=active]:shadow-sm px-6 py-2">
            <ScatterIcon className="h-4 w-4 mr-2" /> Scatter Explorer
          </TabsTrigger>
        </TabsList>

        <TabsContent value="rankings" className="mt-0">{renderTopTen()}</TabsContent>
        <TabsContent value="correlation" className="mt-0">{renderCorrelationMatrix()}</TabsContent>
        <TabsContent value="explorer" className="mt-0">{renderScatterPlot()}</TabsContent>
      </Tabs>
    </div>
  );
}
