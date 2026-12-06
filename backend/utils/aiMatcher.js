const { getCityInfo, calculateDistanceKm } = require('./locationHelper');

const PROFESSIONS = [
  'Electrician',
  'Plumber',
  'Carpenter',
  'Painter',
  'Mason',
  'Welder',
  'Construction Worker',
  'Furniture Craftsman'
];

const KNOWN_CITIES = [
  'Pune',
  'Mumbai',
  'Nashik',
  'Nagpur',
  'Thane',
  'Kolhapur',
  'Aurangabad',
  'Solapur',
  'Navi Mumbai',
  'Pimpri-Chinchwad'
];

const SKILL_KEYWORDS = [
  'wiring', 'mcb', 'inverter', 'ac', 'fan', 'lighting', 'switchboard', 'earthing', 'solar', 'panel',
  'pipe', 'leakage', 'bathroom', 'tap', 'motor', 'water tank', 'drainage', 'sanitary', 'plumbing',
  'door', 'wardrobe', 'kitchen', 'modular', 'furniture', 'wood', 'polishing', 'cabinet', 'bed',
  'wall painting', 'waterproofing', 'texture', 'putty', 'exterior', 'interior', 'primer',
  'brickwork', 'plastering', 'tiling', 'flooring', 'concrete', 'foundation', 'stone',
  'arc welding', 'mig', 'tig', 'gate', 'grill', 'fabrication', 'steel', 'railing', 'shutter',
  'scaffolding', 'rcc', 'masonry', 'renovation', 'demolition', 'site work',
  'carving', 'teak', 'sofa', 'dining table', 'repair', 'restoration'
];

/**
 * Parses a free-text customer requirement into structured filters when fields aren't explicitly provided.
 */
function parseRequirementPrompt(promptText = '') {
  const text = String(promptText).toLowerCase();
  const parsed = {
    profession: '',
    city: '',
    pinCode: '',
    minExperience: 0,
    maxBudget: 0,
    skills: []
  };

  for (const prof of PROFESSIONS) {
    const base = prof.toLowerCase();
    if (text.includes(base) || text.includes(`${base}s`)) {
      parsed.profession = prof;
      break;
    }
  }
  if (!parsed.profession) {
    if (text.includes('electric')) parsed.profession = 'Electrician';
    else if (text.includes('plumb')) parsed.profession = 'Plumber';
    else if (text.includes('carpent')) parsed.profession = 'Carpenter';
    else if (text.includes('paint')) parsed.profession = 'Painter';
    else if (text.includes('mason') || text.includes('brick') || text.includes('tile')) parsed.profession = 'Mason';
    else if (text.includes('weld') || text.includes('fabricat')) parsed.profession = 'Welder';
    else if (text.includes('construct')) parsed.profession = 'Construction Worker';
    else if (text.includes('furniture')) parsed.profession = 'Furniture Craftsman';
  }

  for (const city of KNOWN_CITIES) {
    if (text.includes(city.toLowerCase())) {
      parsed.city = city;
      break;
    }
  }

  const pinMatch = text.match(/\b[1-9][0-9]{5}\b/);
  if (pinMatch) parsed.pinCode = pinMatch[0];

  const expMatch = text.match(/(\d+)\s*\+?\s*(?:years?|yrs?)/i);
  if (expMatch) parsed.minExperience = parseInt(expMatch[1], 10);

  const budgetMatch = text.match(/(?:rs\.?|inr|₹|budget)?\s*(\d{3,5})\s*(?:\/day|per day|daily)?/i);
  if (budgetMatch && parseInt(budgetMatch[1], 10) >= 300) {
    parsed.maxBudget = parseInt(budgetMatch[1], 10);
  }

  for (const kw of SKILL_KEYWORDS) {
    if (text.includes(kw)) {
      parsed.skills.push(kw);
    }
  }

  return parsed;
}

/**
 * Transparent weighted rule-based AI smart matching algorithm.
 * Extensible architecture: can wrap external LLM re-ranking when GEMINI_API_KEY/OPENAI_API_KEY is configured.
 *
 * Weights (Total 100%):
 *  - Profession Match: 35 pts
 *  - Skills Overlap:   25 pts
 *  - Location/Dist:    15 pts
 *  - Experience Fit:   10 pts
 *  - Availability:     10 pts
 *  - Rating & Trust:    5 pts
 */
