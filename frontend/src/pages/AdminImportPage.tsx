import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  Upload,
  Database,
  FileSpreadsheet,
  CheckCircle2,
  History
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from '../i18n/useTranslation';

export const AdminImportPage: React.FC = () => {
  const { user } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [stats, setStats] = useState<any>(null);
  const [dataSources, setDataSources] = useState<any[]>([]);
  const [importLogs, setImportLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [file, setFile] = useState<File | null>(null);
  const [datasetType, setDatasetType] = useState<'colleges' | 'cutoffs' | 'fees'>('cutoffs');
  const [sourceName, setSourceName] = useState('Official KEA UGCET Allotment');
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState<any>(null);
  const [previewData, setPreviewData] = useState<any>(null);

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/login');
      return;
    }

    const loadAdminDashboard = async () => {
      try {
        const [statsData, sourcesData, logsData] = await Promise.all([
          api.getAdminStats().catch(() => null),
          api.getAdminDataSources().catch(() => []),
          api.getImportLogs().catch(() => [])
        ]);
        setStats(statsData);
        setDataSources(sourcesData);
        setImportLogs(logsData);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };

    loadAdminDashboard();
  }, [user, navigate]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setUploadResult(null);
      setPreviewData(null);
    }
  };

  const handlePreview = async () => {
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append('file', file);
    fd.append('dataset_type', datasetType);
    fd.append('preview_only', 'true');

    try {
      const res = await api.uploadDataset(fd);
      setPreviewData(res);
    } catch (e: any) {
      alert(e.message || t.admin.previewFailed);
    } finally {
      setUploading(false);
    }
  };

  const handleImport = async () => {
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append('file', file);
    fd.append('dataset_type', datasetType);
    fd.append('source_name', sourceName);
    fd.append('preview_only', 'false');

    try {
      const res = await api.uploadDataset(fd);
      setUploadResult(res);
      setPreviewData(null);
      const [statsData, logsData] = await Promise.all([
        api.getAdminStats().catch(() => null),
        api.getImportLogs().catch(() => [])
      ]);
      setStats(statsData);
      setImportLogs(logsData);
    } catch (e: any) {
      alert(e.message || t.admin.importFailed);
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#080d1a] flex flex-col items-center justify-center text-slate-400 text-sm gap-3">
        <div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin"></div>
        <span>{t.admin.loadingText}</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#080d1a] text-slate-100 py-10 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="glow-orb-blue top-10 left-10 opacity-50"></div>
      <div className="glow-orb-teal top-1/2 right-10 opacity-40"></div>

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="mb-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-950/80 border border-purple-500/40 text-purple-300 text-xs font-semibold mb-2">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{t.admin.badge}</span>
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight">
            {t.admin.title}
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            {t.admin.subtitle}
          </p>
        </div>

        {/* Quality Stats Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          <div className="glass-card rounded-2xl bg-slate-900/80 border border-slate-800 p-4">
            <span className="text-[11px] text-slate-400 block font-medium">{t.admin.totalColleges}</span>
            <span className="text-2xl font-bold font-mono text-white mt-1 block">
              {stats?.total_colleges || 0}
            </span>
            <span className="text-[10px] text-emerald-400 font-semibold">
              {stats?.verified_colleges || 0} {t.admin.verifiedSuffix}
            </span>
          </div>

          <div className="glass-card rounded-2xl bg-slate-900/80 border border-slate-800 p-4">
            <span className="text-[11px] text-slate-400 block font-medium">{t.admin.cutoffRecords}</span>
            <span className="text-2xl font-bold font-mono text-cyan-400 mt-1 block">
              {stats?.total_cutoffs?.toLocaleString('en-IN') || 0}
            </span>
            <span className="text-[10px] text-slate-400">{t.admin.round1Year}</span>
          </div>

          <div className="glass-card rounded-2xl bg-slate-900/80 border border-slate-800 p-4">
            <span className="text-[11px] text-slate-400 block font-medium">{t.admin.feeMatrixRecords}</span>
            <span className="text-2xl font-bold font-mono text-emerald-400 mt-1 block">
              {stats?.total_fees?.toLocaleString('en-IN') || 0}
            </span>
            <span className="text-[10px] text-slate-400">{t.admin.govtPvtQuotas}</span>
          </div>

          <div className="glass-card rounded-2xl bg-slate-900/80 border border-slate-800 p-4">
            <span className="text-[11px] text-slate-400 block font-medium">{t.admin.seatOfferings}</span>
            <span className="text-2xl font-bold font-mono text-white mt-1 block">
              {stats?.total_offerings?.toLocaleString('en-IN') || 0}
            </span>
            <span className="text-[10px] text-slate-400">{t.admin.collegeBranchCombos}</span>
          </div>

          <div className="glass-card rounded-2xl bg-slate-900/80 border border-slate-800 p-4">
            <span className="text-[11px] text-slate-400 block font-medium">{t.admin.categories}</span>
            <span className="text-2xl font-bold font-mono text-purple-400 mt-1 block">
              {stats?.total_categories || 37}
            </span>
            <span className="text-[10px] text-slate-400">{t.admin.categoriesSub}</span>
          </div>

          <div className="glass-card rounded-2xl bg-slate-900/80 border border-slate-800 p-4">
            <span className="text-[11px] text-slate-400 block font-medium">{t.admin.registeredStudents}</span>
            <span className="text-2xl font-bold font-mono text-amber-400 mt-1 block">
              {stats?.total_students || 0}
            </span>
            <span className="text-[10px] text-slate-400">{t.admin.activeProfiles}</span>
          </div>
        </div>

        {/* Main Grid: Upload Center + Data Sources */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          <div className="lg:col-span-2 glass-card rounded-3xl bg-slate-900/80 border border-slate-800 p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center gap-2 mb-3 pb-3 border-b border-slate-800">
              <Upload className="w-5 h-5 text-cyan-400" />
              <h2 className="text-base font-bold text-white">
                {t.admin.ingestionTitle}
              </h2>
            </div>
            <p className="text-xs text-slate-400 mb-6 leading-relaxed">
              {t.admin.ingestionDesc}
            </p>

            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-300 mb-1.5">{t.admin.datasetTypeReq}</label>
                  <select
                    value={datasetType}
                    onChange={(e: any) => setDatasetType(e.target.value)}
                    className="glass-input w-full px-3.5 py-2.5 rounded-xl text-white bg-slate-900 text-xs"
                  >
                    <option value="cutoffs" className="bg-slate-900 text-white">{t.admin.typeCutoffs}</option>
                    <option value="colleges" className="bg-slate-900 text-white">{t.admin.typeColleges}</option>
                    <option value="fees" className="bg-slate-900 text-white">{t.admin.typeFees}</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-300 mb-1.5">{t.admin.sourceNameReq}</label>
                  <input
                    type="text"
                    value={sourceName}
                    onChange={(e) => setSourceName(e.target.value)}
                    placeholder={t.admin.sourcePlaceholder}
                    className="glass-input w-full px-3.5 py-2.5 rounded-xl text-white text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1.5">{t.admin.selectFileReq}</label>
                <div className="border-2 border-dashed border-slate-700/80 hover:border-cyan-500/50 rounded-2xl p-6 text-center cursor-pointer bg-slate-950/60 transition-colors">
                  <input
                    type="file"
                    accept=".csv, .xlsx, .xls"
                    onChange={handleFileChange}
                    className="hidden"
                    id="admin-file-upload"
                  />
                  <label htmlFor="admin-file-upload" className="cursor-pointer">
                    <FileSpreadsheet className="w-10 h-10 text-cyan-400 mx-auto mb-2" />
                    {file ? (
                      <div className="text-white font-bold">
                        {file.name} ({(file.size / 1024).toFixed(1)} KB)
                      </div>
                    ) : (
                      <div className="text-slate-400">
                        <span className="font-bold text-cyan-400">{t.admin.clickToBrowse}</span> {t.admin.dragAndDrop}
                        <div className="text-[10px] text-slate-500 mt-1">{t.admin.supportsFormats}</div>
                      </div>
                    )}
                  </label>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2 flex-wrap">
                <button
                  type="button"
                  disabled={!file || uploading}
                  onClick={handlePreview}
                  className="px-4 py-2.5 rounded-xl border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 disabled:opacity-40 transition-colors"
                >
                  {uploading ? t.admin.processing : t.admin.dryRunPreview}
                </button>
                <button
                  type="button"
                  disabled={!file || uploading}
                  onClick={handleImport}
                  className="px-6 py-2.5 gradient-btn text-white font-bold rounded-xl shadow-lg hover:shadow-cyan-500/25 disabled:opacity-40"
                >
                  {uploading ? t.admin.ingestingData : t.admin.executeImport}
                </button>
              </div>

              {uploadResult && (
                <div className="p-4 rounded-xl bg-emerald-950/50 border border-emerald-500/40 text-emerald-300">
                  <div className="flex items-center gap-2 font-bold mb-1">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>{t.admin.importSuccess}</span>
                  </div>
                  <p>{uploadResult.message}</p>
                </div>
              )}

              {previewData && (
                <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-cyan-300">{t.admin.dryRunTitle} {previewData.filename}</span>
                    <span className="text-slate-400 text-[10px]">{t.admin.estimatedPrefix} {previewData.total_rows} {t.admin.recordsSuffix}</span>
                  </div>
                  <div className="overflow-x-auto text-[11px] font-mono text-slate-300">
                    <pre className="p-2 bg-slate-900 rounded-lg">{JSON.stringify(previewData.sample_rows, null, 2)}</pre>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="glass-card rounded-3xl bg-slate-900/80 border border-slate-800 p-6 shadow-2xl h-fit">
            <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-800">
              <Database className="w-5 h-5 text-teal-400" />
              <h2 className="text-base font-bold text-white">{t.admin.verifiedDataSources}</h2>
            </div>

            <div className="space-y-3 text-xs">
              {dataSources.map((ds, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-white">{ds.source_name}</span>
                    <span className="text-[10px] text-cyan-400 font-mono">{ds.total_records?.toLocaleString('en-IN')} {t.admin.recsSuffix}</span>
                  </div>
                  <div className="text-slate-400 text-[11px] flex items-center justify-between">
                    <span>{t.admin.typePrefix} {ds.dataset_type}</span>
                    <span className="text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> {t.admin.grounded}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Audit Import Logs */}
        <div className="glass-card rounded-3xl bg-slate-900/80 border border-slate-800 p-6 sm:p-8 shadow-2xl">
          <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-800">
            <History className="w-5 h-5 text-cyan-400" />
            <h2 className="text-base font-bold text-white">{t.admin.auditLogsTitle}</h2>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-2.5 px-3 font-semibold">{t.admin.colDatasetType}</th>
                  <th className="py-2.5 px-3 font-semibold">{t.admin.colSourceFile}</th>
                  <th className="py-2.5 px-3 font-semibold">{t.admin.colRecordsImported}</th>
                  <th className="py-2.5 px-3 font-semibold">{t.admin.colStatus}</th>
                  <th className="py-2.5 px-3 font-semibold">{t.admin.colTimestamp}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 bg-slate-900/60 text-slate-300">
                {importLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-2.5 px-3 font-mono font-bold text-cyan-300">{log.dataset_type}</td>
                    <td className="py-2.5 px-3">{log.source_name}</td>
                    <td className="py-2.5 px-3 font-mono">{log.records_imported?.toLocaleString('en-IN') || 0}</td>
                    <td className="py-2.5 px-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-500/40">
                        {log.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-400 font-mono text-[11px]">
                      {new Date(log.created_at).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
