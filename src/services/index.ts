import { apiAnalyticsService } from './api/analyticsService';
import { apiAuthService } from './api/authService';
import { apiCategoryService } from './api/categoryService';
import { apiCourseService } from './api/courseService';
import { apiEnrollmentService } from './api/enrollmentService';
import { apiLiveSessionService } from './api/liveSessionService';
import { apiPaymentService } from './api/paymentService';
import { apiTeacherService } from './api/teacherService';

export const services = {
  auth: apiAuthService,
  courses: apiCourseService,
  categories: apiCategoryService,
  enrollments: apiEnrollmentService,
  payments: apiPaymentService,
  liveSessions: apiLiveSessionService,
  teachers: apiTeacherService,
  analytics: apiAnalyticsService,
};
