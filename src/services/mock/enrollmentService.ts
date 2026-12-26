import { INITIAL_COURSES, INITIAL_ENROLLMENTS, INITIAL_NOTES, INITIAL_QUESTIONS } from '../../data/mockData';
import { AccessFormat, Course, CourseQuestion, Enrollment, ReflectionNote } from '../../types';
import { readStorage, STORAGE_KEYS, writeStorage } from '../../utils/storage';

export const mockEnrollmentService = {
  async getByTeacher(teacherId: string): Promise<Enrollment[]> {
    const all = readStorage<Enrollment[]>(STORAGE_KEYS.ENROLLMENTS, INITIAL_ENROLLMENTS);
    return all.filter((e) => e.teacherId === teacherId);
  },

  async getEnrollment(teacherId: string, courseId: string): Promise<Enrollment | undefined> {
    const all = readStorage<Enrollment[]>(STORAGE_KEYS.ENROLLMENTS, INITIAL_ENROLLMENTS);
    return all.find((e) => e.teacherId === teacherId && e.courseId === courseId);
  },

  async enrollOrUpgrade(teacherId: string, courseId: string, format: AccessFormat): Promise<Enrollment> {
    const all = readStorage<Enrollment[]>(STORAGE_KEYS.ENROLLMENTS, INITIAL_ENROLLMENTS);
    const courses = readStorage<Course[]>(STORAGE_KEYS.COURSES, INITIAL_COURSES);
    const course = courses.find((c) => c.id === courseId);
    const firstLessonId = course?.modules[0]?.lessons[0]?.id || 'les-1';

    const existing = all.find((e) => e.teacherId === teacherId && e.courseId === courseId);
    if (existing) {
      const rank: Record<AccessFormat, number> = { online: 1, offline: 2, live: 3 };
      const nextFormat = rank[format] > rank[existing.format] ? format : existing.format;
      const updated: Enrollment = {
        ...existing,
        format: nextFormat,
      };
      writeStorage(
        STORAGE_KEYS.ENROLLMENTS,
        all.map((e) => (e.id === existing.id ? updated : e))
      );
      return updated;
    }

    const created: Enrollment = {
      id: `enr-${Date.now()}`,
      teacherId,
      courseId,
      format,
      completedLessonIds: [],
      offlineDownloadedLessonIds: format === 'offline' ? [firstLessonId] : [],
      isOfflinePackageDownloaded: format === 'offline',
      bookmarkedLessonIds: [],
      lastLessonId: firstLessonId,
      progressPercent: 0,
      enrolledAt: new Date().toISOString().slice(0, 10),
    };

    writeStorage(STORAGE_KEYS.ENROLLMENTS, [created, ...all]);
    return created;
  },

  async toggleLessonComplete(teacherId: string, courseId: string, lessonId: string): Promise<Enrollment> {
    const all = readStorage<Enrollment[]>(STORAGE_KEYS.ENROLLMENTS, INITIAL_ENROLLMENTS);
    const courses = readStorage<Course[]>(STORAGE_KEYS.COURSES, INITIAL_COURSES);
    const course = courses.find((c) => c.id === courseId);
    const totalLessons = course?.modules.reduce((acc, m) => acc + m.lessons.length, 0) || 1;

    let target = all.find((e) => e.teacherId === teacherId && e.courseId === courseId);
    if (!target) {
      target = await this.enrollOrUpgrade(teacherId, courseId, 'online');
    }

    const exists = target.completedLessonIds.includes(lessonId);
    const nextCompleted = exists
      ? target.completedLessonIds.filter((id) => id !== lessonId)
      : [...target.completedLessonIds, lessonId];

    const progressPercent = Math.min(100, Math.round((nextCompleted.length / totalLessons) * 100));
    const isNowComplete = progressPercent === 100;

    const updated: Enrollment = {
      ...target,
      completedLessonIds: nextCompleted,
      lastLessonId: lessonId,
      progressPercent,
      completedAt: isNowComplete ? target.completedAt || new Date().toISOString().slice(0, 10) : undefined,
      certificateCode: isNowComplete
        ? target.certificateCode || `PD-2026-${Math.floor(1000 + Math.random() * 9000)}`
        : target.certificateCode,
    };

    const currentAll = readStorage<Enrollment[]>(STORAGE_KEYS.ENROLLMENTS, INITIAL_ENROLLMENTS);
    writeStorage(
      STORAGE_KEYS.ENROLLMENTS,
      currentAll.map((e) => (e.id === updated.id ? updated : e))
    );
    return updated;
  },

  async toggleLessonOffline(teacherId: string, courseId: string, lessonId: string): Promise<Enrollment> {
    const all = readStorage<Enrollment[]>(STORAGE_KEYS.ENROLLMENTS, INITIAL_ENROLLMENTS);
    let target = all.find((e) => e.teacherId === teacherId && e.courseId === courseId);
    if (!target) {
      target = await this.enrollOrUpgrade(teacherId, courseId, 'offline');
    }

    const has = target.offlineDownloadedLessonIds.includes(lessonId);
    const nextDownloads = has
      ? target.offlineDownloadedLessonIds.filter((id) => id !== lessonId)
      : [...target.offlineDownloadedLessonIds, lessonId];

    const updated: Enrollment = {
      ...target,
      offlineDownloadedLessonIds: nextDownloads,
      isOfflinePackageDownloaded: nextDownloads.length > 0,
    };

    const currentAll = readStorage<Enrollment[]>(STORAGE_KEYS.ENROLLMENTS, INITIAL_ENROLLMENTS);
    writeStorage(
      STORAGE_KEYS.ENROLLMENTS,
      currentAll.map((e) => (e.id === updated.id ? updated : e))
    );
    return updated;
  },

  async togglePackageOffline(teacherId: string, courseId: string): Promise<Enrollment> {
    const all = readStorage<Enrollment[]>(STORAGE_KEYS.ENROLLMENTS, INITIAL_ENROLLMENTS);
    const courses = readStorage<Course[]>(STORAGE_KEYS.COURSES, INITIAL_COURSES);
    const course = courses.find((c) => c.id === courseId);
    const allLessonIds = course?.modules.flatMap((m) => m.lessons.map((l) => l.id)) || [];

    const target = all.find((e) => e.teacherId === teacherId && e.courseId === courseId);
    if (!target) throw new Error('Enrollment not found');

    const nextState = !target.isOfflinePackageDownloaded;
    const updated: Enrollment = {
      ...target,
      isOfflinePackageDownloaded: nextState,
      offlineDownloadedLessonIds: nextState ? allLessonIds : [],
    };

    writeStorage(
      STORAGE_KEYS.ENROLLMENTS,
      all.map((e) => (e.id === updated.id ? updated : e))
    );
    return updated;
  },

  async toggleBookmark(teacherId: string, courseId: string, lessonId: string): Promise<Enrollment> {
    const all = readStorage<Enrollment[]>(STORAGE_KEYS.ENROLLMENTS, INITIAL_ENROLLMENTS);
    let target = all.find((e) => e.teacherId === teacherId && e.courseId === courseId);
    if (!target) {
      target = await this.enrollOrUpgrade(teacherId, courseId, 'online');
    }

    const has = target.bookmarkedLessonIds.includes(lessonId);
    const nextBookmarks = has
      ? target.bookmarkedLessonIds.filter((id) => id !== lessonId)
      : [...target.bookmarkedLessonIds, lessonId];

    const updated: Enrollment = {
      ...target,
      bookmarkedLessonIds: nextBookmarks,
    };

    const currentAll = readStorage<Enrollment[]>(STORAGE_KEYS.ENROLLMENTS, INITIAL_ENROLLMENTS);
    writeStorage(
      STORAGE_KEYS.ENROLLMENTS,
      currentAll.map((e) => (e.id === updated.id ? updated : e))
    );
    return updated;
  },

  async getNotes(courseId: string, teacherId: string): Promise<ReflectionNote[]> {
    const all = readStorage<ReflectionNote[]>(STORAGE_KEYS.NOTES, INITIAL_NOTES);
    return all.filter((n) => n.courseId === courseId && n.teacherId === teacherId);
  },

  async addNote(note: Omit<ReflectionNote, 'id' | 'createdAt'>): Promise<ReflectionNote> {
    const all = readStorage<ReflectionNote[]>(STORAGE_KEYS.NOTES, INITIAL_NOTES);
    const created: ReflectionNote = {
      ...note,
      id: `note-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    writeStorage(STORAGE_KEYS.NOTES, [created, ...all]);
    return created;
  },

  async getQuestions(courseId: string): Promise<CourseQuestion[]> {
    const all = readStorage<CourseQuestion[]>(STORAGE_KEYS.QUESTIONS, INITIAL_QUESTIONS);
    return all.filter((q) => q.courseId === courseId);
  },

  async getAllQuestions(): Promise<CourseQuestion[]> {
    return readStorage<CourseQuestion[]>(STORAGE_KEYS.QUESTIONS, INITIAL_QUESTIONS);
  },

  async addQuestion(q: Omit<CourseQuestion, 'id' | 'createdAtLabel'>): Promise<CourseQuestion> {
    const all = readStorage<CourseQuestion[]>(STORAGE_KEYS.QUESTIONS, INITIAL_QUESTIONS);
    const created: CourseQuestion = {
      ...q,
      id: `qa-${Date.now()}`,
      createdAtLabel: 'Just now',
    };
    writeStorage(STORAGE_KEYS.QUESTIONS, [created, ...all]);
    return created;
  },

  async answerQuestion(
    questionId: string,
    answer: string,
    answeredBy: string
  ): Promise<CourseQuestion> {
    const all = readStorage<CourseQuestion[]>(STORAGE_KEYS.QUESTIONS, INITIAL_QUESTIONS);
    let updated: CourseQuestion | null = null;
    const next = all.map((q) => {
      if (q.id === questionId) {
        updated = { ...q, answer: answer.trim(), answeredBy };
        return updated;
      }
      return q;
    });
    writeStorage(STORAGE_KEYS.QUESTIONS, next);
    if (!updated) throw new Error('Question not found');
    return updated;
  },
};
