'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { 
  Users, 
  FileText, 
  Calendar, 
  TrendingUp, 
  ArrowUpRight, 
  CheckCircle2, 
  UserCheck, 
  Clock, 
  Briefcase 
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, LineChart, Line, AreaChart, Area 
} from 'recharts';

export default function RecruitmentDashboard() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [dateFilter, setDateFilter] = useState<'today' | 'week' | 'month' | 'year' | 'custom'>('month');
  const [customRange, setCustomRange] = useState({ start: '', end: '' });
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading || !user) return null;

  const pipelineData = [
    { name: 'Applied', value: 45 },
    { name: 'Screening', value: 30 },
    { name: 'Interview', value: 15 },
    { name: 'Offer', value: 8 },
    { name: 'Hired', value: 5 },
  ];

  const hiringTrendData = [
    { name: 'Jan', hires: 4, applications: 40 },
    { name: 'Feb', hires: 6, applications: 55 },
    { name: 'Mar', hires: 3, applications: 35 },
    { name: 'Apr', hires: 8, applications: 80 },
    { name: 'May', hires: 5, applications: 60 },
  ];

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  const stats = [
    { label: 'Active Job Openings', value: '12', icon: Briefcase, trend: '+2', color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Total Candidates', value: '156', icon: Users, trend: '+24%', color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Interviews Today', value: '8', icon: Calendar, trend: 'Daily', color: 'text-amber-600', bg: 'bg-amber-50' },
    { label: 'Hired this Month', value: '5', icon: UserCheck, trend: '+1', color: 'text-purple-600', bg: 'bg-purple-50' },
  ];

  const quickLinks = [
    { name: 'Post New Job', icon: FileText, href: '/recruitment', description: 'Create a new job opening' },
    { name: 'Review Candidates', icon: Users, href: '/recruitment?view=candidates', description: 'Screen and manage applicants' },
    { name: 'Schedule Interview', icon: Calendar, href: '/recruitment/interviews', description: 'Manage hiring calendar' },
    { name: 'Departments', icon: Users, href: '/recruitment/departments', description: 'Manage organization structure' },
  ];

  return (
    <div className="animate-in fade-in duration-500 py-8 space-y-10">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-zinc-900 tracking-tight">Recruitment Dashboard</h1>
          <p className="text-zinc-500 text-sm mt-1 font-medium">Overview of hiring activities and pipeline.</p>
        </div>

        <div className="flex flex-col items-end gap-3">
          <div className="flex bg-white border border-zinc-200 p-1 rounded-2xl shadow-sm">
            {[
              { id: 'today', label: 'Today' },
              { id: 'week', label: 'Last Week' },
              { id: 'month', label: 'Month' },
              { id: 'year', label: 'Year' },
              { id: 'custom', label: 'Range' },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setDateFilter(f.id as any)}
                className={`px-4 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all ${
                  dateFilter === f.id ? 'bg-zinc-900 text-white shadow-md' : 'text-zinc-500 hover:text-zinc-900'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {dateFilter === 'custom' && (
            <div className="flex gap-2 animate-in slide-in-from-top-2 duration-200">
              <input 
                type="date" 
                className="bg-white border border-zinc-200 rounded-xl px-3 py-1.5 text-[10px] font-bold outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                value={customRange.start}
                onChange={e => setCustomRange({...customRange, start: e.target.value})}
              />
              <span className="text-zinc-300 self-center">/</span>
              <input 
                type="date" 
                className="bg-white border border-zinc-200 rounded-xl px-3 py-1.5 text-[10px] font-bold outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                value={customRange.end}
                onChange={e => setCustomRange({...customRange, end: e.target.value})}
              />
            </div>
          )}
        </div>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all duration-300">
            <div className="flex justify-between items-start mb-4">
              <div className={`p-2.5 rounded-xl ${stat.bg}`}>
                <stat.icon className={`h-5 w-5 ${stat.color}`} />
              </div>
              <span className="flex items-center text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
                <TrendingUp size={12} className="mr-1" /> {stat.trend}
              </span>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">{stat.label}</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</h3>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Access Section */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900">Hiring Operations</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {quickLinks.map((link) => (
            <div
              key={link.name}
              onClick={() => router.push(link.href)}
              className="group relative bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:border-blue-200 hover:shadow-lg transition-all duration-300 cursor-pointer overflow-hidden"
            >
              <div className="flex justify-between items-start">
                <div className="p-3 bg-gray-50 rounded-xl group-hover:bg-blue-50 transition-colors">
                  <link.icon className="h-6 w-6 text-gray-600 group-hover:text-blue-600 transition-colors" />
                </div>
                <ArrowUpRight className="h-5 w-5 text-gray-300 group-hover:text-blue-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
              </div>
              <div className="mt-6">
                <h3 className="font-bold text-gray-900">{link.name}</h3>
                <p className="text-sm text-gray-500 mt-1 leading-relaxed">{link.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-3xl border border-zinc-100 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-gray-900">Hiring Pipeline</h3>
            <span className="text-[10px] font-bold text-blue-600 uppercase tracking-widest">Live Flow</span>
          </div>
          <div className="h-64 w-full">
            {mounted && (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={pipelineData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f3f4f6" />
                  <XAxis type="number" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 600, fill: '#94a3b8'}} />
                  <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 600, fill: '#94a3b8'}} width={80} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  />
                  <Bar dataKey="value" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={25}>
                    {pipelineData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-zinc-100 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-gray-900">Application Trend</h3>
            <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">Monthly Growth</span>
          </div>
          <div className="h-64 w-full">
            {mounted && (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={hiringTrendData}>
                  <defs>
                    <linearGradient id="colorApps" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 600, fill: '#94a3b8'}} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 600, fill: '#94a3b8'}} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  />
                  <Area type="monotone" dataKey="applications" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorApps)" />
                  <Area type="monotone" dataKey="hires" stroke="#10b981" strokeWidth={3} fill="none" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Pipeline Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <h3 className="font-bold text-gray-900 mb-6 flex items-center gap-2">
            <Clock size={20} className="text-blue-600" />
            Upcoming Interviews
          </h3>
          <div className="space-y-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex gap-4 items-center justify-between p-3 rounded-xl hover:bg-gray-50 transition-colors">
                <div className="flex gap-4 items-center">
                  <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
                    {['JS', 'BK', 'TW'][i-1]}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-900">
                      {['John Smith', 'Bob Knight', 'Tony Wayne'][i-1]}
                    </p>
                    <p className="text-xs text-gray-400">Senior React Developer</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-gray-900">{['10:00 AM', '14:30 PM', '04:00 PM'][i-1]}</p>
                  <p className="text-xs text-zinc-400">Google Meet</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <h3 className="font-bold text-gray-900 mb-6 flex items-center gap-2">
            <CheckCircle2 size={20} className="text-emerald-600" />
            Recent Applications
          </h3>
          <div className="space-y-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex gap-4 items-start">
                <div className="h-10 w-10 rounded-full bg-gray-50 border border-gray-100 flex-shrink-0" />
                <div className="flex-1 space-y-1">
                  <p className="text-sm font-medium text-gray-900">
                    {['Alice Wonderland', 'Charlie Brown', 'Diana Prince'][i-1]} applied for UI/UX Designer
                  </p>
                  <p className="text-xs text-gray-400">{i * 2} hours ago</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
