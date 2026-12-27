import { LiveSession } from '../../types';
import { httpClient } from './httpClient';

interface BackendLiveSessionDto {
  id: string;
  title: string;
  courseId: string;
  courseTitle: string;
  trainerName: string;
  trainerAvatar: string;
  scheduledAtUtc: string;
  timeLabel: string;
  durationMinutes: number;
  capacity: number;
  bookedTeacherIds: string[];
  seatPriceInr: number;
  meetingRoomCode: string;
  youtubeVideoId?: string;
  streamPlatform: string;
  meetingUrl?: string;
  status: string;
}

function mapLiveSession(raw: BackendLiveSessionDto): LiveSession {
  const s = raw.status?.toLowerCase();
  return {
    id: raw.id,
    title: raw.title,
    courseId: raw.courseId,
    courseTitle: raw.courseTitle,
    trainerName: raw.trainerName,
    trainerAvatar: raw.trainerAvatar,
    scheduledAt: raw.scheduledAtUtc,
    timeLabel: raw.timeLabel,
    durationMinutes: Number(raw.durationMinutes) || 60,
    capacity: Number(raw.capacity) || 50,
    bookedTeacherIds: raw.bookedTeacherIds ?? [],
    seatPrice: Number(raw.seatPriceInr) || 0,
    meetingRoomCode: raw.meetingRoomCode,
    youtubeVideoId: raw.youtubeVideoId,
    streamPlatform: (raw.streamPlatform as LiveSession['streamPlatform']) || 'OU Live Room',
    meetingUrl: raw.meetingUrl,
    status: s === 'live' ? 'live' : s === 'completed' ? 'completed' : 'upcoming',
  };
}

export const apiLiveSessionService = {
  async getAll(): Promise<LiveSession[]> {
    const { data } = await httpClient.get<BackendLiveSessionDto[]>('/live-sessions');
    return data.map(mapLiveSession);
  },

  async create(
    input: Omit<LiveSession, 'id' | 'bookedTeacherIds' | 'meetingRoomCode' | 'trainerAvatar'> & {
      trainerAvatar?: string;
    }
  ): Promise<LiveSession> {
    const statusMap = { upcoming: 'Upcoming', live: 'Live', completed: 'Completed' } as const;
    const { data } = await httpClient.post<BackendLiveSessionDto>('/live-sessions', {
      title: input.title,
      courseId: input.courseId,
      trainerName: input.trainerName,
      scheduledAtUtc: input.scheduledAt,
      timeLabel: input.timeLabel,
      durationMinutes: input.durationMinutes,
      capacity: input.capacity,
      seatPriceInr: input.seatPrice,
      youtubeVideoId: input.youtubeVideoId,
      streamPlatform: input.streamPlatform ?? 'OU Live Room',
      meetingUrl: input.meetingUrl,
      status: statusMap[input.status ?? 'upcoming'],
    });
    return mapLiveSession(data);
  },

  async update(sessionId: string, patch: Partial<LiveSession>): Promise<LiveSession> {
    const statusMap = { upcoming: 'Upcoming', live: 'Live', completed: 'Completed' } as const;
    const { data } = await httpClient.patch<BackendLiveSessionDto>(`/live-sessions/${sessionId}/status`, {
      status: statusMap[patch.status ?? 'upcoming'],
    });
    return mapLiveSession(data);
  },

  async toggleBooking(sessionId: string, _teacherId: string): Promise<LiveSession> {
    const { data } = await httpClient.post<BackendLiveSessionDto>(`/live-sessions/${sessionId}/booking`);
    return mapLiveSession(data);
  },

  async remove(sessionId: string): Promise<void> {
    await httpClient.delete(`/live-sessions/${sessionId}`);
  },
};
