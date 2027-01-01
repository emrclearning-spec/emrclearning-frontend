import { Course, CourseAudienceRole, CourseStatus } from '../../types';
import { httpClient } from './httpClient';

interface BackendCourseDto {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  categoryId: string;
  categoryName: string;
  subcategory: string;
  trainerName: string;
  trainerTitle: string;
  trainerBio: string;
  trainerAvatar: string;
  trainerTrainedCount: number;
  thumbnail: string;
  promoVideoName: string;
  youtubePlaylistId?: string;
  youtubePlaylistUrl?: string;
  durationLabel: string;
  rating: number;
  reviewCount: number;
  enrolledCount: number;
  gradeLevel: string;
  language: string;
  difficulty: string;
  pdHours: number;
  status: string;
  targetAudienceRole: string;
  tags: string[];
  badgeLabel: string;
  badgeTone: string;
  pricing: {
    online: number;
    offline: number;
    live: number;
    basePrice: number;
    couponCode?: string;
  };
  learningObjectives: string[];
  targetAudience: string[];
  modules: {
    id: string;
    title: string;
    lessons: {
      id: string;
      title: string;
      type: string;
      duration: string;
      durationMinutes: number;
      isFreePreview: boolean;
      fileSize?: string;
      summary?: string;
      youtubeVideoId?: string;
      videoBlobUrl?: string;
      pdfBlobUrl?: string;
      quizUrl?: string;
      passingScorePercent?: number;
      quizQuestions?: {
        id: string;
        prompt: string;
        options: string[];
        correctOptionIndex: number;
        explanation?: string;
      }[];
    }[];
  }[];
  materials: {
    id: string;
    title: string;
    fileType: string;
    size: string;
    description: string;
  }[];
  updatedAtUtc: string;
}

function mapCourse(raw: BackendCourseDto): Course {
  const statusLower = raw.status?.toLowerCase();
  const status: CourseStatus =
    statusLower === 'published'
      ? 'published'
      : statusLower === 'pending'
      ? 'pending'
      : statusLower === 'archived'
      ? 'archived'
      : 'draft';

  const audienceLower = raw.targetAudienceRole?.toLowerCase();
  const targetAudienceRole: CourseAudienceRole =
    audienceLower === 'student' ? 'student' : audienceLower === 'both' ? 'both' : 'teacher';

  return {
    id: raw.id,
    title: raw.title,
    subtitle: raw.subtitle,
    description: raw.description,
    categoryId: raw.categoryId,
    categoryName: raw.categoryName,
    subcategory: raw.subcategory,
    trainerName: raw.trainerName,
    trainerTitle: raw.trainerTitle,
    trainerBio: raw.trainerBio,
    trainerAvatar: raw.trainerAvatar,
    trainerTrainedCount: Number(raw.trainerTrainedCount) || 0,
    thumbnail: raw.thumbnail,
    promoVideoName: raw.promoVideoName,
    youtubePlaylistId: raw.youtubePlaylistId,
    youtubePlaylistUrl: raw.youtubePlaylistUrl,
    durationLabel: raw.durationLabel,
    rating: Number(raw.rating) || 4.8,
    reviewCount: Number(raw.reviewCount) || 0,
    enrolledCount: Number(raw.enrolledCount) || 0,
    gradeLevel: raw.gradeLevel,
    language: raw.language,
    difficulty:
      raw.difficulty === 'Beginner' || raw.difficulty === 'Advanced' ? raw.difficulty : 'Intermediate',
    pdHours: Number(raw.pdHours) || 0,
    status,
    targetAudienceRole,
    tags: (raw.tags ?? []).filter((t): t is 'featured' | 'popular' | 'trending' =>
      t === 'featured' || t === 'popular' || t === 'trending'
    ),
    badgeLabel: raw.badgeLabel || 'Online · Offline',
    badgeTone: raw.badgeTone === 'secondary' || raw.badgeTone === 'success' ? raw.badgeTone : 'primary',
    pricing: {
      online: Number(raw.pricing?.online) || 0,
      offline: Number(raw.pricing?.offline) || 0,
      live: Number(raw.pricing?.live) || 0,
      basePrice: Number(raw.pricing?.basePrice) || 0,
      couponCode: raw.pricing?.couponCode,
    },
    learningObjectives: raw.learningObjectives ?? [],
    targetAudience: raw.targetAudience ?? [],
    modules: (raw.modules ?? []).map((m) => ({
      id: m.id,
      title: m.title,
      lessons: (m.lessons ?? []).map((l) => ({
        id: l.id,
        title: l.title,
        type: l.type?.toLowerCase() === 'pdf' ? 'pdf' : l.type?.toLowerCase() === 'quiz' ? 'quiz' : 'video',
        duration: l.duration,
        durationMinutes: Number(l.durationMinutes) || 15,
        isFreePreview: l.isFreePreview,
        fileSize: l.fileSize,
        summary: l.summary,
        youtubeVideoId: l.youtubeVideoId,
        uploadedVideoUrl: l.videoBlobUrl,
        pdfUrl: l.pdfBlobUrl,
        quizUrl: l.quizUrl,
        passingScorePercent: l.passingScorePercent,
        quizQuestions: l.quizQuestions,
      })),
    })),
    materials: (raw.materials ?? []).map((mat) => ({
      id: mat.id,
      title: mat.title,
      fileType:
        mat.fileType === 'DOCX' || mat.fileType === 'PPTX' || mat.fileType === 'ZIP'
          ? mat.fileType
          : 'PDF',
      size: mat.size,
      description: mat.description,
    })),
    updatedAt: raw.updatedAtUtc ? raw.updatedAtUtc.slice(0, 10) : new Date().toISOString().slice(0, 10),
  };
}

