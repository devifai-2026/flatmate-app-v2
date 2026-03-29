// Match % calculation — same algorithm as web
// Budget: 50pts, Location: 50pts, Gender: 10pts bonus
// Returns null if <15% or no applicable factors

export function calcMatch(item, prefs, userCity, type = 'room') {
  if (!prefs && !userCity) return null;
  let score = 0;
  let factors = 0;

  // Budget match (50 pts)
  const rent = item.rent || item.budget?.max;
  const budgetMin = prefs?.budgetMin;
  const budgetMax = prefs?.budgetMax;
  if (rent && (budgetMin || budgetMax)) {
    factors += 50;
    const min = budgetMin || 0;
    const max = budgetMax || rent * 2;
    if (rent >= min && rent <= max) {
      score += 50;
    } else {
      const dist = rent < min ? min - rent : rent - max;
      const range = max - min || max;
      const penalty = Math.min((dist / range) * 50, 50);
      score += Math.max(50 - penalty, 0);
    }
  }

  // Location match (50 pts)
  const itemLoc = (item.location || '').toLowerCase();
  const prefLoc = (prefs?.preferredLocation || userCity || '').toLowerCase();
  if (itemLoc && prefLoc) {
    factors += 50;
    if (itemLoc.includes(prefLoc) || prefLoc.includes(itemLoc)) {
      score += 50;
    }
  }

  // Gender match (10 pts bonus)
  if (type === 'roommate' || type === 'requirement') {
    const prefGender = prefs?.roommatePreferences?.gender;
    const itemGender = item.gender || item.preferredRoommate?.gender;
    if (prefGender && itemGender) {
      factors += 10;
      if (prefGender === 'any' || itemGender === 'any' || prefGender === itemGender) score += 10;
    }
  } else if (type === 'pg') {
    const userGender = prefs?.gender;
    const pgGender = item.gender;
    if (userGender && pgGender) {
      factors += 10;
      if (pgGender === 'unisex' || pgGender === userGender) score += 10;
    }
  }

  if (factors === 0) return null;
  const pct = Math.round((score / factors) * 100);
  return pct >= 15 ? pct : null;
}
