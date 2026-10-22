import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import {
  Scale,
  ArrowLeft,
  Building2,
  Trash2,
  Plus,
  BarChart3,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  CartesianGrid
} from 'recharts';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export const CollegeComparisonPage: React.FC = () => {
  const location = useLocation();
  const { user } = useAuth();

  const preselected = location.state?.preselected || [];
  const [itemsToCompare, setItemsToCompare] = useState<any[]>(preselected);
  const [comparedData, setComparedData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [allColleges, setAllColleges] = useState<any[]>([]);
  const [selectedToAdd, setSelectedToAdd] = useState<string>('');

  useEffect(() => {
    // If no preselected, check saved colleges
    if (itemsToCompare.length === 0 && user) {
      api.getSavedColleges().then((saved) => {
        if (saved && saved.length > 0) {
          setItemsToCompare(saved.slice(0, 3));
        }
      }).catch(console.error);
    }

    // Load college list for adding
    api.getColleges({ limit: 100 }).then(data => {
      setAllColleges(data.items || []);
    }).catch(console.error);
  }, [user]);

  const runComparison = async () => {
    if (itemsToCompare.length === 0) {
      setComparedData([]);
      return;
    }
    setLoading(true);
    try {
      const payload = itemsToCompare.map(c => ({
        college_id: c.college_id || c.id,
        branch_id: c.branch_id,
        category: c.category || 'GM'
      }));
      const res = await api.compareColleges(payload);
      setComparedData(res);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runComparison();
  }, [itemsToCompare]);

  const handleRemove = (index: number) => {
    const updated = [...itemsToCompare];
    updated.splice(index, 1);
    setItemsToCompare(updated);
  };

  const handleAddCollege = (collegeIdStr: string) => {
    if (!collegeIdStr) return;
    if (itemsToCompare.length >= 5) {
      alert("You can compare a maximum of 5 colleges at once.");
      return;
    }
    const colId = parseInt(collegeIdStr, 10);
    const col = allColleges.find(c => c.id === colId);
    if (!col) return;

    setItemsToCompare([...itemsToCompare, { college_id: col.id, branch_id: null, category: 'GM' }]);
    setSelectedToAdd('');
  };

  const formatCurrency = (val?: number) => {
    if (val === undefined || val === null || val <= 0) return 'Not available';
    return '₹' + Math.round(val).toLocaleString('en-IN');
  };

  // Prepare chart data
  const chartData = comparedData.map(c => ({
    name: c.college_code,
    fullName: c.official_name,
    cutoff: c.historical_closing_rank || 0,
    fee: c.tuition_fee || 0
  }));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            to="/results"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-800 mb-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Recommendations</span>
          </Link>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
            <Scale className="w-7 h-7 text-blue-700" />
            <span>Side-by-Side College Comparison</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1 max-w-2xl">
            Compare verified closing ranks, government fees, district locations, and academic quality indicators side by side.
          </p>
        </div>

        {/* Add college dropdown */}
        {itemsToCompare.length < 5 && (
          <div className="flex items-center gap-2">
            <select
              value={selectedToAdd}
              onChange={(e) => handleAddCollege(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white text-slate-700"
            >
              <option value="">+ Add college to compare...</option>
              {allColleges.map((col) => (
                <option key={col.id} value={col.id}>
                  {col.college_code} — {col.official_name.substring(0, 35)}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {itemsToCompare.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-xs text-slate-500 max-w-xl mx-auto">
          <Scale className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-slate-800">No colleges selected for comparison</h3>
          <p className="mt-1">
            Select colleges on your <strong>Prediction Results</strong> cards or use the dropdown above to add colleges to this comparison board.
          </p>
        </div>
      ) : loading ? (
        <div className="py-20 text-center text-slate-500 text-sm">
          <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          Calculating comparison metrics...
        </div>
      ) : (
        <div className="space-y-8">
          {/* Comparison Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="bg-slate-900 text-white divide-x divide-slate-800">
                  <th className="p-4 w-44 font-semibold text-slate-300">Feature</th>
                  {comparedData.map((c, i) => (
                    <th key={i} className="p-4 min-w-[200px] align-top">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[10px] font-bold text-teal-400 bg-teal-500/10 px-2 py-0.5 rounded-sm">
                            {c.college_code}
                          </span>
                          <h4 className="font-bold text-white text-sm mt-1 leading-snug line-clamp-2">
                            {c.official_name}
                          </h4>
                        </div>
                        <button
                          onClick={() => handleRemove(i)}
                          className="p-1 text-slate-400 hover:text-red-400"
                          title="Remove from comparison"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100 text-slate-700">
                <tr className="divide-x divide-slate-100 bg-slate-50/50">
                  <td className="p-3.5 font-bold text-slate-900">District / Location</td>
                  {comparedData.map((c, i) => (
                    <td key={i} className="p-3.5">{c.district}, Karnataka</td>
                  ))}
                </tr>

                <tr className="divide-x divide-slate-100">
                  <td className="p-3.5 font-bold text-slate-900">Branch Option</td>
                  {comparedData.map((c, i) => (
                    <td key={i} className="p-3.5 font-semibold text-blue-900">{c.branch_name}</td>
                  ))}
                </tr>

                <tr className="divide-x divide-slate-100 bg-slate-50/50">
                  <td className="p-3.5 font-bold text-slate-900">Historical Closing Cutoff</td>
                  {comparedData.map((c, i) => (
                    <td key={i} className="p-3.5 font-bold text-slate-900 text-sm">
                      {c.historical_closing_rank
                        ? Math.round(c.historical_closing_rank).toLocaleString('en-IN')
                        : 'Not available'}
                      <span className="text-[10px] font-normal text-slate-400 block">
                        Category: {c.category}
                      </span>
                    </td>
                  ))}
                </tr>

                <tr className="divide-x divide-slate-100">
                  <td className="p-3.5 font-bold text-slate-900">Annual Tuition Fee</td>
                  {comparedData.map((c, i) => (
                    <td key={i} className="p-3.5 font-bold text-teal-700 text-sm">
                      {formatCurrency(c.tuition_fee)}
                    </td>
                  ))}
                </tr>

                <tr className="divide-x divide-slate-100 bg-slate-50/50">
                  <td className="p-3.5 font-bold text-slate-900">Mandatory Fees</td>
                  {comparedData.map((c, i) => (
                    <td key={i} className="p-3.5">{formatCurrency(c.mandatory_fees)}</td>
                  ))}
                </tr>

                <tr className="divide-x divide-slate-100">
                  <td className="p-3.5 font-bold text-slate-900">Hostel & Mess Estimate</td>
                  {comparedData.map((c, i) => (
                    <td key={i} className="p-3.5">{formatCurrency(c.hostel_mess_fee)}</td>
                  ))}
                </tr>

                <tr className="divide-x divide-slate-100 bg-slate-50/50">
                  <td className="p-3.5 font-bold text-slate-900">Total Estimated Annual Cost</td>
                  {comparedData.map((c, i) => (
                    <td key={i} className="p-3.5 font-bold text-slate-900">
                      {formatCurrency(c.total_estimated_annual)}
                    </td>
                  ))}
                </tr>

                <tr className="divide-x divide-slate-100">
                  <td className="p-3.5 font-bold text-slate-900">College Type</td>
                  {comparedData.map((c, i) => (
                    <td key={i} className="p-3.5">{c.college_type}</td>
                  ))}
                </tr>

                <tr className="divide-x divide-slate-100 bg-slate-50/50">
                  <td className="p-3.5 font-bold text-slate-900">Official NIRF Rank</td>
                  {comparedData.map((c, i) => (
                    <td key={i} className="p-3.5">
                      {c.nirf_rank ? `#${c.nirf_rank}` : 'Not available'}
                    </td>
                  ))}
                </tr>

                <tr className="divide-x divide-slate-100">
                  <td className="p-3.5 font-bold text-slate-900">Accreditation / Affiliation</td>
                  {comparedData.map((c, i) => (
                    <td key={i} className="p-3.5">{c.accreditation}</td>
                  ))}
                </tr>

                <tr className="divide-x divide-slate-100 bg-slate-50/50">
                  <td className="p-3.5 font-bold text-slate-900">Data Source</td>
                  {comparedData.map((c, i) => (
                    <td key={i} className="p-3.5 text-slate-400 text-[11px]">{c.data_source}</td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>

          {/* Visual Comparison Charts */}
          {chartData.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Fee Comparison Chart */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
                <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-teal-600" />
                  <span>Annual Government Tuition Fee Comparison (INR)</span>
                </h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 10, right: 20, left: 20, bottom: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${v/1000}k`} />
                      <Tooltip
                        formatter={(val: any) => [formatCurrency(Number(val)), 'Tuition Fee']}
                        labelFormatter={(lbl) => {
                          const item = chartData.find(d => d.name === lbl);
                          return item?.fullName || lbl;
                        }}
                      />
                      <Bar dataKey="fee" fill="#0d9488" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Cutoff Rank Comparison Chart */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
                <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-blue-600" />
                  <span>Historical Closing Cut-Off Ranks (Lower is Better)</span>
                </h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 10, right: 20, left: 20, bottom: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `${Math.round(v/1000)}k`} />
                      <Tooltip
                        formatter={(val: any) => [Number(val).toLocaleString('en-IN'), 'Closing Rank']}
                        labelFormatter={(lbl) => {
                          const item = chartData.find(d => d.name === lbl);
                          return item?.fullName || lbl;
                        }}
                      />
                      <Bar dataKey="cutoff" fill="#2563eb" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
