import React, { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, Clock, Radio, Users, Video } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { LiveSessionRoomModal } from '../../components/modals/LiveSessionRoomModal';
import { LoadingState } from '../../components/ui/LoadingState';
import { SafeImage } from '../../components/ui/SafeImage';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PortalLayout } from '../../layouts/PortalLayout';
import { services } from '../../services';
import { LiveSession } from '../../types';
import { formatCurrency } from '../../utils/format';
import { sanitizeExternalUrl } from '../../utils/safeUrl';

export const LiveSessionsPage: React.FC = () => {
  const { user } = useAuth();
  useDocumentTitle(
    user?.role === 'student'
      ? 'Live Classes — EMRC Learning Hub Student'
      : 'Live Workshops — EMRC Learning Hub Teacher'
  );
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
      <PortalLayout>
        <LoadingState />
      </PortalLayout>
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
    <PortalLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface">
            {user.role === 'student'
              ? 'Live Classes & Subject Workshops'
              : 'Live Training Workshops'}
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
                  <span className="col-span-2 inline-flex items-center justify-between gap-2 pt-1">
                    <span className="rounded-full bg-light-primary-container/60 px-2.5 py-0.5 font-label text-label-sm text-light-primary">
                      Platform: {session.streamPlatform || 'Zoom'}
                    </span>
                    {sanitizeExternalUrl(session.meetingUrl) && (
                      <a
                        href={sanitizeExternalUrl(session.meetingUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-label text-label-sm text-light-primary hover:underline"
                      >
                        Direct {session.streamPlatform || 'Meeting'} Link →
                      </a>
                    )}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                {isLive ? (
                  <button
                    type="button"
                    onClick={async () => {
                      if (!isBooked) {
                        const updated = await services.liveSessions.toggleBooking(session.id, user.id);
                        setSessions((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
                        setActiveRoom(updated);
                        showToast(`Seat reserved and joined "${session.title}".`);
                      } else {
                        setActiveRoom(session);
                      }
                    }}
                    className="w-full inline-flex items-center justify-center gap-2 rounded bg-light-primary px-4 py-2.5 font-label text-label-lg text-light-on-primary hover:bg-primary-800 transition-colors"
                  >
                    <Video className="h-4 w-4" />
                    <span>{isBooked ? 'Join Live Room' : 'Reserve & Join Live'}</span>
                  </button>
                ) : (
                  <>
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
                    {isBooked && (
                      <button
                        type="button"
                        onClick={() => setActiveRoom(session)}
                        className="w-full inline-flex items-center justify-center gap-2 rounded border border-light-primary bg-light-surface-container-lowest px-4 py-2 font-label text-label-md text-light-primary hover:bg-light-primary-container/20 transition-colors"
                      >
                        <Video className="h-4 w-4" />
                        <span>Open Waiting Room</span>
                      </button>
                    )}
                  </>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {/* Interactive Online Live Classroom Room */}
      <LiveSessionRoomModal session={activeRoom} onClose={() => setActiveRoom(null)} />
    </PortalLayout>
  );
};
