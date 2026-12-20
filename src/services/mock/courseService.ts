import { STITCH_IMAGES } from '../../assets/images';
import { INITIAL_COURSES } from '../../data/mockData';
import { Course, CourseAudienceRole, CourseStatus } from '../../types';
import { readStorage, STORAGE_KEYS, writeStorage } from '../../utils/storage';

export const mockCourseService = {
  async getAll(): Promise<Course[]> {
    return readStorage<Course[]>(STORAGE_KEYS.COURSES, INITIAL_COURSES);
  },

  async getPublished(audience?: 'teacher' | 'student'): Promise<Course[]> {
    const all = await this.getAll();
    return all.filter((c) => {
      if (c.status !== 'published') return false;
      if (!audience) return true;
      const role: CourseAudienceRole = c.targetAudienceRole || 'teacher';
      return role === audience || role === 'both';
    });
  },

  async getById(id: string): Promise<Course | undefined> {
    const all = await this.getAll();
    return all.find((c) => c.id === id);
  },

  async create(input: Omit<Course, 'id' | 'updatedAt' | 'rating' | 'reviewCount' | 'enrolledCount'>): Promise<Course> {
    const all = await this.getAll();
    const newCourse: Course = {
      ...input,
      id: `crs-${Date.now()}`,
      thumbnail: input.thumbnail || STITCH_IMAGES.higherEd2047,
      trainerAvatar: input.trainerAvatar || STITCH_IMAGES.trainerElena,
      rating: 4.9,
      reviewCount: 0,
      enrolledCount: 0,
      updatedAt: 'Just now',
    };
    const next = [newCourse, ...all];
    writeStorage(STORAGE_KEYS.COURSES, next);
    return newCourse;
  },

  async update(id: string, patch: Partial<Course>): Promise<Course> {
    const all = await this.getAll();
    let updated: Course | undefined;
    const next = all.map((c) => {
      if (c.id === id) {
        updated = { ...c, ...patch, updatedAt: 'Updated just now' };
        return updated;
      }
      return c;
    });
    if (!updated) throw new Error('Course not found');
    writeStorage(STORAGE_KEYS.COURSES, next);
    return updated;
  },

  async updateStatus(id: string, status: CourseStatus): Promise<Course> {
    return this.update(id, { status });
  },

  async remove(id: string): Promise<void> {
    const all = await this.getAll();
    const next = all.filter((c) => c.id !== id);
    writeStorage(STORAGE_KEYS.COURSES, next);
  },
};
