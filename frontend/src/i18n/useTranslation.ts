import { useAuth } from '../context/AuthContext';
import { en, TranslationDict } from './en';
import { kn } from './kn';
import { PredictResponse, RecommendationItem } from '../types';

const dictionaries: Record<'en' | 'kn', TranslationDict> = { en, kn };

const BRANCH_KN_MAP: Record<string, string> = {
  'Computer Science & Engineering': 'ಕಂಪ್ಯೂಟರ್ ಸೈನ್ಸ್ & ಎಂಜಿನಿಯರಿಂಗ್ (CSE)',
  'Information Science & Engineering': 'ಇನ್ಫರ್ಮೇಷನ್ ಸೈನ್ಸ್ & ಎಂಜಿನಿಯರಿಂಗ್ (ISE)',
  'Electronics & Communication Engineering': 'ಎಲೆಕ್ಟ್ರಾನಿಕ್ಸ್ & ಕಮ್ಯುನಿಕೇಷನ್ ಎಂಜಿನಿಯರಿಂಗ್ (ECE)',
  'Artificial Intelligence & Machine Learning': 'ಆರ್ಟಿಫಿಶಿಯಲ್ ಇಂಟೆಲಿಜೆನ್ಸ್ & ಮೆಷಿನ್ ಲರ್ನಿಂಗ್ (AIML)',
  'Artificial Intelligence & Data Science': 'ಆರ್ಟಿಫಿಶಿಯಲ್ ಇಂಟೆಲಿಜೆನ್ಸ್ & ಡೇಟಾ ಸೈನ್ಸ್ (AIDS)',
  'Computer Science & Engineering (AI & ML)': 'ಕಂಪ್ಯೂಟರ್ ಸೈನ್ಸ್ & ಎಂಜಿನಿಯರಿಂಗ್ (AI & ML)',
  'Computer Science & Engineering (Data Science)': 'ಕಂಪ್ಯೂಟರ್ ಸೈನ್ಸ್ & ಎಂಜಿನಿಯರಿಂಗ್ (ಡೇಟಾ ಸೈನ್ಸ್)',
  'Computer Science & Engineering (Cyber Security)': 'ಕಂಪ್ಯೂಟರ್ ಸೈನ್ಸ್ & ಎಂಜಿನಿಯರಿಂಗ್ (ಸೈಬರ್ ಸೆಕ್ಯುರಿಟಿ)',
  'Computer Science & Business Systems': 'ಕಂಪ್ಯೂಟರ್ ಸೈನ್ಸ್ & ಬಿಸಿನೆಸ್ ಸಿಸ್ಟಮ್ಸ್',
  'Computer Science & Design': 'ಕಂಪ್ಯೂಟರ್ ಸೈನ್ಸ್ & ಡಿಸೈನ್',
  'Electrical & Electronics Engineering': 'ಎಲೆಕ್ಟ್ರಿಕಲ್ & ಎಲೆಕ್ಟ್ರಾನಿಕ್ಸ್ ಎಂಜಿನಿಯರಿಂಗ್ (EEE)',
  'Mechanical Engineering': 'ಮೆಕ್ಯಾನಿಕಲ್ ಎಂಜಿನಿಯರಿಂಗ್',
  'Civil Engineering': 'ಸಿವಿಲ್ ಎಂಜಿನಿಯರಿಂಗ್',
  'Biotechnology': 'ಬಯೋಟೆಕ್ನಾಲಜಿ ಎಂಜಿನಿಯರಿಂಗ್',
  'Biotechnology Engineering': 'ಬಯೋಟೆಕ್ನಾಲಜಿ ಎಂಜಿನಿಯರಿಂಗ್',
  'Aerospace Engineering': 'ಏರೋಸ್ಪೇಸ್ ಎಂಜಿನಿಯರಿಂಗ್',
  'Robotics & Artificial Intelligence': 'ರೋಬೋಟಿಕ್ಸ್ & ಆರ್ಟಿಫಿಶಿಯಲ್ ಇಂಟೆಲಿಜೆನ್ಸ್',
  'Chemical Engineering': 'ಕೆಮಿಕಲ್ ಎಂಜಿನಿಯರಿಂಗ್',
  'Electronics And Computer Engineering': 'ಎಲೆಕ್ಟ್ರಾನಿಕ್ಸ್ ಮತ್ತು ಕಂಪ್ಯೂಟರ್ ಎಂಜಿನಿಯರಿಂಗ್',
  'Electronics & Computer Engineering': 'ಎಲೆಕ್ಟ್ರಾನಿಕ್ಸ್ & ಕಂಪ್ಯೂಟರ್ ಎಂಜಿನಿಯರಿಂಗ್',
  'Mechatronics Engineering': 'ಮೆಕಾಟ್ರಾನಿಕ್ಸ್ ಎಂಜಿನಿಯರಿಂಗ್',
  'Medical Electronics Engineering': 'ಮೆಡಿಕಲ್ ಎಲೆಕ್ಟ್ರಾನಿಕ್ಸ್ ಎಂಜಿನಿಯರಿಂಗ್',
  'Vlsi Design And Technology': 'VLSI ವಿನ್ಯಾಸ ಮತ್ತು ತಂತ್ರಜ್ಞಾನ',
  'Quantum Computing': 'ಕ್ವಾಂಟಮ್ ಕಂಪ್ಯೂಟಿಂಗ್',
  'Production Engineering': 'ಪ್ರೊಡಕ್ಷನ್ ಎಂಜಿನಿಯರಿಂಗ್',
  'Textiles Technology': 'ಜವಳಿ ತಂತ್ರಜ್ಞಾನ',
  'Silk Technology': 'ರೇಷ್ಮೆ ತಂತ್ರಜ್ಞಾನ',
  'General / Standard': 'ಸಾಮಾನ್ಯ / ಪ್ರಮಾಣಿತ',
  'General': 'ಸಾಮಾನ್ಯ',
};

