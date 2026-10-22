import React, { useState, useEffect } from 'react';
import {
  Search,
  Filter,
  Compass,
  Building2,
  MapPin,
  Award,
  ChevronRight,
  ExternalLink,
  X,
  Scale,
  Bookmark
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { CollegeListItem, CollegeDetailResponse } from '../types';

export const CollegeExplorerPage: React.FC = () => {
  const { user } = useAuth();

  const [colleges, setColleges] = useState<CollegeListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(12);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [district, setDistrict] = useState('All');
  const [collegeType, setCollegeType] = useState('All');
  const [sortBy, setSortBy] = useState('college_code');
  const [order, setOrder] = useState('asc');

  // Metadata
  const [districts, setDistricts] = useState<string[]>([]);

  // Selected College Modal
  const [selectedCollegeId, setSelectedCollegeId] = useState<number | null>(null);
  const [collegeDetails, setCollegeDetails] = useState<CollegeDetailResponse | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  useEffect(() => {
    api.getDistricts().then(setDistricts).catch(console.error);
  }, []);

  const fetchColleges = async () => {
    setLoading(true);
    try {
      const data = await api.getColleges({
        search,
        district: district === 'All' ? '' : district,
        college_type: collegeType === 'All' ? '' : collegeType,
        sort_by: sortBy,
        order,
        page,
        limit
      });
      setColleges(data.items || []);
      setTotal(data.total || 0);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchColleges();
  }, [page, district, collegeType, sortBy, order]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchColleges();
  };

  const handleViewDetails = async (id: number) => {
    setSelectedCollegeId(id);
    setDetailsLoading(true);
    try {
      const data = await api.getCollegeDetails(id);
      setCollegeDetails(data);
    } catch (e) {
      console.error(e);
    } finally {
      setDetailsLoading(false);
    }
  };

  const formatCurrency = (val: number) => '₹' + Math.round(val).toLocaleString('en-IN');

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
          <Compass className="w-7 h-7 text-blue-700" />
          <span>Karnataka Engineering College Explorer</span>
        </h1>
        <p className="text-xs text-slate-500 mt-1 max-w-2xl">
          Search and browse verified engineering colleges across Karnataka with real KEA cutoff ranks, government seat matrixes, and approved fee structures.
        </p>
      </div>

      {/* Filters Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-xs mb-8">
        <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
          {/* Search Box */}
          <div className="lg:col-span-2 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by college name, code (e.g. E001) or location..."
              className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-blue-600 focus:outline-hidden text-xs"
            />
          </div>

          {/* District Filter */}
          <div>
            <select
              value={district}
              onChange={(e) => {
                setDistrict(e.target.value);
                setPage(1);
              }}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 focus:border-blue-600 focus:outline-hidden text-xs bg-white text-slate-700"
            >
              <option value="All">All Karnataka Districts</option>
              {districts.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          {/* College Type */}
          <div>
            <select
              value={collegeType}
              onChange={(e) => {
                setCollegeType(e.target.value);
                setPage(1);
              }}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 focus:border-blue-600 focus:outline-hidden text-xs bg-white text-slate-700"
            >
              <option value="All">All College Types</option>
              <option value="Government">Government Colleges</option>
              <option value="Autonomous">Autonomous Colleges</option>
              <option value="Private">Private / Affiliated</option>
            </select>
          </div>

          {/* Sort Control */}
          <div className="flex gap-1.5">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="flex-1 px-3 py-2.5 rounded-xl border border-slate-300 focus:border-blue-600 focus:outline-hidden text-xs bg-white text-slate-700"
            >
              <option value="college_code">College Code</option>
              <option value="name">College Name</option>
              <option value="nirf">NIRF Ranking</option>
            </select>

            <button
              type="submit"
              className="px-4 py-2.5 bg-blue-700 hover:bg-blue-800 text-white font-bold rounded-xl text-xs transition-colors shrink-0"
            >
              Search
            </button>
          </div>
        </form>
      </div>

      {/* Results Count & Grid */}
      <div className="flex items-center justify-between mb-4 text-xs text-slate-500">
        <span>
          Showing <strong>{colleges.length}</strong> of <strong>{total}</strong> engineering colleges
        </span>
      </div>

      {loading ? (
        <div className="py-20 text-center text-slate-500 text-sm">
          <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          Loading verified college records...
        </div>
      ) : colleges.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-xs text-slate-500">
          No colleges found matching your criteria. Try resetting your search filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {colleges.map((c) => (
            <div
              key={c.id}
              className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md">
                    {c.college_code}
                  </span>
                  <span className="text-[11px] text-slate-500 font-medium truncate">
                    {c.college_type}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-slate-900 leading-snug line-clamp-2">
                  {c.official_name}
                </h3>

                <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-2">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{c.district}, Karnataka</span>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 block">Govt Tuition</span>
                    <span className="font-bold text-teal-700">
                      {formatCurrency(c.min_govt_fee)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">Branches</span>
                    <span className="font-bold text-slate-800">
                      {c.branches_count} Offered
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] text-slate-500 font-medium">
                  Affiliation: {c.affiliation}
                </span>

                <button
                  onClick={() => handleViewDetails(c.id)}
                  className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 hover:text-blue-800 hover:underline"
                >
                  <span>View Details</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="mt-10 flex items-center justify-center gap-2 text-xs">
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-3 py-1.5 border border-slate-300 rounded-lg disabled:opacity-40 hover:bg-slate-50"
          >
            Previous
          </button>
          <span className="px-3 py-1.5 text-slate-600 font-medium">
            Page {page} of {totalPages}
          </span>
          <button
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="px-3 py-1.5 border border-slate-300 rounded-lg disabled:opacity-40 hover:bg-slate-50"
          >
            Next
          </button>
        </div>
      )}

      {/* Detail Modal */}
      {selectedCollegeId && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden animate-in fade-in duration-200">
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-200 flex items-start justify-between bg-slate-50">
              <div>
                <span className="text-xs font-bold text-blue-700">
                  {collegeDetails?.college_code} • {collegeDetails?.college_type}
                </span>
                <h2 className="text-lg font-bold text-slate-900 mt-0.5">
                  {collegeDetails?.official_name}
                </h2>
                <div className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{collegeDetails?.district}, Karnataka</span>
                </div>
              </div>
              <button
                onClick={() => setSelectedCollegeId(null)}
                className="p-1 rounded-lg hover:bg-slate-200 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-6 text-xs flex-1">
              {detailsLoading ? (
                <div className="py-12 text-center text-slate-500">Loading details...</div>
              ) : collegeDetails ? (
                <>
                  {/* Verified Indicators */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                      <span className="text-slate-400 text-[10px] block">Affiliation</span>
                      <span className="font-bold text-slate-800">{collegeDetails.affiliation}</span>
                    </div>
                    <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                      <span className="text-slate-400 text-[10px] block">NIRF Rank</span>
                      <span className="font-bold text-slate-800">
                        {collegeDetails.nirf_rank ? `#${collegeDetails.nirf_rank}` : 'Not Ranked'}
                      </span>
                    </div>
                    <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                      <span className="text-slate-400 text-[10px] block">Accreditation</span>
                      <span className="font-bold text-slate-800">{collegeDetails.accreditation || 'VTU Certified'}</span>
                    </div>
                    <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                      <span className="text-slate-400 text-[10px] block">Verification</span>
                      <span className="font-bold text-emerald-700">{collegeDetails.verification_status}</span>
                    </div>
                  </div>

                  {/* Branches Offered */}
                  <div>
                    <h4 className="font-bold text-slate-900 mb-2">Offered Engineering Branches & Seat Matrix:</h4>
                    <div className="border border-slate-200 rounded-xl overflow-hidden">
                      <table className="w-full text-left">
                        <thead className="bg-slate-100 text-slate-700 text-[11px]">
                          <tr>
                            <th className="p-2.5">Branch Code</th>
                            <th className="p-2.5">Branch Name</th>
                            <th className="p-2.5 text-right">Govt Seats</th>
                            <th className="p-2.5 text-right">COMEDK</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-[11px]">
                          {collegeDetails.branches.map((b: any, i: number) => (
                            <tr key={i} className="hover:bg-slate-50">
                              <td className="p-2.5 font-mono font-bold text-blue-700">{b.branch_code}</td>
                              <td className="p-2.5 font-medium text-slate-800">{b.normalized_name}</td>
                              <td className="p-2.5 text-right">{b.govt_seats}</td>
                              <td className="p-2.5 text-right">{b.comedk_seats}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Sample Historical Closing Ranks */}
                  <div>
                    <h4 className="font-bold text-slate-900 mb-2">Sample KEA UGCET Cut-Off Ranks (Round 1, 2026):</h4>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {collegeDetails.sample_cutoffs.slice(0, 12).map((cut: any, idx: number) => (
                        <div key={idx} className="p-2 bg-slate-50 border border-slate-200 rounded-lg">
                          <span className="text-[10px] text-slate-400 block">{cut.branch_name}</span>
                          <span className="font-bold text-blue-900 block text-xs">
                            {cut.category}: {Math.round(cut.closing_rank).toLocaleString('en-IN')}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              ) : null}
            </div>

            <div className="p-4 border-t border-slate-200 bg-slate-50 flex justify-end">
              <button
                onClick={() => setSelectedCollegeId(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
