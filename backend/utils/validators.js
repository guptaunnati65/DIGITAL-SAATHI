const parseSkills = (skillsInput) => {
  if (Array.isArray(skillsInput)) {
    return skillsInput
      .map((s) => String(s).trim())
      .filter(Boolean)
      .slice(0, 20);
  }
  if (typeof skillsInput === 'string') {
    return skillsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 20);
  }
  return [];
};

const buildPagination = (query) => {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(query.limit, 10) || 10));
  const skip = (page - 1) * limit;
  return { page, limit, skip };
};

const escapeRegex = (text = '') => String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

module.exports = { parseSkills, buildPagination, escapeRegex };