function scoreWorkerForRequirement(worker, reqCriteria) {
  const {
    profession = '',
    skills = [],
    city = '',
    pinCode = '',
    minExperience = 0,
    maxBudget = 0,
    prompt = ''
  } = reqCriteria;

  const reasons = [];
  const breakdown = {
    profession: 0,
    skills: 0,
    location: 0,
    experience: 0,
    availability: 0,
    trustAndRating: 0
  };

  // 1. Profession (35 pts)
  const wProf = (worker.profession || '').toLowerCase();
  const qProf = (profession || '').trim().toLowerCase();
  if (qProf) {
    if (wProf === qProf) {
      breakdown.profession = 35;
      reasons.push(`Exact ${worker.profession} match`);
    } else if (wProf.includes(qProf) || qProf.includes(wProf)) {
      breakdown.profession = 24;
      reasons.push(`Related profession (${worker.profession})`);
    } else if (
      (qProf.includes('carpenter') && wProf.includes('furniture')) ||
      (qProf.includes('furniture') && wProf.includes('carpenter')) ||
      (qProf.includes('mason') && wProf.includes('construction')) ||
      (qProf.includes('construction') && wProf.includes('mason'))
    ) {
      breakdown.profession = 16;
      reasons.push(`Adjacent trade (${worker.profession})`);
    }
  } else {
    breakdown.profession = 25; // Open query
  }

  // 2. Skills matching (25 pts)
  const workerSkillsLower = (worker.skills || []).map((s) => s.toLowerCase());
  const bioLower = (worker.bio || '').toLowerCase();
  const querySkills = Array.isArray(skills)
    ? skills.map((s) => s.trim().toLowerCase()).filter(Boolean)
    : String(skills || '')
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean);

  if (querySkills.length > 0) {
    let matchedCount = 0;
    const matchedNames = [];
    for (const qs of querySkills) {
      const hit =
        workerSkillsLower.some((ws) => ws.includes(qs) || qs.includes(ws)) ||
        bioLower.includes(qs) ||
        wProf.includes(qs);
      if (hit) {
        matchedCount += 1;
        matchedNames.push(qs);
      }
    }
    const ratio = matchedCount / querySkills.length;
    breakdown.skills = Math.round(ratio * 25);
    if (matchedNames.length > 0) {
      reasons.push(`Skills match: ${matchedNames.slice(0, 3).join(', ')}`);
    }
  } else if (prompt) {
    const promptWords = prompt.toLowerCase().split(/\W+/).filter((w) => w.length > 3);
    const hits = workerSkillsLower.filter((ws) =>
      promptWords.some((pw) => ws.includes(pw))
    );
    breakdown.skills = hits.length > 0 ? Math.min(25, 12 + hits.length * 5) : 15;
    if (hits.length > 0) reasons.push(`Relevant skills: ${hits.slice(0, 2).join(', ')}`);
  } else {
    breakdown.skills = workerSkillsLower.length >= 3 ? 20 : 14;
  }

  // 3. Location / Distance (15 pts)
  let distanceKm = null;
  if (city) {
    const targetCity = getCityInfo(city);
    if (worker.coordinates && typeof worker.coordinates.lat === 'number') {
      distanceKm = calculateDistanceKm(
        targetCity.lat,
        targetCity.lng,
        worker.coordinates.lat,
        worker.coordinates.lng
      );
    }
    if (pinCode && worker.pinCode === pinCode) {
      breakdown.location = 15;
      reasons.push(`Same PIN code (${pinCode})`);
    } else if ((worker.city || '').toLowerCase() === city.toLowerCase()) {
      breakdown.location = 14;
      reasons.push(`Located in ${worker.city}`);
    } else if (distanceKm !== null && distanceKm <= 45) {
      breakdown.location = 10;
      reasons.push(`Nearby (~${distanceKm} km from ${city})`);
    } else if (distanceKm !== null && distanceKm <= 160) {
      breakdown.location = 5;
      reasons.push(`Within region (~${distanceKm} km)`);
    } else {
      breakdown.location = 1;
    }
  } else {
    breakdown.location = 10;
  }

  // 4. Experience Fit (10 pts)
  const exp = Number(worker.experienceYears || 0);
  const reqExp = Number(minExperience || 0);
  if (reqExp > 0) {
    if (exp >= reqExp) {
      breakdown.experience = 10;
      reasons.push(`${exp} yrs experience (meets ${reqExp}+ yrs)`);
    } else if (exp >= reqExp * 0.7) {
      breakdown.experience = 6;
    } else {
      breakdown.experience = 2;
    }
  } else {
    breakdown.experience = Math.min(10, Math.round((exp / 8) * 10));
  }

  // 5. Availability + Budget compatibility (10 pts)
  if (worker.availabilityStatus === 'Available') {
    breakdown.availability = 8;
    reasons.push('Available immediately');
  } else if (worker.availabilityStatus === 'Busy') {
    breakdown.availability = 3;
  } else {
    breakdown.availability = 0;
  }

  if (maxBudget > 0) {
    if (worker.expectedDailyWage <= maxBudget) {
      breakdown.availability = Math.min(10, breakdown.availability + 2);
      reasons.push(`Within budget (₹${worker.expectedDailyWage}/day)`);
    } else if (worker.expectedDailyWage <= maxBudget * 1.15) {
      breakdown.availability = Math.min(10, breakdown.availability + 1);
    }
  } else if (worker.availabilityStatus === 'Available') {
    breakdown.availability = 10;
  }

  // 6. Rating & Verification Trust (5 pts)
  const ratingScore = ((worker.averageRating || 0) / 5) * 3;
  const verifyBonus = worker.verificationStatus === 'Verified' ? 2 : worker.verificationStatus === 'Verification Pending' ? 0.5 : 0;
  breakdown.trustAndRating = Math.round((ratingScore + verifyBonus) * 10) / 10;
  if (worker.verificationStatus === 'Verified') {
    reasons.push('Platform Verified');
  }
  if ((worker.averageRating || 0) >= 4.5) {
    reasons.push(`Top rated (${worker.averageRating}★)`);
  }

  const totalScore = Math.min(
    99,
    Math.max(
      12,
      Math.round(
        breakdown.profession +
          breakdown.skills +
          breakdown.location +
          breakdown.experience +
          breakdown.availability +
          breakdown.trustAndRating
      )
    )
  );

  return {
    matchPercentage: totalScore,
    breakdown,
    distanceKm,
    reasons: reasons.slice(0, 4)
  };
}

module.exports = {
  parseRequirementPrompt,
  scoreWorkerForRequirement
};
