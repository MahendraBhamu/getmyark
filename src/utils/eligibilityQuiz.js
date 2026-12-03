export const PROFILE_KEY = 'myark.profile';

export const QUIZ_STATES = [
  'Andhra Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Delhi',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu & Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Meghalaya',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Tamil Nadu',
  'Telangana',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
  'Other State / UT',
];

export const QUIZ_CATEGORIES = ['General', 'OBC', 'SC', 'ST', 'EWS'];

export const INCOME_BANDS = [
  { label: 'Up to ₹2.5 Lakh', value: 250000 },
  { label: '₹2.5 – ₹3.5 Lakh', value: 350000 },
  { label: '₹3.5 – ₹6 Lakh', value: 600000 },
  { label: 'Above ₹6 Lakh', value: 1500000 },
  { label: 'Not sure', value: null },
];

export function loadSavedProfile() {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveProfile(profile) {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    /* ignore */
  }
}

/**
 * Matches an opportunity against saved quiz answers:
 * returns 'yes' | 'maybe' | 'no'.
 */
export function matchEligibility(item, answers) {
  if (!answers || !answers.cls) return 'no';
  const grades = Array.isArray(item.eligibleGrades) ? item.eligibleGrades : [];
  const e = item.eligibility || {
    classMin: grades.length ? Math.min(...grades) : 1,
    classMax: grades.length ? Math.max(...grades) : 12,
    states: ['*'],
    categories: ['*'],
    incomeMax: null,
    gender: 'any',
  };

  if (answers.cls < e.classMin || answers.cls > e.classMax) return 'no';
  if (e.states[0] !== '*' && !e.states.includes(answers.state)) return 'no';
  if (e.categories[0] !== '*' && !e.categories.includes(answers.cat)) return 'no';
  if (e.gender && e.gender !== 'any' && answers.gender && e.gender !== answers.gender) return 'no';
  if (e.incomeMax != null && answers.income == null) return 'maybe';
  if (e.incomeMax != null && answers.income > e.incomeMax) return 'no';
  return 'yes';
}
