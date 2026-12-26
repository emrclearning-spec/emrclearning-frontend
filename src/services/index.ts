import { apiAuthService } from './api/authService';
import { mockAnalyticsService } from './mock/analyticsService';
import { mockAuthService } from './mock/authService';
import { mockCategoryService } from './mock/categoryService';
import { mockCourseService } from './mock/courseService';
import { mockEnrollmentService } from './mock/enrollmentService';
import { mockLiveSessionService } from './mock/liveSessionService';
import { mockPaymentService } from './mock/paymentService';
import { mockTeacherService } from './mock/teacherService';

export const services = {
  auth: {
    ...mockAuthService,
    login: apiAuthService.login,
    logout: apiAuthService.logout,
    register: apiAuthService.register,
    sendRegistrationOtp: apiAuthService.sendRegistrationOtp,
    verifyRegistrationOtp: apiAuthService.verifyRegistrationOtp,
  },
  courses: mockCourseService,
  categories: mockCategoryService,
  enrollments: mockEnrollmentService,
  payments: mockPaymentService,
  liveSessions: mockLiveSessionService,
  teachers: mockTeacherService,
  analytics: mockAnalyticsService,
};
