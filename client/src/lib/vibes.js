// Mood-based discovery. Each mood maps to TMDB genres; movies are ranked by how
// many of their genres match the mood.

export const VIBES = [
  { id: 'laugh', label: 'Something funny', genres: ['Comedy', 'Animation', 'Family'] },
  { id: 'scream', label: 'Something scary', genres: ['Horror', 'Thriller'] },
  { id: 'adrenaline', label: 'Pure action', genres: ['Action', 'Adventure', 'Crime', 'War'] },
  { id: 'feels', label: 'Something moving', genres: ['Drama', 'Romance', 'Music'] },
  { id: 'mindbend', label: 'Mind-benders', genres: ['Science Fiction', 'Mystery', 'Fantasy'] },
  { id: 'date', label: 'Date night', genres: ['Romance', 'Comedy', 'Music'] },
  { id: 'family', label: 'With the family', genres: ['Family', 'Animation', 'Adventure'] },
  { id: 'real', label: 'True stories', genres: ['Documentary', 'History'] },
];

export const vibeById = (id) => VIBES.find((v) => v.id === id) || null;

export function moviesForVibe(movies, vibe) {
  if (!vibe) return movies;
  const wanted = new Set(vibe.genres);
  return movies
    .map((m, i) => ({ m, i, score: (m.genres || []).filter((g) => wanted.has(g)).length }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .map((x) => x.m);
}
