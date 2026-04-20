'use client';

import { Settings, User, Building, Shield, Bell, Save, Plus, Trash2, ListTree, GripVertical, Mail, Key } from 'lucide-react';
import { useState, useEffect } from 'react';
import api from '@/lib/api';

interface DynamicFormField {
  id?: number;
  label: string;
  field_type: 'TEXT' | 'TEXTAREA' | 'NUMBER' | 'DATE' | 'SELECT' | 'CHECKBOX' | 'FILE';
  is_required: boolean;
  options: string;
  order: number;
}

interface DynamicForm {
  id?: number;
  name: string;
  description: string;
  module: 'RECRUITMENT' | 'EMPLOYEES' | 'PAYROLL' | 'ATTENDANCE' | 'GENERAL';
  is_active: boolean;
  fields: DynamicFormField[];
}

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<'general' | 'users' | 'forms' | 'permissions' | 'security' | 'notifications'>('general');
  const [forms, setForms] = useState<DynamicForm[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [savingGeneral, setSavingGeneral] = useState(false);
  const [savingPermissions, setSavingPermissions] = useState<number | null>(null);

  // General Settings State
  const [generalSettings, setGeneralSettings] = useState({
    organization_name: '',
    system_language: 'English (United States)',
    timezone: 'UTC'
  });
  
  // Form Builder State
  const [isBuilding, setIsBuilding] = useState(false);
  const [currentForm, setCurrentForm] = useState<DynamicForm>({
    name: '',
    description: '',
    module: 'GENERAL',
    is_active: true,
    fields: []
  });

  useEffect(() => {
    if (activeTab === 'forms') {
      fetchForms();
    } else if (activeTab === 'general') {
      fetchGeneralSettings();
    } else if (activeTab === 'users' || activeTab === 'permissions') {
      fetchUsers();
    }
  }, [activeTab]);

  const fetchGeneralSettings = async () => {
    try {
      const res = await api.get('/settings/');
      setGeneralSettings(res.data);
    } catch (err) {
      console.error('Error fetching general settings:', err);
    }
  };

  const handleSaveGeneralSettings = async () => {
    setSavingGeneral(true);
    try {
      await api.put('/settings/', generalSettings);
      alert('General settings saved successfully!');
    } catch (err) {
      console.error('Error saving general settings:', err);
    } finally {
      setSavingGeneral(false);
    }
  };

  const fetchForms = async () => {
    setLoading(true);
    try {
      const res = await api.get('/forms/');
      setForms(res.data);
    } catch (err) {
      console.error('Error fetching forms:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/users/');
      setUsers(res.data);
    } catch (err) {
      console.error('Error fetching users:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (id: number) => {
    if (!confirm('Are you sure you want to delete this user? This cannot be undone.')) return;
    try {
      await api.delete(`/users/${id}/`);
      fetchUsers();
    } catch (err) {
      console.error('Error deleting user:', err);
      alert('Failed to delete user.');
    }
  };

  const handleAddField = () => {
    setCurrentForm({
      ...currentForm,
      fields: [
        ...currentForm.fields,
        { label: '', field_type: 'TEXT', is_required: false, options: '', order: currentForm.fields.length }
      ]
    });
  };

  const handleRemoveField = (index: number) => {
    const newFields = currentForm.fields.filter((_, i) => i !== index);
    setCurrentForm({ ...currentForm, fields: newFields });
  };

  const handleFieldChange = (index: number, key: keyof DynamicFormField, value: any) => {
    const newFields = [...currentForm.fields];
    newFields[index] = { ...newFields[index], [key]: value };
    setCurrentForm({ ...currentForm, fields: newFields });
  };

  const handleSaveForm = async () => {
    try {
      if (currentForm.id) {
        await api.put(`/forms/${currentForm.id}/`, currentForm);
      } else {
        await api.post('/forms/', currentForm);
      }
      setIsBuilding(false);
      fetchForms();
      setCurrentForm({ name: '', description: '', module: 'GENERAL', is_active: true, fields: [] });
    } catch (err) {
      console.error('Error saving form:', err);
      alert('Failed to save form');
    }
  };

  const handleDeleteForm = async (id: number) => {
    if (!confirm('Are you sure you want to delete this form?')) return;
    try {
      await api.delete(`/forms/${id}/`);
      fetchForms();
    } catch (err) {
      console.error('Error deleting form:', err);
    }
  };

  const handleTogglePermission = (userId: number, field: string) => {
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

  const savePermissions = async (user: any) => {
    setSavingPermissions(user.id);
    try {
      await api.patch(`/users/${user.id}/`, {
        profile: user.profile
      });
      alert('Permissions updated successfully!');
    } catch (err) {
      console.error('Error saving permissions:', err);
      alert('Failed to update permissions.');
    } finally {
      setSavingPermissions(null);
    }
  };

  return (
    <div className="-mx-8 px-8 py-8 space-y-8 animate-in fade-in duration-500 bg-white min-h-screen">
      <header className="px-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-50 rounded-lg">
            <Settings className="text-blue-600" size={24} />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Platform Settings</h1>
        </div>
        <p className="text-gray-500 mt-1">Configure your Velocity HRMS instance and preferences.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        <aside className="space-y-1">
          {[
            { id: 'general', label: 'General', icon: Building },
            { id: 'users', label: 'User Accounts', icon: User },
            { id: 'permissions', label: 'Permissions', icon: Shield },
            { id: 'forms', label: 'Custom Forms', icon: ListTree },
            { id: 'security', label: 'Security', icon: Shield },
            { id: 'notifications', label: 'Notifications', icon: Bell },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as any)}
              className={`flex items-center gap-3 w-full px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                activeTab === item.id ? 'bg-white text-blue-600 shadow-sm border border-zinc-200/50' : 'text-zinc-500 hover:text-gray-900'
              }`}
            >
              <item.icon size={18} />
              {item.label}
            </button>
          ))}
        </aside>

        <main className="md:col-span-3 space-y-6">
          {activeTab === 'general' && (
            <>
              <section className="bg-white border rounded-2xl shadow-sm p-6 space-y-6">
                <div className="space-y-4">
                  <h3 className="font-bold text-gray-900 border-b pb-4">General Configuration</h3>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Organization Name</label>
                    <input 
                      type="text" 
                      value={generalSettings.organization_name}
                      onChange={e => setGeneralSettings({...generalSettings, organization_name: e.target.value})}
                      className="w-full px-4 py-2 border rounded-xl bg-gray-50/50 focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">System Language</label>
                    <select 
                      value={generalSettings.system_language}
                      onChange={e => setGeneralSettings({...generalSettings, system_language: e.target.value})}
                      className="w-full px-4 py-2 border rounded-xl bg-gray-50/50 outline-none"
                    >
                      <option value="English (United States)">English (United States)</option>
                      <option value="Spanish">Spanish</option>
                      <option value="French">French</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Timezone</label>
                    <select 
                      value={generalSettings.timezone}
                      onChange={e => setGeneralSettings({...generalSettings, timezone: e.target.value})}
                      className="w-full px-4 py-2 border rounded-xl bg-gray-50/50 outline-none"
                    >
                      <option value="UTC">UTC (Coordinated Universal Time)</option>
                      <option value="EST">EST (Eastern Standard Time)</option>
                      <option value="PST">PST (Pacific Standard Time)</option>
                    </select>
                  </div>
                </div>

                <div className="pt-4 flex justify-end">
                  <button 
                    onClick={handleSaveGeneralSettings}
                    disabled={savingGeneral}
                    className="flex items-center gap-2 bg-black text-white px-6 py-2 rounded-xl text-sm font-bold hover:bg-gray-800 transition-all disabled:opacity-50"
                  >
                    <Save size={18} />
                    {savingGeneral ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </section>

              <section className="bg-white border rounded-2xl shadow-sm p-6 space-y-4">
                <h3 className="font-bold text-gray-900">Module Status</h3>
                <div className="space-y-3">
                  {[
                    { name: 'VelHR Core', status: 'Enabled', color: 'text-emerald-600' },
                    { name: 'VelRec Recruitment', status: 'Enabled', color: 'text-emerald-600' },
                    { name: 'Payroll Module', status: 'Enabled', color: 'text-emerald-600' },
                    { name: 'Analytics Pro', status: 'Disabled', color: 'text-gray-400' },
                  ].map(module => (
                    <div key={module.name} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                      <span className="text-sm text-gray-600 font-medium">{module.name}</span>
                      <span className={`text-xs font-bold ${module.color}`}>{module.status}</span>
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}

          {activeTab === 'users' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-gray-900">Platform User Accounts</h3>
                <button className="bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-blue-700 transition-all">
                  <Plus size={18} />
                  Invite User
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {users.map(u => (
                  <div key={u.id} className="bg-white border rounded-2xl p-6 flex justify-between items-center hover:shadow-md transition-all">
                    <div className="flex items-center gap-4">
                      <div className="h-12 w-12 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 font-bold text-lg">
                        {u.username[0].toUpperCase()}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-gray-900">{u.first_name} {u.last_name}</h4>
                          <span className="text-[10px] font-bold px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full border border-gray-200 uppercase">
                            {u.profile?.role}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 text-xs text-gray-500 mt-1">
                          <span className="flex items-center gap-1"><Mail size={12} /> {u.email}</span>
                          <span className="flex items-center gap-1"><User size={12} /> {u.username}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button className="p-2 text-gray-400 hover:text-blue-600 rounded-lg hover:bg-blue-50">
                        <Key size={18} />
                      </button>
                      <button 
                        onClick={() => handleDeleteUser(u.id)}
                        className="p-2 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'permissions' && (
            <div className="space-y-6">
              <header className="flex justify-between items-center">
                <h3 className="font-bold text-gray-900 text-lg">Granular Access Control</h3>
                <p className="text-xs text-zinc-500 italic">Changes are applied immediately after saving per user.</p>
              </header>

              <div className="space-y-6">
                {users.map((user) => (
                  <div key={user.id} className="bg-white border rounded-2xl shadow-sm overflow-hidden">
                    <div className="p-4 border-b bg-gray-50/30 flex justify-between items-center">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-[10px] font-bold uppercase">
                          {user.username[0]}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-gray-900 leading-none">{user.username}</p>
                          <p className="text-[10px] text-gray-500 mt-1">{user.profile.role}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <select 
                          value={user.profile.role}
                          onChange={(e) => handleRoleChange(user.id, e.target.value)}
                          className="bg-white border rounded-lg px-2 py-1 text-xs font-medium text-gray-700 outline-none"
                        >
                          <option value="USER">User</option>
                          <option value="TEAM_LEAD">Team Lead</option>
                          <option value="MANAGER">Manager</option>
                          <option value="ADMIN">Admin</option>
                        </select>
                        <button 
                          onClick={() => savePermissions(user)}
                          disabled={savingPermissions === user.id}
                          className="bg-blue-600 text-white px-3 py-1 rounded-lg text-xs font-bold hover:bg-blue-700 transition-all disabled:opacity-50"
                        >
                          {savingPermissions === user.id ? 'Saving...' : 'Save'}
                        </button>
                      </div>
                    </div>

                    <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div>
                        <h4 className="text-[10px] font-bold text-blue-600 uppercase tracking-[0.2em] mb-4">VelHR Settings</h4>
                        <div className="grid grid-cols-1 gap-3">
                          {[
                            { id: 'can_view_employees', label: 'View Employees' },
                            { id: 'can_manage_employees', label: 'Manage Employees' },
                            { id: 'can_view_attendance', label: 'View Attendance' },
                            { id: 'can_manage_attendance', label: 'Manage Attendance' },
                            { id: 'can_view_leave', label: 'View Leave' },
                            { id: 'can_manage_leave', label: 'Manage Leave' },
                            { id: 'can_manage_payroll', label: 'Manage Payroll' },
                            { id: 'can_view_helpdesk', label: 'View Helpdesk' },
                            { id: 'can_view_expense', label: 'View Expense' },
                            { id: 'can_view_files', label: 'View Files' },
                            { id: 'can_view_tasks', label: 'View Tasks' },
                            { id: 'can_view_reports', label: 'View Reports' },
                            { id: 'can_edit_profile', label: 'Allow Profile Edit' },
                          ].map(p => (
                            <label key={p.id} className="flex items-center justify-between group cursor-pointer">
                              <span className="text-xs text-gray-600 group-hover:text-gray-900 transition-colors">{p.label}</span>
                              <input 
                                type="checkbox" 
                                checked={user.profile[p.id]}
                                onChange={() => handleTogglePermission(user.id, p.id)}
                                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                              />
                            </label>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h4 className="text-[10px] font-bold text-emerald-600 uppercase tracking-[0.2em] mb-4">VelRec Settings</h4>
                        <div className="grid grid-cols-1 gap-3">
                          {[
                            { id: 'can_view_jobs', label: 'View Jobs' },
                            { id: 'can_manage_jobs', label: 'Manage Jobs' },
                            { id: 'can_view_candidates', label: 'View Candidates' },
                            { id: 'can_manage_candidates', label: 'Manage Candidates' },
                            { id: 'can_schedule_interviews', label: 'Schedule Interviews' },
                            { id: 'can_view_departments', label: 'View Departments' },
                          ].map(p => (
                            <label key={p.id} className="flex items-center justify-between group cursor-pointer">
                              <span className="text-xs text-gray-600 group-hover:text-gray-900 transition-colors">{p.label}</span>
                              <input 
                                type="checkbox" 
                                checked={user.profile[p.id]}
                                onChange={() => handleTogglePermission(user.id, p.id)}
                                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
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
          )}

          {activeTab === 'forms' && (
            <div className="space-y-6">
              {!isBuilding ? (
                <>
                  <div className="flex justify-between items-center">
                    <h3 className="font-bold text-gray-900">Custom Dynamic Forms</h3>
                    <button 
                      onClick={() => setIsBuilding(true)}
                      className="bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-blue-700 transition-all"
                    >
                      <Plus size={18} />
                      Create Form
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    {forms.length === 0 ? (
                      <div className="bg-gray-50 border-2 border-dashed rounded-3xl p-12 text-center">
                        <ListTree className="mx-auto text-gray-300 mb-4" size={48} />
                        <p className="text-gray-500 font-medium">No custom forms created yet.</p>
                        <button 
                          onClick={() => setIsBuilding(true)}
                          className="mt-4 text-blue-600 font-bold hover:underline"
                        >
                          Start Building One
                        </button>
                      </div>
                    ) : (
                      forms.map(form => (
                        <div key={form.id} className="bg-white border rounded-2xl p-6 flex justify-between items-center hover:shadow-md transition-all">
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="font-bold text-gray-900">{form.name}</h4>
                              <span className="text-[10px] font-bold px-2 py-0.5 bg-blue-50 text-blue-600 rounded-full border border-blue-100 uppercase">
                                {form.module}
                              </span>
                            </div>
                            <p className="text-sm text-gray-500 mt-1">{form.description || 'No description provided.'}</p>
                            <p className="text-xs text-gray-400 mt-2">{form.fields.length} Fields defined</p>
                          </div>
                          <div className="flex gap-2">
                            <button 
                              onClick={() => {
                                setCurrentForm(form);
                                setIsBuilding(true);
                              }}
                              className="p-2 text-gray-400 hover:text-blue-600 rounded-lg hover:bg-blue-50"
                            >
                              <Settings size={18} />
                            </button>
                            <button 
                              onClick={() => handleDeleteForm(form.id!)}
                              className="p-2 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </>
              ) : (
                <div className="bg-white border rounded-3xl shadow-xl overflow-hidden animate-in slide-in-from-bottom-4 duration-300">
                  <div className="p-6 border-b bg-gray-50/50 flex justify-between items-center">
                    <div>
                      <h3 className="font-bold text-gray-900">Form Builder</h3>
                      <p className="text-xs text-gray-500">Design your custom dynamic form</p>
                    </div>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => setIsBuilding(false)}
                        className="px-4 py-2 text-sm font-bold text-gray-500 hover:text-gray-700"
                      >
                        Cancel
                      </button>
                      <button 
                        onClick={handleSaveForm}
                        className="bg-black text-white px-6 py-2 rounded-xl text-sm font-bold hover:bg-gray-800 transition-all flex items-center gap-2"
                      >
                        <Save size={18} />
                        Save Form
                      </button>
                    </div>
                  </div>

                  <div className="p-8 space-y-8">
                    {/* Basic Info */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Form Name</label>
                        <input 
                          type="text" 
                          value={currentForm.name}
                          onChange={e => setCurrentForm({...currentForm, name: e.target.value})}
                          placeholder="e.g., Interview Feedback"
                          className="w-full px-4 py-2 border rounded-xl bg-gray-50/50 focus:ring-2 focus:ring-blue-500 outline-none"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Assign to Module</label>
                        <select 
                          value={currentForm.module}
                          onChange={e => setCurrentForm({...currentForm, module: e.target.value as any})}
                          className="w-full px-4 py-2 border rounded-xl bg-gray-50/50 outline-none"
                        >
                          <option value="GENERAL">General / Global</option>
                          <option value="RECRUITMENT">Recruitment (Candidates)</option>
                          <option value="EMPLOYEES">Employees Profile</option>
                          <option value="PAYROLL">Payroll (Salaries)</option>
                          <option value="ATTENDANCE">Attendance Records</option>
                        </select>
                      </div>
                      <div className="md:col-span-2 space-y-2">
                        <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Description</label>
                        <textarea 
                          value={currentForm.description}
                          onChange={e => setCurrentForm({...currentForm, description: e.target.value})}
                          placeholder="What is this form used for?"
                          className="w-full px-4 py-2 border rounded-xl bg-gray-50/50 outline-none"
                          rows={2}
                        />
                      </div>
                    </div>

                    {/* Field Builder */}
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <h4 className="text-sm font-bold text-gray-900 uppercase tracking-widest">Fields & Structure</h4>
                        <button 
                          onClick={handleAddField}
                          className="text-xs font-bold text-blue-600 flex items-center gap-1 hover:underline"
                        >
                          <Plus size={14} /> Add New Field
                        </button>
                      </div>

                      <div className="space-y-3">
                        {currentForm.fields.length === 0 ? (
                          <div className="py-12 border-2 border-dashed rounded-2xl text-center text-gray-400 text-sm">
                            No fields added yet. Click &quot;Add New Field&quot; to start.
                          </div>
                        ) : (
                          currentForm.fields.map((field, index) => (
                            <div key={index} className="bg-gray-50/50 border rounded-2xl p-4 flex gap-4 items-start group">
                              <div className="mt-2 text-gray-300 group-hover:text-gray-400 cursor-grab">
                                <GripVertical size={20} />
                              </div>
                              <div className="flex-1 grid grid-cols-1 md:grid-cols-4 gap-4">
                                <div className="md:col-span-1">
                                  <label className="text-[10px] font-bold text-gray-400 uppercase mb-1 block">Label</label>
                                  <input 
                                    type="text"
                                    value={field.label}
                                    onChange={e => handleFieldChange(index, 'label', e.target.value)}
                                    placeholder="e.g., Rating"
                                    className="w-full px-3 py-1.5 border rounded-lg bg-white outline-none text-sm"
                                  />
                                </div>
                                <div className="md:col-span-1">
                                  <label className="text-[10px] font-bold text-gray-400 uppercase mb-1 block">Type</label>
                                  <select 
                                    value={field.field_type}
                                    onChange={e => handleFieldChange(index, 'field_type', e.target.value)}
                                    className="w-full px-3 py-1.5 border rounded-lg bg-white outline-none text-sm"
                                  >
                                    <option value="TEXT">Short Text</option>
                                    <option value="TEXTAREA">Long Text</option>
                                    <option value="NUMBER">Number</option>
                                    <option value="DATE">Date</option>
                                    <option value="SELECT">Dropdown</option>
                                    <option value="CHECKBOX">Checkbox</option>
                                    <option value="FILE">File Upload</option>
                                  </select>
                                </div>
                                <div className="md:col-span-1 flex items-end pb-2">
                                  <label className="flex items-center gap-2 cursor-pointer">
                                    <input 
                                      type="checkbox"
                                      checked={field.is_required}
                                      onChange={e => handleFieldChange(index, 'is_required', e.target.checked)}
                                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                    />
                                    <span className="text-xs font-medium text-gray-600 uppercase">Required</span>
                                  </label>
                                </div>
                                <div className="md:col-span-1 flex items-end justify-end pb-1.5">
                                  <button 
                                    onClick={() => handleRemoveField(index)}
                                    className="text-gray-400 hover:text-red-500 transition-colors"
                                  >
                                    <Trash2 size={18} />
                                  </button>
                                </div>
                                {field.field_type === 'SELECT' && (
                                  <div className="md:col-span-4 space-y-1">
                                    <label className="text-[10px] font-bold text-gray-400 uppercase block">Options (Comma separated)</label>
                                    <input 
                                      type="text"
                                      value={field.options}
                                      onChange={e => handleFieldChange(index, 'options', e.target.value)}
                                      placeholder="Option 1, Option 2, Option 3"
                                      className="w-full px-3 py-1.5 border rounded-lg bg-white outline-none text-sm"
                                    />
                                  </div>
                                )}
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