const DISTRICT_KN_MAP: Record<string, string> = {
  'Bangalore Urban': 'ಬೆಂಗಳೂರು ನಗರ',
  'Bengaluru Urban': 'ಬೆಂಗಳೂರು ನಗರ',
  'Bangalore': 'ಬೆಂಗಳೂರು',
  'Bengaluru': 'ಬೆಂಗಳೂರು',
  'Bangalore Rural': 'ಬೆಂಗಳೂರು ಗ್ರಾಮಾಂತರ',
  'Bengaluru Rural': 'ಬೆಂಗಳೂರು ಗ್ರಾಮಾಂತರ',
  'Mysore': 'ಮೈಸೂರು',
  'Mysuru': 'ಮೈಸೂರು',
  'Dakshina Kannada': 'ದಕ್ಷಿಣ ಕನ್ನಡ',
  'Mangalore (Bantwal)': 'ಮಂಗಳೂರು (ಬಂಟ್ವಾಳ)',
  'Dharwad': 'ಧಾರವಾಡ',
  'Belgaum': 'ಬೆಳಗಾವಿ',
  'Belagavi': 'ಬೆಳಗಾವಿ',
  'Tumkur': 'ತುಮಕೂರು',
  'Tumakuru': 'ತುಮಕೂರು',
  'Udupi': 'ಉಡುಪಿ',
  'Hassan': 'ಹಾಸನ',
  'Mandya': 'ಮಂಡ್ಯ',
  'Bidar': 'ಬೀದರ್',
  'Davanagere': 'ದಾವಣಗೆರೆ',
  'Gadag': 'ಗದಗ',
  'Kalaburagi': 'ಕಲಬುರಗಿ',
  'Kalaburagi (Gulbarga)': 'ಕಲಬುರಗಿ (ಗುಲ್ಬರ್ಗಾ)',
  'Raichur': 'ರಾಯಚೂರು',
  'Bagalkot': 'ಬಾಗಲಕೋಟೆ',
  'Bagalkote': 'ಬಾಗಲಕೋಟೆ',
  'Ballari': 'ಬಳ್ಳಾರಿ',
  'Haveri': 'ಹಾವೇರಿ',
  'Ramanagara': 'ರಾಮನಗರ',
  'Shivamogga': 'ಶಿವಮೊಗ್ಗ',
  'Bhatkal': 'ಭಟ್ಕಳ',
  'Bijapur': 'ವಿಜಯಪುರ',
  'Vijayapura': 'ವಿಜಯಪುರ',
  'Chickballapur': 'ಚಿಕ್ಕಬಳ್ಳಾಪುರ',
  'Chikkaballapura': 'ಚಿಕ್ಕಬಳ್ಳಾಪುರ',
  'Chikkamagaluru': 'ಚಿಕ್ಕಮಗಳೂರು',
  'Chitradurga': 'ಚಿತ್ರದುರ್ಗ',
  'Kolar': 'ಕೋಲಾರ',
  'Koppal': 'ಕೊಪ್ಪಳ',
  'Vijayanagara': 'ವಿಜಯನಗರ',
  'Uttara Kannada': 'ಉತ್ತರ ಕನ್ನಡ',
  'Chamarajanagara': 'ಚಾಮರಾಜನಗರ',
  'Yadgir': 'ಯಾದಗಿರಿ',
  'Karnataka': 'ಕರ್ನಾಟಕ',
};

