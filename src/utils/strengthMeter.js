/**
 * Resume Strength Meter — calculates a completeness score (0-100)
 */

export function calculateStrength(resumeData) {
  if (!resumeData) return { score: 0, tips: [], color: 'red' };

  const { personalInfo, summary, experience, education, projects, skillCategories, certifications } = resumeData;
  let score = 0;
  const tips = [];
  const earned = [];

  // ── Personal Info (30 pts) ────────────────────────────────────────
  if (personalInfo?.firstName && personalInfo?.lastName) {
    score += 5; earned.push('Name added');
  } else {
    tips.push('Add your full name');
  }

  if (personalInfo?.title) {
    score += 5; earned.push('Job title added');
  } else {
    tips.push('Add your professional title');
  }

  if (personalInfo?.email) {
    score += 5; earned.push('Email added');
  } else {
    tips.push('Add your email address');
  }

  if (personalInfo?.phone) {
    score += 3; earned.push('Phone added');
  } else {
    tips.push('Add your phone number');
  }

  if (personalInfo?.location) {
    score += 2; earned.push('Location added');
  } else {
    tips.push('Add your location');
  }

  if (personalInfo?.linkedin) {
    score += 3; earned.push('LinkedIn added');
  } else {
    tips.push('Add your LinkedIn URL');
  }

  if (personalInfo?.github) {
    score += 3; earned.push('GitHub added');
  } else {
    tips.push('Add your GitHub profile');
  }

  if (personalInfo?.photo) {
    score += 4; earned.push('Profile photo added');
  } else {
    tips.push('Upload a professional profile photo');
  }

  // ── Summary (10 pts) ──────────────────────────────────────────────
  const summaryWordCount = (summary || '').replace(/<[^>]*>/g, '').split(/\s+/).filter(Boolean).length;
  if (summaryWordCount >= 50) {
    score += 10; earned.push('Strong summary (50+ words)');
  } else if (summaryWordCount >= 20) {
    score += 5;
    tips.push('Expand your summary to 50+ words for more impact');
  } else {
    tips.push('Add a professional summary (aim for 50-100 words)');
  }

  // ── Experience (25 pts) ───────────────────────────────────────────
  const expCount = experience?.length || 0;
  if (expCount >= 3) {
    score += 25; earned.push('3+ experiences listed');
  } else if (expCount === 2) {
    score += 18; tips.push('Add one more work experience entry');
  } else if (expCount === 1) {
    score += 10; tips.push('Add more work experience entries');
  } else {
    tips.push('Add your work experience');
  }

  // Check if experiences have descriptions
  const expWithDesc = (experience || []).filter(e => e.description && e.description.length > 30);
  if (expCount > 0 && expWithDesc.length < expCount) {
    tips.push('Add detailed descriptions to all work experiences');
  }

  // ── Education (10 pts) ────────────────────────────────────────────
  if (education?.length >= 1) {
    score += 10; earned.push('Education added');
  } else {
    tips.push('Add your educational background');
  }

  // ── Projects (15 pts) ─────────────────────────────────────────────
  const projCount = projects?.length || 0;
  if (projCount >= 3) {
    score += 15; earned.push('3+ projects listed');
  } else if (projCount === 2) {
    score += 10; tips.push('Add one more project to strengthen your resume');
  } else if (projCount === 1) {
    score += 5; tips.push('Add 2 more projects to showcase your work');
  } else {
    tips.push('Add personal or professional projects');
  }

  // ── Skills (10 pts) ───────────────────────────────────────────────
  const totalSkills = (skillCategories || []).reduce((sum, c) => sum + c.skills.length, 0);
  if (totalSkills >= 8) {
    score += 10; earned.push('8+ skills listed');
  } else if (totalSkills >= 4) {
    score += 6; tips.push('Add more skills (aim for 8+)');
  } else {
    tips.push('Add your technical skills');
  }

  // ── Certifications (5 pts) ────────────────────────────────────────
  if (certifications?.length >= 1) {
    score += 5; earned.push('Certifications added');
  } else {
    tips.push('Add relevant certifications or achievements');
  }

  const finalScore = Math.min(score, 100);

  let color;
  if (finalScore < 40)       color = 'red';
  else if (finalScore < 60)  color = 'orange';
  else if (finalScore < 80)  color = 'yellow';
  else                       color = 'green';

  return {
    score: finalScore,
    tips: tips.slice(0, 5),
    earned,
    color,
  };
}

export function getStrengthLabel(score) {
  if (score < 30)  return 'Needs Work';
  if (score < 50)  return 'Getting Started';
  if (score < 70)  return 'Good Progress';
  if (score < 85)  return 'Almost There';
  return 'Professional';
}
