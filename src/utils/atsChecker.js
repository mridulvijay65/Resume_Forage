/**
 * ATS Score Calculator
 * Compares resume text against a job description using keyword matching.
 */

// Common stop words to filter out
const STOP_WORDS = new Set([
  'a','an','the','and','or','but','in','on','at','to','for','of','with',
  'by','from','up','about','into','through','during','is','are','was','were',
  'be','been','being','have','has','had','do','does','did','will','would',
  'could','should','may','might','shall','can','need','dare','ought','used',
  'i','you','he','she','it','we','they','me','him','her','us','them',
  'my','your','his','its','our','their','this','that','these','those',
  'what','which','who','whom','when','where','why','how','all','each',
  'both','few','more','most','other','some','such','no','not','only',
  'same','so','than','too','very','just','any','as','if','then','because',
  'while','although','however','therefore','also','well','get','make',
  'work','use','using','used','like','look','go','going','come','know',
  'take','see','need','needs','based','strong','good','great','excellent',
  'experience','years','year','required','preferred','ability','skills',
  'including','following','related','key','must','please','apply',
]);

/**
 * Extract meaningful keywords from text.
 */
export function extractKeywords(text) {
  if (!text) return [];

  // Normalize text
  const normalized = text
    .toLowerCase()
    .replace(/[^a-z0-9\s\+\#\.]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const words = normalized.split(' ');

  const keywords = [];
  for (let i = 0; i < words.length; i++) {
    const word = words[i].trim();
    if (!word || word.length < 2) continue;

    // Multi-word tech terms (bigrams)
    if (i < words.length - 1) {
      const bigram = `${word} ${words[i + 1]}`;
      if (isTechTerm(bigram)) {
        keywords.push(bigram);
      }
    }

    // Single keywords that aren't stop words
    if (!STOP_WORDS.has(word) && word.length >= 2) {
      keywords.push(word);
    }
  }

  // Deduplicate
  return [...new Set(keywords)];
}

const TECH_BIGRAMS = new Set([
  'machine learning', 'deep learning', 'natural language', 'computer vision',
  'data science', 'data analysis', 'data engineering', 'software engineering',
  'full stack', 'full-stack', 'front end', 'back end', 'ci/cd', 'ci cd',
  'unit testing', 'test driven', 'agile methodology', 'object oriented',
  'rest api', 'restful api', 'graphql api', 'web services', 'cloud computing',
  'version control', 'source control', 'project management', 'product management',
]);

function isTechTerm(bigram) {
  return TECH_BIGRAMS.has(bigram);
}

// High-value tech keywords that are worth more in matching
const HIGH_VALUE_TERMS = new Set([
  'react', 'angular', 'vue', 'node', 'python', 'java', 'typescript',
  'javascript', 'golang', 'rust', 'kubernetes', 'docker', 'aws', 'azure',
  'gcp', 'mongodb', 'postgresql', 'mysql', 'redis', 'graphql', 'rest',
  'microservices', 'agile', 'scrum', 'git', 'ci/cd', 'tensorflow', 'pytorch',
  'sql', 'nosql', 'linux', 'bash', 'terraform', 'ansible', 'jenkins',
  'figma', 'sketch', 'tailwind', 'sass', 'webpack', 'vite', 'nextjs',
  'express', 'django', 'flask', 'spring', 'rails', 'swift', 'kotlin',
  'flutter', 'react native', 'android', 'ios', 'selenium', 'cypress',
]);

/**
 * Get the full text content of a resume.
 */
export function resumeToText(resumeData) {
  const { personalInfo, summary, experience, education, projects, skillCategories, certifications, customSections } = resumeData;

  const parts = [
    personalInfo?.title || '',
    summary || '',
    ...(experience || []).map(e => `${e.role} ${e.company} ${e.description} ${(e.bullets || []).join(' ')}`),
    ...(education || []).map(e => `${e.degree} ${e.institution}`),
    ...(projects || []).map(p => `${p.title} ${p.description} ${(p.techStack || []).join(' ')} ${(p.bullets || []).join(' ')}`),
    ...(skillCategories || []).flatMap(c => c.skills.map(s => s.name)),
    ...(certifications || []).map(c => `${c.title} ${c.issuer}`),
    ...(customSections || []).flatMap(s => s.items.map(i => `${i.title} ${i.description}`)),
  ];

  return parts.join(' ');
}

/**
 * Calculate ATS match score.
 * @param {string} resumeText - full resume text
 * @param {string} jobDescription - job description text
 * @returns {{ score: number, matched: string[], missing: string[], suggestions: string[] }}
 */
export function calculateATSScore(resumeText, jobDescription) {
  if (!jobDescription?.trim()) return null;

  const resumeKeywords = new Set(extractKeywords(resumeText));
  const jobKeywords = extractKeywords(jobDescription);

  // Deduplicate job keywords and filter to meaningful ones
  const uniqueJobKeywords = [...new Set(jobKeywords)].filter(k => k.length >= 2);

  const matched = [];
  const missing = [];

  for (const keyword of uniqueJobKeywords) {
    const found = resumeKeywords.has(keyword) ||
      [...resumeKeywords].some(rk => rk.includes(keyword) || keyword.includes(rk));

    if (found) {
      matched.push(keyword);
    } else if (!STOP_WORDS.has(keyword)) {
      missing.push(keyword);
    }
  }

  // Weight high-value terms more heavily
  let weightedMatched = 0;
  let weightedTotal = 0;

  for (const keyword of uniqueJobKeywords) {
    const isHigh = HIGH_VALUE_TERMS.has(keyword.toLowerCase());
    const weight = isHigh ? 2 : 1;
    weightedTotal += weight;

    const inMatched = matched.includes(keyword);
    if (inMatched) weightedMatched += weight;
  }

  const score = weightedTotal > 0
    ? Math.round((weightedMatched / weightedTotal) * 100)
    : 0;

  // Generate suggestions
  const suggestions = generateSuggestions(missing, resumeText);

  return {
    score: Math.min(score, 100),
    matched: matched.slice(0, 30),
    missing: missing.slice(0, 20),
    suggestions,
  };
}

function generateSuggestions(missingKeywords, resumeText) {
  const suggestions = [];
  const techSkills = missingKeywords.filter(k => HIGH_VALUE_TERMS.has(k.toLowerCase()));

  if (techSkills.length > 0) {
    suggestions.push(`Add these key technical skills: ${techSkills.slice(0, 4).join(', ')}`);
  }

  if (missingKeywords.some(k => ['agile', 'scrum', 'kanban', 'sprint'].includes(k.toLowerCase()))) {
    suggestions.push('Mention your experience with Agile/Scrum methodologies');
  }

  if (missingKeywords.some(k => ['leadership', 'team', 'manage', 'mentor'].includes(k.toLowerCase()))) {
    suggestions.push('Highlight leadership and team collaboration experience');
  }

  if (!resumeText.match(/\d+%|\d+x|increased|decreased|improved|reduced|grew/i)) {
    suggestions.push('Add quantified achievements (e.g., "Improved performance by 40%")');
  }

  const remaining = missingKeywords.filter(k =>
    !techSkills.includes(k) && k.length > 3
  ).slice(0, 3);

  if (remaining.length > 0) {
    suggestions.push(`Include these keywords in your summary or descriptions: ${remaining.join(', ')}`);
  }

  return suggestions.slice(0, 5);
}
