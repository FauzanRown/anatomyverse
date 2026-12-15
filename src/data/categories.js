export const CATEGORIES = [
  { id: 'all', label: 'Semua' },
  { id: 'kardiovaskular', label: 'Kardiovaskular' },
  { id: 'respirasi', label: 'Respirasi' },
  { id: 'pencernaan', label: 'Pencernaan' },
  { id: 'urinaria', label: 'Urinaria' },
  { id: 'saraf', label: 'Saraf' },
  { id: 'endokrin', label: 'Endokrin' },
];

export function categoryLabel(id) {
  return CATEGORIES.find((c) => c.id === id)?.label ?? id;
}
