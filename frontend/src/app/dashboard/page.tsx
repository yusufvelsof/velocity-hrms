'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { 
  Users, Calendar, Wallet, FileText, ArrowUpRight, TrendingUp, Clock, 
  CheckCircle2, Gift, Megaphone, Bell, CheckSquare, Plus, ExternalLink
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  LineChart, Line, AreaChart, Area, PieChart, Pie, Cell 
} from 'recharts';

export default function DashboardPage() {
  const { user, loading } = useAuth();
  const [activeTab, setActiveTab] = useState<'dashboard' | 'profile'>('dashboard');
  const [mounted, setMounted] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setMounted(true);
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading || !user) return null;

  const stats = [
    { label: 'Total Employees', value: '42', icon: Users, trend: '+4%', color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Clocked In Today', value: '38', icon: Clock, trend: '90%', color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'On Leave Today', value: '3', icon: Calendar, trend: '0%', color: 'text-amber-600', bg: 'bg-amber-50' },
    { label: 'Pending Payroll', value: '8', icon: Wallet, trend: '-12%', color: 'text-purple-600', bg: 'bg-purple-50' },
  ];

  const attendanceData = [
    { name: 'Mon', present: 35, absent: 7 },
    { name: 'Tue', present: 38, absent: 4 },
    { name: 'Wed', present: 40, absent: 2 },
    { name: 'Thu', present: 37, absent: 5 },
    { name: 'Fri', present: 38, absent: 4 },
  ];

  const departmentData = [
    { name: 'Engineering', value: 18 },
    { name: 'Design', value: 8 },
    { name: 'HR', value: 4 },
    { name: 'Marketing', value: 12 },
  ];

  const COLORS = ['#2563eb', '#10b981', '#f59e0b', '#8b5cf6'];

  return (
    <div className="animate-in fade-in duration-500">
      <header className="border-b border-zinc-100 bg-white -mx-8 px-8 sticky top-0 z-10">
        <div className="flex gap-8">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`py-3 text-sm font-bold transition-all relative ${
              activeTab === 'dashboard' ? 'text-blue-600' : 'text-zinc-400 hover:text-zinc-600'
            }`}
          >
            Dashboard
            {activeTab === 'dashboard' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-full" />
            )}
          </button>
          <button 
            onClick={() => setActiveTab('profile')}
            className={`py-3 text-sm font-bold transition-all relative ${
              activeTab === 'profile' ? 'text-blue-600' : 'text-zinc-400 hover:text-zinc-600'
            }`}
          >
            My Profile
            {activeTab === 'profile' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-full" />
            )}
          </button>
        </div>
      </header>

      <div className="py-8 space-y-8">
        {activeTab === 'dashboard' ? (
          <>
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

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-white p-6 rounded-3xl border border-zinc-100 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-bold text-gray-900">Weekly Attendance</h3>
                  <button className="text-[10px] font-bold text-blue-600 uppercase tracking-widest">Details</button>
                </div>
                <div className="h-64 w-full">
                  {mounted && (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={attendanceData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 600, fill: '#94a3b8'}} dy={10} />
                        <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 600, fill: '#94a3b8'}} />
                        <Tooltip 
                          contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                          cursor={{ fill: '#f8fafc' }}
                        />
                        <Bar dataKey="present" fill="#2563eb" radius={[4, 4, 0, 0]} barSize={30} />
                        <Bar dataKey="absent" fill="#f87171" radius={[4, 4, 0, 0]} barSize={30} />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>

              <div className="bg-white p-6 rounded-3xl border border-zinc-100 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-bold text-gray-900">Team Distribution</h3>
                  <button className="text-[10px] font-bold text-blue-600 uppercase tracking-widest">Analytics</button>
                </div>
                <div className="h-64 w-full flex items-center">
                  {mounted && (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={departmentData}
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {departmentData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  )}
                  <div className="space-y-3 pr-8">
                    {departmentData.map((d, i) => (
                      <div key={d.name} className="flex items-center gap-3">
                        <div className="h-2 w-2 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                        <span className="text-xs font-bold text-gray-600">{d.name}</span>
                        <span className="text-xs font-black text-gray-900 ml-auto">{d.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Center Column: Birthdays & Tasks */}
              <div className="lg:col-span-2 space-y-8">
                {/* Celebrations */}
                <div className="bg-white p-6 rounded-3xl border border-zinc-100 shadow-sm">
                  <h3 className="font-bold text-gray-900 mb-6 flex items-center gap-2">
                    <Gift size={20} className="text-rose-500" />
                    Today&apos;s Celebrations
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 bg-rose-50 rounded-2xl border border-rose-100 flex items-center gap-4">
                      <div className="h-10 w-10 rounded-full bg-white flex items-center justify-center text-rose-500 shadow-sm font-black">BA</div>
                      <div>
                        <p className="text-xs font-bold text-rose-700">Birthday Today</p>
                        <p className="text-sm font-black text-rose-900">Beth Alice</p>
                      </div>
                    </div>
                    <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100 flex items-center gap-4">
                      <div className="h-10 w-10 rounded-full bg-white flex items-center justify-center text-blue-500 shadow-sm font-black">JS</div>
                      <div>
                        <p className="text-xs font-bold text-blue-700">3 Years Work Anniversary</p>
                        <p className="text-sm font-black text-blue-900">John Smith</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Pending Tasks */}
                <div className="bg-white p-6 rounded-3xl border border-zinc-100 shadow-sm">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="font-bold text-gray-900 flex items-center gap-2">
                      <CheckSquare size={20} className="text-blue-600" />
                      My Pending Tasks
                    </h3>
                    <button className="p-1.5 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-all">
                      <Plus size={16} />
                    </button>
                  </div>
                  <div className="space-y-4">
                    {[
                      { title: 'Approve leave request for Sarah', priority: 'High', due: 'Today' },
                      { title: 'Review Q2 Budget', priority: 'Medium', due: 'Tomorrow' },
                      { title: 'Update onboarding docs', priority: 'Low', due: '18 Apr' }
                    ].map((task, i) => (
                      <div key={i} className="flex items-center justify-between p-4 bg-gray-50/50 rounded-2xl hover:bg-white hover:shadow-md hover:border-blue-100 border border-transparent transition-all group">
                        <div className="flex items-center gap-4">
                          <div className="h-5 w-5 rounded border-2 border-gray-300 group-hover:border-blue-500 transition-colors" />
                          <div>
                            <p className="text-sm font-bold text-gray-900">{task.title}</p>
                            <p className="text-xs text-gray-400 font-medium">Due {task.due}</p>
                          </div>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                          task.priority === 'High' ? 'bg-rose-50 text-rose-600' : 'bg-amber-50 text-amber-600'
                        }`}>
                          {task.priority}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Column: Announcements & Holidays */}
              <div className="space-y-8">
                {/* Announcements */}
                <div className="bg-white p-6 rounded-3xl border border-zinc-100 shadow-sm">
                  <h3 className="font-bold text-gray-900 mb-6 flex items-center gap-2">
                    <Megaphone size={20} className="text-blue-600" />
                    Announcements
                  </h3>
                  <div className="space-y-4">
                    <div className="relative pl-6 border-l-2 border-blue-500">
                      <p className="text-xs font-black text-blue-600 mb-1">Company Meeting</p>
                      <p className="text-sm font-bold text-gray-900 leading-snug">Quarterly all-hands meeting this Friday at 10:00 AM.</p>
                      <p className="text-[10px] text-gray-400 mt-2">Just now</p>
                    </div>
                    <div className="relative pl-6 border-l-2 border-emerald-500">
                      <p className="text-xs font-black text-emerald-600 mb-1">Health Insurance</p>
                      <p className="text-sm font-bold text-gray-900 leading-snug">New health benefits policy updated in the Files section.</p>
                      <p className="text-[10px] text-gray-400 mt-2">2 days ago</p>
                    </div>
                  </div>
                </div>

                {/* Upcoming Holidays */}
                <div className="bg-white p-6 rounded-3xl border border-zinc-100 shadow-sm">
                  <h3 className="font-bold text-gray-900 mb-6 flex items-center gap-2">
                    <Calendar size={20} className="text-amber-500" />
                    Upcoming Holidays
                  </h3>
                  <div className="space-y-4">
                    {[
                      { name: 'Eid al-Fitr', date: 'April 21, 2026' },
                      { name: 'Labor Day', date: 'May 1, 2026' }
                    ].map((h, i) => (
                      <div key={i} className="flex justify-between items-center py-2 border-b border-gray-50 last:border-0">
                        <div>
                          <p className="text-sm font-bold text-gray-900">{h.name}</p>
                          <p className="text-xs text-gray-400 font-medium">{h.date}</p>
                        </div>
                        <div className="h-8 w-8 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600">
                          <Calendar size={16} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Quick Links */}
                <div className="bg-white p-6 rounded-3xl border border-zinc-100 shadow-sm">
                  <h3 className="font-bold text-gray-900 mb-6">Quick Links</h3>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { name: 'Tax Forms', href: '#' },
                      { name: 'Policy Handbook', href: '#' },
                      { name: 'L&D Portal', href: '#' },
                      { name: 'Submit Expense', href: '/expense' }
                    ].map((link, i) => (
                      <a key={i} href={link.href} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl hover:bg-blue-50 hover:text-blue-600 transition-all text-xs font-bold text-gray-600">
                        {link.name}
                        <ExternalLink size={12} />
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </>
        ) : (
          /* Profile View remains same */
          <div className="-mx-8 px-8 pb-12 bg-white min-h-screen">
            <div className="w-full">
              <div className="h-40 bg-gradient-to-r from-blue-600 to-indigo-600 -mx-8" />
              <div className="px-4 pb-12 -mt-16">
                <div className="flex items-end justify-between mb-12">
                  <div className="h-32 w-32 rounded-3xl bg-white border-8 border-white shadow-2xl flex items-center justify-center text-4xl font-bold text-blue-600 overflow-hidden">
                    <div className="w-full h-full bg-blue-50 flex items-center justify-center">
                      {user.first_name?.[0] || user.username[0].toUpperCase()}
                    </div>
                  </div>
                  <div className="flex gap-4 mb-4">
                    <button 
                      onClick={() => router.push('/settings/velhr')}
                      className="px-8 py-3 bg-white border border-gray-200 text-gray-700 rounded-xl text-sm font-bold hover:bg-gray-50 transition-all shadow-sm"
                    >
                      Settings
                    </button>
                    {user.profile?.can_edit_profile && (
                      <button 
                        onClick={() => router.push('/employees')}
                        className="px-8 py-3 bg-gray-900 text-white rounded-xl text-sm font-bold hover:bg-gray-800 transition-all shadow-sm"
                      >
                        Edit Profile
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
                  <div className="lg:col-span-1 space-y-12">
                    <div>
                      <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-6">Core Identity</h3>
                      <div className="space-y-6">
                        <div>
                          <p className="text-xs font-medium text-gray-400 mb-1">Full Name</p>
                          <p className="text-lg font-bold text-gray-900">{user.first_name} {user.last_name}</p>
                        </div>
                        <div>
                          <p className="text-xs font-medium text-gray-400 mb-1">Username</p>
                          <p className="text-lg font-bold text-gray-900">@{user.username}</p>
                        </div>
                        <div>
                          <p className="text-xs font-medium text-gray-400 mb-1">Email Address</p>
                          <p className="text-lg font-bold text-gray-900">{user.email}</p>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-6">Account</h3>
                      <div className="space-y-6">
                        <div>
                          <p className="text-xs font-medium text-gray-400 mb-1">Role</p>
                          <span className="mt-1 inline-flex items-center px-4 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-100">
                            {user.profile?.role || 'User'}
                          </span>
                        </div>
                        <div>
                          <p className="text-xs font-medium text-gray-400 mb-1">Security</p>
                          <button className="mt-1 text-sm font-bold text-blue-600 hover:underline">Change Password</button>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="lg:col-span-2 space-y-12">
                    <div>
                      <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-6">Employment Details</h3>
                      <div className="bg-gray-50/50 rounded-3xl p-10 border border-gray-100/50">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                          <div>
                            <p className="text-xs font-medium text-gray-400 mb-1">Employee ID</p>
                            <p className="text-lg font-bold text-gray-900">{user.employee_profile?.employee_id || 'Not Assigned'}</p>
                          </div>
                          <div>
                            <p className="text-xs font-medium text-gray-400 mb-1">Job Title</p>
                            <p className="text-lg font-bold text-gray-900">{user.employee_profile?.job_title || 'N/A'}</p>
                          </div>
                          <div>
                            <p className="text-xs font-medium text-gray-400 mb-1">Department</p>
                            <p className="text-lg font-bold text-gray-900">{user.employee_profile?.department_name || 'N/A'}</p>
                          </div>
                          <div>
                            <p className="text-xs font-medium text-gray-400 mb-1">Join Date</p>
                            <p className="text-lg font-bold text-gray-900">
                              {user.employee_profile?.date_joined 
                                ? new Date(user.employee_profile.date_joined).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
                                : 'N/A'}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-6">Contact Information</h3>
                      <div className="bg-gray-50/50 rounded-3xl p-10 border border-gray-100/50">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                          <div>
                            <p className="text-xs font-medium text-gray-400 mb-1">Phone Number</p>
                            <p className="text-lg font-bold text-gray-900">{user.employee_profile?.phone_number || 'No phone added'}</p>
                          </div>
                          <div>
                            <p className="text-xs font-medium text-gray-400 mb-1">Home Address</p>
                            <p className="text-lg font-bold text-gray-900 leading-relaxed">{user.employee_profile?.address || 'No address added'}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

