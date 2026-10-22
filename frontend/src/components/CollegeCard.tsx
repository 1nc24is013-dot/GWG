import React, { useState } from 'react';
import {
  Building2,
  MapPin,
  Bookmark,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Sparkles,
  Award,
  ChevronDown,
  ChevronUp,
  Scale
} from 'lucide-react';
import { RecommendationItem } from '../types';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

interface CollegeCardProps {
  item: RecommendationItem;
  rankIndex: number;
  isSaved?: boolean;
  onSaveToggle?: (saved: boolean) => void;
  onCompareToggle?: (item: RecommendationItem) => void;
  isComparing?: boolean;
}

export const CollegeCard: React.FC<CollegeCardProps> = ({
  item,
  rankIndex,
  isSaved = false,
  onSaveToggle,
  onCompareToggle,
  isComparing = false
}) => {
  const { user, language } = useAuth();
  const [saved, setSaved] = useState(isSaved);
  const [saving, setSaving] = useState(false);
  const [expandedExplanation, setExpandedExplanation] = useState(false);

  const formatCurrency = (val: number) => {
    return '₹' + Math.round(val).toLocaleString('en-IN');
  };

  const handleSave = async () => {
    if (!user) {
      alert("Please log in to save colleges to your dashboard!");
      return;
    }
    setSaving(true);
    try {
      await api.saveCollege(item.college_id, item.branch_id);
      setSaved(true);
      if (onSaveToggle) onSaveToggle(true);
    } catch (e: any) {
      alert(e.message || "Failed to save college");
    } finally {
      setSaving(false);
    }
  };

  const getConfidenceBadgeClass = () => {
    switch (item.confidence_label) {
      case 'Historically within cutoff':
        return 'badge-within-cutoff';
      case 'Competitive option':
        return 'badge-competitive';
      default:
        return 'badge-verification';
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs hover:shadow-md transition-all overflow-hidden flex flex-col">
      {/* Card Header Bar */}
      <div className="p-5 pb-4 border-b border-slate-100 flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-200 text-blue-700 font-bold flex items-center justify-center text-sm shrink-0 mt-0.5">
            #{rankIndex}
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Code: {item.college_code}
              </span>
              <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full flex items-center gap-1 ${getConfidenceBadgeClass()}`}>
                <CheckCircle2 className="w-3 h-3" />
                {item.confidence_label}
              </span>
              {item.nirf_rank && (
                <span className="text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                  <Award className="w-3 h-3" />
                  NIRF Rank #{item.nirf_rank}
                </span>
              )}
            </div>
            <h3 className="text-base font-bold text-slate-900 mt-1 leading-snug">
              {item.college_name}
            </h3>
            <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-1">
              <MapPin className="w-3.5 h-3.5 text-slate-400" />
              <span>{item.district}, Karnataka</span>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={() => onCompareToggle && onCompareToggle(item)}
            className={`p-2 rounded-xl text-xs font-medium border flex items-center gap-1 transition-colors ${
              isComparing
                ? 'bg-blue-600 text-white border-blue-600'
                : 'border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
            title="Compare with other recommendations"
          >
            <Scale className="w-4 h-4" />
            <span className="hidden sm:inline">{isComparing ? 'Comparing' : 'Compare'}</span>
          </button>
          <button
            onClick={handleSave}
            disabled={saved || saving}
            className={`p-2 rounded-xl text-xs font-medium border transition-colors ${
              saved
                ? 'bg-teal-50 text-teal-700 border-teal-200 cursor-default'
                : 'border-slate-200 text-slate-600 hover:text-blue-700 hover:bg-slate-50'
            }`}
            title={saved ? "Saved in your dashboard" : "Save college"}
          >
            <Bookmark className={`w-4 h-4 ${saved ? 'fill-teal-600 text-teal-600' : ''}`} />
          </button>
        </div>
      </div>

      {/* Recommended Branch Highlight */}
      <div className="px-5 py-3 bg-slate-50/70 border-b border-slate-100 flex items-center justify-between">
        <div>
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
            Recommended Branch Option
          </span>
          <span className="text-sm font-bold text-blue-900">
            {item.normalized_branch_name}
          </span>
        </div>
        <div className="text-right">
          <span className="text-[11px] font-medium text-slate-500 block">
            Category: <strong className="text-slate-800">{item.category}</strong>
          </span>
          <span className="text-[11px] text-slate-400">
            {item.counselling_round}, {item.examination_year}
          </span>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="p-5 grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
        {/* Historical Cutoff */}
        <div className="bg-slate-50/80 p-3 rounded-xl border border-slate-100">
          <span className="text-slate-500 text-[11px] block">Historical Cutoff Rank</span>
          <span className="text-base font-bold text-slate-900 mt-0.5 block">
            {Math.round(item.historical_cutoff_rank).toLocaleString('en-IN')}
          </span>
          <span className="text-[10px] text-teal-700 font-medium">
            Student: {item.student_rank.toLocaleString('en-IN')}
          </span>
        </div>

        {/* Annual Tuition & Fees */}
        <div className="bg-slate-50/80 p-3 rounded-xl border border-slate-100">
          <span className="text-slate-500 text-[11px] block">Annual Tuition & Fees</span>
          <span className="text-base font-bold text-slate-900 mt-0.5 block text-teal-700">
            {formatCurrency(item.estimated_tuition_fee + item.estimated_mandatory_fees)}
          </span>
          <span className="text-[10px] text-slate-500 font-medium">
            Govt Quota Seat
          </span>
        </div>

        {/* Total Estimated Cost */}
        <div className="bg-slate-50/80 p-3 rounded-xl border border-slate-100 col-span-2 sm:col-span-1">
          <span className="text-slate-500 text-[11px] block">Total Estimated Cost</span>
          <span className="text-base font-bold text-slate-900 mt-0.5 block">
            {formatCurrency(item.estimated_annual_cost)}
          </span>
          <span className="text-[10px] text-slate-500">
            Includes living/hostel benchmark
          </span>
        </div>
      </div>

      {/* Explanation Banner */}
      <div className="px-5 pb-4">
        <div className="bg-blue-50/60 border border-blue-100 rounded-xl p-3 text-xs text-slate-700">
          <div className="flex items-center justify-between cursor-pointer" onClick={() => setExpandedExplanation(!expandedExplanation)}>
            <div className="flex items-center gap-1.5 font-semibold text-blue-900">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>Why This Option Fits You</span>
            </div>
            <button className="text-blue-700 text-[11px] flex items-center">
              {expandedExplanation ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          </div>

          <p className={`mt-2 leading-relaxed text-slate-600 ${expandedExplanation ? '' : 'line-clamp-2'}`}>
            {item.explanation}
          </p>

          <div className="mt-2.5 pt-2 border-t border-blue-100/80 flex items-center justify-between text-[11px] text-slate-500">
            <span>Source: {item.data_source}</span>
            <span className="font-medium text-slate-700">Match Score: {item.ranking_score}/100</span>
          </div>
        </div>
      </div>
    </div>
  );
};
