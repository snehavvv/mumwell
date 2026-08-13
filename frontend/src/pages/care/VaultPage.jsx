import React, { useState } from 'react';
import { FolderLock, Upload, FileText, Download, Lock, CheckCircle2, Shield } from 'lucide-react';
import { WellnessPageShell } from '../../components/wellness/WellnessPageShell';

export const VaultPage = ({ onBack }) => {
  const [activeTrimester, setActiveTrimester] = useState('all');

  const [documents, setDocuments] = useState([
    {
      id: 'doc-1',
      title: 'First Trimester Screening & Blood Panel',
      trimester: 'Trimester 1',
      date: '2026-05-14',
      size: '1.2 MB',
      type: 'Lab Results',
      signedUrl: 'https://mumhealth-secure-vault.local/docs/t1_screening.pdf?token=exp_3600',
    },
    {
      id: 'doc-2',
      title: '20-Week Anatomy Scan Summary & Ultrasound Images',
      trimester: 'Trimester 2',
      date: '2026-08-04',
      size: '4.8 MB',
      type: 'Ultrasound Report',
      signedUrl: 'https://mumhealth-secure-vault.local/docs/t2_anatomy.pdf?token=exp_3600',
    },
  ]);

  const [uploading, setUploading] = useState(false);

  const handleSimulateUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    setTimeout(() => {
      const newDoc = {
        id: Date.now().toString(),
        title: file.name,
        trimester: 'Trimester 2',
        date: new Date().toISOString().split('T')[0],
        size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
        type: 'Medical Document',
        signedUrl: `https://mumhealth-secure-vault.local/docs/${file.name}?token=exp_3600`,
      };
      setDocuments([newDoc, ...documents]);
      setUploading(false);
    }, 1200);
  };

  const filtered = documents.filter(
    (d) => activeTrimester === 'all' || d.trimester.toLowerCase().includes(activeTrimester.toLowerCase())
  );

  return (
    <WellnessPageShell
      icon={FolderLock}
      title="Test & Medical Report Vault"
      subtitle="Encrypted document storage organized by trimester with temporary signed-URL access"
      accentColor="indigo"
      onBack={onBack}
    >
      <div className="space-y-6">

        {/* Security Banner */}
        <div className="p-4 bg-indigo-50 rounded-2xl border border-indigo-200 text-xs text-indigo-900 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Lock className="w-5 h-5 text-indigo-600 flex-shrink-0" />
            <div>
              <p className="font-extrabold">Signed-URL Secure Access Enabled</p>
              <p className="text-indigo-700">Document URLs expire after 15 minutes to prevent unauthorized sharing.</p>
            </div>
          </div>
          <span className="text-[10px] font-bold uppercase bg-indigo-100 px-2.5 py-1 rounded-full text-indigo-800">
            Encrypted Vault
          </span>
        </div>

        {/* Trimester Tabs & Upload Button */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
            {[
              { key: 'all', label: 'All Documents' },
              { key: 'trimester 1', label: 'Trimester 1' },
              { key: 'trimester 2', label: 'Trimester 2' },
              { key: 'trimester 3', label: 'Trimester 3' },
              { key: 'postpartum', label: 'Postpartum' },
            ].map((t) => (
              <button
                key={t.key}
                onClick={() => setActiveTrimester(t.key)}
                className={`px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all whitespace-nowrap ${
                  activeTrimester === t.key
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <label className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer transition-colors flex-shrink-0">
            <Upload className="w-4 h-4" />
            {uploading ? 'Encrypting & Uploading...' : 'Upload Medical Report'}
            <input type="file" onChange={handleSimulateUpload} className="hidden" />
          </label>
        </div>

        {/* Documents Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((doc) => (
            <div key={doc.id} className="glass-card rounded-3xl p-5 border-indigo-100/80 space-y-3 relative">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md">
                      {doc.trimester}
                    </span>
                    <h4 className="text-sm font-extrabold text-gray-900 mt-1">{doc.title}</h4>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-gray-500 pt-2 border-t border-indigo-50">
                <span>Uploaded: {doc.date} • {doc.size}</span>
                <a
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    alert(`Secure signed-URL requested for ${doc.title}. Downloading file via temporary token...`);
                  }}
                  className="flex items-center gap-1 text-indigo-600 font-bold hover:underline"
                >
                  <Download className="w-3.5 h-3.5" /> Download Secure
                </a>
              </div>
            </div>
          ))}
        </div>

      </div>
    </WellnessPageShell>
  );
};
