// Repositories shown in the portfolio (github.com/ZephyrXVex4z, checked Dec 2026).
// lang = GitHub's main language. Private repos are not linked: they render with a lock.
export const GH = 'https://github.com/ZephyrXVex4z';
export const REPOS = [
  { name: 'OxygeNMedia-Cloudfare', lang: 'JavaScript' },
  { name: 'Curis-Web', lang: 'HTML' },
  { name: 'Musicfile-site', lang: 'HTML' },
  { name: 'Zephyr-Blows', lang: 'JavaScript' },
  { name: 'ZephyrXVex4z', lang: 'JavaScript' },
  { name: 'OxygeNGums', lang: 'JavaScript' },
  { name: 'MuZicBit', lang: 'Kotlin', private: true, soon: true },
  { name: 'UNR-Movement', lang: 'HTML', private: true },
].map((r) => ({ ...r, url: r.private ? null : `${GH}/${r.name}` }));
