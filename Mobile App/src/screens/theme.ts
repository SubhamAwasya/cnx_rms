// Hybrid inverter theme – light
export const C = {
  bg: '#f8fafc',
  header: '#ffffff',
  card: '#ffffff',
  cardAlt: '#f1f5f9',
  border: '#e5e7eb',
  text: '#0f172a',
  sub: '#64748b',
  mute: '#94a3b8',
  solar: '#f59e0b', // PV / energy
  grid: '#0ea5e9', // water / grid
  battery: '#16a34a', // battery / healthy
  load: '#f97316', // run hours / load
  deep: '#6366f1', // totals
  red: '#dc2626',
};

export const shadow = {
  shadowColor: '#0f172a',
  shadowOpacity: 0.07,
  shadowRadius: 12,
  shadowOffset: { width: 0, height: 4 },
  elevation: 3,
} as const;