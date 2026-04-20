'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { Calendar, CheckCircle, XCircle, AlertCircle, Plus, Clock, Filter, Search, LayoutGrid, List, X } from 'lucide-react';

interface LeaveRequest {
  id: number;
  employee_name: string;
  leave_type: string;
  start_date: string;
  end_date: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  reason: string;
  applied_on: string;
}

export default function LeavePage() {
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [layoutType, setLayoutType] = useState<'grid' | 'table'>('grid');
  const [filter, setFilter] = useState<'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED'>('ALL');
  const [newLeave, setNewLeave] = useState({
    leave_type: 'CASUAL', start_date: '', end_date: '', reason: ''
  });
  
  const { user } = useAuth();
  const router = useRouter();

  const fetchLeaves = async () => {
    try {
      const res = await api.get('/attendance/leave-requests/');
      setLeaves(res.data);
    } catch (error) { console.error(error); }
    finally { setLoading(false); }
  };

  useEffect(() => { setMounted(true); fetchLeaves(); }, []);

  const handleSubmitLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const empRes = await api.get('/users/me/');
      const employeeId = empRes.data.employee_profile?.id;
      if (!employeeId) return;
      await api.post('/attendance/leave-requests/', { ...newLeave, employee: employeeId });
      setIsModalOpen(false);
      fetchLeaves();
    } catch (error) { console.error(error); }
  };

  const filteredLeaves = leaves.filter(l => filter === 'ALL' || l.status === filter);

  if (loading) return <div className="p-8 text-zinc-500 font-bold">Loading requests...</div>;

  return (
    <div className="py-6 space-y-6 animate-in fade-in duration-500">
      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] max-w-md w-full p-8 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-black text-gray-900">Request Leave</h2>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-gray-50 rounded-xl"><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmitLeave} className="space-y-6">
              <div className="space-y-2"><label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Type</label><select className="w-full bg-gray-50 rounded-xl px-4 py-3 text-sm font-bold border-none" onChange={e => setNewLeave({...newLeave, leave_type: e.target.value})}><option value="SICK">Sick Leave</option><option value="CASUAL">Casual Leave</option></select></div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Start</label><input type="date" className="w-full bg-gray-50 rounded-xl px-4 py-3 text-sm font-bold border-none" required onChange={e => setNewLeave({...newLeave, start_date: e.target.value})} /></div>
                <div className="space-y-2"><label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">End</label><input type="date" className="w-full bg-gray-50 rounded-xl px-4 py-3 text-sm font-bold border-none" required onChange={e => setNewLeave({...newLeave, end_date: e.target.value})} /></div>
              </div>
              <div className="space-y-2"><label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Reason</label><textarea className="w-full bg-gray-50 rounded-xl px-4 py-3 text-sm font-bold border-none" rows={3} required onChange={e => setNewLeave({...newLeave, reason: e.target.value})} /></div>
              <button type="submit" className="w-full bg-black text-white py-4 rounded-2xl font-black shadow-xl">Submit Request</button>
            </form>
          </div>
        </div>
      )}

      {/* Compact Header */}
      <header className="flex items-center justify-between gap-6">
        <div className="flex items-center gap-4 flex-shrink-0">
          <h1 className="text-2xl font-black tracking-tight text-gray-900 uppercase">Leaves</h1>
          <div className="h-6 w-px bg-gray-200 mx-2" />
          <div className="flex bg-gray-100 p-1 rounded-xl">
            <button onClick={() => setLayoutType('grid')} className={`p-1.5 rounded-lg transition-all ${layoutType === 'grid' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-400'}`}><LayoutGrid size={18} /></button>
            <button onClick={() => setLayoutType('table')} className={`p-1.5 rounded-lg transition-all ${layoutType === 'table' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-400'}`}><List size={18} /></button>
          </div>
        </div>

        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
          <input type="text" placeholder="Search requests..." className="w-full pl-11 pr-4 py-2.5 bg-white border border-gray-100 rounded-2xl text-sm font-bold shadow-sm focus:ring-2 focus:ring-blue-500/10 transition-all outline-none" />
        </div>

        <div className="flex items-center gap-3 flex-shrink-0">
          <select value={filter} onChange={e => setFilter(e.target.value as any)} className="bg-white border border-gray-100 rounded-2xl px-4 py-2.5 text-xs font-black uppercase tracking-widest shadow-sm outline-none">
            <option value="ALL">All Status</option><option value="PENDING">Pending</option><option value="APPROVED">Approved</option>
          </select>
          <button onClick={() => setIsModalOpen(true)} className="bg-black text-white px-5 py-2.5 rounded-2xl text-sm font-bold shadow-xl flex items-center gap-2"><Plus size={18} />Request</button>
        </div>
      </header>

      {layoutType === 'table' ? (
        <div className="bg-white border border-gray-100 rounded-[2rem] shadow-sm overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-8 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Employee</th>
                <th className="px-8 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Type</th>
                <th className="px-8 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Duration</th>
                <th className="px-8 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredLeaves.map(leave => (
                <tr key={leave.id} className="hover:bg-blue-50/30 transition-colors">
                  <td className="px-8 py-4 font-bold text-sm text-gray-900">{leave.employee_name}</td>
                  <td className="px-8 py-4 text-xs font-black text-zinc-400 uppercase tracking-widest">{leave.leave_type}</td>
                  <td className="px-8 py-4 text-sm font-bold text-gray-600">{leave.start_date} <span className="text-gray-300 mx-2">→</span> {leave.end_date}</td>
                  <td className="px-8 py-4 text-right">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase border ${leave.status === 'APPROVED' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-amber-50 text-amber-700 border-amber-100'}`}>{leave.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredLeaves.map(leave => (
            <div key={leave.id} className="bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-500">
              <div className="flex justify-between items-start mb-6">
                <div className={`h-12 w-12 rounded-2xl flex items-center justify-center text-xl font-black ${leave.status === 'APPROVED' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
                  {leave.status === 'APPROVED' ? <CheckCircle size={24} /> : <Clock size={24} />}
                </div>
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest bg-gray-50 px-3 py-1 rounded-full">{leave.leave_type}</span>
              </div>
              <h3 className="font-black text-gray-900 text-lg leading-tight">{leave.employee_name}</h3>
              <p className="text-sm text-gray-500 font-medium mt-2 italic">&quot;{leave.reason}&quot;</p>
              <div className="mt-6 pt-6 border-t border-gray-50 flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-gray-400"><Calendar size={14} />{leave.start_date}</div>
                <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${leave.status === 'APPROVED' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>{leave.status}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
