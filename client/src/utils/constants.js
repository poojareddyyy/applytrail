export const STATUSES = [
  { value: 'wishlist', label: 'Wishlist', color: '#8794AA', empty: 'Roles you want to apply to.' },
  { value: 'applied', label: 'Applied', color: '#3D7BF7', empty: 'Applications you have sent.' },
  { value: 'assessment', label: 'Assessment', color: '#D99A00', empty: 'Online tests and take-home tasks.' },
  { value: 'interview', label: 'Interview', color: '#0E9AA7', empty: 'Interviews you have scheduled.' },
  { value: 'offer', label: 'Offer', color: '#1E9E5A', empty: 'Offers received.' },
  { value: 'rejected', label: 'Rejected', color: '#D0435B', empty: 'Closed without an offer.' },
];

export const JOB_TYPES = [
  { value: 'internship', label: 'Internship' },
  { value: 'full-time', label: 'Full-time' },
  { value: 'contract', label: 'Contract' },
];

export const CLOSED_STATUSES = ['offer', 'rejected'];
export const statusMeta = (value) => STATUSES.find((s) => s.value === value) || STATUSES[0];
export const jobTypeLabel = (value) => JOB_TYPES.find((t) => t.value === value)?.label || value;
