import React, { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, Clock, Radio, Users, Video } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { LoadingState } from '../../components/ui/LoadingState';
import { Modal } from '../../components/ui/Modal';
import { SafeImage } from '../../components/ui/SafeImage';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { TeacherLayout } from '../../layouts/TeacherLayout';
import { services } from '../../services';
import { LiveSession } from '../../types';
import { formatCurrency } from '../../utils/format';

export const LiveSessionsPage: React.FC = () => {
  useDocumentTitle('Live Workshops — OU Learning Hub Teacher');
  const { user } = useAuth();
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();

  const [sessions, setSessions] = useState<LiveSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'booked' | 'upcoming'>('all');
  const [activeRoom, setActiveRoom] = useState<LiveSession | null>(null);

  useEffect(() => {
    services.liveSessions.getAll().then((list) => {
      setSessions(list);
      const joinId = searchParams.get('join');
      if (joinId) {
        const match = list.find((s) => s.id === joinId);
        if (match) setActiveRoom(match);
      }
      setLoading(false);
    });
  }, [searchParams]);

  if (loading || !user) {
    return (
      <TeacherLayout>
        <LoadingState />
      </TeacherLayout>
    );
  }

  const filtered = sessions.filter((s) => {
    if (filter === 'booked') return s.bookedTeacherIds.includes(user.id);
    if (filter === 'upcoming') return s.status === 'upcoming' || s.status === 'live';
    return true;
  });

  const handleToggleBooking = async (session: LiveSession) => {
    const updated = await services.liveSessions.toggleBooking(session.id, user.id);
    setSessions((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
    const nowBooked = updated.bookedTeacherIds.includes(user.id);
    showToast(
      nowBooked
        ? `Live seat confirmed for "${session.title}".`
        : `Cancelled reservation for "${session.title}".`,
      nowBooked ? 'success' : 'info'
    );
  };

  return (
    <TeacherLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface">
            Live Training Workshops
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant mt-1">
            Join interactive live cohorts and Q&amp;A clinics led by Admin Master Trainers.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {[
            { id: 'all', label: `All (${sessions.length})` },
            {
              id: 'booked',
              label: `My Seats (${sessions.filter((s) => s.bookedTeacherIds.includes(user.id)).length})`,
            },
            { id: 'upcoming', label: 'Upcoming' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id as typeof filter)}
              className={`rounded px-3.5 py-2 font-label text-label-lg transition-colors ${
                filter === tab.id
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-light-surface-container-lowest text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((session) => {
          const isBooked = session.bookedTeacherIds.includes(user.id);
          const isLive = session.status === 'live';

          return (
            <article
              key={session.id}
              className="rounded-md border border-light-surface-container bg-light-surface-container-lowest p-6 shadow-sm flex flex-col justify-between gap-5"
            >
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  {isLive ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-light-secondary-container px-2.5 py-0.5 font-label text-label-md text-light-on-secondary-container">
                      <Radio className="h-3.5 w-3.5 text-light-secondary animate-pulse" />
                      Live Now
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-light-primary-container px-2.5 py-0.5 font-label text-label-md text-light-on-primary-container">
                      <Calendar className="h-3.5 w-3.5" />
                      Scheduled
                    </span>
                  )}

                  {isBooked && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-success-container px-2.5 py-0.5 font-label text-label-md text-on-success-container">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Seat Booked
                    </span>
                  )}
                </div>

                <div>
                  <h2 className="font-title text-title-lg text-light-on-surface">{session.title}</h2>
                  <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                    Course: {session.courseTitle}
                  </p>
                </div>

                <div className="flex items-center gap-3 pt-1">
                  <SafeImage
                    src={session.trainerAvatar}
                    fallbackType="avatar"
                    alt={session.trainerName}
                    className="h-9 w-9 rounded-full object-cover"
                  />
                  <div>
                    <p className="font-label text-label-lg text-light-on-surface">{session.trainerName}</p>
                    <p className="font-body text-body-sm text-light-on-surface-variant">Master Trainer</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 border-t border-light-surface-container-low pt-3 font-body text-body-sm text-light-on-surface-variant">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-4 w-4 text-light-primary" />
                    {session.timeLabel}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="h-4 w-4 text-light-primary" />
                    {session.bookedTeacherIds.length + 28}/{session.capacity} seats
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                {isLive && isBooked ? (
                  <button
                    type="button"
                    onClick={() => setActiveRoom(session)}
                    className="w-full inline-flex items-center justify-center gap-2 rounded bg-light-primary px-4 py-2.5 font-label text-label-lg text-light-on-primary hover:bg-primary-800 transition-colors"
                  >
                    <Video className="h-4 w-4" />
                    <span>Join Live Room</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleToggleBooking(session)}
                    className={`w-full rounded px-4 py-2.5 font-label text-label-lg transition-colors ${
                      isBooked
                        ? 'border border-light-outline-variant bg-light-surface text-light-on-surface hover:bg-light-surface-container-low'
                        : 'bg-light-secondary text-light-on-secondary hover:bg-secondary-700'
                    }`}
                  >
                    {isBooked ? 'Cancel Reservation' : `Book Live Seat (${formatCurrency(session.seatPrice)})`}
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {/* Live Workshop Interactive Room Modal */}
      <Modal
        open={Boolean(activeRoom)}
        onClose={() => setActiveRoom(null)}
        title={activeRoom?.title || 'Live Workshop'}
        subtitle={
          activeRoom
            ? `Room ${activeRoom.meetingRoomCode} · Hosted by ${activeRoom.trainerName}`
            : undefined
        }
        maxWidthClass="max-w-2xl"
      >
        {activeRoom && (
          <div className="flex flex-col gap-4">
            <div className="aspect-video rounded-md bg-dark-surface-container-lowest text-dark-on-surface flex flex-col items-center justify-center gap-3 p-6 text-center">
              <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-light-secondary text-light-on-secondary">
                <Radio className="h-7 w-7 animate-pulse" />
              </span>
              <h3 className="font-headline text-headline-md text-dark-on-surface">
                Live Cohort Session Connected
              </h3>
              <p className="font-body text-body-md text-dark-on-surface-variant max-w-md">
                Phase 1 simulated live classroom stream. In Phase 2, this connects directly to the
                accredited live workshop stream and Q&amp;A chat.
              </p>
              <span className="rounded-full bg-dark-surface-container px-3 py-1 font-mono text-mono-md text-dark-primary">
                Room Code: {activeRoom.meetingRoomCode}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Attendance automatically logged for PD credit.
              </p>
              <button
                type="button"
                onClick={() => setActiveRoom(null)}
                className="rounded bg-light-primary px-4 py-2 font-label text-label-lg text-light-on-primary"
              >
                Leave Room
              </button>
            </div>
          </div>
        )}
      </Modal>
    </TeacherLayout>
  );
};
