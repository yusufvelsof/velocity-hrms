'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { Clock, Calendar, CheckCircle, AlertCircle, Play, Square, User, MapPin, Filter, Search, LayoutGrid, List } from 'lucide-react';

interface AttendanceRecord {
  id: number;
  employee_name: string;
  date: string;
  clock_in: string;
  clock_out: string | null;
  status: string;
}

export default function AttendancePage() {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [todayStatus, setTodayStatus] = useState<AttendanceRecord | null>(null);
  const [marking, setMarking] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [layoutType, setLayoutType] = useState<'grid' | 'table'>('table');
  const { user } = useAuth();
  const router = useRouter();

  const fetchData = async () => {
    try {
      const [attendanceRes, statusRes] = await Promise.all([
        api.get('/attendance/records/'),
        api.get('/attendance/records/today_status/')
      ]);
      setRecords(attendanceRes.data);
      if (statusRes.data.id) {
        setTodayStatus(statusRes.data);
      } else {
        setTodayStatus(null);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setMounted(true);
    fetchData();
  }, []);

  const handleMarkAttendance = async () => {
    setMarking(true);
    try {
      await api.post('/attendance/records/mark/');
      await fetchData();
    } catch (error) {
      console.error('Error marking attendance:', error);
    } finally {
      setMarking(false);
    }
  };

  if (loading) return <div className="p-8 text-zinc-500 font-bold">Loading logs...</div>;

  return (
    <div className="py-6 space-y-6 animate-in fade-in duration-500">
      {/* Compact Header */}
      <header className="flex items-center justify-between gap-6">
        <div className="flex items-center gap-4 flex-shrink-0">
          <h1 className="text-2xl font-black tracking-tight text-gray-900 uppercase">Attendance</h1>
          <div className="h-6 w-px bg-gray-200 mx-2" />
          <div className="flex bg-gray-100 p-1 rounded-xl">
            <button onClick={() => setLayoutType('grid')} className={`p-1.5 rounded-lg transition-all ${layoutType === 'grid' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-400'}`}><LayoutGrid size={18} /></button>
            <button onClick={() => setLayoutType('table')} className={`p-1.5 rounded-lg transition-all ${layoutType === 'table' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-400'}`}><List size={18} /></button>
          </div>
        </div>

        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
          <input type="text" placeholder="Search by name or date..." className="w-full pl-11 pr-4 py-2.5 bg-white border border-gray-100 rounded-2xl text-sm font-bold shadow-sm focus:ring-2 focus:ring-blue-500/10 transition-all outline-none" />
        </div>

        <div className="flex items-center gap-3 flex-shrink-0">
          <div className="bg-white border border-gray-100 px-4 py-1.5 rounded-2xl shadow-sm hidden md:block">
            <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">Status</p>
            <p className="text-[10px] font-bold text-gray-900 leading-none">{todayStatus?.clock_in ? (todayStatus.clock_out ? 'Shift Ended' : 'On Duty') : 'Off Duty'}</p>
          </div>
          <button 
            onClick={handleMarkAttendance}
            disabled={marking || !!(todayStatus?.clock_in && todayStatus?.clock_out)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-black uppercase tracking-widest transition-all shadow-xl
              ${todayStatus?.clock_out 
                ? 'bg-zinc-100 text-zinc-400 cursor-not-allowed shadow-none' 
                : todayStatus?.clock_in 
                  ? 'bg-rose-500 text-white hover:bg-rose-600 shadow-rose-100'
                  : 'bg-black text-white hover:bg-zinc-800 shadow-zinc-200'}`}
          >
            {marking ? '...' : todayStatus?.clock_in ? 'Clock Out' : 'Clock In'}
          </button>
        </div>
      </header>

      {layoutType === 'table' ? (
        <div className="bg-white rounded-[2rem] border border-gray-100 overflow-hidden shadow-sm">
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-8 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Employee</th>
                <th className="px-8 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Date</th>
                <th className="px-8 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Clock In</th>
                <th className="px-8 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Clock Out</th>
                <th className="px-8 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {records.map((record) => (
                <tr key={record.id} className="hover:bg-blue-50/30 transition-colors">
                  <td className="px-8 py-4 font-bold text-sm text-gray-900">{record.employee_name}</td>
                  <td className="px-8 py-4 text-sm text-gray-500 font-medium">{mounted ? new Date(record.date).toLocaleDateString() : '...'}</td>
                  <td className="px-8 py-4">
                    <span className="text-xs font-black text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg">
                      {record.clock_in ? new Date(record.clock_in).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}) : '--:--'}
                    </span>
                  </td>
                  <td className="px-8 py-4">
                    <span className={`text-xs font-black px-2 py-1 rounded-lg ${record.clock_out ? 'text-rose-600 bg-rose-50' : 'text-zinc-300 bg-zinc-50 italic'}`}>
                      {record.clock_out ? new Date(record.clock_out).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}) : 'Active'}
                    </span>
                  </td>
                  <td className="px-8 py-4 text-right">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border
                      ${record.status === 'PRESENT' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-rose-50 text-rose-700 border-rose-100'}`}>
                      {record.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {records.map((record) => (
            <div key={record.id} className="bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300">
              <div className="flex justify-between items-start mb-4">
                <div className="h-12 w-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 font-black text-lg">{record.employee_name[0]}</div>
                <div className="text-right">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{mounted ? new Date(record.date).toLocaleDateString() : '...'}</p>
                  <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-tighter border ${record.status === 'PRESENT' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-rose-50 text-rose-600 border-rose-100'}`}>{record.status}</span>
                </div>
              </div>
              <h3 className="font-black text-gray-900 truncate">{record.employee_name}</h3>
              <div className="mt-6 pt-4 border-t border-gray-50 grid grid-cols-2 gap-4">
                <div><p className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1">Clock In</p><p className="text-xs font-bold text-emerald-600">{record.clock_in ? new Date(record.clock_in).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}) : '--:--'}</p></div>
                <div><p className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1">Clock Out</p><p className="text-xs font-bold text-rose-600">{record.clock_out ? new Date(record.clock_out).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}) : 'Active'}</p></div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
