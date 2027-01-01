import {
  AccessFormat,
  CourseQuestion,
  Enrollment,
  ReflectionNote,
} from '../../types';
import { httpClient } from './httpClient';
import { apiPaymentService } from './paymentService';

interface BackendEnrollmentDto {
  id: string;
  teacherId: string;
  courseId: string;
  format: string;
  completedLessonIds: string[];
  offlineDownloadedLessonIds: string[];
  isOfflinePackageDownloaded: boolean;
  bookmarkedLessonIds: string[];
  lessonPositionSeconds?: Record<string, number>;
  lastLessonId?: string;
  progressPercent: number;
  enrolledAtUtc: string;
  completedAtUtc?: string;
  certificateCode?: string;
}

interface BackendReflectionNoteDto {
  id: string;
  courseId: string;
  lessonId: string;
  teacherId: string;
  timestampLabel: string;
  content: string;
  createdAtUtc: string;
}

interface BackendQuestionDto {
  id: string;
  courseId: string;
  lessonId: string;
  authorName: string;
  authorRoleLabel: string;
  question: string;
  answer?: string;
  answeredBy?: string;
  createdAtLabel: string;
}

function mapEnrollment(raw: BackendEnrollmentDto): Enrollment {
  const fmt = raw.format?.toLowerCase();
  const format: AccessFormat = fmt === 'offline' ? 'offline' : fmt === 'live' ? 'live' : 'online';
  return {
    id: raw.id,
    teacherId: raw.teacherId,
    courseId: raw.courseId,
    format,
    completedLessonIds: raw.completedLessonIds ?? [],
    offlineDownloadedLessonIds: raw.offlineDownloadedLessonIds ?? [],
    isOfflinePackageDownloaded: Boolean(raw.isOfflinePackageDownloaded),
    bookmarkedLessonIds: raw.bookmarkedLessonIds ?? [],
    lessonPositionSeconds: raw.lessonPositionSeconds ?? {},
    lastLessonId: raw.lastLessonId ?? '',
    progressPercent: Number(raw.progressPercent) || 0,
    enrolledAt: raw.enrolledAtUtc ? raw.enrolledAtUtc.slice(0, 10) : new Date().toISOString().slice(0, 10),
    completedAt: raw.completedAtUtc ? raw.completedAtUtc.slice(0, 10) : undefined,
    certificateCode: raw.certificateCode,
  };
}

export const apiEnrollmentService = {
  async getByTeacher(_teacherId: string): Promise<Enrollment[]> {
    const { data } = await httpClient.get<BackendEnrollmentDto[]>('/learning/enrollments');
    return data.map(mapEnrollment);
  },

  async getEnrollment(teacherId: string, courseId: string): Promise<Enrollment | undefined> {
    const all = await apiEnrollmentService.getByTeacher(teacherId);
    return all.find((e) => e.courseId === courseId);
  },

  async enrollOrUpgrade(
    teacherId: string,
    courseId: string,
    format: AccessFormat
  ): Promise<Enrollment> {
    await apiPaymentService.createPurchase({
      teacherId,
      teacherName: 'Learner',
      teacherRoleLabel: 'Learner',
      courseId,
      courseTitle: '',
      format,
      amount: 0,
    });
    const updated = await apiEnrollmentService.getEnrollment(teacherId, courseId);
    if (!updated) {
      throw new Error('Enrollment could not be created.');
    }
    return updated;
  },

  async toggleLessonComplete(
    _teacherId: string,
    courseId: string,
    lessonId: string
  ): Promise<Enrollment> {
    const { data } = await httpClient.post<BackendEnrollmentDto>(
      `/learning/courses/${courseId}/lessons/${lessonId}/complete`
    );
    return mapEnrollment(data);
  },

  async toggleLessonOffline(
    _teacherId: string,
    courseId: string,
    lessonId: string
  ): Promise<Enrollment> {
    const { data } = await httpClient.post<BackendEnrollmentDto>(
      `/learning/courses/${courseId}/lessons/${lessonId}/offline`
    );
    return mapEnrollment(data);
  },

  async togglePackageOffline(teacherId: string, courseId: string): Promise<Enrollment> {
    const existing = await apiEnrollmentService.getEnrollment(teacherId, courseId);
    if (!existing) throw new Error('Enrollment not found.');
    const firstLessonId = existing.lastLessonId || 'pack';
    const { data } = await httpClient.post<BackendEnrollmentDto>(
      `/learning/courses/${courseId}/lessons/${firstLessonId}/offline`
    );
    return mapEnrollment(data);
  },

  async toggleBookmark(
    _teacherId: string,
    courseId: string,
    lessonId: string
  ): Promise<Enrollment> {
    const { data } = await httpClient.post<BackendEnrollmentDto>(
      `/learning/courses/${courseId}/lessons/${lessonId}/bookmark`
    );
    return mapEnrollment(data);
  },

  async saveLessonPosition(
    courseId: string,
    lessonId: string,
    positionSeconds: number
  ): Promise<Enrollment> {
    const { data } = await httpClient.post<BackendEnrollmentDto>(
      `/learning/courses/${courseId}/lessons/${lessonId}/position`,
      { positionSeconds: Math.max(0, Math.floor(positionSeconds)) }
    );
    return mapEnrollment(data);
  },

  async getNotes(courseId: string, _teacherId: string): Promise<ReflectionNote[]> {
    const { data } = await httpClient.get<BackendReflectionNoteDto[]>(
      `/learning/courses/${courseId}/notes`
    );
    return data.map((n) => ({
      id: n.id,
      courseId: n.courseId,
      lessonId: n.lessonId,
      teacherId: n.teacherId,
      timestampLabel: n.timestampLabel,
      content: n.content,
      createdAt: n.createdAtUtc,
    }));
  },

  async addNote(note: Omit<ReflectionNote, 'id' | 'createdAt'>): Promise<ReflectionNote> {
    const { data } = await httpClient.post<BackendReflectionNoteDto>(
      `/learning/courses/${note.courseId}/notes`,
      {
        lessonId: note.lessonId,
        timestampLabel: note.timestampLabel,
        content: note.content,
      }
    );
    return {
      id: data.id,
      courseId: data.courseId,
      lessonId: data.lessonId,
      teacherId: data.teacherId,
      timestampLabel: data.timestampLabel,
      content: data.content,
      createdAt: data.createdAtUtc,
    };
  },

  async getQuestions(courseId: string): Promise<CourseQuestion[]> {
    const { data } = await httpClient.get<BackendQuestionDto[]>(
      `/learning/courses/${courseId}/questions`
    );
    return data;
  },

  async getAllQuestions(): Promise<CourseQuestion[]> {
    const { data } = await httpClient.get<BackendQuestionDto[]>('/learning/questions');
    return data;
  },

  async addQuestion(q: Omit<CourseQuestion, 'id' | 'createdAtLabel'>): Promise<CourseQuestion> {
    const { data } = await httpClient.post<BackendQuestionDto>(
      `/learning/courses/${q.courseId}/questions`,
      {
        lessonId: q.lessonId,
        questionText: q.question,
      }
    );
    return data;
  },

  async answerQuestion(
    questionId: string,
    answer: string,
    _answeredBy: string
  ): Promise<CourseQuestion> {
    const { data } = await httpClient.patch<BackendQuestionDto>(
      `/learning/questions/${questionId}/answer`,
      { answerText: answer }
    );
    return data;
  },
};
