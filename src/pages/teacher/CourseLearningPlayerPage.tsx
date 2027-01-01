import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  DownloadCloud,
  ExternalLink,
  FileText,
  Maximize2,
  Pause,
  Play,
  SkipBack,
  SkipForward,
} from 'lucide-react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { EMRC_CHANNEL_URL, getYoutubeThumbnail } from '../../assets/images';
import { CourseReviewsSection } from '../../components/course/CourseReviewsSection';
import { LoadingState } from '../../components/ui/LoadingState';
import { SafeImage } from '../../components/ui/SafeImage';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { services } from '../../services';
import { apiEnrollmentService } from '../../services/api/enrollmentService';
import { Course, CourseLesson, CourseQuestion, Enrollment, ReflectionNote } from '../../types';
import { getRelatedCourses } from '../../utils/courseRecommendations';

export const CourseLearningPlayerPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const requestedLessonId = searchParams.get('lesson');
  const { user } = useAuth();
  const { showToast } = useToast();

  const [course, setCourse] = useState<Course | null>(null);
  const [relatedCourses, setRelatedCourses] = useState<Course[]>([]);
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null);
  const [notes, setNotes] = useState<ReflectionNote[]>([]);
  const [questions, setQuestions] = useState<CourseQuestion[]>([]);
  const [loading, setLoading] = useState(true);

  const [activeLessonId, setActiveLessonId] = useState<string>('');
  const [openModules, setOpenModules] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useState<'overview' | 'notes' | 'resources' | 'qa' | 'reviews'>('overview');

  // Video stage controls
  const [isPlaying, setIsPlaying] = useState(false);
  const [scrubPercent, setScrubPercent] = useState(38);
  const [speed, setSpeed] = useState('1x');
  const [quality, setQuality] = useState('1080p');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [showQuizVideo, setShowQuizVideo] = useState(false);
  const youtubeIframeRef = useRef<HTMLIFrameElement | null>(null);
  const autoCompletedRef = useRef<Set<string>>(new Set());
  const lastSavedTickRef = useRef<number>(0);
  const lastSyncedTickRef = useRef<number>(0);

  const getProgressStorageKey = (uid: string, cid: string, lid: string) =>
    `ou_video_resume_${uid}_${cid}_${lid}`;

  const getSavedSeconds = (uid: string, cid: string, lid: string): number => {
    const serverSec = enrollment?.lessonPositionSeconds?.[lid];
    if (typeof serverSec === 'number' && Number.isFinite(serverSec) && serverSec >= 2) {
      return Math.floor(serverSec);
    }
    try {
      const raw = localStorage.getItem(getProgressStorageKey(uid, cid, lid));
      const parsed = raw ? Number(raw) : 0;
      return Number.isFinite(parsed) && parsed >= 2 ? Math.floor(parsed) : 0;
    } catch {
      return 0;
    }
  };

  const syncPlaybackToServer = (cid: string, lid: string, seconds: number) => {
    const sec = Math.max(0, Math.floor(seconds));
    apiEnrollmentService
      .saveLessonPosition(cid, lid, sec)
      .then((updated) => setEnrollment(updated))
      .catch(() => {
        // Ignore transient sync errors; localStorage still retains position
      });
  };

  const savePlaybackSeconds = (uid: string, cid: string, lid: string, seconds: number, forceSync = false) => {
    const sec = Math.floor(seconds);
    if (sec < 2) return;
    try {
      localStorage.setItem(getProgressStorageKey(uid, cid, lid), String(sec));
    } catch {
      // Ignore storage quota errors
    }
    if (forceSync || Math.abs(sec - lastSyncedTickRef.current) >= 10) {
      lastSyncedTickRef.current = sec;
      syncPlaybackToServer(cid, lid, sec);
    }
  };

  const clearPlaybackSeconds = (uid: string, cid: string, lid: string) => {
    try {
      localStorage.removeItem(getProgressStorageKey(uid, cid, lid));
    } catch {
      // Ignore storage errors
    }
    lastSyncedTickRef.current = 0;
    syncPlaybackToServer(cid, lid, 0);
  };

  // Forms
  const [noteInput, setNoteInput] = useState('');
  const [qaInput, setQaInput] = useState('');

  useDocumentTitle(course ? `${course.title} — Course Player | EMRC Learning Hub` : 'Course Player — EMRC Learning Hub');

  useEffect(() => {
    const teacherId = user?.id || 'usr-teacher-1';
    setLoading(true);
    Promise.all([
      services.courses.getAll(),
      services.enrollments.getEnrollment(teacherId, id || 'crs-1'),
      services.enrollments.getNotes(id || 'crs-1', teacherId),
      services.enrollments.getQuestions(id || 'crs-1'),
    ]).then(([allCourses, enr, loadedNotes, loadedQuestions]) => {
      const targetCourse = allCourses.find((c) => c.id === id) || allCourses[0];
      if (targetCourse) {
        setCourse(targetCourse);
        setRelatedCourses(getRelatedCourses(targetCourse, allCourses, 3));
        const defaultLesson =
          (requestedLessonId &&
          targetCourse.modules.some((m) => m.lessons.some((l) => l.id === requestedLessonId))
            ? requestedLessonId
            : null) ||
          enr?.lastLessonId ||
          targetCourse.modules[1]?.lessons[1]?.id ||
          targetCourse.modules[0]?.lessons[0]?.id ||
          '';
        setActiveLessonId(defaultLesson);
        const initialModules: Record<string, boolean> = {};
        targetCourse.modules.forEach((m) => {
          const containsActive = m.lessons.some((l) => l.id === defaultLesson);
          initialModules[m.id] = containsActive;
        });
        setOpenModules(initialModules);
      }
      setEnrollment(enr || null);
      setNotes(loadedNotes);
      setQuestions(loadedQuestions);
      setLoading(false);
    });
  }, [id, user]);

  // Simulated video scrubber timer when playing
  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setScrubPercent((prev) => (prev >= 100 ? 100 : prev + 1));
    }, 1000);
    return () => clearInterval(interval);
  }, [isPlaying]);

  const flatLessons = useMemo(() => {
    if (!course) return [];
    return course.modules.flatMap((m) => m.lessons.map((l) => ({ moduleTitle: m.title, lesson: l })));
  }, [course]);

  const currentIndex = flatLessons.findIndex((item) => item.lesson.id === activeLessonId);
  const currentEntry = currentIndex >= 0 ? flatLessons[currentIndex] : flatLessons[0];
  const currentLesson: CourseLesson | undefined = currentEntry?.lesson;

  const teacherId = user?.id || 'usr-teacher-1';
  const completedIds = enrollment?.completedLessonIds || [];

  const handleAutoCompleteLesson = useCallback(
    async (lessonId: string) => {
      if (!lessonId || !course) return;
      if (completedIds.includes(lessonId) || autoCompletedRef.current.has(lessonId)) return;
      autoCompletedRef.current.add(lessonId);
      const updated = await services.enrollments.toggleLessonComplete(teacherId, course.id, lessonId);
      setEnrollment(updated);
      showToast(
        `Video completed! Lesson automatically marked complete (${updated.progressPercent}%).`
      );
    },
    [completedIds, course, showToast, teacherId]
  );

  // Auto-complete when YouTube iframe finishes playing (playerState === 0)
  useEffect(() => {
    if (!isPlaying || !currentLesson?.youtubeVideoId) return;
    const onMessage = (event: MessageEvent) => {
      if (typeof event.data !== 'string') return;
      if (!event.origin.includes('youtube.com')) return;
      try {
        const parsed = JSON.parse(event.data);
        const state =
          parsed?.event === 'onStateChange'
            ? parsed.info
            : parsed?.event === 'infoDelivery'
            ? parsed?.info?.playerState
            : undefined;
        const ytTime = parsed?.info?.currentTime;
        if (typeof ytTime === 'number' && course && Math.abs(ytTime - lastSavedTickRef.current) >= 3) {
          lastSavedTickRef.current = ytTime;
          savePlaybackSeconds(teacherId, course.id, currentLesson.id, ytTime);
        }
        if (state === 0) {
          if (course) clearPlaybackSeconds(teacherId, course.id, currentLesson.id);
          handleAutoCompleteLesson(currentLesson.id);
        }
      } catch {
        // Ignore non-JSON postMessage payloads
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [currentLesson?.id, currentLesson?.youtubeVideoId, handleAutoCompleteLesson, isPlaying]);

  // Auto-complete if user scrubs Stage Controls to 100% on a video lesson
  useEffect(() => {
    if (scrubPercent >= 100 && currentLesson?.type === 'video') {
      handleAutoCompleteLesson(currentLesson.id);
    }
  }, [scrubPercent, currentLesson?.id, currentLesson?.type, handleAutoCompleteLesson]);

  if (loading || !course) {
    return <LoadingState label="Loading training player..." />;
  }

  const totalLessons = flatLessons.length;
  const completedCount = completedIds.length;
  const progressPercent = enrollment?.progressPercent ?? Math.round((completedCount / Math.max(1, totalLessons)) * 100);
  const isLessonOffline = enrollment?.offlineDownloadedLessonIds.includes(activeLessonId) ?? false;
  const isBookmarked = enrollment?.bookmarkedLessonIds.includes(activeLessonId) ?? false;

  const currentMinutes = Math.floor(((currentLesson?.durationMinutes || 18) * scrubPercent) / 100);
  const currentSeconds = (scrubPercent * 7) % 60;
  const formattedTime = `${String(currentMinutes).padStart(2, '0')}:${String(currentSeconds).padStart(2, '0')} / ${
    currentLesson?.duration || '18:40'
  }`;

  const handleToggleLessonComplete = async (lessonId: string) => {
    const updated = await services.enrollments.toggleLessonComplete(teacherId, course.id, lessonId);
    setEnrollment(updated);
    if (!updated.completedLessonIds.includes(lessonId)) {
      autoCompletedRef.current.delete(lessonId);
    }
    showToast(`Progress updated: ${updated.progressPercent}% complete`);
  };

  const handleToggleOffline = async () => {
    const updated = await services.enrollments.toggleLessonOffline(teacherId, course.id, activeLessonId);
    setEnrollment(updated);
    showToast(
      updated.offlineDownloadedLessonIds.includes(activeLessonId)
        ? 'Lesson downloaded for offline classroom viewing.'
        : 'Removed offline copy for this lesson.',
      'info'
    );
  };

  const handleToggleBookmark = async () => {
    const updated = await services.enrollments.toggleBookmark(teacherId, course.id, activeLessonId);
    setEnrollment(updated);
    showToast(
      updated.bookmarkedLessonIds.includes(activeLessonId) ? 'Lesson bookmarked.' : 'Bookmark removed.',
      'info'
    );
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteInput.trim()) return;
    const created = await services.enrollments.addNote({
      courseId: course.id,
      lessonId: activeLessonId,
      teacherId,
      timestampLabel: formattedTime.split(' / ')[0],
      content: noteInput.trim(),
    });
    setNotes((prev) => [created, ...prev]);
    setNoteInput('');
    showToast('Reflection note saved.');
  };

  const handleAskQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!qaInput.trim()) return;
    const created = await services.enrollments.addQuestion({
      courseId: course.id,
      lessonId: activeLessonId,
      authorName: `${user?.name || 'Dr. Kavitha Rao'} (${user?.subject || 'OU Faculty'})`,
      authorRoleLabel: user?.role === 'student' ? 'Student' : 'Teacher',
      question: qaInput.trim(),
    });
    setQuestions((prev) => [created, ...prev]);
    setQaInput('');
    showToast(
      user?.role === 'student'
        ? 'Question posted to Course Q&A.'
        : 'Question posted to Master Trainer Q&A.'
    );
  };

  const handleDownloadMaterial = (title: string) => {
    const blob = new Blob(
      [`EMRC Learning Hub Teacher Training Resource\nCourse: ${course.title}\nFile: ${title}\nDownloaded by: ${user?.name || 'Teacher'}`],
      { type: 'text/plain;charset=utf-8' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = title;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Downloaded ${title}`);
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setActiveLessonId(flatLessons[currentIndex - 1].lesson.id);
      setScrubPercent(0);
      setQuizSubmitted(false);
      setShowQuizVideo(false);
    }
  };

  const handleNext = () => {
    if (currentIndex < flatLessons.length - 1) {
      setActiveLessonId(flatLessons[currentIndex + 1].lesson.id);
      setScrubPercent(0);
      setQuizSubmitted(false);
      setShowQuizVideo(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      {/* Player Top Bar */}
      <header className="sticky top-0 z-30 flex min-h-16 items-center justify-between gap-2 sm:gap-4 border-b border-light-surface-container bg-light-surface-container-lowest px-4 sm:px-6 py-2">
        <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
          <Link
            to={user?.role === 'student' ? '/student/dashboard' : '/teacher/dashboard'}
            className="inline-flex items-center gap-1.5 sm:gap-2 rounded border border-light-outline-variant bg-light-surface-container-lowest px-2.5 sm:px-3 py-1.5 font-label text-label-md sm:text-label-lg text-light-on-surface hover:bg-light-surface-container-low transition-colors shrink-0"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Dashboard</span>
          </Link>
          <div className="min-w-0">
            <p className="font-title text-title-md text-light-on-surface truncate">{course.title}</p>
            <p className="font-body text-body-sm text-light-on-surface-variant truncate">
              {currentEntry?.moduleTitle} · {currentLesson?.title}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <div className="hidden sm:flex items-center gap-3">
            <div className="w-36 h-2 rounded-full bg-light-surface-container">
              <div
                className="h-2 rounded-full bg-light-primary transition-all"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <span className="font-label text-label-md tabular-nums text-light-on-surface">
              {progressPercent}% complete
            </span>
          </div>

          <button
            type="button"
            onClick={handleToggleOffline}
            className={`inline-flex items-center gap-2 rounded border px-3.5 py-1.5 font-label text-label-lg transition-colors ${
              isLessonOffline
                ? 'border-success bg-success-container text-on-success-container'
                : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low'
            }`}
          >
            <DownloadCloud className="h-4 w-4" aria-hidden="true" />
            <span className="hidden md:inline">{isLessonOffline ? 'Saved Offline' : 'Save Offline'}</span>
          </button>

          <button
            type="button"
            onClick={handleToggleBookmark}
            aria-label="Bookmark lesson"
            className={`inline-flex h-9 w-9 items-center justify-center rounded border transition-colors ${
              isBookmarked
                ? 'border-light-primary bg-light-primary-container text-light-primary'
                : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:text-light-primary'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Main Split Workspace: Video + Tabs (Left) | Curriculum Sidebar (Right) */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12">
        <main className={`${isFullscreen ? 'lg:col-span-12' : 'lg:col-span-8'} flex flex-col`}>
          {/* Video / Quiz Stage */}
          <div className="relative bg-dark-surface-container-lowest text-dark-on-surface">
            {currentLesson?.type === 'quiz' &&
            currentLesson.quizQuestions &&
            currentLesson.quizQuestions.length > 0 &&
            !showQuizVideo ? (
              <div className="p-5 sm:p-8 bg-light-surface text-light-on-surface border-b border-light-surface-container">
                <div className="max-w-3xl mx-auto flex flex-col gap-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-light-primary-container px-2.5 py-0.5 font-label text-label-sm text-light-on-primary-container">
                        Checkpoint Quiz · Pass {currentLesson.passingScorePercent ?? 70}%
                      </span>
                      <h2 className="font-headline text-headline-md text-light-on-surface mt-1">
                        {currentLesson.title}
                      </h2>
                    </div>
                    {currentLesson.quizUrl && (
                      <a
                        href={currentLesson.quizUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded border border-light-primary bg-light-surface-container-lowest px-3 py-1.5 font-label text-label-md text-light-primary hover:bg-light-primary hover:text-light-on-primary transition-colors"
                      >
                        <ExternalLink className="h-4 w-4" />
                        <span>Open Quiz URL</span>
                      </a>
                    )}
                    {currentLesson.youtubeVideoId && (
                      <button
                        type="button"
                        onClick={() => {
                          setShowQuizVideo(true);
                          setIsPlaying(true);
                        }}
                        className="inline-flex items-center gap-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-1.5 font-label text-label-md text-light-primary hover:border-light-primary"
                      >
                        <Play className="h-4 w-4" />
                        <span>Watch Walkthrough Video</span>
                      </button>
                    )}
                  </div>

                  <div className="flex flex-col gap-3">
                    {currentLesson.quizQuestions.map((q, qIdx) => (
                      <div
                        key={q.id}
                        className="rounded-md border border-light-surface-container bg-light-surface-container-lowest p-4 flex flex-col gap-2.5"
                      >
                        <p className="font-title text-title-sm text-light-on-surface">
                          Q{qIdx + 1}. {q.prompt}
                        </p>
                        <div className="flex flex-col gap-2">
                          {q.options.map((opt, optIdx) => {
                            const chosen = quizAnswers[q.id] === optIdx;
                            const isCorrect = q.correctOptionIndex === optIdx;
                            return (
                              <label
                                key={optIdx}
                                className={`flex items-center gap-2.5 rounded border px-3 py-2 cursor-pointer font-body text-body-sm transition-colors ${
                                  quizSubmitted && isCorrect
                                    ? 'border-success bg-success-container/30 text-light-on-surface'
                                    : quizSubmitted && chosen && !isCorrect
                                    ? 'border-light-error bg-light-error-container/30 text-light-on-surface'
                                    : chosen
                                    ? 'border-light-primary bg-light-primary-container/25'
                                    : 'border-light-surface-container bg-light-surface'
                                }`}
                              >
                                <input
                                  type="radio"
                                  name={`player-quiz-${q.id}`}
                                  checked={chosen}
                                  onChange={() => {
                                    setQuizAnswers((prev) => ({ ...prev, [q.id]: optIdx }));
                                    setQuizSubmitted(false);
                                  }}
                                  className="text-light-primary focus:ring-light-primary"
                                />
                                <span>{opt}</span>
                              </label>
                            );
                          })}
                        </div>
                        {quizSubmitted && q.explanation && (
                          <p className="font-body text-body-sm text-light-on-surface-variant bg-light-surface px-3 py-2 rounded">
                            {q.explanation}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        const questions = currentLesson.quizQuestions || [];
                        const correct = questions.reduce(
                          (acc, q) => acc + (quizAnswers[q.id] === q.correctOptionIndex ? 1 : 0),
                          0
                        );
                        const pct = Math.round((correct / Math.max(1, questions.length)) * 100);
                        setQuizSubmitted(true);
                        const passMark = currentLesson.passingScorePercent ?? 70;
                        if (pct >= passMark) {
                          if (!completedIds.includes(currentLesson.id)) {
                            handleToggleLessonComplete(currentLesson.id);
                          }
                          showToast(`Quiz passed with ${pct}%!`);
                        } else {
                          showToast(`Scored ${pct}%. Need ${passMark}% to pass.`, 'info');
                        }
                      }}
                      className="rounded bg-light-primary px-5 py-2.5 font-label text-label-lg text-light-on-primary hover:bg-primary-800"
                    >
                      Submit Quiz Answers
                    </button>

                    {quizSubmitted && (
                      <span className="font-label text-label-lg text-light-primary">
                        Score:{' '}
                        {currentLesson.quizQuestions.reduce(
                          (acc, q) => acc + (quizAnswers[q.id] === q.correctOptionIndex ? 1 : 0),
                          0
                        )}
                        /{currentLesson.quizQuestions.length} (
                        {Math.round(
                          (currentLesson.quizQuestions.reduce(
                            (acc, q) => acc + (quizAnswers[q.id] === q.correctOptionIndex ? 1 : 0),
                            0
                          ) /
                            Math.max(1, currentLesson.quizQuestions.length)) *
                            100
                        )}
                        %)
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ) : (
            <div className="relative aspect-video w-full overflow-hidden">
              {currentLesson?.type === 'quiz' && showQuizVideo && (
                <button
                  type="button"
                  onClick={() => setShowQuizVideo(false)}
                  className="absolute left-3 top-3 z-20 rounded-full bg-light-primary px-3 py-1 font-label text-label-sm text-light-on-primary shadow"
                >
                  Back to Quiz Questions
                </button>
              )}
              {isPlaying && currentLesson?.uploadedVideoUrl ? (
                <video
                  key={currentLesson.uploadedVideoUrl}
                  src={currentLesson.uploadedVideoUrl}
                  controls
                  autoPlay
                  onLoadedMetadata={(e) => {
                    const resumeSec = getSavedSeconds(teacherId, course.id, currentLesson.id);
                    if (resumeSec >= 2 && e.currentTarget.duration > resumeSec + 2) {
                      e.currentTarget.currentTime = resumeSec;
                    }
                  }}
                  onTimeUpdate={(e) => {
                    const now = e.currentTarget.currentTime;
                    if (Math.abs(now - lastSavedTickRef.current) >= 2) {
                      lastSavedTickRef.current = now;
                      savePlaybackSeconds(teacherId, course.id, currentLesson.id, now);
                    }
                  }}
                  onPause={(e) => {
                    savePlaybackSeconds(teacherId, course.id, currentLesson.id, e.currentTarget.currentTime, true);
                  }}
                  onEnded={() => {
                    clearPlaybackSeconds(teacherId, course.id, currentLesson.id);
                    handleAutoCompleteLesson(currentLesson.id);
                  }}
                  className="h-full w-full"
                />
              ) : isPlaying && currentLesson?.youtubeVideoId ? (
                <>
                  <iframe
                    ref={youtubeIframeRef}
                    key={currentLesson.youtubeVideoId}
                    src={`https://www.youtube.com/embed/${currentLesson.youtubeVideoId}?autoplay=1&rel=0&enablejsapi=1${
                      getSavedSeconds(teacherId, course.id, currentLesson.id) >= 2
                        ? `&start=${getSavedSeconds(teacherId, course.id, currentLesson.id)}`
                        : ''
                    }`}
                    title={currentLesson.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    onLoad={() => {
                      youtubeIframeRef.current?.contentWindow?.postMessage(
                        JSON.stringify({ event: 'listening', id: currentLesson.id }),
                        '*'
                      );
                    }}
                    className="h-full w-full border-0"
                  />
                  <div className="absolute right-3 top-3 flex items-center gap-2 z-10">
                    <a
                      href={`https://www.youtube.com/watch?v=${currentLesson.youtubeVideoId}${
                        course.youtubePlaylistId ? `&list=${course.youtubePlaylistId}` : ''
                      }`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-dark-surface-container-lowest/90 px-3 py-1 font-label text-label-md text-dark-on-surface hover:text-dark-primary"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>YouTube (@EmrcOsmania)</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setIsPlaying(false)}
                      className="rounded-full bg-dark-surface-container-lowest/90 px-3 py-1 font-label text-label-md text-dark-on-surface hover:text-dark-primary"
                    >
                      Stage Controls
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <SafeImage
                    src={
                      currentLesson?.youtubeVideoId
                        ? getYoutubeThumbnail(currentLesson.youtubeVideoId)
                        : course.thumbnail
                    }
                    alt={currentLesson?.title || course.title}
                    className="h-full w-full object-cover opacity-85"
                  />
                  <div className="absolute inset-0 bg-dark-surface/40 flex flex-col justify-between p-2.5 sm:p-5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-dark-surface-container-low px-2.5 sm:px-3 py-1 font-label text-label-sm sm:text-label-md text-dark-on-surface truncate max-w-[65%]">
                        {isLessonOffline ? 'Offline Ready' : `EMRC Osmania · HD ${quality}`}
                      </span>
                      <div className="flex items-center gap-2">
                        {isLessonOffline && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-success px-2.5 py-1 font-label text-label-sm sm:text-label-md text-on-success">
                            <CheckCircle2 className="h-3.5 w-3.5" /> <span className="hidden sm:inline">Downloaded for</span> Offline
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Center Play Button */}
                    <div className="flex items-center justify-center">
                      <button
                        type="button"
                        onClick={() => setIsPlaying((p) => !p)}
                        aria-label="Play or pause video"
                        className="inline-flex h-12 w-12 sm:h-16 sm:w-16 items-center justify-center rounded-full bg-light-primary text-light-on-primary shadow-md hover:bg-primary-800 transition-transform hover:scale-105"
                      >
                        {isPlaying ? (
                          <Pause className="h-6 w-6 sm:h-7 sm:w-7 fill-current" />
                        ) : (
                          <Play className="h-6 w-6 sm:h-7 sm:w-7 fill-current ml-0.5" />
                        )}
                      </button>
                    </div>

                    {/* Bottom Video Controls */}
                    <div className="flex flex-col gap-1.5 sm:gap-2.5 rounded-md bg-dark-surface-container-lowest/95 px-2.5 sm:px-4 py-2 sm:py-3">
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={scrubPercent}
                        onChange={(e) => setScrubPercent(Number(e.target.value))}
                        aria-label="Seek video"
                        className="w-full accent-light-primary cursor-pointer"
                      />
                      <div className="flex items-center justify-between gap-2 sm:gap-4 flex-wrap">
                        <div className="flex items-center gap-2 sm:gap-3">
                          <button
                            type="button"
                            onClick={handlePrev}
                            disabled={currentIndex <= 0}
                            className="inline-flex items-center gap-1 font-label text-label-sm sm:text-label-md text-dark-on-surface hover:text-dark-primary disabled:opacity-40"
                          >
                            <SkipBack className="h-4 w-4" /> <span className="hidden sm:inline">Prev</span>
                          </button>
                          <button
                            type="button"
                            onClick={handleNext}
                            disabled={currentIndex >= flatLessons.length - 1}
                            className="inline-flex items-center gap-1 font-label text-label-sm sm:text-label-md text-dark-on-surface hover:text-dark-primary disabled:opacity-40"
                          >
                            <span className="hidden sm:inline">Next</span> <SkipForward className="h-4 w-4" />
                          </button>
                          <span className="font-mono text-label-sm sm:text-mono-md tabular-nums text-dark-on-surface ml-1 sm:ml-2">
                            {formattedTime}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5 sm:gap-3">
                          <select
                            value={speed}
                            onChange={(e) => setSpeed(e.target.value)}
                            aria-label="Playback speed"
                            className="rounded border border-dark-outline-variant bg-dark-surface-container-low px-2 py-1 font-mono text-mono-md text-dark-on-surface focus:outline-none"
                          >
                            <option value="1x">1.0x</option>
                            <option value="1.25x">1.25x</option>
                            <option value="1.5x">1.5x</option>
                            <option value="2x">2.0x</option>
                          </select>
                          <select
                            value={quality}
                            onChange={(e) => setQuality(e.target.value)}
                            aria-label="Video quality"
                            className="rounded border border-dark-outline-variant bg-dark-surface-container-low px-2 py-1 font-mono text-mono-md text-dark-on-surface focus:outline-none"
                          >
                            <option value="1080p">1080p</option>
                            <option value="720p">720p</option>
                            <option value="480p">480p</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => setIsFullscreen((f) => !f)}
                            aria-label="Toggle stage expand"
                            className="text-dark-on-surface hover:text-dark-primary"
                          >
                            <Maximize2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
            )}
          </div>

          {/* Tabs Section below Video */}
          <div className="p-6 flex-1 bg-light-surface-container-lowest">
            <div role="tablist" aria-label="Training workspace" className="flex flex-wrap items-center gap-6 border-b border-light-surface-container">
              {[
                { id: 'overview', label: 'Overview' },
                { id: 'notes', label: `Reflection Notes (${notes.length})` },
                { id: 'resources', label: `Lesson Plans (${course.materials.length})` },
                {
                  id: 'qa',
                  label: `${user?.role === 'student' ? 'Course Q&A' : 'Teacher Q&A'} (${questions.length})`,
                },
                { id: 'reviews', label: `Ratings & Reviews (${course.rating} ★)` },
              ].map((t) => {
                const selected = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveTab(t.id as typeof activeTab)}
                    className={`border-b-2 pb-3 font-label text-label-lg transition-colors ${
                      selected
                        ? 'border-light-primary text-light-primary'
                        : 'border-transparent text-light-on-surface-variant hover:text-light-on-surface'
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>

            {activeTab === 'overview' && (
              <div className="pt-6 flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-headline text-headline-md text-light-on-surface">
                    {currentLesson?.title}
                  </h2>
                  <button
                    type="button"
                    onClick={() => handleToggleLessonComplete(activeLessonId)}
                    className={`inline-flex items-center gap-2 rounded px-4 py-2 font-label text-label-lg transition-colors ${
                      completedIds.includes(activeLessonId)
                        ? 'bg-success-container text-on-success-container'
                        : 'bg-light-primary text-light-on-primary hover:bg-primary-800'
                    }`}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>
                      {completedIds.includes(activeLessonId) ? 'Lesson Completed' : 'Mark as Complete'}
                    </span>
                  </button>
                </div>

                <p className="font-body text-body-md text-light-on-surface-variant max-w-prose">
                  {currentLesson?.summary || course.description}
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <div className="flex items-center gap-2.5 rounded border border-light-surface-container bg-light-surface p-3">
                    <SafeImage
                      src={course.trainerAvatar}
                      fallbackType="avatar"
                      alt={course.trainerName}
                      className="h-10 w-10 rounded-full object-cover"
                    />
                    <div>
                      <p className="font-label text-label-lg text-light-on-surface">{course.trainerName}</p>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {course.trainerTitle}
                      </p>
                    </div>
                  </div>

                  <a
                    href={course.youtubePlaylistUrl || EMRC_CHANNEL_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded border border-light-outline-variant bg-light-surface px-4 py-2.5 font-label text-label-md text-light-primary hover:border-light-primary transition-colors"
                  >
                    <ExternalLink className="h-4 w-4" />
                    <span>EMRC Osmania Playlist (@EmrcOsmania)</span>
                  </a>
                </div>

                {relatedCourses.length > 0 && (
                  <div className="mt-4 pt-5 border-t border-light-surface-container flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-title text-title-md text-light-on-surface">
                        {course.targetAudienceRole === 'student'
                          ? 'Relevant Related Courses'
                          : 'Relevant Related Trainings'}
                      </h3>
                      <span className="font-body text-body-sm text-light-on-surface-variant">
                        Recommended next in this track
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                      {relatedCourses.map((rel) => (
                        <Link
                          key={rel.id}
                          to={`/courses/${rel.id}`}
                          className="card-interactive rounded border border-light-surface-container bg-light-surface overflow-hidden hover:border-light-primary flex flex-col"
                        >
                          <SafeImage
                            src={rel.thumbnail}
                            alt={rel.title}
                            className="h-28 w-full object-cover"
                          />
                          <div className="p-3 flex flex-col gap-1">
                            <span className="font-label text-[11px] text-light-tertiary truncate">
                              {rel.categoryName}
                            </span>
                            <p className="font-title text-title-sm text-light-on-surface line-clamp-2">
                              {rel.title}
                            </p>
                            <p className="font-body text-body-sm text-light-on-surface-variant">
                              {rel.trainerName} · {rel.rating} ★
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'notes' && (
              <div className="pt-6 flex flex-col gap-4">
                <form onSubmit={handleAddNote} className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="text"
                    value={noteInput}
                    onChange={(e) => setNoteInput(e.target.value)}
                    placeholder={`Add a classroom reflection note at ${formattedTime.split(' / ')[0]}...`}
                    className="flex-1 rounded border border-light-outline-variant bg-light-surface px-3.5 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="rounded bg-light-primary px-4 py-2 font-label text-label-lg text-light-on-primary hover:bg-primary-800"
                  >
                    Save Note
                  </button>
                </form>

                <div className="flex flex-col gap-3">
                  {notes.map((n) => (
                    <div
                      key={n.id}
                      className="rounded border border-light-surface-container bg-light-surface p-4 flex items-start gap-3"
                    >
                      <span className="rounded bg-light-primary-container px-2 py-0.5 font-mono text-mono-md text-light-on-primary-container shrink-0">
                        {n.timestampLabel}
                      </span>
                      <p className="font-body text-body-md text-light-on-surface">{n.content}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'resources' && (
              <div className="pt-6 flex flex-col gap-3">
                {course.materials.length === 0 ? (
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    No downloadable worksheets attached to this module yet.
                  </p>
                ) : (
                  course.materials.map((mat) => (
                    <div
                      key={mat.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded border border-light-surface-container bg-light-surface p-4"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <FileText className="h-5 w-5 text-light-primary shrink-0" />
                        <div className="min-w-0">
                          <p className="font-label text-label-lg text-light-on-surface truncate">
                            {mat.title}
                          </p>
                          <p className="font-body text-body-sm text-light-on-surface-variant">
                            {mat.fileType} · {mat.size} — {mat.description}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDownloadMaterial(mat.title)}
                        className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-1.5 font-label text-label-lg text-light-on-surface hover:border-light-primary hover:text-light-primary shrink-0"
                      >
                        Download
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'qa' && (
              <div className="pt-6 flex flex-col gap-4">
                <form onSubmit={handleAskQuestion} className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="text"
                    value={qaInput}
                    onChange={(e) => setQaInput(e.target.value)}
                    placeholder={
                      user?.role === 'student'
                        ? 'Ask the course faculty a subject or concept question...'
                        : 'Ask the Master Trainer a classroom implementation question...'
                    }
                    className="flex-1 rounded border border-light-outline-variant bg-light-surface px-3.5 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="rounded bg-light-primary px-4 py-2 font-label text-label-lg text-light-on-primary hover:bg-primary-800"
                  >
                    Ask Q&amp;A
                  </button>
                </form>

                {course.qaAdminGroup && course.qaAdminGroup.length > 0 && (
                  <div className="rounded border border-light-surface-container bg-light-surface p-3 flex flex-wrap items-center gap-2">
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      Assigned Teacher Admin Q&amp;A Group:
                    </span>
                    {course.qaAdminGroup.map((mentor) => (
                      <span
                        key={mentor}
                        className="rounded-full bg-light-primary-container px-2.5 py-0.5 font-label text-label-sm text-light-on-primary-container"
                      >
                        {mentor}
                      </span>
                    ))}
                  </div>
                )}

                {questions.map((q) => (
                  <div
                    key={q.id}
                    className="rounded border border-light-surface-container bg-light-surface p-4 flex flex-col gap-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-label text-label-lg text-light-on-surface">{q.authorName}</span>
                      <span className="font-body text-body-sm text-light-outline">{q.createdAtLabel}</span>
                    </div>
                    <p className="font-body text-body-md text-light-on-surface-variant">{q.question}</p>
                    {q.answer && (
                      <div className="mt-2 border-l-2 border-light-primary pl-3">
                        <p className="font-label text-label-md text-light-primary">{q.answeredBy}</p>
                        <p className="font-body text-body-sm text-light-on-surface-variant">{q.answer}</p>
                      </div>
                    )}
                    {(user?.role === 'teacher_admin' || user?.role === 'admin') && !q.answer && (
                      <form
                        onSubmit={async (e) => {
                          e.preventDefault();
                          const form = e.currentTarget;
                          const input = form.elements.namedItem('reply') as HTMLInputElement;
                          const val = input?.value.trim();
                          if (!val) return;
                          const updated = await services.enrollments.answerQuestion(
                            q.id,
                            val,
                            `${user.name} (Teacher Admin)`
                          );
                          setQuestions((prev) =>
                            prev.map((item) => (item.id === updated.id ? updated : item))
                          );
                          input.value = '';
                          showToast('Answer posted to Q&A.');
                        }}
                        className="mt-2 flex gap-2"
                      >
                        <input
                          name="reply"
                          type="text"
                          placeholder="Reply as Teacher Admin..."
                          className="flex-1 rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-1.5 font-body text-body-sm focus:border-light-primary focus:outline-none"
                        />
                        <button
                          type="submit"
                          className="rounded bg-light-primary px-3 py-1.5 font-label text-label-sm text-light-on-primary hover:bg-primary-800"
                        >
                          Answer
                        </button>
                      </form>
                    )}
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="pt-6">
                <CourseReviewsSection
                  courseId={course.id}
                  baseRating={course.rating}
                  baseReviewCount={course.reviewCount}
                />
              </div>
            )}
          </div>
        </main>

        {/* Right Sidebar: Training Curriculum */}
        {!isFullscreen && (
          <aside className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-light-surface-container bg-light-surface-container-lowest flex flex-col">
            <div className="flex items-center justify-between border-b border-light-surface-container px-5 py-4">
              <h2 className="font-title text-title-md text-light-on-surface">
                {user?.role === 'student' ? 'Course Modules' : 'Training Modules'}
              </h2>
              <span className="font-body text-body-sm tabular-nums text-light-on-surface-variant">
                {completedCount} / {totalLessons} items
              </span>
            </div>

            <div className="flex-1 divide-y divide-light-surface-container-low">
              {course.modules.map((mod) => {
                const isOpen = Boolean(openModules[mod.id]);
                const modCompleted = mod.lessons.filter((l) => completedIds.includes(l.id)).length;
                const modMinutes = mod.lessons.reduce((s, l) => s + l.durationMinutes, 0);

                return (
                  <div key={mod.id}>
                    <button
                      type="button"
                      onClick={() => setOpenModules((prev) => ({ ...prev, [mod.id]: !prev[mod.id] }))}
                      aria-expanded={isOpen}
                      className="w-full flex items-center justify-between bg-light-surface-container-low/60 px-5 py-3.5 text-left"
                    >
                      <div>
                        <p className="font-label text-label-lg text-light-on-surface">{mod.title}</p>
                        <p className="font-body text-body-sm tabular-nums text-light-on-surface-variant">
                          {modCompleted} / {mod.lessons.length} · {modMinutes}m
                        </p>
                      </div>
                      {isOpen ? (
                        <ChevronDown className="h-4 w-4 text-light-primary" />
                      ) : (
                        <ChevronRight className="h-4 w-4 text-light-outline" />
                      )}
                    </button>

                    {isOpen && (
                      <div className="divide-y divide-light-surface-container-low">
                        {mod.lessons.map((lesson) => {
                          const isActive = lesson.id === activeLessonId;
                          const isDone = completedIds.includes(lesson.id);

                          return (
                            <div
                              key={lesson.id}
                              onClick={() => {
                                setActiveLessonId(lesson.id);
                                setScrubPercent(0);
                                setQuizSubmitted(false);
                                setShowQuizVideo(false);
                              }}
                              className={`flex items-center gap-3 px-5 py-3 cursor-pointer transition-colors ${
                                isActive
                                  ? 'bg-light-primary-container/40 border-l-2 border-light-primary'
                                  : 'hover:bg-light-surface'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={isDone}
                                onClick={(e) => e.stopPropagation()}
                                onChange={() => handleToggleLessonComplete(lesson.id)}
                                aria-label={`Mark ${lesson.title} completed`}
                                className="rounded border-light-outline-variant text-light-primary focus:ring-light-primary cursor-pointer"
                              />
                              <span
                                className={`flex-1 ${
                                  isActive
                                    ? 'font-label text-label-lg text-light-primary'
                                    : 'font-body text-body-sm text-light-on-surface'
                                }`}
                              >
                                {lesson.title}
                              </span>
                              <span
                                className={`font-mono text-mono-md ${
                                  isActive ? 'text-light-primary' : 'text-light-outline'
                                }`}
                              >
                                {lesson.duration}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
};
