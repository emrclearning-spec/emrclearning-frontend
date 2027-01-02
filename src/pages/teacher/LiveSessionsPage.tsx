import React, { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, Clock, Radio, Video } from 'lucide-react';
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
  const [checkoutSession, setCheckoutSession] = useState<LiveSession | null>(null);
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    services.liveSessions.getAll().then((list) => {
      setSessions(list);
      const joinId = searchParams.get('join');
      const bookId = searchParams.get('book');
      if (joinId) {
        const match = list.find((s) => s.id === joinId);
        if (match) setActiveRoom(match);
      } else if (bookId) {
        const match = list.find((s) => s.id === bookId);
        if (match) setCheckoutSession(match);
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

  const isSessionPast = (label: string): boolean => {
    const trimmed = label.trim();
    if (/^(today|tomorrow)\b/i.test(trimmed)) return false;
    const match = trimmed.match(/^([A-Za-z]{3,9})\s+(\d{1,2})(?:\s*[·•-]\s*(\d{1,2}):(\d{2}))?/);
    if (!match) return false;
    const now = new Date();
    const year = now.getFullYear();
    const hh = match[3] ?? '23';
    const mm = match[4] ?? '59';
    let parsed = new Date(`${match[1]} ${match[2]}, ${year} ${hh}:${mm}:00`);
    if (Number.isNaN(parsed.getTime())) return false;
    if (parsed.getTime() - now.getTime() > 180 * 24 * 60 * 60 * 1000) {
      parsed = new Date(`${match[1]} ${match[2]}, ${year - 1} ${hh}:${mm}:00`);
    }
    return parsed.getTime() < now.getTime();
  };

  const isSessionToday = (label: string): boolean => {
    const trimmed = label.trim();
    if (/^today\b/i.test(trimmed)) return true;
    const match = trimmed.match(/^([A-Za-z]{3,9})\s+(\d{1,2})/);
    if (!match) return false;
    const now = new Date();
    const parsed = new Date(`${match[1]} ${match[2]}, ${now.getFullYear()}`);
    if (Number.isNaN(parsed.getTime())) return false;
    return parsed.getMonth() === now.getMonth() && parsed.getDate() === now.getDate();
  };

  const currentAndFutureSessions = sessions.filter((s) => !isSessionPast(s.timeLabel));

  const filtered = currentAndFutureSessions.filter((s) => {
    if (filter === 'booked') return s.bookedTeacherIds.includes(user.id);
    if (filter === 'upcoming') return s.status === 'upcoming' || s.status === 'live';
    return true;
  });

  const handleConfirmPayment = async () => {
    if (!checkoutSession) return;
    setPaying(true);
    try {
      const updated = await services.liveSessions.toggleBooking(checkoutSession.id, user.id);
      setSessions((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
      showToast(`Payment successful! Seat booked for "${checkoutSession.title}".`, 'success');
      setCheckoutSession(null);
    } finally {
      setPaying(false);
    }
  };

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
            { id: 'all', label: `All (${currentAndFutureSessions.length})` },
            {
              id: 'booked',
              label: `My Seats (${currentAndFutureSessions.filter((s) => s.bookedTeacherIds.includes(user.id)).length})`,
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

      <div className={checkoutSession ? 'grid grid-cols-1 lg:grid-cols-3 gap-6 items-start' : ''}>
        <div
          className={`grid grid-cols-1 gap-6 ${
            checkoutSession ? 'lg:col-span-2 md:grid-cols-2' : 'md:grid-cols-2 lg:grid-cols-3'
          }`}
        >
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

                <div className="flex flex-col gap-2 border-t border-light-surface-container-low pt-3 font-body text-body-sm text-light-on-surface-variant">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-4 w-4 text-light-primary" />
                      {session.timeLabel}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-light-primary-container/60 px-2 py-0.5 font-label text-[11px] text-light-primary">
                      {session.streamPlatform || 'Zoom'}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center justify-between text-[12px]">
                      <span>Cohort seat progress</span>
                      <span className="font-mono text-light-on-surface">
                        {session.bookedTeacherIds.length + 28}/{session.capacity} seats (
                        {Math.max(0, session.capacity - (session.bookedTeacherIds.length + 28))} remaining)
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-light-surface-container">
                      <div
                        className="h-full rounded-full bg-light-primary transition-all"
                        style={{
                          width: `${Math.min(
                            100,
                            Math.round(((session.bookedTeacherIds.length + 28) / session.capacity) * 100)
                          )}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                {!isBooked ? (
                  <button
                    type="button"
                    onClick={() => setCheckoutSession(session)}
                    className="w-full rounded bg-light-primary px-4 py-2.5 font-label text-label-lg text-light-on-primary hover:bg-primary-800 transition-colors"
                  >
                    Book Live Seat ({formatCurrency(session.seatPrice)})
                  </button>
                ) : isLive ? (
                  <button
                    type="button"
                    onClick={() => setActiveRoom(session)}
                    className="w-full inline-flex items-center justify-center gap-2 rounded bg-light-primary px-4 py-2.5 font-label text-label-lg text-light-on-primary hover:bg-primary-800 transition-colors"
                  >
                    <Video className="h-4 w-4" />
                    <span>Join Live Room</span>
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => handleToggleBooking(session)}
                      className="w-full rounded border border-light-outline-variant bg-light-surface px-4 py-2.5 font-label text-label-lg text-light-on-surface hover:bg-light-surface-container-low transition-colors"
                    >
                      Cancel Reservation
                    </button>
                    {isSessionToday(session.timeLabel) && (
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

        {checkoutSession && (
          <aside className="rounded-xl border border-light-surface-container bg-light-surface-container-lowest p-6 shadow-sm flex flex-col gap-4 lg:sticky lg:top-6">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-headline text-title-lg text-light-on-surface">
                  Seat Payment
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Complete payment to confirm your live seat.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCheckoutSession(null)}
                aria-label="Close payment panel"
                className="rounded p-1 text-light-outline hover:bg-light-surface-container hover:text-light-on-surface"
              >
                ✕
              </button>
            </div>

            <div className="rounded-lg border border-light-surface-container bg-light-surface p-3.5 flex flex-col gap-1">
              <p className="font-title text-title-sm text-light-on-surface">
                {checkoutSession.title}
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                {checkoutSession.trainerName}
              </p>
              <p className="font-body text-[12px] text-light-on-surface-variant">
                {checkoutSession.timeLabel} · {checkoutSession.streamPlatform || 'Zoom'}
              </p>
            </div>

            <div className="flex flex-col gap-2.5 border-y border-light-surface-container-low py-3 text-body-sm">
              <div className="flex items-center justify-between">
                <span className="text-light-on-surface-variant">Workshop Fee</span>
                <span className="font-mono text-light-on-surface">{formatCurrency(checkoutSession.seatPrice)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-light-on-surface-variant">Certificate &amp; Recording</span>
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 font-label text-[11px] text-emerald-700">
                  Included
                </span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-light-surface-container-low font-semibold">
                <span className="text-light-on-surface">Total Payable</span>
                <span className="font-mono text-title-md text-light-on-surface">
                  {formatCurrency(checkoutSession.seatPrice)}
                </span>
              </div>
            </div>

            <div className="rounded-md bg-light-surface px-3 py-2 text-center font-body text-[11px] text-light-on-surface-variant">
              Secured with institutional checkout
            </div>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                disabled={paying}
                onClick={handleConfirmPayment}
                className="w-full rounded-lg bg-light-primary px-4 py-2.5 font-label text-label-lg text-light-on-primary hover:bg-primary-800 disabled:opacity-50 transition-colors"
              >
                {paying ? 'Processing Payment...' : `Pay ${formatCurrency(checkoutSession.seatPrice)} & Confirm Seat`}
              </button>
              <button
                type="button"
                disabled={paying}
                onClick={() => setCheckoutSession(null)}
                className="w-full py-1.5 font-label text-label-md text-light-on-surface-variant hover:text-light-on-surface"
              >
                Cancel
              </button>
            </div>
          </aside>
        )}
      </div>

      {/* Interactive Online Live Classroom Room */}
      <LiveSessionRoomModal session={activeRoom} onClose={() => setActiveRoom(null)} />
    </PortalLayout>
  );
};
