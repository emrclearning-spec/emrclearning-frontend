import { STITCH_IMAGES } from '../../assets/images';
import { INITIAL_LIVE_SESSIONS } from '../../data/mockData';
import { LiveSession } from '../../types';
import { readStorage, STORAGE_KEYS, writeStorage } from '../../utils/storage';

export const mockLiveSessionService = {
  async getAll(): Promise<LiveSession[]> {
    return readStorage<LiveSession[]>(STORAGE_KEYS.LIVE_SESSIONS, INITIAL_LIVE_SESSIONS);
  },

  async create(
    input: Omit<LiveSession, 'id' | 'bookedTeacherIds' | 'meetingRoomCode' | 'trainerAvatar'>
  ): Promise<LiveSession> {
    const all = await this.getAll();
    const created: LiveSession = {
      ...input,
      id: `live-${Date.now()}`,
      bookedTeacherIds: [],
      trainerAvatar: STITCH_IMAGES.trainerElena,
      meetingRoomCode: `OU-EMRC-${Math.floor(1000 + Math.random() * 9000)}`,
      streamPlatform: input.streamPlatform || 'OU Live Room',
      youtubeVideoId: input.youtubeVideoId || '0gWXWQepgK8',
    };
    writeStorage(STORAGE_KEYS.LIVE_SESSIONS, [created, ...all]);
    return created;
  },

  async update(sessionId: string, patch: Partial<LiveSession>): Promise<LiveSession> {
    const all = await this.getAll();
    let updated: LiveSession | undefined;
    const next = all.map((s) => {
      if (s.id === sessionId) {
        updated = { ...s, ...patch };
        return updated;
      }
      return s;
    });
    if (!updated) throw new Error('Live session not found');
    writeStorage(STORAGE_KEYS.LIVE_SESSIONS, next);
    return updated;
  },

  async toggleBooking(sessionId: string, teacherId: string): Promise<LiveSession> {
    const all = await this.getAll();
    let updated: LiveSession | undefined;
    const next = all.map((s) => {
      if (s.id === sessionId) {
        const booked = s.bookedTeacherIds.includes(teacherId);
        updated = {
          ...s,
          bookedTeacherIds: booked
            ? s.bookedTeacherIds.filter((id) => id !== teacherId)
            : [...s.bookedTeacherIds, teacherId],
        };
        return updated;
      }
      return s;
    });
    if (!updated) throw new Error('Live session not found');
    writeStorage(STORAGE_KEYS.LIVE_SESSIONS, next);
    return updated;
  },

  async remove(sessionId: string): Promise<void> {
    const all = await this.getAll();
    writeStorage(
      STORAGE_KEYS.LIVE_SESSIONS,
      all.filter((s) => s.id !== sessionId)
    );
  },
};
