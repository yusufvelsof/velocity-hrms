'use client';

import { useState } from 'react';
import api from '@/lib/api';
import { Save, Loader2 } from 'lucide-react';

interface Field {
  id: number;
  label: string;
  field_type: 'TEXT' | 'TEXTAREA' | 'NUMBER' | 'DATE' | 'SELECT' | 'CHECKBOX' | 'FILE';
  is_required: boolean;
  options: string;
}

interface FormDefinition {
  id: number;
  name: string;
  fields: Field[];
}

interface Props {
  form: FormDefinition;
  objectId: number;
  onSuccess?: () => void;
}

export default function DynamicFormRenderer({ form, objectId, onSuccess }: Props) {
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/form-responses/', {
        form: form.id,
        object_id: objectId,
        data: formData
      });
      alert('Form submitted successfully!');
      if (onSuccess) onSuccess();
    } catch (err) {
      console.error('Error submitting form:', err);
      alert('Failed to submit form.');
    } finally {
      setLoading(false);
    }
  };

  const handleFieldChange = (label: string, value: any) => {
    setFormData(prev => ({ ...prev, [label]: value }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
      <div className="border-b pb-4">
        <h3 className="font-bold text-gray-900">{form.name}</h3>
      </div>

      <div className="space-y-4">
        {form.fields.map((field) => (
          <div key={field.id} className="space-y-1.5">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1">
              {field.label}
              {field.is_required && <span className="text-red-500">*</span>}
            </label>

            {field.field_type === 'TEXT' && (
              <input
                type="text"
                required={field.is_required}
                className="w-full px-4 py-2 bg-gray-50 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                onChange={(e) => handleFieldChange(field.label, e.target.value)}
              />
            )}

            {field.field_type === 'TEXTAREA' && (
              <textarea
                required={field.is_required}
                className="w-full px-4 py-2 bg-gray-50 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                rows={3}
                onChange={(e) => handleFieldChange(field.label, e.target.value)}
              />
            )}

            {field.field_type === 'NUMBER' && (
              <input
                type="number"
                required={field.is_required}
                className="w-full px-4 py-2 bg-gray-50 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                onChange={(e) => handleFieldChange(field.label, e.target.value)}
              />
            )}

            {field.field_type === 'DATE' && (
              <input
                type="date"
                required={field.is_required}
                className="w-full px-4 py-2 bg-gray-50 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                onChange={(e) => handleFieldChange(field.label, e.target.value)}
              />
            )}

            {field.field_type === 'SELECT' && (
              <select
                required={field.is_required}
                className="w-full px-4 py-2 bg-gray-50 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                onChange={(e) => handleFieldChange(field.label, e.target.value)}
              >
                <option value="">Select an option</option>
                {field.options.split(',').map(opt => (
                  <option key={opt} value={opt.trim()}>{opt.trim()}</option>
                ))}
              </select>
            )}

            {field.field_type === 'CHECKBOX' && (
              <label className="flex items-center gap-2 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  onChange={(e) => handleFieldChange(field.label, e.target.checked)}
                />
                <span className="text-sm text-gray-600">Yes / Confirmed</span>
              </label>
            )}

            {field.field_type === 'FILE' && (
              <input
                type="file"
                required={field.is_required}
                className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-bold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                onChange={(e) => handleFieldChange(field.label, e.target.files?.[0]?.name)} // Simple placeholder for now
              />
            )}
          </div>
        ))}
      </div>

      <div className="pt-4 flex justify-end">
        <button
          type="submit"
          disabled={loading}
          className="flex items-center gap-2 bg-black text-white px-6 py-2.5 rounded-xl text-sm font-bold hover:bg-gray-800 transition-all disabled:opacity-50"
        >
          {loading ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
          Submit Data
        </button>
      </div>
    </form>
  );
}
