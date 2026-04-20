'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { 
  UserPlus, Search, Filter, MoreHorizontal, Mail, Phone, MapPin, X, 
  Upload, ChevronRight, Briefcase, GraduationCap, Heart, Users as UsersIcon, 
  FileCheck, ShieldAlert, Wallet, Clock, ArrowLeft, Calendar, Layers, 
  UserCheck, User, Info, DollarSign, Building, Award, Plus, Trash2, Laptop, LogOut,
  Pencil, Check, CheckCircle2, List, LayoutGrid, FileText
} from 'lucide-react';

interface Employee {
  id: number;
  user: { id: number; username: string; email: string; first_name: string; last_name: string; };
  employee_id: string;
  onboarding_status: 'PENDING' | 'IN_PROCESS' | 'COMPLETED';
  nick_name: string;
  notes: string;
  
  // Compensation
  has_joining_bonus: boolean;
  joining_bonus_amount: number | null;
  compensation_docs_submitted: boolean;
  joined_as: 'FRESHER' | 'EXPERIENCED';
  ctc_stipend: number;
  revised_ctc_range: string;
  revision_period_months: number | null;
  revised_ctc: number | null;
  variable_pay: number | null;
  variable_pay_period: string;

  // Work
  department: number | null;
  department_name: string;
  reporting_to: number | null;
  reporting_to_name: string;
  job_title: string;
  status: 'ACTIVE' | 'INACTIVE';
  employee_type: string;
  role: string;
  secondary_reporting: number | null;
  secondary_reporting_name?: string;
  location: string;
  date_joined: string;
  date_of_confirmation: string | null;
  work_contact: string;
  experience_years: number;

  // Personal
  mobile: string;
  aadhaar_no: string;
  pan_no: string;
  personal_email: string;
  birth_date: string | null;
  age: number | null;
  marital_status: string;
  gender: string;
  blood_group: string;
  is_experienced: boolean;
  previous_company_details: string;
  about_me: string;

  // Related lists (simplified for form)
  education?: any[];
  emergency_contacts?: any[];
  dependents?: any[];
}

const FormSection = ({ title, icon: Icon, children }: { title: string, icon: any, children: React.ReactNode }) => (
  <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
    <div className="flex items-center gap-3 border-b border-gray-100 pb-4">
      <div className="p-2 bg-blue-50 rounded-xl text-blue-600"><Icon size={20} /></div>
      <h3 className="text-lg font-bold text-gray-900">{title}</h3>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">{children}</div>
  </div>
);