const COLLEGE_TYPE_KN_MAP: Record<string, string> = {
  'Government': 'ಸರ್ಕಾರಿ',
  'Private / Autonomous': 'ಖಾಸಗಿ / ಸ್ವಾಯತ್ತ',
  'Private / VTU': 'ಖಾಸಗಿ / VTU',
  'Engineering College': 'ಎಂಜಿನಿಯರಿಂಗ್ ಕಾಲೇಜು',
};

const CATEGORY_NAME_KN_MAP: Record<string, string> = {
  GM: 'ಸಾಮಾನ್ಯ ಅರ್ಹತೆ (General Merit)',
  GMK: 'ಸಾಮಾನ್ಯ ಅರ್ಹತೆ ಕನ್ನಡ ಮಾಧ್ಯಮ',
  GMR: 'ಸಾಮಾನ್ಯ ಅರ್ಹತೆ ಗ್ರಾಮೀಣ',
  GMP: 'ಸಾಮಾನ್ಯ ಅರ್ಹತೆ ಅಲ್ಪಸಂಖ್ಯಾತ',
  '1G': 'ಪ್ರವರ್ಗ 1 ಸಾಮಾನ್ಯ',
  '1K': 'ಪ್ರವರ್ಗ 1 ಕನ್ನಡ ಮಾಧ್ಯಮ',
  '1R': 'ಪ್ರವರ್ಗ 1 ಗ್ರಾಮೀಣ',
  '2AG': 'ಪ್ರವರ್ಗ 2A ಸಾಮಾನ್ಯ',
  '2AK': 'ಪ್ರವರ್ಗ 2A ಕನ್ನಡ ಮಾಧ್ಯಮ',
  '2AR': 'ಪ್ರವರ್ಗ 2A ಗ್ರಾಮೀಣ',
  '2BG': 'ಪ್ರವರ್ಗ 2B ಸಾಮಾನ್ಯ',
  '2BK': 'ಪ್ರವರ್ಗ 2B ಕನ್ನಡ ಮಾಧ್ಯಮ',
  '2BR': 'ಪ್ರವರ್ಗ 2B ಗ್ರಾಮೀಣ',
  '3AG': 'ಪ್ರವರ್ಗ 3A ಸಾಮಾನ್ಯ',
  '3AK': 'ಪ್ರವರ್ಗ 3A ಕನ್ನಡ ಮಾಧ್ಯಮ',
  '3AR': 'ಪ್ರವರ್ಗ 3A ಗ್ರಾಮೀಣ',
  '3BG': 'ಪ್ರವರ್ಗ 3B ಸಾಮಾನ್ಯ',
  '3BK': 'ಪ್ರವರ್ಗ 3B ಕನ್ನಡ ಮಾಧ್ಯಮ',
  '3BR': 'ಪ್ರವರ್ಗ 3B ಗ್ರಾಮೀಣ',
  S1G: 'ಪರಿಶಿಷ್ಟ ಜಾತಿ SCA ಸಾಮಾನ್ಯ',
  S1K: 'ಪರಿಶಿಷ್ಟ ಜಾತಿ SCA ಕನ್ನಡ ಮಾಧ್ಯಮ',
  S1R: 'ಪರಿಶಿಷ್ಟ ಜಾತಿ SCA ಗ್ರಾಮೀಣ',
  S2G: 'ಪರಿಶಿಷ್ಟ ಜಾತಿ SCB ಸಾಮಾನ್ಯ',
  S2K: 'ಪರಿಶಿಷ್ಟ ಜಾತಿ SCB ಕನ್ನಡ ಮಾಧ್ಯಮ',
  S2R: 'ಪರಿಶಿಷ್ಟ ಜಾತಿ SCB ಗ್ರಾಮೀಣ',
  S3G: 'ಪರಿಶಿಷ್ಟ ಜಾತಿ SCC (80%) ಸಾಮಾನ್ಯ',
  S3K: 'ಪರಿಶಿಷ್ಟ ಜಾತಿ SCC (80%) ಕನ್ನಡ ಮಾಧ್ಯಮ',
  S3R: 'ಪರಿಶಿಷ್ಟ ಜಾತಿ SCC (80%) ಗ್ರಾಮೀಣ',
  S4G: 'ಪರಿಶಿಷ್ಟ ಜಾತಿ SCC (20%) ಸಾಮಾನ್ಯ',
  S4K: 'ಪರಿಶಿಷ್ಟ ಜಾತಿ SCC (20%) ಕನ್ನಡ ಮಾಧ್ಯಮ',
  S4R: 'ಪರಿಶಿಷ್ಟ ಜಾತಿ SCC (20%) ಗ್ರಾಮೀಣ',
  STG: 'ಪರಿಶಿಷ್ಟ ಪಂಗಡ ಸಾಮಾನ್ಯ',
  STK: 'ಪರಿಶಿಷ್ಟ ಪಂಗಡ ಕನ್ನಡ ಮಾಧ್ಯಮ',
  STR: 'ಪರಿಶಿಷ್ಟ ಪಂಗಡ ಗ್ರಾಮೀಣ',
  NRI: 'ಅನಿವಾಸಿ ಭಾರತೀಯ ಕೋಟಾ (NRI)',
  OPN: 'ಮುಕ್ತ ವರ್ಗ (Open)',
  OTH: 'ಇತರೆ ವಿಶೇಷ ಕೋಟಾಗಳು',
};

