// Film passport: stats, genre stamps, badges and ranks from a user's paid bookings.

export const STAMP_GENRES = [
  { genre: 'Action', code: 'ACT' },
  { genre: 'Comedy', code: 'COM' },
  { genre: 'Drama', code: 'DRA' },
  { genre: 'Horror', code: 'HOR' },
  { genre: 'Thriller', code: 'THR' },
  { genre: 'Science Fiction', code: 'SCI' },
  { genre: 'Romance', code: 'ROM' },
  { genre: 'Animation', code: 'ANI' },
  { genre: 'Fantasy', code: 'FAN' },
  { genre: 'Mystery', code: 'MYS' },
  { genre: 'Adventure', code: 'ADV' },
  { genre: 'Family', code: 'FAM' },
];

export const LEVELS = [
  { min: 0, name: 'Newcomer' },
  { min: 2, name: 'Regular' },
  { min: 5, name: 'Cinephile' },
  { min: 10, name: 'Patron' },
];

const hourOf = (d) => new Date(d).getHours();
const dayOf = (d) => new Date(d).getDay();

export function buildPassport(bookings = [], now = Date.now()) {
  const paid = bookings.filter((b) => b.isPaid && b.show?.movie);
  const watched = paid.filter((b) => new Date(b.show.showDateTime).getTime() < now);
  const movies = new Map(paid.map((b) => [b.show.movie._id, b.show.movie]));

  const genreCount = new Map();
  for (const m of movies.values()) for (const g of m.genres || []) genreCount.set(g, (genreCount.get(g) || 0) + 1);
  const collected = new Set(genreCount.keys());
  const topGenre = [...genreCount.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || null;

  const minutes = watched.reduce((sum, b) => sum + (Number(b.show.movie.runtime) || 0), 0);
  const seats = paid.reduce((sum, b) => sum + (b.bookedseats?.length || 0), 0);

  // Three or more shows within any 30-day window
  const times = paid.map((b) => new Date(b.show.showDateTime).getTime()).sort((a, b) => a - b);
  const binge = times.some((t, i) => i >= 2 && t - times[i - 2] <= 30 * 864e5);

  const badges = [
    { id: 'first', name: 'First ticket', how: 'Book your first film', earned: paid.length >= 1 },
    { id: 'owl', name: 'Late show', how: 'See a show at 9 PM or later', earned: paid.some((b) => hourOf(b.show.showDateTime) >= 21) },
    { id: 'bird', name: 'Morning show', how: 'See a show before noon', earned: paid.some((b) => hourOf(b.show.showDateTime) < 12) },
    { id: 'squad', name: 'Group outing', how: 'Book 4 or more seats at once', earned: paid.some((b) => (b.bookedseats?.length || 0) >= 4) },
    { id: 'weekend', name: 'Weekend show', how: 'See a Saturday or Sunday show', earned: paid.some((b) => [0, 6].includes(dayOf(b.show.showDateTime))) },
    { id: 'saver', name: 'Saver', how: 'Book a show at ₹200 or less', earned: paid.some((b) => (b.show.showprice || Infinity) <= 200) },
    { id: 'hopper', name: 'Five genres', how: 'Collect 5 different genre stamps', earned: collected.size >= 5 },
    { id: 'binge', name: 'Three in a month', how: 'See 3 films within 30 days', earned: binge },
  ];

  const count = paid.length;
  const levelIdx = LEVELS.reduce((idx, l, i) => (count >= l.min ? i : idx), 0);
  const level = LEVELS[levelIdx];
  const nextLevel = LEVELS[levelIdx + 1] || null;
  const progress = nextLevel ? (count - level.min) / (nextLevel.min - level.min) : 1;

  return {
    count,
    watchedCount: watched.length,
    upcomingCount: paid.length - watched.length,
    uniqueMovies: movies.size,
    hours: Math.round((minutes / 60) * 10) / 10,
    seats,
    topGenre,
    collected,
    stamps: STAMP_GENRES.map((s) => ({ ...s, have: collected.has(s.genre) })),
    badges,
    level,
    nextLevel,
    progress: Math.max(0, Math.min(1, progress)),
  };
}
