import { Course } from '../types';

/**
 * Ranks other published courses by relevance to `target` based on
 * target audience role, category, subcategory, level, and popularity.
 */
export function getRelatedCourses(target: Course, allCourses: Course[], limit = 3): Course[] {
  const targetRole = target.targetAudienceRole || 'teacher';

  return allCourses
    .filter((c) => c.id !== target.id && c.status === 'published')
    .map((candidate) => {
      const candidateRole = candidate.targetAudienceRole || 'teacher';
      let score = 0;

      if (candidateRole === targetRole || candidateRole === 'both' || targetRole === 'both') {
        score += 100;
      }
      if (candidate.categoryId === target.categoryId) {
        score += 40;
      }
      if (candidate.subcategory === target.subcategory) {
        score += 20;
      }
      if (candidate.trainerName === target.trainerName) {
        score += 10;
      }
      score += candidate.rating * 2;

      return { candidate, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((entry) => entry.candidate);
}
