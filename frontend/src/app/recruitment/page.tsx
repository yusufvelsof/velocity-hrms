'use client';

import { useEffect, useState, Suspense } from 'react';
import api from '@/lib/api';
import { useSearchParams } from 'next/navigation';
import { Plus, Search, MapPin, Briefcase, Users, Edit2, Trash2, Link as LinkIcon, Calendar, X, FileCheck, CheckCircle2 } from 'lucide-react';
import DynamicFormRenderer from '@/components/DynamicFormRenderer';

interface JobOpening {
  id: number;
  title: string;
  department_name: string;
  location: string;
  status: string;
  applications_count: number;
  salary_range: string;
}

interface Candidate {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  skills: string;
  experience_years: number;
  linkedin_profile?: string;
}

interface Interview {
  id: number;
  candidate_name: string;
  interviewer_name: string;
  job_title: string;
  scheduled_at: string;
  duration_minutes: number;
  meeting_link: string;
  feedback: string;
  score: number | null;
}

function RecruitmentContent() {
  const searchParams = useSearchParams();
  const initialView = (searchParams.get('view') as 'jobs' | 'candidates' | 'interviews') || 'jobs';
  
  const [jobs, setJobs] = useState<JobOpening[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'jobs' | 'candidates' | 'interviews'>(initialView);

  // Details & Forms State
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  const [moduleForms, setModuleForms] = useState<any[]>([]);
  const [formResponses, setFormResponses] = useState<any[]>([]);
  const [activeFormTab, setActiveFormTab] = useState<'info' | 'forms' | 'history'>('info');

  // New Candidate State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newCandidate, setNewCandidate] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    skills: '',
    experience_years: 0,
    linkedin_profile: ''
  });

  useEffect(() => {
    setView(initialView);
  }, [initialView]);

  useEffect(() => {
    fetchData();
  }, [view]);

  useEffect(() => {
    if (selectedCandidate) {
      fetchCandidateExtras(selectedCandidate.id);
    }
  }, [selectedCandidate]);

  const fetchCandidateExtras = async (id: number) => {
    try {
      // Get forms for recruitment
      const formsRes = await api.get('/forms/?module=RECRUITMENT');
      setModuleForms(formsRes.data);
      
      // Get responses for this candidate
      const responsesRes = await api.get(`/form-responses/?object_id=${id}`);
      setFormResponses(responsesRes.data);
    } catch (err) {
      console.error('Error fetching candidate extras:', err);
    }
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      if (view === 'jobs') {
        const res = await api.get('/recruitment/jobs/');
        setJobs(res.data);
      } else if (view === 'candidates') {
        const res = await api.get('/recruitment/candidates/');
        setCandidates(res.data);
      } else if (view === 'interviews') {
        const res = await api.get('/recruitment/interviews/');
        setInterviews(res.data);
      }
    } catch (err) {
      console.error(`Error fetching ${view}:`, err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCandidate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/recruitment/candidates/', newCandidate);
      setIsModalOpen(false);
      if (view === 'candidates') fetchData();
      setNewCandidate({
        first_name: '',
        last_name: '',
        email: '',
        phone: '',
        skills: '',
        experience_years: 0,
        linkedin_profile: ''
      });
    } catch (err) {
      console.error('Error creating candidate:', err);
      alert('Failed to create candidate. Check console for details.');
    }
  };

  if (loading) return <div className="p-8">Loading recruitment...</div>;

  return (
    <div className="py-8">
      {/* Candidate Details Slide-over */}
      {selectedCandidate && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity" onClick={() => setSelectedCandidate(null)} />
          <div className="absolute inset-y-0 right-0 max-w-2xl w-full bg-white shadow-2xl flex flex-col animate-in slide-in-from-right duration-500">
            <header className="p-6 border-b flex justify-between items-center bg-gray-50/50">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-2xl bg-blue-600 flex items-center justify-center text-white font-bold text-xl">
                  {selectedCandidate.first_name[0]}{selectedCandidate.last_name[0]}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">{selectedCandidate.first_name} {selectedCandidate.last_name}</h2>
                  <p className="text-sm text-gray-500">Candidate ID: #{selectedCandidate.id}</p>
                </div>
              </div>
              <button onClick={() => setSelectedCandidate(null)} className="p-2 hover:bg-white rounded-xl transition-colors">
                <X size={20} className="text-gray-400" />
              </button>
            </header>

            <div className="flex border-b px-6 bg-white sticky top-0">
              {[
                { id: 'info', label: 'Candidate Info', icon: Users },
                { id: 'forms', label: 'Evaluation Forms', icon: FileCheck },
                { id: 'history', label: 'Submission History', icon: CheckCircle2 },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveFormTab(tab.id as any)}
                  className={`flex items-center gap-2 px-4 py-4 text-sm font-bold transition-all relative ${
                    activeFormTab === tab.id ? 'text-blue-600' : 'text-gray-400 hover:text-gray-600'
                  }`}
                >
                  <tab.icon size={16} />
                  {tab.label}
                  {activeFormTab === tab.id && (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-full" />
                  )}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto p-8 space-y-8">
              {activeFormTab === 'info' && (
                <div className="space-y-8">
                  <section className="space-y-4">
                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Contact Details</h3>
                    <div className="grid grid-cols-2 gap-6">
                      <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                        <p className="text-[10px] font-bold text-gray-400 uppercase">Email</p>
                        <p className="text-sm font-bold text-gray-900">{selectedCandidate.email}</p>
                      </div>
                      <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                        <p className="text-[10px] font-bold text-gray-400 uppercase">Phone</p>
                        <p className="text-sm font-bold text-gray-900">{selectedCandidate.phone}</p>
                      </div>
                    </div>
                  </section>

                  <section className="space-y-4">
                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Professional Info</h3>
                    <div className="space-y-4">
                      <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                        <p className="text-[10px] font-bold text-gray-400 uppercase">Experience</p>
                        <p className="text-sm font-bold text-gray-900">{selectedCandidate.experience_years} Years</p>
                      </div>
                      <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                        <p className="text-[10px] font-bold text-gray-400 uppercase">Skills</p>
                        <div className="flex flex-wrap gap-2 mt-2">
                          {selectedCandidate.skills.split(',').map((skill, i) => (
                            <span key={i} className="px-3 py-1 bg-white text-gray-700 border rounded-lg text-xs font-medium">
                              {skill.trim()}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </section>
                </div>
              )}

              {activeFormTab === 'forms' && (
                <div className="space-y-6">
                  {moduleForms.length === 0 ? (
                    <div className="py-12 text-center bg-gray-50 rounded-3xl border-2 border-dashed">
                      <p className="text-gray-500 font-medium">No evaluation forms assigned to Recruitment.</p>
                      <p className="text-xs text-gray-400 mt-1">Create one in Settings &gt; Custom Forms</p>
                    </div>
                  ) : (
                    <div className="space-y-10">
                      {moduleForms.map((form) => (
                        <DynamicFormRenderer 
                          key={form.id} 
                          form={form} 
                          objectId={selectedCandidate.id} 
                          onSuccess={() => fetchCandidateExtras(selectedCandidate.id)}
                        />
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeFormTab === 'history' && (
                <div className="space-y-4">
                  {formResponses.length === 0 ? (
                    <div className="py-12 text-center text-gray-400">No submissions found for this candidate.</div>
                  ) : (
                    formResponses.map((response) => (
                      <div key={response.id} className="bg-white border rounded-2xl p-6 shadow-sm">
                        <div className="flex justify-between items-start mb-4">
                          <h4 className="font-bold text-gray-900">Evaluation Submission</h4>
                          <span className="text-[10px] text-gray-400 font-bold uppercase">
                            {new Date(response.submitted_at).toLocaleString()}
                          </span>
                        </div>
                        <div className="grid grid-cols-1 gap-4">
                          {Object.entries(response.data).map(([key, value]) => (
                            <div key={key} className="bg-gray-50/50 p-3 rounded-xl">
                              <p className="text-[10px] font-bold text-gray-400 uppercase">{key}</p>
                              <p className="text-sm text-gray-900 font-medium">{String(value)}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Create Candidate Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white rounded-3xl max-w-lg w-full p-8 shadow-2xl animate-in zoom-in-95 duration-300">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Add New Candidate</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">&times;</button>
            </div>
            
            <form onSubmit={handleCreateCandidate} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">First Name</label>
                  <input 
                    type="text" required
                    className="w-full px-4 py-2 bg-gray-50 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                    value={newCandidate.first_name}
                    onChange={e => setNewCandidate({...newCandidate, first_name: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Last Name</label>
                  <input 
                    type="text" required
                    className="w-full px-4 py-2 bg-gray-50 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                    value={newCandidate.last_name}
                    onChange={e => setNewCandidate({...newCandidate, last_name: e.target.value})}
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Email Address</label>
                <input 
                  type="email" required
                  className="w-full px-4 py-2 bg-gray-50 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                  value={newCandidate.email}
                  onChange={e => setNewCandidate({...newCandidate, email: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Phone Number</label>
                <input 
                  type="text" required
                  className="w-full px-4 py-2 bg-gray-50 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                  value={newCandidate.phone}
                  onChange={e => setNewCandidate({...newCandidate, phone: e.target.value})}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Experience (Years)</label>
                  <input 
                    type="number" required
                    className="w-full px-4 py-2 bg-gray-50 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                    value={newCandidate.experience_years}
                    onChange={e => setNewCandidate({...newCandidate, experience_years: parseInt(e.target.value)})}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">LinkedIn Profile</label>
                  <input 
                    type="url"
                    placeholder="https://..."
                    className="w-full px-4 py-2 bg-gray-50 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                    value={newCandidate.linkedin_profile}
                    onChange={e => setNewCandidate({...newCandidate, linkedin_profile: e.target.value})}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Skills (Comma separated)</label>
                <textarea 
                  className="w-full px-4 py-2 bg-gray-50 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                  rows={2}
                  placeholder="React, Python, SQL..."
                  value={newCandidate.skills}
                  onChange={e => setNewCandidate({...newCandidate, skills: e.target.value})}
                ></textarea>
              </div>

              <div className="pt-4 flex gap-3">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 px-6 py-2.5 border border-gray-200 text-gray-700 rounded-xl font-bold hover:bg-gray-50 transition-all"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="flex-1 px-6 py-2.5 bg-black text-white rounded-xl font-bold hover:bg-gray-800 transition-all shadow-lg"
                >
                  Save Candidate
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <header className="flex justify-between items-center mb-8 border-b border-zinc-100 bg-white -mx-8 px-8 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Recruitment Management</h1>
          <div className="flex gap-4 mt-2">
            <button 
              onClick={() => setView('jobs')}
              className={`text-sm font-medium ${view === 'jobs' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500'}`}
            >
              Job Openings
            </button>
            <button 
              onClick={() => setView('candidates')}
              className={`text-sm font-medium ${view === 'candidates' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500'}`}
            >
              Candidates
            </button>
            <button 
              onClick={() => setView('interviews')}
              className={`text-sm font-medium ${view === 'interviews' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500'}`}
            >
              Interviews
            </button>
          </div>
        </div>
        <button 
          onClick={() => {
            if (view === 'candidates') setIsModalOpen(true);
          }}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700 transition-colors shadow-sm"
        >
          <Plus size={18} />
          {view === 'jobs' ? 'Create Job' : view === 'candidates' ? 'Add Candidate' : 'Schedule Interview'}
        </button>
      </header>

      {view === 'jobs' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {jobs.map((job) => (
            <div key={job.id} className="bg-white rounded-xl border shadow-sm hover:shadow-md transition-all p-6">
              <div className="flex justify-between items-start mb-4">
                <span className={`px-2 py-1 rounded text-xs font-bold ${
                  job.status === 'OPEN' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                }`}>
                  {job.status}
                </span>
                <div className="flex gap-2">
                  <button className="p-1.5 text-gray-400 hover:text-blue-600 rounded-md hover:bg-blue-50">
                    <Edit2 size={16} />
                  </button>
                  <button className="p-1.5 text-gray-400 hover:text-red-600 rounded-md hover:bg-red-50">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
              
              <h3 className="text-lg font-bold text-gray-900 mb-1">{job.title}</h3>
              <p className="text-sm text-gray-500 mb-4">{job.department_name}</p>
              
              <div className="space-y-2 mb-6">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <MapPin size={16} className="text-gray-400" />
                  {job.location}
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Briefcase size={16} className="text-gray-400" />
                  {job.salary_range || 'Not specified'}
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Users size={16} className="text-gray-400" />
                  {job.applications_count} Applications
                </div>
              </div>
              
              <div className="pt-4 border-t flex gap-3">
                <button className="flex-1 bg-gray-50 text-gray-700 text-sm font-semibold py-2 rounded-lg hover:bg-gray-100 transition-colors border">
                  Details
                </button>
                <button className="flex-1 bg-blue-50 text-blue-600 text-sm font-semibold py-2 rounded-lg hover:bg-blue-100 transition-colors flex items-center justify-center gap-2 border border-blue-100">
                  <LinkIcon size={14} />
                  Map Candidate
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {view === 'candidates' && (
        <div className="bg-white border rounded-xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Candidate</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Experience</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Skills</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {candidates.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                      <Users className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                      <p className="font-medium">No candidates found</p>
                    </td>
                  </tr>
                ) : (
                  candidates.map((candidate) => (
                    <tr key={candidate.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-xs uppercase">
                            {candidate.first_name[0]}{candidate.last_name[0]}
                          </div>
                          <div>
                            <div className="text-sm font-bold text-gray-900">{candidate.first_name} {candidate.last_name}</div>
                            <div className="text-xs text-gray-500">{candidate.linkedin_profile ? 'LinkedIn Profile linked' : 'No LinkedIn'}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{candidate.email}</div>
                        <div className="text-xs text-gray-400">{candidate.phone}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{candidate.experience_years} Years</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex flex-wrap gap-1">
                          {candidate.skills.split(',').slice(0, 3).map((skill, i) => (
                            <span key={i} className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-[10px] font-medium">
                              {skill.trim()}
                            </span>
                          ))}
                          {candidate.skills.split(',').length > 3 && (
                            <span className="text-[10px] text-gray-400">+{candidate.skills.split(',').length - 3}</span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex gap-3">
                          <button 
                            onClick={() => setSelectedCandidate(candidate)}
                            className="text-blue-600 hover:text-blue-900"
                          >
                            View
                          </button>
                          <button className="text-gray-400 hover:text-gray-600"><Edit2 size={16} /></button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {view === 'interviews' && (
        <div className="bg-white border rounded-xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Candidate & Job</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Interviewer</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Scheduled At</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Score</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {interviews.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                      <Calendar className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                      <p className="font-medium">No interviews scheduled</p>
                    </td>
                  </tr>
                ) : (
                  interviews.map((interview) => (
                    <tr key={interview.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-bold text-gray-900">{interview.candidate_name}</div>
                        <div className="text-xs text-blue-600 font-medium">{interview.job_title}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {interview.interviewer_name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{new Date(interview.scheduled_at).toLocaleDateString()}</div>
                        <div className="text-xs text-gray-400">{new Date(interview.scheduled_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {interview.score ? (
                          <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                            interview.score >= 7 ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                          }`}>
                            {interview.score} / 10
                          </span>
                        ) : (
                          <span className="text-xs text-gray-400">Pending</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex gap-3">
                          {interview.meeting_link && (
                            <a href={interview.meeting_link} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-900">Join</a>
                          )}
                          <button className="text-gray-400 hover:text-gray-600"><Edit2 size={16} /></button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default function RecruitmentPage() {
  return (
    <Suspense fallback={<div className="p-8">Loading recruitment...</div>}>
      <RecruitmentContent />
    </Suspense>
  );
}
