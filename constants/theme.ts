export const colors = {
  schoolNavy: "#1e3a5f",
  schoolNavyLight: "#2d4f7c",
  background: "#f4f6f8",
  surface: "#ffffff",
  border: "#e2e8f0",
  text: "#0f172a",
  textMuted: "#64748b",
  textInverse: "#ffffff",
  success: "#059669",
  successBg: "#ecfdf5",
  warning: "#d97706",
  warningBg: "#fffbeb",
  danger: "#ea580c",
  dangerBg: "#fff7ed",
  info: "#0284c7",
  infoBg: "#f0f9ff",
  violet: "#7c3aed",
  violetBg: "#f5f3ff",
  holiday: "#059669",
  holidayBg: "#ecfdf5",
  paid: "#375623",
  paidBg: "#e2efda",
  partial: "#7f6000",
  partialBg: "#fff2cc",
  unpaid: "#c65911",
  unpaidBg: "#fce4d6",
  upcoming: "#808080",
  upcomingBg: "#ffffff",
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radii = {
  sm: 6,
  md: 10,
  lg: 14,
  xl: 20,
  full: 999,
} as const;

export const typography = {
  title: { fontSize: 22, fontWeight: "700" as const },
  heading: { fontSize: 18, fontWeight: "600" as const },
  body: { fontSize: 15, fontWeight: "400" as const },
  caption: { fontSize: 12, fontWeight: "400" as const },
  label: { fontSize: 13, fontWeight: "500" as const },
};

export const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

export const MONTH_ABBREV = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

export const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