function toUpsertPayload(input: Partial<Course>) {
  const statusMap: Record<CourseStatus, string> = {
    published: 'Published',
    pending: 'Pending',
    draft: 'Draft',
    archived: 'Archived',
  };
  const audienceMap: Record<CourseAudienceRole, string> = {
    teacher: 'Teacher',
    student: 'Student',
    both: 'Both',
  };
  return {
    title: input.title ?? '',
    subtitle: input.subtitle ?? '',
    description: input.description ?? '',
    categoryId: input.categoryId ?? '',
    subcategory: input.subcategory ?? '',
    trainerName: input.trainerName ?? '',
    trainerTitle: input.trainerTitle ?? '',
    trainerBio: input.trainerBio ?? '',
    thumbnailUrl: input.thumbnail ?? '',
    promoVideoName: input.promoVideoName ?? '',
    youtubePlaylistId: input.youtubePlaylistId,
    youtubePlaylistUrl: input.youtubePlaylistUrl,
    gradeLevel: input.gradeLevel ?? '',
    language: input.language ?? 'English',
    difficulty: input.difficulty ?? 'Intermediate',
    pdHours: input.pdHours ?? 4,
    status: statusMap[input.status ?? 'draft'],
    targetAudienceRole: audienceMap[input.targetAudienceRole ?? 'teacher'],
    tags: input.tags ?? [],
    pricing: input.pricing ?? { online: 999, offline: 1799, live: 2999, basePrice: 1999 },
    learningObjectives: input.learningObjectives ?? [],
    targetAudience: input.targetAudience ?? [],
    modules: (input.modules ?? []).map((m) => ({
      id: m.id,
      title: m.title,
      lessons: m.lessons.map((l) => ({
        id: l.id,
        title: l.title,
        type: l.type === 'pdf' ? 'Pdf' : l.type === 'quiz' ? 'Quiz' : 'Video',
        duration: l.duration,
        durationMinutes: l.durationMinutes,
        isFreePreview: Boolean(l.isFreePreview),
        fileSize: l.fileSize,
        summary: l.summary,
        youtubeVideoId: l.youtubeVideoId,
        videoBlobUrl: l.uploadedVideoUrl,
        pdfBlobUrl: l.pdfUrl,
        quizUrl: l.quizUrl,
        passingScorePercent: l.passingScorePercent,
        quizQuestions: l.quizQuestions,
      })),
    })),
    materials: (input.materials ?? []).map((mat) => ({
      id: mat.id,
      title: mat.title,
      fileType: mat.fileType,
      size: mat.size,
      description: mat.description,
    })),
    'course-videos': (input.modules ?? []).flatMap((m) =>
      m.lessons
        .filter((l) => l.type === 'video' && (l.uploadedVideoUrl || l.youtubeVideoId))
        .map((l) => ({
          lessonId: l.id,
          moduleId: m.id,
          title: l.title,
          duration: l.duration,
          fileSize: l.fileSize,
          youtubeVideoId: l.youtubeVideoId,
          videoUrl: l.uploadedVideoUrl,
        }))
    ),
    'course-materials': [
      ...(input.modules ?? []).flatMap((m) =>
        m.lessons
          .filter((l) => l.type === 'pdf' && l.pdfUrl)
          .map((l) => ({
            lessonId: l.id,
            moduleId: m.id,
            title: l.title,
            fileType: 'PDF',
            fileSize: l.fileSize,
            pdfUrl: l.pdfUrl,
          }))
      ),
      ...(input.materials ?? []).map((mat) => ({
        id: mat.id,
        title: mat.title,
        fileType: mat.fileType,
        size: mat.size,
        description: mat.description,
      })),
    ],
  };
}

export const apiCourseService = {
  async getAll(): Promise<Course[]> {
    const { data } = await httpClient.get<BackendCourseDto[]>('/courses', {
      params: { includeAll: true },
    });
    return data.map(mapCourse);
  },

  async getPublished(audience?: 'teacher' | 'student'): Promise<Course[]> {
    const { data } = await httpClient.get<BackendCourseDto[]>('/courses', {
      params: audience ? { audience: audience === 'student' ? 'Student' : 'Teacher' } : undefined,
    });
    return data.map(mapCourse);
  },

  async getById(id: string): Promise<Course | undefined> {
    try {
      const { data } = await httpClient.get<BackendCourseDto>(`/courses/${id}`);
      return mapCourse(data);
    } catch {
      return undefined;
    }
  },

  async create(
    input: Omit<Course, 'id' | 'updatedAt' | 'rating' | 'reviewCount' | 'enrolledCount'>
  ): Promise<Course> {
    const { data } = await httpClient.post<BackendCourseDto>('/courses', toUpsertPayload(input));
    return mapCourse(data);
  },

  async update(id: string, patch: Partial<Course>): Promise<Course> {
    const existing = await apiCourseService.getById(id);
    const merged = { ...(existing ?? {}), ...patch };
    const { data } = await httpClient.put<BackendCourseDto>(`/courses/${id}`, toUpsertPayload(merged));
    return mapCourse(data);
  },

  async updateStatus(id: string, status: CourseStatus): Promise<Course> {
    const statusMap: Record<CourseStatus, string> = {
      published: 'Published',
      pending: 'Pending',
      draft: 'Draft',
      archived: 'Archived',
    };
    const { data } = await httpClient.patch<BackendCourseDto>(`/courses/${id}/status`, {
      status: statusMap[status],
    });
    return mapCourse(data);
  },

  async remove(id: string): Promise<void> {
    await httpClient.delete(`/courses/${id}`);
  },
};
