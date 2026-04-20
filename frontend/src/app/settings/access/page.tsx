'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Shield, Check, X, Save } from 'lucide-react';

interface User {
  id: number;
  username: string;
  email: string;
  profile: {
    role: string;
    can_view_employees: boolean;
    can_manage_employees: boolean;
    can_view_attendance: boolean;
    can_manage_attendance: boolean;
    can_manage_payroll: boolean;
    can_edit_profile: boolean;
    can_view_jobs: boolean;
    can_manage_jobs: boolean;
    can_view_candidates: boolean;
    can_manage_candidates: boolean;
    can_schedule_interviews: boolean;
  };
}

export default function AccessControlPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<number | null>(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await api.get('/users/');
      setUsers(res.data);
    } catch (err) {
      console.error('Error fetching users:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = (userId: number, field: string) => {
    setUsers(users.map(u => {
      if (u.id === userId) {
        return {
          ...u,
          profile: {
            ...u.profile,
            [field]: !u.profile[field as keyof typeof u.profile]
          }
        };
      }
      return u;
    }));
  };

  const handleRoleChange = (userId: number, role: string) => {
    setUsers(users.map(u => {
      if (u.id === userId) {
        return { ...u, profile: { ...u.profile, role } };
      }
      return u;
    }));
  };

  const savePermissions = async (user: User) => {
    setSaving(user.id);
    try {
      await api.patch(`/users/${user.id}/`, {
        profile: user.profile
      });
      alert('Permissions updated successfully!');
    } catch (err) {
      console.error('Error saving permissions:', err);
      alert('Failed to update permissions.');
    } finally {
      setSaving(null);
    }
  };

  if (loading) return <div className="p-8">Loading Access Control...</div>;

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <header className="mb-8">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-100 rounded-lg">
            <Shield className="text-indigo-600" size={24} />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Access Control & Permissions</h1>
        </div>
        <p className="text-gray-500 mt-1">Assign roles and granular feature permissions for Velocity Platform.</p>
      </header>

      <div className="space-y-6">
        {users.map((user) => (
          <div key={user.id} className="bg-white border rounded-xl shadow-sm overflow-hidden">
            <div className="p-6 border-b bg-gray-50/50 flex justify-between items-center">
              <div className="flex items-center gap-4">
                <div className="h-10 w-10 rounded-full bg-indigo-600 flex items-center justify-center text-white font-bold">
                  {user.username[0].toUpperCase()}
                </div>
                <div>
                  <h3 className="font-bold text-gray-900">{user.username}</h3>
                  <p className="text-sm text-gray-500">{user.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <select 
                  value={user.profile.role}
                  onChange={(e) => handleRoleChange(user.id, e.target.value)}
                  className="bg-white border rounded-lg px-3 py-1.5 text-sm font-medium text-gray-700 outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="USER">User</option>
                  <option value="TEAM_LEAD">Team Lead</option>
                  <option value="MANAGER">Manager</option>
                  <option value="ADMIN">Admin</option>
                </select>
                <button 
                  onClick={() => savePermissions(user)}
                  disabled={saving === user.id}
                  className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-1.5 rounded-lg text-sm font-bold hover:bg-indigo-700 transition-all disabled:opacity-50"
                >
                  {saving === user.id ? 'Saving...' : <><Save size={16} /> Save Change</>}
                </button>
              </div>
            </div>

            <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {/* VelHR Permissions */}
              <div>
                <h4 className="text-xs font-bold text-blue-600 uppercase tracking-widest mb-4">VelHR Features</h4>
                <div className="space-y-3">
                  {[
                    { id: 'can_view_employees', label: 'View Employees' },
                    { id: 'can_manage_employees', label: 'Manage Employees' },
                    { id: 'can_view_attendance', label: 'View Attendance' },
                    { id: 'can_manage_attendance', label: 'Manage Attendance' },
                    { id: 'can_manage_payroll', label: 'Manage Payroll' },
                    { id: 'can_edit_profile', label: 'Allow Profile Edit' },
                  ].map(p => (
                    <label key={p.id} className="flex items-center justify-between group cursor-pointer">
                      <span className="text-sm text-gray-600 group-hover:text-gray-900 transition-colors">{p.label}</span>
                      <input 
                        type="checkbox" 
                        checked={user.profile[p.id as keyof typeof user.profile] as boolean}
                        onChange={() => handleToggle(user.id, p.id)}
                        className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                      />
                    </label>
                  ))}
                </div>
              </div>

              {/* VelRec Permissions */}
              <div>
                <h4 className="text-xs font-bold text-emerald-600 uppercase tracking-widest mb-4">VelRec Features</h4>
                <div className="space-y-3">
                  {[
                    { id: 'can_view_jobs', label: 'View Jobs' },
                    { id: 'can_manage_jobs', label: 'Manage Jobs' },
                    { id: 'can_view_candidates', label: 'View Candidates' },
                    { id: 'can_manage_candidates', label: 'Manage Candidates' },
                    { id: 'can_schedule_interviews', label: 'Schedule Interviews' },
                  ].map(p => (
                    <label key={p.id} className="flex items-center justify-between group cursor-pointer">
                      <span className="text-sm text-gray-600 group-hover:text-gray-900 transition-colors">{p.label}</span>
                      <input 
                        type="checkbox" 
                        checked={user.profile[p.id as keyof typeof user.profile] as boolean}
                        onChange={() => handleToggle(user.id, p.id)}
                        className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                      />
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
