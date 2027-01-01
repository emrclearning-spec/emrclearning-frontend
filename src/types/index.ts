export type UserRole = 'teacher' | 'student' | 'admin' | 'teacher_admin';

export type CourseAudienceRole = 'teacher' | 'student' | 'both';

export type UserStatus = 'active' | 'blocked';

export type AccessFormat = 'online' | 'offline' | 'live';

export type CourseStatus = 'published' | 'pending' | 'draft' | 'archived';

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  role: UserRole;
  school: string;
  subject: string;
  avatar?: string;
  initials: string;
  bio: string;
  status: UserStatus;
  joinedAt: string;
  pdHoursTarget: number;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  icon: string;
  colorVariant: 'primary' | 'secondary' | 'tertiary';
  videoCount: number;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctOptionIndex: number;
  explanation?: string;
}

export interface CourseLesson {
  id: string;
  title: string;
  type: 'video' | 'pdf' | 'quiz';
  duration: string;
  durationMinutes: number;
  isFreePreview?: boolean;
  fileSize?: string;
  summary?: string;
  youtubeVideoId?: string;
  uploadedVideoUrl?: string;
  uploadedFileName?: string;
  pdfUrl?: string;
  quizUrl?: string;
  quizQuestions?: QuizQuestion[];
  passingScorePercent?: number;
}

export interface CourseModule {
  id: string;
  title: string;
  lessons: CourseLesson[];
}

export interface CourseMaterial {
  id: string;
  title: string;
  fileType: 'PDF' | 'DOCX' | 'PPTX' | 'ZIP';
  size: string;
  description: string;
}

export interface CoursePricing {
  online: number;
  offline: number;
  live: number;
  basePrice: number;
  couponCode?: string;
}

export interface Course {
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
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  pdHours: number;
  status: CourseStatus;
  targetAudienceRole?: CourseAudienceRole;
  qaAdminGroup?: string[];
  tags: ('featured' | 'popular' | 'trending')[];
  badgeLabel: string;
  badgeTone: 'primary' | 'secondary' | 'success';
  pricing: CoursePricing;
  learningObjectives: string[];
  targetAudience: string[];
  modules: CourseModule[];
  materials: CourseMaterial[];
  updatedAt: string;
}

export interface Enrollment {
  id: string;
  teacherId: string;
  courseId: string;
  format: AccessFormat;
  completedLessonIds: string[];
  offlineDownloadedLessonIds: string[];
  isOfflinePackageDownloaded: boolean;
  bookmarkedLessonIds: string[];
  lessonPositionSeconds?: Record<string, number>;
  lastLessonId: string;
  progressPercent: number;
  enrolledAt: string;
  completedAt?: string;
  certificateCode?: string;
}

export interface Purchase {
  id: string;
  reference: string;
  teacherId: string;
  teacherName: string;
  teacherRoleLabel: string;
  courseId: string;
  courseTitle: string;
  format: AccessFormat;
  amount: number;
  platformFee: number;
  status: 'paid' | 'pending' | 'refund_requested' | 'refunded';
  createdAt: string;
}

export interface LiveSession {
  id: string;
  title: string;
  courseId: string;
  courseTitle: string;
  trainerName: string;
  trainerAvatar: string;
  scheduledAt: string;
  timeLabel: string;
  durationMinutes: number;
  capacity: number;
  bookedTeacherIds: string[];
  seatPrice: number;
  meetingRoomCode: string;
  youtubeVideoId?: string;
  streamPlatform?:
    | 'Zoom'
    | 'Microsoft Teams'
    | 'Google Meet'
    | 'OU Live Room'
    | 'YouTube Live'
    | 'Zoom / Google Meet';
  meetingUrl?: string;
  status: 'upcoming' | 'live' | 'completed';
}

export interface ReflectionNote {
  id: string;
  courseId: string;
  lessonId: string;
  teacherId: string;
  timestampLabel: string;
  content: string;
  createdAt: string;
}

export interface CourseQuestion {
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

export interface NotificationItem {
  id: string;
  role: UserRole | 'all';
  title: string;
  message: string;
  createdAtLabel: string;
  read: boolean;
  link?: string;
}

export interface PricingSettings {
  offlineAddonInr: number;
  liveSeatDefaultInr: number;
  platformFeePercent: number;
}

export interface CartItem {
  courseId: string;
  format: AccessFormat;
}

export interface DashboardAnalytics {
  weeklyPdHours: { day: string; hours: number; highlight?: boolean }[];
  monthlyTrainingRevenue: { month: string; revenue: number; online: number; offline: number; live: number }[];
  formatBreakdown: {
    onlineRevenue: number;
    offlineRevenue: number;
    liveRevenue: number;
    onlineAvg: number;
    offlineAvg: number;
    liveAvg: number;
  };
}
