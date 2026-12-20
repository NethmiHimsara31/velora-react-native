export const money = (n) =>
  'Rs. ' + Number(n || 0).toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

export const shortDate = (s) => {
  if (!s) return '';
  const d = new Date(s.replace(' ', 'T') + 'Z');
  return d.toDateString();
};
