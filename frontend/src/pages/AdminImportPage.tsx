import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  Upload,
  Database,
  FileSpreadsheet,
  CheckCircle2,
  AlertCircle,
  FileCheck,
  History,
  Layers,
  BarChart2,
  ExternalLink
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export const AdminImportPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState<any>(null);
  const [dataSources, setDataSources] = useState<any[]>([]);
  const [importLogs, setImportLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // File Upload State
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
  }, [user]);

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
      alert(e.message || "Preview failed");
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
      // Refresh stats
      const [newStats, newLogs] = await Promise.all([
        api.getAdminStats(),
        api.getImportLogs()
      ]);
      setStats(newStats);
      setImportLogs(newLogs);
    } catch (e: any) {
      alert(e.message || "Import failed");
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center text-slate-500 text-sm">
        <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
        Loading administrator data portal...
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-50 border border-purple-200 text-purple-700 text-xs font-semibold mb-2">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Administrative Data Control & Audit</span>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          Platform Data Ingestion & Quality Hub
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Monitor verified institutional records, inspect cutoff completeness, and upload official KEA / VTU datasets.
        </p>
      </div>

      {/* Quality Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <span className="text-[11px] text-slate-400 block font-medium">Total Colleges</span>
          <span className="text-xl font-bold text-slate-900 mt-1 block">
            {stats?.total_colleges || 0}
          </span>
          <span className="text-[10px] text-emerald-600 font-semibold">
            {stats?.verified_colleges || 0} Verified
          </span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <span className="text-[11px] text-slate-400 block font-medium">Cutoff Records</span>
          <span className="text-xl font-bold text-blue-700 mt-1 block">
            {stats?.total_cutoffs?.toLocaleString('en-IN') || 0}
          </span>
          <span className="text-[10px] text-slate-400">Round 1, 2026</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <span className="text-[11px] text-slate-400 block font-medium">Fee Matrix Records</span>
          <span className="text-xl font-bold text-teal-700 mt-1 block">
            {stats?.total_fees?.toLocaleString('en-IN') || 0}
          </span>
          <span className="text-[10px] text-slate-400">Govt & Pvt Quotas</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <span className="text-[11px] text-slate-400 block font-medium">Seat Offerings</span>
          <span className="text-xl font-bold text-slate-900 mt-1 block">
            {stats?.total_offerings?.toLocaleString('en-IN') || 0}
          </span>
          <span className="text-[10px] text-slate-400">College-Branch combos</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <span className="text-[11px] text-slate-400 block font-medium">Categories</span>
          <span className="text-xl font-bold text-purple-700 mt-1 block">
            {stats?.total_categories || 37}
          </span>
          <span className="text-[10px] text-slate-400">GM, OBC, SC, ST</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <span className="text-[11px] text-slate-400 block font-medium">Registered Students</span>
          <span className="text-xl font-bold text-slate-900 mt-1 block">
            {stats?.total_students || 0}
          </span>
          <span className="text-[10px] text-slate-400">Active Profiles</span>
        </div>
      </div>

      {/* Main Grid: Upload Center + Data Sources */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        {/* Upload & Ingestion Center */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
          <div className="flex items-center gap-2 mb-4">
            <Upload className="w-5 h-5 text-blue-700" />
            <h2 className="text-base font-bold text-slate-900">
              CSV / Excel Dataset Ingestion Pipeline
            </h2>
          </div>
          <p className="text-xs text-slate-500 mb-6 leading-relaxed">
            Upload verified official datasets. Never overwrite verified records silently. All imports are validated for required fields, duplicate keys, and provenance tracking.
          </p>

          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Dataset Type *</label>
                <select
                  value={datasetType}
                  onChange={(e: any) => setDatasetType(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs bg-white text-slate-800"
                >
                  <option value="cutoffs">Historical KCET Cutoff Records</option>
                  <option value="colleges">College Master Information</option>
                  <option value="fees">College Fee & Seat Matrix</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Official Source Name *</label>
                <input
                  type="text"
                  value={sourceName}
                  onChange={(e) => setSourceName(e.target.value)}
                  placeholder="e.g. KEA Round 2 Allotment"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-800"
                />
              </div>
            </div>

            {/* Drag & Drop File Input */}
            <div className="border-2 border-dashed border-slate-300 hover:border-blue-500 rounded-2xl p-6 text-center transition-colors bg-slate-50/50">
              <input
                type="file"
                id="fileUpload"
                accept=".csv, .xlsx, .xls"
                onChange={handleFileChange}
                className="hidden"
              />
              <label htmlFor="fileUpload" className="cursor-pointer block">
                <FileSpreadsheet className="w-10 h-10 text-slate-400 mx-auto mb-2" />
                <span className="font-semibold text-blue-700 block text-xs">
                  {file ? file.name : "Click to select CSV or Excel (.xlsx) file"}
                </span>
                <span className="text-[10px] text-slate-400 mt-1 block">
                  Supports UTF-8 CSV, Excel 2007+ (.xlsx)
                </span>
              </label>
            </div>

            {/* Buttons */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={handlePreview}
                disabled={!file || uploading}
                className="px-4 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold rounded-xl text-xs disabled:opacity-40"
              >
                Preview First Rows
              </button>
              <button
                type="button"
                onClick={handleImport}
                disabled={!file || uploading}
                className="px-5 py-2 bg-blue-700 hover:bg-blue-800 text-white font-bold rounded-xl text-xs disabled:opacity-40 shadow-xs"
              >
                {uploading ? "Ingesting..." : "Validate & Import Dataset"}
              </button>
            </div>

            {/* Preview View */}
            {previewData && (
              <div className="mt-4 p-4 bg-slate-50 border border-slate-200 rounded-xl">
                <span className="font-bold text-slate-800 block mb-2">
                  Preview ({previewData.total_rows_detected} rows detected):
                </span>
                <div className="overflow-x-auto text-[10px]">
                  <table className="w-full text-left">
                    <thead className="bg-slate-200 font-semibold">
                      <tr>
                        {previewData.headers.map((h: string, i: number) => (
                          <th key={i} className="p-1.5">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {previewData.preview_rows.map((row: any[], i: number) => (
                        <tr key={i}>
                          {row.map((cell: any, j: number) => (
                            <td key={j} className="p-1.5">{String(cell)}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Upload Result */}
            {uploadResult && (
              <div className="mt-4 p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900">
                <div className="flex items-center gap-2 font-bold mb-1">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Import Completed Successfully!</span>
                </div>
                <div className="grid grid-cols-4 gap-2 mt-2 text-[11px]">
                  <div>Total Rows: <strong>{uploadResult.total_rows}</strong></div>
                  <div>Valid Ingested: <strong>{uploadResult.valid_rows}</strong></div>
                  <div>Duplicates Updated: <strong>{uploadResult.duplicate_rows}</strong></div>
                  <div>Invalid Rows: <strong>{uploadResult.invalid_rows}</strong></div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Data Sources Provenance Card */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs h-fit text-xs">
          <div className="flex items-center gap-2 mb-4">
            <Database className="w-5 h-5 text-teal-600" />
            <h2 className="text-base font-bold text-slate-900">
              Verified Data Sources
            </h2>
          </div>

          <div className="space-y-3.5">
            {dataSources.map((ds, idx) => (
              <div key={idx} className="p-3 bg-slate-50 border border-slate-100 rounded-xl">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">{ds.source_name}</span>
                  <span className="text-[10px] bg-teal-100 text-teal-800 font-semibold px-2 py-0.5 rounded-full">
                    {ds.verification_status}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 mt-1 leading-snug">
                  {ds.description}
                </p>
                <div className="mt-2 text-[10px] text-blue-700 flex items-center gap-1">
                  <a href={ds.portal_url} target="_blank" rel="noopener noreferrer" className="hover:underline flex items-center gap-1">
                    <span>{ds.portal_url}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Import History Table */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs text-xs">
        <h2 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
          <History className="w-5 h-5 text-blue-600" />
          <span>Ingestion Audit Log</span>
        </h2>

        {importLogs.length === 0 ? (
          <div className="text-slate-400 italic py-4">No import logs recorded.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-100 text-slate-700 text-[11px]">
                <tr>
                  <th className="p-3">File / Source</th>
                  <th className="p-3">Dataset Type</th>
                  <th className="p-3 text-right">Total Rows</th>
                  <th className="p-3 text-right">Valid Rows</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[11px]">
                {importLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50">
                    <td className="p-3 font-semibold text-slate-900">{log.filename}</td>
                    <td className="p-3 text-slate-600">{log.dataset_type}</td>
                    <td className="p-3 text-right">{log.total_rows.toLocaleString('en-IN')}</td>
                    <td className="p-3 text-right font-medium text-emerald-700">{log.valid_rows.toLocaleString('en-IN')}</td>
                    <td className="p-3">
                      <span className="bg-emerald-50 text-emerald-700 font-bold px-2 py-0.5 rounded-md text-[10px]">
                        {log.status}
                      </span>
                    </td>
                    <td className="p-3 text-slate-400">{new Date(log.created_at).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