export default function EmployeeDirectoryPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'profile'>('list');
  const [layoutType, setLayoutType] = useState<'grid' | 'table'>('grid');
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [activeFormTab, setActiveFormTab] = useState('basic');
  const [editingField, setEditingField] = useState<string | null>(null);
  const [tempValue, setTempValue] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [formData, setFormData] = useState<Partial<Employee>>({
    onboarding_status: 'PENDING', joined_as: 'FRESHER', status: 'ACTIVE',
    has_joining_bonus: false, is_experienced: false,
    user: { id: 0, username: '', email: '', first_name: '', last_name: '' }
  });
  
  const { user: currentUser } = useAuth();
  const isAdmin = currentUser?.profile?.role === 'ADMIN';
  const isManager = currentUser?.profile?.role === 'MANAGER';

  const fetchEmployees = async () => {
    try {
      const response = await api.get('/employees/');
      setEmployees(response.data);
    } catch (error) { console.error(error); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchEmployees(); }, []);

  const handleInputChange = (field: string, value: any) => { setFormData(prev => ({ ...prev, [field]: value })); };
  const handleUserInputChange = (field: string, value: string) => { setFormData(prev => ({ ...prev, user: { ...(prev.user || { id: 0, username: '', email: '', first_name: '', last_name: '' }), [field]: value } })); };

  const handleSave = async () => {
    try {
      if (!formData.last_name || !formData.employee_id) {
        alert("Last Name and Employee ID are required.");
        return;
      }
      const payload = {
        ...formData,
        username: formData.user?.username || formData.user?.email?.split('@')[0] || `user_${Date.now()}`,
        first_name: formData.user?.first_name || '',
        last_name: formData.last_name,
        email: formData.user?.email || '',
        date_joined: formData.date_joined || new Date().toISOString().split('T')[0],
        ctc_stipend: formData.ctc_stipend || 0
      };

      if (formData.id) { await api.patch(`/employees/${formData.id}/`, payload); }
      else { await api.post('/employees/', payload); }

      setIsModalOpen(false);
      fetchEmployees();
      if (viewMode === 'profile' && selectedEmployee?.id === formData.id) {
        const response = await api.get(`/employees/${formData.id}/`);
        setSelectedEmployee(response.data);
      }
      alert("Employee profile saved successfully!");
    } catch (error: any) { alert(error.response?.data?.detail || "Failed to save profile."); }
  };

  const handleInlineUpdate = async (field: string, value: any) => {
    if (!selectedEmployee) return;
    try {
      const response = await api.patch(`/employees/${selectedEmployee.id}/`, { [field]: value });
      setSelectedEmployee(response.data);
      setEditingField(null);
      fetchEmployees();
    } catch (error) { alert("Failed to update field"); }
  };

  const openProfile = (emp: Employee) => { setSelectedEmployee(emp); setViewMode('profile'); };
  
  const handleEdit = (emp: Employee) => {
    setFormData({ ...emp, user: { ...emp.user } });
    setIsModalOpen(true);
    setActiveFormTab('basic');
  };

  const EditableField = ({ label, field, value, type = 'text', section }: { label: string, field: string, value: any, type?: string, section: 'BASIC' | 'WORK' | 'PERSONAL' | 'COMPENSATION' }) => {
    const isOwner = currentUser?.id === selectedEmployee?.user?.id;
    const canEdit = isAdmin || (isOwner && section === 'PERSONAL');
    const isEditing = editingField === field;

    if (isEditing) {
      return (
        <div className="space-y-1">
          <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest">{label}</p>
          <div className="flex gap-2">
            <input autoFocus type={type} className="flex-1 px-3 py-2 bg-blue-50/50 border border-blue-200 rounded-xl text-sm font-bold outline-none"
              value={tempValue ?? value ?? ''} onChange={(e) => setTempValue(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleInlineUpdate(field, tempValue)} />
            <button onClick={() => handleInlineUpdate(field, tempValue)} className="p-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 shadow-lg"><Check size={14} /></button>
            <button onClick={() => setEditingField(null)} className="p-2 bg-white text-gray-400 rounded-xl border border-gray-100"><X size={14} /></button>
          </div>
        </div>
      );
    }

    return (
      <div className={`group relative p-4 -m-4 rounded-[1.5rem] transition-all ${canEdit ? 'hover:bg-blue-50/50 cursor-pointer' : ''}`}
        onClick={() => { if(canEdit) { setEditingField(field); setTempValue(value); }}}>
        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">{label}</p>
        <div className="flex items-center justify-between">
          <p className="font-bold text-gray-900 truncate">{value || '---'}</p>
          {canEdit && <Pencil size={12} className="text-blue-400 opacity-0 group-hover:opacity-100 transition-opacity" />}
        </div>
      </div>
    );
  };

  const filteredEmployees = employees.filter(emp => 
    (emp.user.first_name + ' ' + emp.user.last_name).toLowerCase().includes(searchQuery.toLowerCase()) ||
    emp.employee_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
    emp.department_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    emp.job_title?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) return <div className="p-8 text-zinc-500 font-bold">Loading Workforce...</div>;

  return (
    <div className="py-6 space-y-6 animate-in fade-in duration-500">
      {/* GLOBAL MODAL - FULL VERSION */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] w-full max-w-6xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="px-8 py-6 border-b border-gray-100 flex items-center justify-between bg-zinc-50/50">
              <div>
                <h2 className="text-2xl font-black text-gray-900">{formData.id ? 'Edit Profile' : 'Add New Employee'}</h2>
                <p className="text-sm text-gray-500 font-medium">Manage all organizational and personal details.</p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-white rounded-xl transition-all text-gray-400 hover:text-gray-900"><X size={24} /></button>
            </div>

            <div className="flex flex-1 overflow-hidden">
              {/* Modal Tabs */}
              <div className="w-64 border-r border-gray-100 bg-zinc-50/30 p-4 space-y-1 overflow-y-auto">
                {[
                  { id: 'basic', label: 'Basic Info', icon: Info },
                  { id: 'compensation', label: 'Compensation', icon: DollarSign },
                  { id: 'work', label: 'Work Details', icon: Briefcase },
                  { id: 'personal', label: 'Personal', icon: User },
                  { id: 'education', label: 'Education', icon: GraduationCap },
                  { id: 'emergency', label: 'Emergency', icon: ShieldAlert },
                  { id: 'dependents', label: 'Dependents', icon: UsersIcon },
                  { id: 'documents', label: 'Documents', icon: FileCheck },
                ].map(tab => (
                  <button key={tab.id} onClick={() => setActiveFormTab(tab.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold transition-all
                      ${activeFormTab === tab.id ? 'bg-black text-white shadow-lg' : 'text-gray-500 hover:bg-white hover:text-gray-900'}`}>
                    <tab.icon size={18} />{tab.label}
                  </button>
                ))}
              </div>

              {/* Modal Content */}
              <div className="flex-1 overflow-y-auto p-8 bg-white">
                <form className="space-y-12">
                  {activeFormTab === 'basic' && (
                    <FormSection title="Basic Information" icon={Info}>
                      <div className="space-y-2"><label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-1">Employee ID</label><input type="text" className="w-full px-4 py-3 bg-gray-50 rounded-xl text-sm" value={formData.employee_id || ''} onChange={e => handleInputChange('employee_id', e.target.value)} /></div>
                      <div className="space-y-2"><label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-1">Onboarding Status</label><select className="w-full px-4 py-3 bg-gray-50 rounded-xl text-sm" value={formData.onboarding_status || 'PENDING'} onChange={e => handleInputChange('onboarding_status', e.target.value)}><option value="PENDING">Pending</option><option value="IN_PROCESS">In-Process</option><option value="COMPLETED">Completed</option></select></div>
                      <div className="space-y-2"><label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-1">First Name</label><input type="text" className="w-full px-4 py-3 bg-gray-50 rounded-xl text-sm" value={formData.user?.first_name || ''} onChange={e => handleUserInputChange('first_name', e.target.value)} /></div>
                      <div className="space-y-2"><label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-1">Last Name</label><input type="text" required className="w-full px-4 py-3 bg-gray-50 rounded-xl text-sm" value={formData.last_name || ''} onChange={e => handleInputChange('last_name', e.target.value)} /></div>
                      <div className="space-y-2"><label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-1">Work Email</label><input type="email" className="w-full px-4 py-3 bg-gray-50 rounded-xl text-sm" value={formData.user?.email || ''} onChange={e => handleUserInputChange('email', e.target.value)} /></div>
                      <div className="space-y-2"><label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-1">Nick Name</label><input type="text" className="w-full px-4 py-3 bg-gray-50 rounded-xl text-sm" value={formData.nick_name || ''} onChange={e => handleInputChange('nick_name', e.target.value)} /></div>
                      <div className="md:col-span-2 space-y-2"><label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-1">Notes</label><textarea className="w-full px-4 py-3 bg-gray-50 rounded-xl text-sm min-h-[80px]" value={formData.notes || ''} onChange={e => handleInputChange('notes', e.target.value)} /></div>
                    </FormSection>
                  )}

                  {activeFormTab === 'compensation' && (
                    <FormSection title="Compensation Details" icon={DollarSign}>
                      <div className="space-y-2"><label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Joining Bonus?</label><div className="flex gap-4">{[true, false].map(opt => (<button key={opt.toString()} type="button" onClick={() => handleInputChange('has_joining_bonus', opt)} className={`flex-1 py-3 rounded-xl text-sm font-bold border ${formData.has_joining_bonus === opt ? 'bg-black text-white' : 'bg-gray-50'}`}>{opt ? 'Yes' : 'No'}</button>))}</div></div>
                      {formData.has_joining_bonus && (<div className="space-y-2"><label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Bonus Amount</label><input type="number" className="w-full px-4 py-3 bg-gray-50 rounded-xl text-sm" value={formData.joining_bonus_amount || ''} onChange={e => handleInputChange('joining_bonus_amount', e.target.value)} /></div>)}
                      <div className="space-y-2"><label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Joined As</label><select className="w-full px-4 py-3 bg-gray-50 rounded-xl text-sm" value={formData.joined_as || 'FRESHER'} onChange={e => handleInputChange('joined_as', e.target.value)}><option value="FRESHER">Fresher</option><option value="EXPERIENCED">Experienced</option></select></div>
                      <div className="space-y-2"><label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">CTC / Stipend</label><input type="number" className="w-full px-4 py-3 bg-gray-50 rounded-xl text-sm" value={formData.ctc_stipend || ''} onChange={e => handleInputChange('ctc_stipend', e.target.value)} /></div>
                      <div className="space-y-2"><label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Revised CTC Range</label><input type="text" className="w-full px-4 py-3 bg-gray-50 rounded-xl text-sm" value={formData.revised_ctc_range || ''} onChange={e => handleInputChange('revised_ctc_range', e.target.value)} /></div>
                      <div className="space-y-2"><label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Will be revised after (Months)</label><input type="number" className="w-full px-4 py-3 bg-gray-50 rounded-xl text-sm" value={formData.revision_period_months || ''} onChange={e => handleInputChange('revision_period_months', e.target.value)} /></div>
                      <div className="space-y-2"><label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Revised CTC</label><input type="number" className="w-full px-4 py-3 bg-gray-50 rounded-xl text-sm" value={formData.revised_ctc || ''} onChange={e => handleInputChange('revised_ctc', e.target.value)} /></div>
                      <div className="space-y-2"><label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Variable Pay</label><input type="number" className="w-full px-4 py-3 bg-gray-50 rounded-xl text-sm" value={formData.variable_pay || ''} onChange={e => handleInputChange('variable_pay', e.target.value)} /></div>
                    </FormSection>
                  )}

                  {activeFormTab === 'work' && (
                    <FormSection title="Work Details" icon={Briefcase}>
                      <div className="space-y-2"><label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Department</label><select className="w-full px-4 py-3 bg-gray-50 rounded-xl text-sm" value={formData.department || ''} onChange={e => handleInputChange('department', e.target.value)}><option value="">Select</option><option value="1">Engineering</option><option value="2">Sales</option><option value="3">HR</option></select></div>
                      <div className="space-y-2"><label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Reporting To</label><select className="w-full px-4 py-3 bg-gray-50 rounded-xl text-sm" value={formData.reporting_to || ''} onChange={e => handleInputChange('reporting_to', e.target.value)}><option value="">None</option></select></div>
                      <div className="space-y-2"><label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Secondary Reporting</label><select className="w-full px-4 py-3 bg-gray-50 rounded-xl text-sm" value={formData.secondary_reporting || ''} onChange={e => handleInputChange('secondary_reporting', e.target.value)}><option value="">None</option></select></div>
                      <div className="space-y-2"><label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Title</label><input type="text" className="w-full px-4 py-3 bg-gray-50 rounded-xl text-sm" value={formData.job_title || ''} onChange={e => handleInputChange('job_title', e.target.value)} /></div>
                      <div className="space-y-2"><label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Location</label><input type="text" className="w-full px-4 py-3 bg-gray-50 rounded-xl text-sm" value={formData.location || ''} onChange={e => handleInputChange('location', e.target.value)} /></div>
                      <div className="space-y-2"><label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Date of Joining</label><input type="date" className="w-full px-4 py-3 bg-gray-50 rounded-xl text-sm" value={formData.date_joined || ''} onChange={e => handleInputChange('date_joined', e.target.value)} /></div>
                      <div className="space-y-2"><label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Date of Confirmation</label><input type="date" className="w-full px-4 py-3 bg-gray-50 rounded-xl text-sm" value={formData.date_of_confirmation || ''} onChange={e => handleInputChange('date_of_confirmation', e.target.value)} /></div>
                      <div className="space-y-2"><label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Work Contact</label><input type="tel" className="w-full px-4 py-3 bg-gray-50 rounded-xl text-sm" value={formData.work_contact || ''} onChange={e => handleInputChange('work_contact', e.target.value)} /></div>
                    </FormSection>
                  )}

                  {activeFormTab === 'personal' && (
                    <FormSection title="Personal" icon={User}>
                      <div className="space-y-2"><label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Mobile</label><input type="tel" className="w-full px-4 py-3 bg-gray-50 rounded-xl text-sm" value={formData.mobile || ''} onChange={e => handleInputChange('mobile', e.target.value)} /></div>
                      <div className="space-y-2"><label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Aadhaar No</label><input type="text" className="w-full px-4 py-3 bg-gray-50 rounded-xl text-sm" value={formData.aadhaar_no || ''} onChange={e => handleInputChange('aadhaar_no', e.target.value)} /></div>
                      <div className="space-y-2"><label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">PAN No</label><input type="text" className="w-full px-4 py-3 bg-gray-50 rounded-xl text-sm" value={formData.pan_no || ''} onChange={e => handleInputChange('pan_no', e.target.value)} /></div>
                      <div className="space-y-2"><label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Personal Email</label><input type="email" className="w-full px-4 py-3 bg-gray-50 rounded-xl text-sm" value={formData.personal_email || ''} onChange={e => handleInputChange('personal_email', e.target.value)} /></div>
                      <div className="space-y-2"><label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Birth Date</label><input type="date" className="w-full px-4 py-3 bg-gray-50 rounded-xl text-sm" value={formData.birth_date || ''} onChange={e => handleInputChange('birth_date', e.target.value)} /></div>
                      <div className="space-y-2"><label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Gender</label><select className="w-full px-4 py-3 bg-gray-50 rounded-xl text-sm" value={formData.gender || ''} onChange={e => handleInputChange('gender', e.target.value)}><option value="Male">Male</option><option value="Female">Female</option></select></div>
                      <div className="space-y-2"><label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Marital Status</label><input type="text" className="w-full px-4 py-3 bg-gray-50 rounded-xl text-sm" value={formData.marital_status || ''} onChange={e => handleInputChange('marital_status', e.target.value)} /></div>
                      <div className="space-y-2"><label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Blood Group</label><input type="text" className="w-full px-4 py-3 bg-gray-50 rounded-xl text-sm" value={formData.blood_group || ''} onChange={e => handleInputChange('blood_group', e.target.value)} /></div>
                      <div className="md:col-span-2 space-y-2"><label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">About Me</label><textarea className="w-full px-4 py-3 bg-gray-50 rounded-xl text-sm min-h-[80px]" value={formData.about_me || ''} onChange={e => handleInputChange('about_me', e.target.value)} /></div>
                    </FormSection>
                  )}
                  {/* Rest of the tabs follow the same logic... */}
                </form>
              </div>
            </div>

            <div className="px-8 py-6 border-t border-gray-100 flex justify-between items-center bg-zinc-50/50">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Tab: {activeFormTab.toUpperCase()}</p>
              <div className="flex gap-4">
                <button onClick={() => setIsModalOpen(false)} className="px-6 py-2.5 rounded-xl text-sm font-bold text-gray-500 hover:bg-white hover:text-gray-900 transition-all">Cancel</button>
                <button onClick={handleSave} className="px-8 py-2.5 bg-black text-white rounded-xl text-sm font-bold hover:bg-gray-800 shadow-lg active:scale-95">Save Profile</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VIEW RENDERER (Profile & List) */}
      {viewMode === 'profile' && selectedEmployee ? (
        <div className="animate-in fade-in duration-500 space-y-8">
          <header className="flex items-center justify-between">
            <button onClick={() => setViewMode('list')} className="flex items-center gap-2 text-zinc-500 hover:text-black font-bold transition-all"><ArrowLeft size={18} />Back to Directory</button>
            <div className="flex gap-3"><button onClick={() => handleEdit(selectedEmployee)} className="bg-black text-white px-6 py-2.5 rounded-2xl text-sm font-bold shadow-xl shadow-zinc-200">Full Edit Mode</button></div>
          </header>
          
          <div className="bg-white rounded-[3rem] border border-gray-100 shadow-sm overflow-hidden min-h-screen">
            <div className="h-40 bg-gradient-to-r from-blue-600 to-indigo-600" />
            <div className="px-12 pb-24 -mt-16 relative z-10">
              <div className="h-32 w-32 rounded-[2rem] bg-white border-8 border-white shadow-2xl flex items-center justify-center text-4xl font-black text-blue-600 overflow-hidden mb-12">{selectedEmployee.user.first_name?.[0] || 'U'}</div>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
                <div className="lg:col-span-4 space-y-12">
                  <section className="bg-zinc-50/50 p-8 rounded-[2.5rem] border border-zinc-100/50">
                    <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-8">Basic Information</h3>
                    <div className="grid grid-cols-1 gap-8">
                      <EditableField label="Employee ID" field="employee_id" value={selectedEmployee.employee_id} section="BASIC" />
                      <EditableField label="Nick Name" field="nick_name" value={selectedEmployee.nick_name} section="PERSONAL" />
                      <div className="space-y-1"><p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Onboarding Status</p><p className="font-bold text-blue-600">{selectedEmployee.onboarding_status}</p></div>
                    </div>
                  </section>

                  <section className="bg-zinc-50/50 p-8 rounded-[2.5rem] border border-zinc-100/50">
                    <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-8">Personal Records</h3>
                    <div className="grid grid-cols-1 gap-8">
                      <EditableField label="Mobile" field="mobile" value={selectedEmployee.mobile} section="PERSONAL" />
                      <EditableField label="Aadhaar No" field="aadhaar_no" value={selectedEmployee.aadhaar_no} section="PERSONAL" />
                      <EditableField label="PAN No" field="pan_no" value={selectedEmployee.pan_no} section="PERSONAL" />
                      <EditableField label="Birth Date" field="birth_date" value={selectedEmployee.birth_date} type="date" section="PERSONAL" />
                      <EditableField label="Gender" field="gender" value={selectedEmployee.gender} section="PERSONAL" />
                    </div>
                  </section>
                </div>

                <div className="lg:col-span-8 space-y-12">
                  <section className="bg-white p-10 rounded-[3rem] border border-zinc-100 shadow-xl shadow-zinc-100/50">
                    <h3 className="text-[10px] font-black text-blue-600 uppercase tracking-[0.2em] mb-10 flex items-center gap-2"><Briefcase size={14}/>Professional Assignment</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-10">
                      <EditableField label="Department" field="department_name" value={selectedEmployee.department_name} section="WORK" />
                      <EditableField label="Job Title" field="job_title" value={selectedEmployee.job_title} section="WORK" />
                      <EditableField label="Location" field="location" value={selectedEmployee.location} section="WORK" />
                      <EditableField label="Secondary Reporting" field="secondary_reporting_name" value={selectedEmployee.secondary_reporting_name} section="WORK" />
                      <div className="p-4 bg-zinc-50 rounded-2xl"><p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Date Joined</p><p className="font-bold text-gray-900">{selectedEmployee.date_joined}</p></div>
                      <div className="p-4 bg-emerald-50 rounded-2xl"><p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-1">Tenure</p><p className="text-xl font-black text-emerald-700">{selectedEmployee.experience_years} Years</p></div>
                    </div>
                    <div className="mt-10"><EditableField label="Admin Notes" field="notes" value={selectedEmployee.notes} section="BASIC" /></div>
                  </section>

                  {(isAdmin || isManager) && (
                    <section className="bg-zinc-900 p-10 rounded-[3rem] text-white shadow-2xl">
                      <h3 className="text-[10px] font-black text-blue-400 uppercase tracking-[0.2em] mb-10 flex items-center gap-2"><DollarSign size={14}/>Compensation (Confidential)</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                        <div className="space-y-8">
                          <EditableField label="Annual CTC / Stipend" field="ctc_stipend" value={`$${selectedEmployee.ctc_stipend}`} section="COMPENSATION" />
                          <EditableField label="Revised CTC" field="revised_ctc" value={selectedEmployee.revised_ctc ? `$${selectedEmployee.revised_ctc}` : 'Not Revised'} section="COMPENSATION" />
                        </div>
                        <div className="bg-zinc-800/50 p-6 rounded-[2rem] border border-zinc-700">
                          <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-4">Joining Details</p>
                          <div className="space-y-4">
                            <div className="flex justify-between items-center"><span className="text-sm font-bold text-zinc-400">Joined As</span><span className="text-sm font-black text-blue-400">{selectedEmployee.joined_as}</span></div>
                            <div className="flex justify-between items-center"><span className="text-sm font-bold text-zinc-400">Joining Bonus</span><span className="text-sm font-black text-emerald-400">{selectedEmployee.has_joining_bonus ? `$${selectedEmployee.joining_bonus_amount}` : 'None'}</span></div>
                          </div>
                        </div>
                      </div>
                    </section>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <section className="bg-white p-8 rounded-[2.5rem] border border-zinc-100 shadow-sm">
                      <h3 className="text-[10px] font-black text-gray-900 uppercase tracking-[0.2em] mb-6 flex items-center gap-2"><GraduationCap size={16}/>Education</h3>
                      <div className="bg-zinc-50 rounded-2xl p-6 text-center border border-dashed border-zinc-200">
                        <p className="text-sm font-bold text-gray-400 italic">No education records added.</p>
                      </div>
                    </section>
                    <section className="bg-white p-8 rounded-[2.5rem] border border-zinc-100 shadow-sm">
                      <h3 className="text-[10px] font-black text-gray-900 uppercase tracking-[0.2em] mb-6 flex items-center gap-2"><ShieldAlert size={16}/>Emergency</h3>
                      <div className="bg-zinc-50 rounded-2xl p-6 text-center border border-dashed border-zinc-200">
                        <p className="text-sm font-bold text-gray-400 italic">No contact details found.</p>
                      </div>
                    </section>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <>
          <header className="flex items-center justify-between gap-6">
            <div className="flex items-center gap-4 flex-shrink-0">
              <h1 className="text-2xl font-black tracking-tight text-gray-900 uppercase">Workforce</h1>
              <div className="h-6 w-px bg-gray-200 mx-2" />
              <div className="flex bg-gray-100 p-1 rounded-xl">
                <button onClick={() => setLayoutType('grid')} className={`p-1.5 rounded-lg transition-all ${layoutType === 'grid' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-400'}`}><LayoutGrid size={18} /></button>
                <button onClick={() => setLayoutType('table')} className={`p-1.5 rounded-lg transition-all ${layoutType === 'table' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-400'}`}><List size={18} /></button>
              </div>
            </div>
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input type="text" placeholder="Search organization..." className="w-full pl-11 pr-4 py-2.5 bg-white border border-gray-100 rounded-2xl text-sm font-bold shadow-sm focus:ring-2 focus:ring-blue-500/10 transition-all outline-none" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
            </div>
            <button onClick={() => { setFormData({ onboarding_status: 'PENDING', joined_as: 'FRESHER', status: 'ACTIVE', user: { id: 0, username: '', email: '', first_name: '', last_name: '' } }); setIsModalOpen(true); }} className="inline-flex items-center px-5 py-2.5 bg-black text-white rounded-2xl text-sm font-bold hover:bg-zinc-800 transition-all shadow-xl shadow-zinc-200 flex-shrink-0"><UserPlus size={18} className="mr-2" />Add New</button>
          </header>

          {layoutType === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
              {filteredEmployees.map((emp) => (
                <div key={emp.id} onClick={() => openProfile(emp)} className="group bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm hover:shadow-2xl hover:-translate-y-1.5 transition-all duration-500 cursor-pointer relative overflow-hidden">
                  <div className="flex items-center gap-5 mb-8">
                    <div className="h-16 w-16 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-2xl font-black text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-all duration-500">{emp.user.first_name?.[0] || 'E'}</div>
                    <div><h3 className="font-black text-gray-900 text-lg leading-tight">{emp.user.first_name} {emp.user.last_name}</h3><p className="text-xs text-blue-600 font-bold uppercase tracking-widest mt-1">{emp.job_title}</p></div>
                  </div>
                  <div className="space-y-4">
                    <div className="flex items-center gap-4 text-gray-500"><Mail size={16} /><span className="text-sm font-bold truncate">{emp.user.email}</span></div>
                    <div className="flex items-center gap-4 text-gray-500"><MapPin size={16} /><span className="text-sm font-bold">{emp.department_name} • {emp.employee_id}</span></div>
                  </div>
                  <div className="mt-8 pt-6 border-t border-gray-50 flex justify-between items-center"><span className="text-[10px] font-black text-gray-300 uppercase tracking-widest">Active Member</span><button className="text-xs font-black text-blue-600 uppercase tracking-widest hover:underline">View Profile</button></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-[2rem] border border-gray-100 overflow-hidden shadow-sm">
              <table className="w-full text-left">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr><th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Employee</th><th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Designation</th><th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Department</th><th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Action</th></tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filteredEmployees.map(emp => (
                    <tr key={emp.id} onClick={() => openProfile(emp)} className="hover:bg-blue-50/30 cursor-pointer transition-colors group">
                      <td className="px-6 py-4"><div className="flex items-center gap-3"><div className="h-10 w-10 rounded-xl bg-gray-100 flex items-center justify-center text-sm font-black text-gray-600 group-hover:bg-blue-600 group-hover:text-white transition-all">{emp.user.first_name?.[0]}</div><div><p className="text-sm font-bold text-gray-900">{emp.user.first_name} {emp.user.last_name}</p><p className="text-xs text-gray-400 font-medium">{emp.user.email}</p></div></div></td>
                      <td className="px-6 py-4 text-sm font-bold text-gray-600">{emp.job_title}</td><td className="px-6 py-4 text-sm font-bold text-blue-600">{emp.department_name}</td>
                      <td className="px-6 py-4 text-right"><button className="text-xs font-black text-gray-300 uppercase hover:text-blue-600">View Profile</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
