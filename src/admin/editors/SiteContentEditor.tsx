import React, { useEffect, useState } from 'react';
import { Loader2, Save, ShieldCheck, Upload, Trash2 } from 'lucide-react';
import { getSiteContent, refreshSiteContent, setSiteContent, uploadHeroImage, type SiteContentInfo } from '../utils/storage';
import { runFullDefenseScan } from '../utils/defense';

const fieldClass = 'w-full rounded-lg border border-gray-600 bg-gray-700 px-3 py-2 text-sm text-white';

const Field = ({
  label,
  value,
  onChange,
  multiline = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  multiline?: boolean;
}) => (
  <label className="block min-w-0">
    <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-400">{label}</span>
    {multiline ? (
      <textarea value={value} onChange={e => onChange(e.target.value)} rows={3} className={fieldClass} />
    ) : (
      <input value={value} onChange={e => onChange(e.target.value)} className={fieldClass} />
    )}
  </label>
);

const ListField = ({
  label,
  values,
  onChange,
}: {
  label: string;
  values: string[];
  onChange: (values: string[]) => void;
}) => (
  <Field
    label={`${label} (one per line)`}
    value={values.join('\n')}
    onChange={value => onChange(value.split('\n'))}
    multiline
  />
);

export const SiteContentEditor = () => {
  const [data, setData] = useState<SiteContentInfo>(getSiteContent());
  const [saved, setSaved] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [uploadIndex, setUploadIndex] = useState<number | null>(null);

  useEffect(() => {
    refreshSiteContent().then(setData).catch(() => undefined);
  }, []);

  const save = async () => {
    setIsScanning(true);
    const result = await runFullDefenseScan(data, 'site-content');
    setIsScanning(false);
    if (!result.safe) {
      alert(`Content check blocked this change: ${result.reason}`);
      return;
    }
    setSaveError('');
    try {
      await setSiteContent(data);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : 'Unable to publish this update.');
    }
  };

  const updateHome = (key: keyof SiteContentInfo['home'], value: string | string[] | SiteContentInfo['home']['stats']) => {
    setData(current => ({ ...current, home: { ...current.home, [key]: value } }));
  };
  const updateAdmissions = (key: keyof SiteContentInfo['admissions'], value: string | string[] | SiteContentInfo['admissions']['maximumAges']) => {
    setData(current => ({ ...current, admissions: { ...current.admissions, [key]: value } }));
  };
  const handleHeroUpload = async (index: number, file: File | undefined) => {
    if (!file) return;
    setUploadIndex(index);
    setSaveError('');
    try {
      const publicUrl = await uploadHeroImage(index, file);
      setData(current => {
        const heroImages = [...(current.heroImages || [])];
        while (heroImages.length < 5) heroImages.push('');
        heroImages[index] = publicUrl;
        return { ...current, heroImages };
      });
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : 'Unable to upload the hero image.');
    } finally {
      setUploadIndex(null);
    }
  };

  const updatePayments = (key: keyof SiteContentInfo['payments'], value: string | string[]) => {
    setData(current => ({ ...current, payments: { ...current.payments, [key]: value } }));
  };

  const panelClass = 'rounded-xl border border-gray-700 bg-gray-800 p-5 sm:p-6';
  const headingClass = 'mb-4 border-b border-gray-700 pb-3 text-lg font-bold text-white';

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="mb-1 text-xs font-bold uppercase tracking-[0.16em] text-emerald-400">Website content</p>
          <h1 className="text-2xl font-bold text-white">Home, Admissions &amp; Payments</h1>
          <p className="mt-2 max-w-2xl text-xs leading-relaxed text-amber-100/75">Publish updates that visitors see on every device.</p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <button onClick={save} disabled={isScanning} className="flex items-center gap-2 rounded-lg bg-school-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-800 disabled:opacity-50">
            {isScanning ? <><Loader2 size={17} className="animate-spin" /> Checking</> : <><Save size={17} /> {saved ? 'Saved' : 'Save content'}</>}
          </button>
          <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-gray-400"><ShieldCheck size={12} className="text-emerald-400" /> Content check active</span>
        </div>
      </div>

      {saveError && <p role="alert" className="rounded-lg border border-red-700 bg-red-950/40 px-4 py-3 text-sm text-red-300">{saveError}</p>}

      <section className={panelClass}>
        <h2 className={headingClass}>Home page</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {data.heroCaptions.map((caption, index) => (
            <div key={index} className="rounded-lg border border-gray-700 p-3">
              <div className="mb-3 aspect-[16/9] overflow-hidden rounded-md bg-gray-900">
                <img
                  src={data.heroImages?.[index] || `/Hero/hero${index + 1}.jpg`}
                  alt={`Hero image ${index + 1} preview`}
                  className="h-full w-full object-cover"
                />
              </div>
              <Field label={`Hero image ${index + 1} caption`} value={caption} onChange={value => {
                const captions = [...data.heroCaptions];
                captions[index] = value;
                setData(current => ({ ...current, heroCaptions: captions }));
              }} />
              <div className="mt-3 flex flex-wrap gap-2">
                <label className="flex cursor-pointer items-center gap-2 rounded-md border border-gray-600 px-3 py-2 text-xs font-semibold text-gray-200 hover:border-emerald-500">
                  {uploadIndex === index ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />}
                  {uploadIndex === index ? 'Uploading' : 'Replace image'}
                  <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" disabled={uploadIndex !== null} onChange={event => void handleHeroUpload(index, event.target.files?.[0])} />
                </label>
                {data.heroImages?.[index] && !data.heroImages[index].startsWith('/Hero/') && (
                  <button type="button" onClick={() => setData(current => {
                    const heroImages = [...(current.heroImages || [])];
                    heroImages[index] = `/Hero/hero${index + 1}.jpg`;
                    return { ...current, heroImages };
                  })} className="flex items-center gap-2 rounded-md border border-gray-600 px-3 py-2 text-xs font-semibold text-gray-400 hover:border-red-500 hover:text-red-300">
                    <Trash2 size={15} /> Use original
                  </button>
                )}
              </div>
            </div>
          ))}
          <Field label="Admissions notice title" value={data.home.admissionsTitle} onChange={value => updateHome('admissionsTitle', value)} />
          <Field label="Admissions notice" value={data.home.admissionsBody} onChange={value => updateHome('admissionsBody', value)} multiline />
          <Field label="Fees notice title" value={data.home.feesTitle} onChange={value => updateHome('feesTitle', value)} />
          <Field label="Fees notice" value={data.home.feesBody} onChange={value => updateHome('feesBody', value)} multiline />
          {data.home.stats.map((stat, index) => (
            <div key={index} className="grid grid-cols-2 gap-3 rounded-lg border border-gray-700 p-3">
              <Field label={`Statistic ${index + 1}`} value={stat.label} onChange={value => {
                const stats = [...data.home.stats];
                stats[index] = { ...stats[index], label: value };
                updateHome('stats', stats);
              }} />
              <Field label="Value" value={stat.value} onChange={value => {
                const stats = [...data.home.stats];
                stats[index] = { ...stats[index], value };
                updateHome('stats', stats);
              }} />
            </div>
          ))}
          <Field label="Vision" value={data.home.vision} onChange={value => updateHome('vision', value)} multiline />
          <Field label="Mission" value={data.home.mission} onChange={value => updateHome('mission', value)} multiline />
          <ListField label="School values" values={data.home.values} onChange={values => updateHome('values', values)} />
        </div>
      </section>

      <section className={panelClass}>
        <h2 className={headingClass}>Admissions</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Academic year" value={data.admissions.year} onChange={value => updateAdmissions('year', value)} />
          <Field label="Application grades and availability" value={data.admissions.gradeSummary} onChange={value => updateAdmissions('gradeSummary', value)} multiline />
          <Field label="Applications open" value={data.admissions.openDate} onChange={value => updateAdmissions('openDate', value)} />
          <Field label="Applications close" value={data.admissions.closeDate} onChange={value => updateAdmissions('closeDate', value)} />
          <Field label="Application instructions" value={data.admissions.applicationNote} onChange={value => updateAdmissions('applicationNote', value)} multiline />
          <ListField label="Required documents" values={data.admissions.requiredDocuments} onChange={values => updateAdmissions('requiredDocuments', values)} />
          <div className="grid grid-cols-2 gap-3 md:col-span-2">
            {data.admissions.maximumAges.map((item, index) => (
              <div key={index} className="grid grid-cols-2 gap-3">
                <Field label={`Grade ${index + 8} label`} value={item.grade} onChange={value => {
                  const maximumAges = [...data.admissions.maximumAges];
                  maximumAges[index] = { ...maximumAges[index], grade: value };
                  updateAdmissions('maximumAges', maximumAges);
                }} />
                <Field label="Maximum age" value={item.age} onChange={value => {
                  const maximumAges = [...data.admissions.maximumAges];
                  maximumAges[index] = { ...maximumAges[index], age: value };
                  updateAdmissions('maximumAges', maximumAges);
                }} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className={panelClass}>
        <h2 className={headingClass}>Fees &amp; payment information</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Bank" value={data.payments.bankName} onChange={value => updatePayments('bankName', value)} />
          <Field label="Branch code" value={data.payments.branchCode} onChange={value => updatePayments('branchCode', value)} />
          <Field label="School account holder" value={data.payments.schoolAccountHolder} onChange={value => updatePayments('schoolAccountHolder', value)} />
          <Field label="School account number" value={data.payments.schoolAccountNumber} onChange={value => updatePayments('schoolAccountNumber', value)} />
          <Field label="Hostel account holder" value={data.payments.hostelAccountHolder} onChange={value => updatePayments('hostelAccountHolder', value)} />
          <Field label="Hostel account number" value={data.payments.hostelAccountNumber} onChange={value => updatePayments('hostelAccountNumber', value)} />
          <Field label="Payment reference" value={data.payments.reference} onChange={value => updatePayments('reference', value)} />
          <ListField label="Payment instructions" values={data.payments.steps} onChange={values => updatePayments('steps', values)} />
        </div>
      </section>
    </div>
  );
};