export const useTranslation = () => {
  const { language, setLanguage } = useAuth();
  const t = dictionaries[language];

  const translateBranch = (branchName?: string | null): string => {
    if (!branchName) return '';
    if (language === 'en') return branchName;
    if (BRANCH_KN_MAP[branchName]) return BRANCH_KN_MAP[branchName];
    const lower = branchName.toLowerCase();
    for (const [key, val] of Object.entries(BRANCH_KN_MAP)) {
      if (key.toLowerCase() === lower) return val;
    }
    return branchName;
  };

  const translateDistrict = (district?: string | null): string => {
    if (!district) return '';
    if (language === 'en') return district;
    return DISTRICT_KN_MAP[district] || district;
  };

  const translateCollegeType = (collegeType?: string | null): string => {
    if (!collegeType) return '';
    if (language === 'en') return collegeType;
    return COLLEGE_TYPE_KN_MAP[collegeType] || collegeType;
  };

  const translateCategoryName = (code?: string | null, fallbackName?: string | null): string => {
    if (language === 'en') return fallbackName || code || '';
    if (code && CATEGORY_NAME_KN_MAP[code.toUpperCase()]) {
      return CATEGORY_NAME_KN_MAP[code.toUpperCase()];
    }
    return fallbackName || code || '';
  };

  const translateConfidence = (label?: string | null): string => {
    if (!label) return '';
    if (language === 'en') return label;
    const lower = label.toLowerCase();
    if (lower.includes('historically')) return 'ಐತಿಹಾಸಿಕ ಕಟ್-ಆಫ್ ಮಿತಿಯೊಳಗೆ';
    if (lower.includes('competitive')) return 'ಸ್ಪರ್ಧಾತ್ಮಕ ಆಯ್ಕೆ';
    if (lower.includes('verification')) return 'ಹೆಚ್ಚಿನ ಪರಿಶೀಲನೆ ಅಗತ್ಯ';
    return label;
  };

  const translateRound = (round?: string | null): string => {
    if (!round) return '';
    if (language === 'en') return round;
    return round.replace(/^Round\s*/i, 'ಸುತ್ತು ');
  };

  const translateDataSource = (src?: string | null): string => {
    if (!src) return '';
    if (language === 'en') return src;
    if (src.includes('Rest of Karnataka Cut-Offs & Fee Matrix')) {
      return 'KEA UGCET-2026 ಕರ್ನಾಟಕ ಕಟ್-ಆಫ್ ಮತ್ತು ಶುಲ್ಕ ಪಟ್ಟಿ';
    }
    if (src.includes('KEA UGCET Official Allotment & State Fee Matrix')) {
      return 'KEA UGCET ಅಧಿಕೃತ ಹಂಚಿಕೆ ಮತ್ತು ರಾಜ್ಯ ಶುಲ್ಕ ಪಟ್ಟಿ';
    }
    if (src.includes('KEA UGCET-2026 Allotment Cut-Off Ranks')) {
      return 'KEA UGCET-2026 ಹಂಚಿಕೆ ಕಟ್-ಆಫ್ ಶ್ರೇಣಿಗಳು';
    }
    if (src.includes('KEA UGCET 2026 Official Admission Records')) {
      return 'KEA UGCET 2026 ಅಧಿಕೃತ ಪ್ರವೇಶ ದಾಖಲೆಗಳು';
    }
    if (src.includes('KEA UGCET 2026 Official Allotment')) {
      return 'KEA UGCET 2026 ಅಧಿಕೃತ ಹಂಚಿಕೆ';
    }
    return src;
  };

  const formatRecommendationExplanation = (
    item: RecommendationItem,
    annualBudget?: number
  ): string => {
    if (language === 'en') return item.explanation;
    const branchKn = translateBranch(item.normalized_branch_name);
    const districtKn = translateDistrict(item.district);
    const roundKn = translateRound(item.counselling_round);
    const cutoff = Math.round(item.historical_cutoff_rank).toLocaleString('en-IN');
    const rank = item.student_rank.toLocaleString('en-IN');
    const tuitionTotal = Math.round(item.estimated_tuition_fee + item.estimated_mandatory_fees).toLocaleString('en-IN');
    const budgetPart = annualBudget
      ? `ನಿಮ್ಮ ₹${Math.round(annualBudget).toLocaleString('en-IN')} ಬಜೆಟ್ ಮಿತಿಯೊಳಗಿದೆ.`
      : 'ನಿಮ್ಮ ಬಜೆಟ್ ಮಿತಿಯೊಳಗಿದೆ.';

    return (
      `${districtKn} ಜಿಲ್ಲೆಯ ${branchKn} ವಿಭಾಗಕ್ಕೆ ಶಿಫಾರಸು ಮಾಡಲಾಗಿದೆ: ` +
      `${item.category} ವರ್ಗದ ಐತಿಹಾಸಿಕ ಮುಕ್ತಾಯ ಶ್ರೇಣಿ ${cutoff} (${roundKn}, ${item.examination_year}). ` +
      `ನಿಮ್ಮ ಶ್ರೇಣಿ ${rank} ನಿಯಮ-ಆಧಾರಿತ ಅರ್ಹತಾ ಮಾನದಂಡಗಳಿಗೆ ಹೊಂದಿಕೆಯಾಗುತ್ತದೆ. ` +
      `ಅಂದಾಜು ವಾರ್ಷಿಕ ಬೋಧನಾ ಶುಲ್ಕ ₹${tuitionTotal} ಆಗಿದ್ದು, ${budgetPart}`
    );
  };

  const formatExplanationSummary = (results: PredictResponse): string => {
    if (language === 'en') return results.explanation_summary;
    const { inputs, recommendations } = results;
    const rankStr = inputs.kcet_rank.toLocaleString('en-IN');
    const budgetStr = Math.round(inputs.annual_budget).toLocaleString('en-IN');
    if (recommendations.length === 0) {
      return (
        'ಲಭ್ಯವಿರುವ ಡೇಟಾಸೆಟ್‌ನಲ್ಲಿ ನಿಮ್ಮ ಎಲ್ಲಾ ಆಯ್ಕೆಗಳಿಗೆ ಹೊಂದಾಣಿಕೆಯಾಗುವ ಯಾವುದೇ ದೃಢೀಕೃತ ಕಾಲೇಜು ಆಯ್ಕೆಗಳು ಕಂಡುಬಂದಿಲ್ಲ. ' +
        'ಹೆಚ್ಚಿನ ವಿಭಾಗಗಳನ್ನು ಆಯ್ಕೆಮಾಡಲು, ವಾರ್ಷಿಕ ಬಜೆಟ್ ಹೆಚ್ಚಿಸಲು ಅಥವಾ ಕರ್ನಾಟಕದ ಇತರ ಜಿಲ್ಲೆಗಳ ಕಾಲೇಜುಗಳನ್ನು ಪರಿಗಣಿಸಲು ಪ್ರಯತ್ನಿಸಿ.'
      );
    }
    if (recommendations.length < 5) {
      return (
        `ನಿಮ್ಮ ಶ್ರೇಣಿ (${rankStr}), ವರ್ಗ (${inputs.category}) ಮತ್ತು ಬಜೆಟ್ (₹${budgetStr}) ಗೆ ಹೊಂದಾಣಿಕೆಯಾಗುವ ` +
        `${recommendations.length} ದೃಢೀಕೃತ ಕಾಲೇಜು-ವಿಭಾಗ ಆಯ್ಕೆಗಳು ಕಂಡುಬಂದಿವೆ. ` +
        'ಐತಿಹಾಸಿಕ ಕಟ್-ಆಫ್ ಮತ್ತು ಶುಲ್ಕ ನಿಯಮಗಳನ್ನು ಕಟ್ಟುನಿಟ್ಟಾಗಿ ಪೂರೈಸುವ ಆಯ್ಕೆಗಳನ್ನು ಮಾತ್ರ ನೀಡಲಾಗಿದೆ.'
      );
    }
    return (
      `ನಿಮ್ಮ KCET ಶ್ರೇಣಿ (${rankStr}) ಮತ್ತು ${inputs.category} ವರ್ಗಕ್ಕೆ ₹${budgetStr} ಬಜೆಟ್ ಮಿತಿಯೊಳಗಿನ ` +
      'ಕರ್ನಾಟಕದ ಟಾಪ್ 5 ದೃಢೀಕೃತ ಎಂಜಿನಿಯರಿಂಗ್ ಕಾಲೇಜುಗಳನ್ನು ಯಶಸ್ವಿಯಾಗಿ ಹೊಂದಿಸಲಾಗಿದೆ.'
    );
  };

  return {
    t,
    language,
    setLanguage,
    translateBranch,
    translateDistrict,
    translateCollegeType,
    translateCategoryName,
    translateConfidence,
    translateRound,
    translateDataSource,
    formatRecommendationExplanation,
    formatExplanationSummary,
  };
};
