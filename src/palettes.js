// A single theme definition powers the swatch, both card faces and exported artwork.
export const palettes = [
  { id: 'navy', name: 'Navy', base: '#04090e', light: '#142530', line: '#94e7d6', ink: '#f5f7f5' },
  { id: 'slate', name: 'Slate', base: '#171c1c', light: '#424f49', line: '#c4c9c0', ink: '#f1f1e8' },
  { id: 'jade', name: 'Jade', base: '#08241c', light: '#306249', line: '#acc6a4', ink: '#e5eddb' },
  { id: 'plum', name: 'Plum', base: '#24131f', light: '#613b52', line: '#c7a2aa', ink: '#f3e2de' },
  { id: 'ice', name: 'Ice', base: '#b3c9ce', light: '#e2edee', line: '#749ba5', ink: '#294753' },
  { id: 'rose', name: 'Rose', base: '#341b27', light: '#88515f', line: '#e3a8b7', ink: '#fff0f2' },
  { id: 'copper', name: 'Copper', base: '#352016', light: '#986242', line: '#e0b28b', ink: '#fff0df' },
  { id: 'ocean', name: 'Ocean', base: '#06283d', light: '#1b4b66', line: '#7fc6d9', ink: '#e3f1f5' },
];

export const validInitials = value => /^[A-Z]{0,3}$/.test(value);
