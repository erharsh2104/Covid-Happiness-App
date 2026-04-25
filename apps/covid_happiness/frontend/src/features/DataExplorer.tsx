import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../components/ui/table';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { ScrollArea } from '../components/ui/scroll-area';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { rpcCall } from '../api';
import { Search, Globe, ChevronRight, Activity, Shield, TrendingUp, Info } from 'lucide-react';
import { cn } from '../lib/utils';

export function DataExplorer() {
  const [data, setData] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [selectedCountry, setSelectedCountry] = useState<string | null>(null);
  const [timeSeries, setTimeSeries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingSeries, setLoadingSeries] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const result = await rpcCall({ func: 'get_merged_data' });
        setData(result);
      } catch (err) {
        console.error("Fetch Explorer failed:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    if (!selectedCountry) return;
    const fetchSeries = async () => {
      setLoadingSeries(true);
      try {
        const result = await rpcCall({ func: 'get_time_series', args: { country: selectedCountry } });
        setTimeSeries(result);
      } catch (err) {
        console.error("Fetch Time Series failed:", err);
      } finally {
        setLoadingSeries(false);
      }
    };
    fetchSeries();
  }, [selectedCountry]);

  const filteredData = useMemo(() => {
    return data.filter(item => 
      item.Country.toLowerCase().includes(search.toLowerCase())
    ).sort((a, b) => b['Total Cases'] - a['Total Cases']);
  }, [data, search]);

  const selectedData = useMemo(() => {
    return data.find(d => d.Country === selectedCountry);
  }, [data, selectedCountry]);

  return (
    <div className="flex flex-col lg:flex-row gap-8 animate-in slide-in-from-right-4 duration-500">
      {/* Table Side */}
      <div className={cn("flex-1 space-y-4", selectedCountry && "hidden lg:block lg:max-w-md xl:max-w-xl")}>
        <div className="flex items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input 
              placeholder="Search country..." 
              value={search} 
              onChange={e => setSearch(e.target.value)}
              className="pl-10 h-11 bg-white border-slate-200/60 shadow-sm focus:ring-blue-500/20"
            />
          </div>
          <Badge variant="secondary" className="h-11 px-4 text-slate-600 font-bold tracking-widest uppercase border-slate-200">
            {filteredData.length} Countries
          </Badge>
        </div>

        <Card className="border-slate-200/60 shadow-lg h-[calc(100vh-300px)] lg:h-[calc(100vh-250px)] flex flex-col overflow-hidden">
          <CardHeader className="p-0 border-b bg-slate-50/50">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent border-none">
                  <TableHead className="w-12 text-center text-[10px] font-bold uppercase tracking-widest">#</TableHead>
                  <TableHead className="font-bold text-[10px] uppercase tracking-widest">Country</TableHead>
                  <TableHead className="text-right font-bold text-[10px] uppercase tracking-widest pr-6">Score</TableHead>
                </TableRow>
              </TableHeader>
            </Table>
          </CardHeader>
          <ScrollArea className="flex-1">
            <Table>
              <TableBody>
                {filteredData.map((item, i) => (
                  <TableRow 
                    key={item.Country} 
                    className={cn(
                      "cursor-pointer transition-colors group",
                      selectedCountry === item.Country ? "bg-blue-50/80 hover:bg-blue-50" : "hover:bg-slate-50"
                    )}
                    onClick={() => setSelectedCountry(item.Country)}
                  >
                    <TableCell className="w-12 text-center font-mono text-xs text-slate-400">{i + 1}</TableCell>
                    <TableCell className="font-semibold text-slate-700">
                      <div className="flex items-center gap-3">
                        <Globe className="h-3.5 w-3.5 text-slate-300 group-hover:text-blue-500 transition-colors" />
                        {item.Country}
                      </div>
                    </TableCell>
                    <TableCell className="text-right pr-6">
                      <div className="flex flex-col items-end gap-1">
                        <span className="font-mono font-bold text-slate-900">{item.Score.toFixed(2)}</span>
                        <div className="w-16 h-1 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full bg-rose-400" style={{ width: `${(item.Score / 8) * 100}%` }} />
                        </div>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </ScrollArea>
        </Card>
      </div>

      {/* Detail Side */}
      <div className={cn("flex-1 space-y-6", !selectedCountry && "hidden lg:block")}>
        {selectedCountry ? (
          <div className="space-y-6 animate-in fade-in duration-300">
            <header className="flex flex-col sm:flex-row items-start justify-between gap-4">
              <div className="space-y-1">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setSelectedCountry(null)}
                  className="lg:hidden -ml-2 text-slate-500"
                >
                  <ChevronRight className="h-4 w-4 mr-1 rotate-180" /> Back to list
                </Button>
                <div className="flex items-center gap-3">
                  <div className="bg-blue-600 p-2 rounded-xl">
                    <Globe className="h-6 w-6 text-white" />
                  </div>
                  <h2 className="text-3xl font-bold font-heading text-slate-900">{selectedCountry}</h2>
                </div>
                <div className="flex items-center gap-4 text-sm text-slate-500 pt-1">
                  <div className="flex items-center gap-1">
                    <Shield className="h-3.5 w-3.5" /> 
                    <span>Region: Health Tracking Active</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <TrendingUp className="h-3.5 w-3.5" /> 
                    <span>Reporting Since: 2020</span>
                  </div>
                </div>
              </div>
              <Badge variant="outline" className="px-3 py-1 bg-white text-slate-900 shadow-sm border-slate-200">
                Happiness Rank: {selectedData?.['Overall rank'] || 'N/A'}
              </Badge>
            </header>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <Card className="bg-blue-50/30 border-blue-100 shadow-none">
                <CardContent className="p-4">
                  <div className="text-xs font-bold text-blue-500 uppercase tracking-widest mb-1">Total Cases</div>
                  <div className="text-xl font-bold font-heading text-blue-900">{selectedData?.['Total Cases'].toLocaleString()}</div>
                </CardContent>
              </Card>
              <Card className="bg-rose-50/30 border-rose-100 shadow-none">
                <CardContent className="p-4">
                  <div className="text-xs font-bold text-rose-500 uppercase tracking-widest mb-1">Total Deaths</div>
                  <div className="text-xl font-bold font-heading text-rose-900">{selectedData?.['Total Deaths'].toLocaleString()}</div>
                </CardContent>
              </Card>
              <Card className="bg-emerald-50/30 border-emerald-100 shadow-none">
                <CardContent className="p-4">
                  <div className="text-xs font-bold text-emerald-500 uppercase tracking-widest mb-1">Happiness Score</div>
                  <div className="text-xl font-bold font-heading text-emerald-900">{selectedData?.Score.toFixed(3)}</div>
                </CardContent>
              </Card>
              <Card className="bg-amber-50/30 border-amber-100 shadow-none">
                <CardContent className="p-4">
                  <div className="text-xs font-bold text-amber-500 uppercase tracking-widest mb-1">GDP Component</div>
                  <div className="text-xl font-bold font-heading text-amber-900">{selectedData?.['GDP per capita'].toFixed(3)}</div>
                </CardContent>
              </Card>
            </div>

            <Card className="shadow-lg border-slate-200/60 overflow-hidden">
              <CardHeader className="bg-slate-50/50 border-b border-slate-100 flex flex-row items-center justify-between py-4">
                <div className="flex items-center gap-3">
                  <div className="bg-blue-100 p-2 rounded-lg">
                    <Activity className="h-4 w-4 text-blue-600" />
                  </div>
                  <CardTitle className="font-heading text-lg">Time Series progression</CardTitle>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-blue-600">
                    <div className="h-2 w-2 rounded-full bg-blue-500" /> Cases
                  </div>
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-rose-600">
                    <div className="h-2 w-2 rounded-full bg-rose-500" /> Deaths
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-8">
                <div className="h-[350px] w-full">
                  {loadingSeries ? (
                    <div className="h-full w-full flex items-center justify-center">
                      <div className="animate-spin h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full" />
                    </div>
                  ) : timeSeries.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={timeSeries} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                        <defs>
                          <linearGradient id="colorCases" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="hsl(var(--blue-500))" stopOpacity={0.2}/>
                            <stop offset="95%" stopColor="hsl(var(--blue-500))" stopOpacity={0}/>
                          </linearGradient>
                          <linearGradient id="colorDeaths" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="hsl(var(--rose-500))" stopOpacity={0.2}/>
                            <stop offset="95%" stopColor="hsl(var(--rose-500))" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--slate-200))" />
                        <XAxis 
                          dataKey="date" 
                          axisLine={false} 
                          tickLine={false} 
                          tick={{ fontSize: 10, fill: 'hsl(var(--slate-400))' }}
                          minTickGap={40}
                        />
                        <YAxis 
                          axisLine={false} 
                          tickLine={false} 
                          tick={{ fontSize: 10, fill: 'hsl(var(--slate-400))' }}
                        />
                        <Tooltip content={({ active, payload, label }) => {
                          if (active && payload && payload.length) {
                            return (
                              <div className="bg-white/95 backdrop-blur shadow-lg rounded-lg border border-slate-200 p-3">
                                <p className="font-bold text-xs text-slate-900 mb-2 uppercase tracking-widest">{label}</p>
                                <div className="space-y-1">
                                  <div className="flex items-center justify-between gap-6 text-xs">
                                    <span className="text-blue-600 font-bold uppercase tracking-widest">Cases</span>
                                    <span className="font-mono font-bold">{payload[0].value.toLocaleString()}</span>
                                  </div>
                                  <div className="flex items-center justify-between gap-6 text-xs">
                                    <span className="text-rose-600 font-bold uppercase tracking-widest">Deaths</span>
                                    <span className="font-mono font-bold">{payload[1].value.toLocaleString()}</span>
                                  </div>
                                </div>
                              </div>
                            );
                          }
                          return null;
                        }} />
                        <Area type="monotone" dataKey="cases" stroke="hsl(var(--blue-500))" strokeWidth={3} fillOpacity={1} fill="url(#colorCases)" />
                        <Area type="monotone" dataKey="deaths" stroke="hsl(var(--rose-500))" strokeWidth={3} fillOpacity={1} fill="url(#colorDeaths)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full w-full flex flex-col items-center justify-center text-slate-400 bg-slate-50 rounded-xl border-2 border-dashed border-slate-200">
                      <Info className="h-10 w-10 mb-2 opacity-20" />
                      <p className="font-medium">No time series data available for this country</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <Card className="shadow-md border-slate-200/60">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-heading font-bold uppercase tracking-widest text-slate-400">Social Support</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-end justify-between">
                    <div className="text-3xl font-bold font-mono text-emerald-600">{selectedData?.['Social support'].toFixed(4)}</div>
                    <Badge className="bg-emerald-50 text-emerald-700 hover:bg-emerald-50 border-emerald-100">Index Score</Badge>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500" style={{ width: `${(selectedData?.['Social support'] / 2) * 100}%` }} />
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-md border-slate-200/60">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-heading font-bold uppercase tracking-widest text-slate-400">Healthy Life Exp.</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-end justify-between">
                    <div className="text-3xl font-bold font-mono text-blue-600">{selectedData?.['Healthy life expectancy'].toFixed(4)}</div>
                    <Badge className="bg-blue-50 text-blue-700 hover:bg-blue-50 border-blue-100">Index Score</Badge>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-500" style={{ width: `${(selectedData?.['Healthy life expectancy'] / 1.5) * 100}%` }} />
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        ) : (
          <div className="h-full min-h-[500px] flex flex-col items-center justify-center space-y-4 border-2 border-dashed border-slate-200/60 rounded-3xl bg-slate-50/50">
            <div className="bg-white p-6 rounded-full shadow-lg border border-slate-100">
              <Globe className="h-12 w-12 text-blue-500 animate-pulse" />
            </div>
            <div className="text-center">
              <h3 className="text-xl font-bold font-heading text-slate-900">Select a country</h3>
              <p className="text-slate-500 max-w-xs mx-auto">Click on a country from the table to view detailed health and wellbeing progression</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
