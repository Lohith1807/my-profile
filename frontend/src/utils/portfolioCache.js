const PORTFOLIO_CACHE_KEY = 'portfolio_cache_v1';

export function readPortfolioCache() {
  try {
    const raw = localStorage.getItem(PORTFOLIO_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !parsed.personalDetails) {
      return null;
    }
    return {
      personalDetails: parsed.personalDetails,
      certificates: Array.isArray(parsed.certificates) ? parsed.certificates : [],
      projects: Array.isArray(parsed.projects) ? parsed.projects : [],
      experience: Array.isArray(parsed.experience) ? parsed.experience : []
    };
  } catch {
    return null;
  }
}

export function writePortfolioCache(data) {
  try {
    if (!data || !data.personalDetails) return;
    localStorage.setItem(
      PORTFOLIO_CACHE_KEY,
      JSON.stringify({
        personalDetails: data.personalDetails,
        certificates: Array.isArray(data.certificates) ? data.certificates : [],
        projects: Array.isArray(data.projects) ? data.projects : [],
        experience: Array.isArray(data.experience) ? data.experience : [],
        cachedAt: Date.now()
      })
    );
  } catch {
    // Ignore storage quota or private-mode errors
  }
}
