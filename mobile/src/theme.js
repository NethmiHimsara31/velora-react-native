// Central design tokens - keeps colours, spacing and typography consistent
export const colors = {
  primary: '#111827',
  accent: '#E11D48',
  bg: '#F8F9FB',
  card: '#FFFFFF',
  text: '#111827',
  muted: '#6B7280',
  border: '#E5E7EB',
  success: '#16A34A',
  warning: '#D97706',
  danger: '#DC2626',
  star: '#F59E0B',
};

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };
export const radius = { sm: 8, md: 12, lg: 20, pill: 999 };

export const shadow = {
  shadowColor: '#000',
  shadowOpacity: 0.08,
  shadowRadius: 8,
  shadowOffset: { width: 0, height: 3 },
  elevation: 3,
};

export const font = { title: 24, heading: 18, body: 15, small: 12 };

export const STATUS_COLORS = {
  Pending: '#D97706',
  Processing: '#2563EB',
  Shipped: '#7C3AED',
  Delivered: '#16A34A',
  Cancelled: '#DC2626',
};
