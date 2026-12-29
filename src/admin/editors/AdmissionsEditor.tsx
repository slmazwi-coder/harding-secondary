import React, { useEffect, useState } from 'react';
import { Plus, Save, ShieldCheck, Trash2 } from 'lucide-react';
import { getAdmissions, refreshSharedData, setAdmissions, type AdmissionsInfo } from '../utils/storage';

export const AdmissionsEditor = () => {
  const [data, setData] = useState<AdmissionsInfo>(getAdmissions());
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    refreshSharedData('admin_admissions').then(() => setData(getAdmissions()));
  }, []);

  const save = () => {
    setAdmissions(data);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2000);
  };

  const updateDocument = (index: number, value: string) => {
    const requiredDocuments = [...data.requiredDocuments];
    requiredDocuments[index] = value;
    setData({ ...data, requiredDocuments });
  };

  const updateAge = (index: number, field: 'grade' | 'age', value: string) => {
    const ageLimits = [...data.ageLimits];
    ageLimits[index] = { ...ageLimits[index], [field]: field === 'age' ? Number(value) : value };
    setData({ ...data, ageLimits });
  };

  return (
    <div className="max-w-4xl">
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="mb-1 text-xs font-bold uppercase tracking-widest text-school-primary">Website content</p>
          <h1 className="text-2xl font-bold">Admissions</h1>
        </div>
        <div className="flex flex-col items-end gap-2">
          <button onClick={save} className="flex items-center gap-2 rounded-lg bg-school-primary px-5 py-2.5 font-semibold text-white hover:bg-green-800">
            <Save size={17} /> {saved ? 'Saved' : 'Save changes'}
          </button>
          <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-gray-400">
            <ShieldCheck size={12} className="text-green-500" /> Shared publishing active
          </span>
        </div>
      </div>

      <section className="mb-5 rounded-xl border border-gray-700 bg-gray-800 p-5 sm:p-6">
        <h2 className="mb-4 text-lg font-bold">Application details</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm text-gray-300 sm:col-span-2">Page heading
            <input value={data.headline} onChange={e => setData({ ...data, headline: e.target.value })} className="mt-1.5 w-full rounded-md border border-gray-600 bg-gray-700 px-3 py-2 text-white" />
          </label>
          <label className="text-sm text-gray-300 sm:col-span-2">Introduction
            <textarea rows={3} value={data.introduction} onChange={e => setData({ ...data, introduction: e.target.value })} className="mt-1.5 w-full rounded-md border border-gray-600 bg-gray-700 px-3 py-2 text-white" />
          </label>
          <label className="text-sm text-gray-300">Applications open
            <input value={data.openDate} onChange={e => setData({ ...data, openDate: e.target.value })} className="mt-1.5 w-full rounded-md border border-gray-600 bg-gray-700 px-3 py-2 text-white" />
          </label>
          <label className="text-sm text-gray-300">Applications close
            <input value={data.closeDate} onChange={e => setData({ ...data, closeDate: e.target.value })} className="mt-1.5 w-full rounded-md border border-gray-600 bg-gray-700 px-3 py-2 text-white" />
          </label>
          <label className="text-sm text-gray-300 sm:col-span-2">Office instructions
            <textarea rows={3} value={data.officeInstructions} onChange={e => setData({ ...data, officeInstructions: e.target.value })} className="mt-1.5 w-full rounded-md border border-gray-600 bg-gray-700 px-3 py-2 text-white" />
          </label>
        </div>
      </section>

      <section className="mb-5 rounded-xl border border-gray-700 bg-gray-800 p-5 sm:p-6">
        <h2 className="mb-4 text-lg font-bold">Maximum age by grade</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {data.ageLimits.map((item, index) => (
            <div key={index} className="grid grid-cols-[1fr_7rem] gap-3">
              <label className="text-xs text-gray-400">Grade
                <input value={item.grade} onChange={e => updateAge(index, 'grade', e.target.value)} className="mt-1 block w-full rounded-md border border-gray-600 bg-gray-700 px-3 py-2 text-sm text-white" />
              </label>
              <label className="text-xs text-gray-400">Age
                <input type="number" value={item.age} onChange={e => updateAge(index, 'age', e.target.value)} className="mt-1 block w-full rounded-md border border-gray-600 bg-gray-700 px-3 py-2 text-sm text-white" />
              </label>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-gray-700 bg-gray-800 p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold">Required documents</h2>
          <button onClick={() => setData({ ...data, requiredDocuments: [...data.requiredDocuments, ''] })} className="flex items-center gap-1.5 text-sm font-semibold text-school-primary hover:text-green-400">
            <Plus size={16} /> Add item
          </button>
        </div>
        <div className="space-y-2">
          {data.requiredDocuments.map((document, index) => (
            <div key={index} className="flex items-center gap-2">
              <input value={document} onChange={e => updateDocument(index, e.target.value)} className="min-w-0 flex-1 rounded-md border border-gray-600 bg-gray-700 px-3 py-2 text-sm text-white" aria-label={`Required document ${index + 1}`} />
              <button onClick={() => setData({ ...data, requiredDocuments: data.requiredDocuments.filter((_, i) => i !== index) })} className="rounded p-2 text-gray-400 hover:bg-gray-700 hover:text-red-400" aria-label={`Remove document ${index + 1}`}>
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};