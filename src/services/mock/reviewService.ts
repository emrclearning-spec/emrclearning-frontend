export interface CourseReview {
  id: string;
  courseId: string;
  authorName: string;
  authorRole: 'Teacher' | 'Student' | 'Admin';
  rating: number;
  comment: string;
  createdAtLabel: string;
}

const STORAGE_KEY = 'emrc_course_reviews_v1';

const DEFAULT_REVIEWS: CourseReview[] = [
  {
    id: 'rev-1',
    courseId: 'crs-1',
    authorName: 'Dr. Kavitha Rao',
    authorRole: 'Teacher',
    rating: 5,
    comment:
      'Excellent EMRC 4-quadrant breakdown for Viksit Bharat 2047. The assessment rubric templates were immediately useful in our college.',
    createdAtLabel: 'Dec 14, 2026',
  },
  {
    id: 'rev-2',
    courseId: 'crs-1',
    authorName: 'Prof. Ramesh Babu',
    authorRole: 'Teacher',
    rating: 5,
    comment:
      'Clear, practical faculty training with crisp handouts and live workshop follow-ups.',
    createdAtLabel: 'Dec 10, 2026',
  },
  {
    id: 'rev-3',
    courseId: 'crs-skt-sem1',
    authorName: 'Arjun Sharma',
    authorRole: 'Student',
    rating: 5,
    comment:
      'Sandhulu and Shabdas are explained step-by-step in Telugu & Sanskrit. Very helpful for OU Sem-I exams!',
    createdAtLabel: 'Dec 16, 2026',
  },
  {
    id: 'rev-4',
    courseId: 'crs-skt-sem1',
    authorName: 'Sneha Reddy',
    authorRole: 'Student',
    rating: 4,
    comment:
      'The model question paper walkthrough cleared my doubts before internals.',
    createdAtLabel: 'Dec 12, 2026',
  },
  {
    id: 'rev-5',
    courseId: 'crs-skt-deeksha',
    authorName: 'Priya Menon',
    authorRole: 'Student',
    rating: 5,
    comment:
      'Prathama Deeksha spoken sessions and Bhagavad Gita shloka explanations are wonderful.',
    createdAtLabel: 'Dec 15, 2026',
  },
];

function loadAll(): CourseReview[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as CourseReview[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_REVIEWS;
}

function saveAll(reviews: CourseReview[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews));
  } catch {
    // ignore storage errors
  }
}

export const reviewService = {
  getByCourse(courseId: string): CourseReview[] {
    return loadAll().filter((r) => r.courseId === courseId);
  },

  addReview(input: Omit<CourseReview, 'id' | 'createdAtLabel'>): CourseReview {
    const all = loadAll();
    const created: CourseReview = {
      ...input,
      id: `rev-${Date.now()}`,
      createdAtLabel: new Date().toLocaleDateString('en-IN', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    };
    saveAll([created, ...all]);
    return created;
  },
};
