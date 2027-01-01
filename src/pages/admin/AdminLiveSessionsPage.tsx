import React, { useEffect, useState } from 'react';
import { Calendar, Clock, Plus, Radio, Trash2, Users, Video } from 'lucide-react';
import { LiveSessionRoomModal } from '../../components/modals/LiveSessionRoomModal';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { LoadingState } from '../../components/ui/LoadingState';
import { Modal } from '../../components/ui/Modal';
import { SafeImage } from '../../components/ui/SafeImage';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { AdminLayout } from '../../layouts/AdminLayout';
import { services } from '../../services';
import { Course, LiveSession } from '../../types';
import { extractYoutubeId, formatCurrency } from '../../utils/format';

export const AdminLiveSessionsPage: React.FC = () => {
  useDocumentTitle('Live Sessions Scheduling — EMRC Learning Hub Admin');
  const { showToast } = useToast();

  const [sessions, setSessions] = useState<LiveSession[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<LiveSession | null>(null);
  const [hostingRoom, setHostingRoom] = useState<LiveSession | null>(null);

  const [title, setTitle] = useState('');
  const [courseId, setCourseId] = useState('crs-1');
  const [trainerName, setTrainerName] = useState('Prof. Patrick Anthony');
  const [timeLabel, setTimeLabel] = useState(() => {
    const d = new Date(Date.now() + 86400000);
    d.setHours(16, 0, 0, 0);
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  });
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [capacity, setCapacity] = useState(40);
  const [seatPrice, setSeatPrice] = useState(3999);
  const [status, setStatus] = useState<LiveSession['status']>('upcoming');
  const [streamPlatform, setStreamPlatform] = useState<NonNullable<LiveSession['streamPlatform']>>('Zoom');
  const [meetingUrl, setMeetingUrl] = useState('https://zoom.us/j/9841208800');
  const [youtubeStreamInput, setYoutubeStreamInput] = useState('0gWXWQepgK8');

  useEffect(() => {
    Promise.all([services.liveSessions.getAll(), services.courses.getAll()]).then(([l, c]) => {
      setSessions(l);
      setCourses(c);
      if (c[0]) setCourseId(c[0].id);
      setLoading(false);
    });
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const course = courses.find((c) => c.id === courseId);
    const created = await services.liveSessions.create({
      title: title.trim(),
      courseId,
      courseTitle: course?.title || 'Teacher Training Workshop',
      trainerName: trainerName.trim(),
      scheduledAt: new Date().toISOString(),
      timeLabel: (() => {
        const parsed = new Date(timeLabel);
        if (!Number.isNaN(parsed.getTime())) {
          const month = parsed.toLocaleString('en-US', { month: 'short' });
          const day = parsed.getDate();
          const hh = String(parsed.getHours()).padStart(2, '0');
          const mm = String(parsed.getMinutes()).padStart(2, '0');
          return `${month} ${day} · ${hh}:${mm} IST`;
        }
        return timeLabel.trim();
      })(),
      durationMinutes: Number(durationMinutes),
      capacity: Number(capacity),
      seatPrice: Number(seatPrice),
      streamPlatform,
      meetingUrl: meetingUrl.trim() || undefined,
      youtubeVideoId: extractYoutubeId(youtubeStreamInput) || '0gWXWQepgK8',
      status,
    });
    setSessions((prev) => [created, ...prev]);
    setModalOpen(false);
    setTitle('');
    showToast(`Scheduled live workshop "${created.title}".`);
  };

  const handleToggleStatus = async (session: LiveSession) => {
    const nextStatus: LiveSession['status'] = session.status === 'live' ? 'completed' : 'live';
    const updated = await services.liveSessions.update(session.id, { status: nextStatus });
    setSessions((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
    if (hostingRoom?.id === updated.id) {
      setHostingRoom(updated);
    }
    showToast(
      nextStatus === 'live'
        ? `"${updated.title}" is now LIVE for educators!`
        : `Ended live broadcast for "${updated.title}".`,
      'info'
    );
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await services.liveSessions.remove(deleteTarget.id);
    setSessions((prev) => prev.filter((s) => s.id !== deleteTarget.id));
    showToast(`Cancelled live session "${deleteTarget.title}".`, 'info');
    setDeleteTarget(null);
  };

  if (loading) {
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
    // If the date is more than 180 days ahead (e.g., Dec 24 when current date is Jan 1), it belongs to the previous year
    if (parsed.getTime() - now.getTime() > 180 * 24 * 60 * 60 * 1000) {
      parsed = new Date(`${match[1]} ${match[2]}, ${year - 1} ${hh}:${mm}:00`);
    }
    return parsed.getTime() < now.getTime();
  };

  const activeSessions = sessions.filter((s) => !isSessionPast(s.timeLabel));
  const pastSessions = sessions.filter((s) => isSessionPast(s.timeLabel));

  return (
      <AdminLayout pageTitle="Live Training Sessions">
        <LoadingState />
      </AdminLayout>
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
    // If the date is more than 180 days ahead (e.g., Dec 24 when current date is Jan 1), it belongs to the previous year
    if (parsed.getTime() - now.getTime() > 180 * 24 * 60 * 60 * 1000) {
      parsed = new Date(`${match[1]} ${match[2]}, ${year - 1} ${hh}:${mm}:00`);
    }
    return parsed.getTime() < now.getTime();
  };

  const activeSessions = sessions.filter((s) => !isSessionPast(s.timeLabel));
  const pastSessions = sessions.filter((s) => isSessionPast(s.timeLabel));

  return (
    <AdminLayout pageTitle="Live Training Sessions">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface">
            Live Workshop Schedule
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant mt-1">
            Schedule live coaching cohorts, assign Master Trainers, and monitor teacher seat
            bookings.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 rounded bg-light-primary px-5 py-2.5 font-label text-label-lg text-light-on-primary shadow-sm hover:bg-primary-800 w-fit"
        >
          <Plus className="h-4 w-4" />
          <span>Schedule Live Session</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {activeSessions.map((session) => (
          <article
            key={session.id}
            className="rounded-md border border-light-surface-container bg-light-surface-container-lowest p-6 shadow-sm flex flex-col justify-between gap-4"
          >
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                {session.status === 'live' ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-light-secondary-container px-2.5 py-0.5 font-label text-label-md text-light-on-secondary-container">
                    <Radio className="h-3.5 w-3.5 text-light-secondary" />
                    Live Now
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-light-primary-container px-2.5 py-0.5 font-label text-label-md text-light-on-primary-container">
                    <Calendar className="h-3.5 w-3.5" />
                    Upcoming
                  </span>
                )}
                <span className="font-mono text-mono-md tabular-nums text-light-on-surface font-semibold">
                  {formatCurrency(session.seatPrice)}/seat
                </span>
              </div>

              <h2 className="font-title text-title-lg text-light-on-surface">{session.title}</h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                {session.courseTitle}
              </p>

              <div className="flex items-center gap-2.5 pt-1">
                <SafeImage
                  src={session.trainerAvatar}
                  fallbackType="avatar"
                  alt={session.trainerName}
                  className="h-8 w-8 rounded-full object-cover"
                />
                <span className="font-label text-label-md text-light-on-surface">
                  {session.trainerName}
                </span>
              </div>

              <div className="flex items-center justify-between border-t border-light-surface-container-low pt-3 font-body text-body-sm text-light-on-surface-variant">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-light-primary" />
                  {session.timeLabel} ({session.durationMinutes}m)
                </span>
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <Users className="h-4 w-4 text-light-primary" />
                  {session.bookedTeacherIds.length + 28}/{session.capacity}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-light-surface-container-low">
              <span className="font-mono text-mono-md text-light-outline">
                Room: {session.meetingRoomCode}
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleToggleStatus(session)}
                  className={`rounded px-2.5 py-1.5 font-label text-label-sm transition-colors ${
                    session.status === 'live'
                      ? 'border border-light-secondary text-light-secondary hover:bg-light-secondary-container/40'
                      : 'border border-light-outline-variant text-light-on-surface hover:border-light-primary'
                  }`}
                >
                  {session.status === 'live' ? 'End Live' : 'Go Live'}
                </button>
                <button
                  type="button"
                  onClick={() => setHostingRoom(session)}
                  className="inline-flex items-center gap-1 rounded bg-light-primary px-2.5 py-1.5 font-label text-label-sm text-light-on-primary hover:bg-primary-800"
                >
                  <Video className="h-3.5 w-3.5" />
                  <span>Host Room</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(session)}
                  aria-label={`Cancel ${session.title}`}
                  className="inline-flex items-center gap-1 rounded border border-light-outline-variant px-2.5 py-1.5 font-label text-label-sm text-light-on-surface-variant hover:text-light-error hover:border-light-error"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {pastSessions.length > 0 && (
        <section className="flex flex-col gap-4 pt-4 border-t border-light-surface-container">
          <div>
            <h2 className="font-headline text-title-lg text-light-on-surface">Past Trainings</h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Completed live sessions from earlier dates.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {pastSessions.map((session) => (
              <article
                key={session.id}
                className="rounded-md border border-light-surface-container bg-light-surface-container-lowest/80 p-6 shadow-sm flex flex-col justify-between gap-4 opacity-90"
              >
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-light-surface-container px-2.5 py-0.5 font-label text-label-md text-light-on-surface-variant">
                      <Calendar className="h-3.5 w-3.5" />
                      Completed
                    </span>
                    <span className="font-mono text-mono-md tabular-nums text-light-on-surface font-semibold">
                      {formatCurrency(session.seatPrice)}/seat
                    </span>
                  </div>

                  <h3 className="font-title text-title-lg text-light-on-surface">{session.title}</h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {session.courseTitle}
                  </p>

                  <div className="flex items-center gap-2.5 pt-1">
                    <SafeImage
                      src={session.trainerAvatar}
                      fallbackType="avatar"
                      alt={session.trainerName}
                      className="h-8 w-8 rounded-full object-cover"
                    />
                    <span className="font-label text-label-md text-light-on-surface">
                      {session.trainerName}
                    </span>
                  </div>

                  <div className="flex items-center justify-between border-t border-light-surface-container-low pt-3 font-body text-body-sm text-light-on-surface-variant">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-4 w-4 text-light-outline" />
                      {session.timeLabel} ({session.durationMinutes}m)
                    </span>
                    <span className="inline-flex items-center gap-1.5 tabular-nums">
                      <Users className="h-4 w-4 text-light-outline" />
                      {session.bookedTeacherIds.length + 28}/{session.capacity}
                    </span>
                  </div>
                </div>

                <div className="pt-2 border-t border-light-surface-container-low">
                  <span className="font-mono text-mono-md text-light-outline">
                    Room: {session.meetingRoomCode}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Schedule Live Training Workshop"
      >
        <form onSubmit={handleCreate} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-lg text-light-on-surface">Session Title</span>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Differentiated IEP Scaffolding Live Lab"
              className="rounded border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-lg text-light-on-surface">Linked Training Course</span>
            <select
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
              className="rounded border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md"
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Master Trainer</span>
              <input
                type="text"
                value={trainerName}
                onChange={(e) => setTrainerName(e.target.value)}
                className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-body-sm"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Date &amp; Time</span>
              <input
                type="datetime-local"
                value={timeLabel}
                onChange={(e) => setTimeLabel(e.target.value)}
                required
                className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-body-sm"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Duration (min)</span>
              <input
                type="number"
                min={15}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-mono text-mono-md"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Capacity</span>
              <input
                type="number"
                min={5}
                value={capacity}
                onChange={(e) => setCapacity(Number(e.target.value))}
                className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-mono text-mono-md"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Seat Price (₹)</span>
              <input
                type="number"
                min={0}
                value={seatPrice}
                onChange={(e) => setSeatPrice(Number(e.target.value))}
                className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-mono text-mono-md"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Stream Platform</span>
              <select
                value={streamPlatform}
                onChange={(e) => {
                  const next = e.target.value as NonNullable<LiveSession['streamPlatform']>;
                  setStreamPlatform(next);
                  if (next === 'Zoom') setMeetingUrl('https://zoom.us/j/9841208800');
                  else if (next === 'Microsoft Teams')
                    setMeetingUrl('https://teams.microsoft.com/l/meetup-join/ou-emrc-live');
                  else if (next === 'Google Meet')
                    setMeetingUrl('https://meet.google.com/ou-emrc-meet');
                  else setMeetingUrl('');
                }}
                className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-body-md"
              >
                <option value="Zoom">Zoom</option>
                <option value="Microsoft Teams">Microsoft Teams</option>
                <option value="Google Meet">Google Meet</option>
                <option value="OU Live Room">OU Live Room</option>
                <option value="YouTube Live">YouTube Live</option>
              </select>
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Status</span>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as LiveSession['status'])}
                className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-body-md"
              >
                <option value="upcoming">Upcoming</option>
                <option value="live">Live Now</option>
              </select>
            </label>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface">
              Meeting Join Link (Zoom / Teams / Google Meet)
            </span>
            <input
              type="url"
              value={meetingUrl}
              onChange={(e) => setMeetingUrl(e.target.value)}
              placeholder="https://zoom.us/j/... or https://teams.microsoft.com/... or https://meet.google.com/..."
              className="rounded border border-light-outline-variant bg-light-surface px-3.5 py-2 font-mono text-mono-md"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface">
              YouTube Live / Stream Video URL or ID
            </span>
            <input
              type="text"
              value={youtubeStreamInput}
              onChange={(e) => setYoutubeStreamInput(e.target.value)}
              placeholder="e.g., 0gWXWQepgK8 or https://www.youtube.com/watch?v=..."
              className="rounded border border-light-outline-variant bg-light-surface px-3.5 py-2 font-mono text-mono-md"
            />
          </label>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded border border-light-outline-variant px-4 py-2 font-label text-label-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded bg-light-primary px-4 py-2 font-label text-label-lg text-light-on-primary hover:bg-primary-800"
            >
              Schedule Session
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Cancel Live Session"
        message={`Cancel "${deleteTarget?.title}" and release booked seats?`}
        confirmLabel="Cancel Session"
        destructive
      />

      <LiveSessionRoomModal
        session={hostingRoom}
        onClose={() => setHostingRoom(null)}
        isHost
        onToggleLiveStatus={handleToggleStatus}
      />
    </AdminLayout>
  );
};
