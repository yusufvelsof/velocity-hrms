'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Wallet, Plus, TrendingUp, Filter, Search, CheckCircle, Clock } from 'lucide-react';

interface PayrollRecord {
  id: number;
  employee_name: string;
  employee_id_str: string;
  department_name: string;
  month: number;
  year: number;
  base_salary: string;
  bonus: string;
  deductions: string;
  net_salary: string;
  status: 'PENDING' | 'PAID';
  payment_date: string | null;
}

export default function PayrollPage() {
  const [records, setRecords] = useState<PayrollRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    fetchPayroll();
  }, []);

  const fetchPayroll = async () => {
    try {
      const res = await api.get('/payroll/records/');
      setRecords(res.data);
    } catch (err) {
      console.error('Error fetching payroll:', err);
    } finally {
      setLoading(false);
    }
  };

  const generatePayroll = async () => {
    setGenerating(true);
    const now = new Date();
    try {
      await api.post('/payroll/records/generate_monthly/', {
        month: now.getMonth() + 1,
        year: now.getFullYear()
      });
      fetchPayroll();
    } catch (err) {
      console.error('Error generating payroll:', err);
      alert('Failed to generate payroll for this month.');
    } finally {
      setGenerating(false);
    }
  };

  if (loading) return <div className="p-8">Loading payroll...</div>;

  const totalPayroll = records.reduce((acc, curr) => acc + parseFloat(curr.net_salary), 0);
  const pendingCount = records.filter(r => r.status === 'PENDING').length;

  return (
    <div className="py-8 space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">Compensation & Payroll</h1>
          <p className="text-gray-500 mt-1">Manage salary disbursements and financial records</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={generatePayroll}
            disabled={generating}
            className="inline-flex items-center px-4 py-2 bg-black text-white rounded-xl text-sm font-semibold hover:bg-gray-800 transition-all shadow-sm disabled:opacity-50"
          >
            <Plus size={18} className="mr-2" />
            {generating ? 'Generating...' : 'Run Current Payroll'}
          </button>
        </div>
      </header>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2.5 rounded-xl bg-blue-50">
              <Wallet className="h-5 w-5 text-blue-600" />
            </div>
            <span className="flex items-center text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
              Monthly
            </span>
          </div>
          <p className="text-sm font-medium text-gray-500">Total Disbursement</p>
          <h3 className="text-2xl font-bold text-gray-900 mt-1">${totalPayroll.toLocaleString()}</h3>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2.5 rounded-xl bg-amber-50">
              <Clock className="h-5 w-5 text-amber-600" />
            </div>
          </div>
          <p className="text-sm font-medium text-gray-500">Pending Payments</p>
          <h3 className="text-2xl font-bold text-gray-900 mt-1">{pendingCount} Records</h3>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2.5 rounded-xl bg-emerald-50">
              <TrendingUp className="h-5 w-5 text-emerald-600" />
            </div>
          </div>
          <p className="text-sm font-medium text-gray-500">Tax & Deductions</p>
          <h3 className="text-2xl font-bold text-gray-900 mt-1">$0.00</h3>
        </div>
      </div>

      <div className="bg-white border rounded-2xl shadow-sm overflow-hidden">
        <div className="p-4 border-b bg-gray-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="relative max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input 
              type="text" 
              placeholder="Search employee..." 
              className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-black/5"
            />
          </div>
          <div className="flex items-center gap-2">
            <button className="p-2 text-gray-500 hover:bg-white rounded-lg border border-transparent hover:border-gray-200 transition-all">
              <Filter size={18} />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Employee</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Period</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Base Salary</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Net Payable</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {records.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    <Wallet className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                    <p className="font-medium">No payroll records found</p>
                    <p className="text-sm">Click &quot;Run Current Payroll&quot; to generate records for this month.</p>
                  </td>
                </tr>
              ) : (
                records.map((record) => (
                  <tr key={record.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-zinc-100 flex items-center justify-center text-[10px] font-bold text-zinc-600">
                          {record.employee_name[0]}
                        </div>
                        <div>
                          <div className="text-sm font-bold text-gray-900">{record.employee_name}</div>
                          <div className="text-xs text-gray-500">{record.department_name} • {record.employee_id_str}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {new Date(0, record.month - 1).toLocaleString('default', { month: 'long' })} {record.year}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      ${parseFloat(record.base_salary).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-blue-600">
                      ${parseFloat(record.net_salary).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${
                        record.status === 'PAID' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                      }`}>
                        {record.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button className="text-gray-400 hover:text-gray-600">Details</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
