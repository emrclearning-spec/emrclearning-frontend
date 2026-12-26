import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  GraduationCap,
  LogOut,
  MessageSquare,
  Search,
  Send,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { EmptyState } from '../../components/ui/EmptyState';
import { LoadingState } from '../../components/ui/LoadingState';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { AdminLayout } from '../../layouts/AdminLayout';
import { services } from '../../services';
import { Course, CourseQuestion } from '../../types';

export const TeacherAdminQaPage: React.FC = () => {
  useDocumentTitle('Teacher Admin Q&A Desk — EMRC Learning Hub');
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [courses, setCourses] = useState<Course[]>([]);
  const [questions, setQuestions] = useState<CourseQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusTab, setStatusTab] = useState<'pending' | 'answered' | 'all'>('pending');
  const [searchQuery, setSearchQuery] = useState('');
  const [draftAnswers, setDraftAnswers] = useState<Record<string, string>>({});

  useEffect(() => {
    Promise.all([services.courses.getAll(), services.enrollments.getAllQuestions()]).then(
      ([c, q]) => {
        setCourses(c);
        setQuestions(q);
        setLoading(false);
      }
    );
  }, []);

  const assignedCourses = useMemo(() => {
    if (!user || user.role === 'admin') return courses;
    const matching = courses.filter(
      (c) =>
        (c.qaAdminGroup && c.qaAdminGroup.includes(user.name)) ||
        c.trainerName === user.name
    );
    return matching.length > 0 ? matching : courses;
  }, [courses, user]);

  const filteredQuestions = useMemo(() => {
    const qText = searchQuery.trim().toLowerCase();
    return questions.filter((q) => {
      const isAnswered = Boolean(q.answer?.trim());
      const tabOk =
        statusTab === 'all' ||
        (statusTab === 'pending' && !isAnswered) ||
        (statusTab === 'answered' && isAnswered);
      const course = courses.find((c) => c.id === q.courseId);
      const textOk =
        !qText ||
        q.question.toLowerCase().includes(qText) ||
        q.authorName.toLowerCase().includes(qText) ||
        (course?.title.toLowerCase().includes(qText) ?? false);
      return tabOk && textOk;
    });
  }, [questions, statusTab, searchQuery, courses]);

  const handleAnswerSubmit = async (e: React.FormEvent, qItem: CourseQuestion) => {
    e.preventDefault();
    const answerText = (draftAnswers[qItem.id] ?? qItem.answer ?? '').trim();
    if (!answerText || !user) return;
    const updated = await services.enrollments.answerQuestion(
      qItem.id,
      answerText,
      `${user.name} (Teacher Admin)`
    );
    setQuestions((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
    setDraftAnswers((prev) => {
      const next = { ...prev };
      delete next[qItem.id];
      return next;
    });
    showToast('Answer posted to video Q&A.');
  };

  const pendingCount = questions.filter((q) => !q.answer?.trim()).length;
  const answeredCount = questions.filter((q) => Boolean(q.answer?.trim())).length;

  const content = loading ? (
    <LoadingState label="Loading Teacher Admin Q&A desk..." />
  ) : (
    <div className="flex flex-col gap-6">
      <div className="animate-fade-in-up flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-light-primary-container px-3 py-1 font-label text-label-sm text-light-on-primary-container mb-2">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Teacher Admin Q&amp;A Group</span>
          </span>
          <h1 className="font-headline text-headline-lg text-light-on-surface">
            Video Q&amp;A Answer Desk
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant mt-1">
            Answer learner questions across your assigned course videos and live modules.
          </p>
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="h-4 w-4 text-light-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search questions or courses..."
            className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest pl-10 pr-4 py-2 font-body text-body-md focus:border-light-primary focus:outline-none"
          />
        </div>
      </div>

      {/* KPI Row */}
      <div className="animate-fade-in-up animate-delay-100 grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card-interactive rounded-md border border-light-surface-container bg-light-surface-container-lowest p-4 shadow-sm">
          <p className="font-label text-label-md text-light-on-surface-variant">Needs Answer</p>
          <p className="font-headline text-headline-md tabular-nums text-warning mt-1">
            {pendingCount}
          </p>
        </div>
        <div className="card-interactive rounded-md border border-light-surface-container bg-light-surface-container-lowest p-4 shadow-sm">
          <p className="font-label text-label-md text-light-on-surface-variant">Answered</p>
          <p className="font-headline text-headline-md tabular-nums text-success mt-1">
            {answeredCount}
          </p>
        </div>
        <div className="card-interactive rounded-md border border-light-surface-container bg-light-surface-container-lowest p-4 shadow-sm">
          <p className="font-label text-label-md text-light-on-surface-variant">Total Questions</p>
          <p className="font-headline text-headline-md tabular-nums text-light-on-surface mt-1">
            {questions.length}
          </p>
        </div>
        <div className="card-interactive rounded-md border border-light-surface-container bg-light-surface-container-lowest p-4 shadow-sm">
          <p className="font-label text-label-md text-light-on-surface-variant">Assigned Courses</p>
          <p className="font-headline text-headline-md tabular-nums text-light-primary mt-1">
            {assignedCourses.length}
          </p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: 'pending', label: `Needs Answer (${pendingCount})` },
            { id: 'answered', label: `Answered (${answeredCount})` },
            { id: 'all', label: `All Questions (${questions.length})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setStatusTab(tab.id)}
            className={`rounded-full px-4 py-1.5 font-label text-label-md transition-colors ${
              statusTab === tab.id
                ? 'bg-light-primary text-light-on-primary'
                : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:border-light-primary'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Questions List */}
      {filteredQuestions.length === 0 ? (
        <EmptyState
          title="No questions in this view"
          description="All learner questions matching your filter are up to date."
        />
      ) : (
        <div className="flex flex-col gap-4">
          {filteredQuestions.map((qItem) => {
            const course = courses.find((c) => c.id === qItem.courseId);
            const lesson = course?.modules
              .flatMap((m) => m.lessons)
              .find((l) => l.id === qItem.lessonId);
            const currentDraft = draftAnswers[qItem.id] ?? '';

            return (
              <article
                key={qItem.id}
                className="rounded-md border border-light-surface-container bg-light-surface-container-lowest p-5 shadow-sm flex flex-col gap-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-light-surface-container-low pb-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-title text-title-sm text-light-on-surface">
                        {qItem.authorName}
                      </span>
                      <span className="rounded-full bg-light-tertiary-container px-2 py-0.5 font-label text-[11px] text-light-on-tertiary-container">
                        {qItem.authorRoleLabel}
                      </span>
                      <span className="font-mono text-[11px] text-light-outline">
                        {qItem.createdAtLabel}
                      </span>
                    </div>
                    <p className="font-body text-body-sm text-light-primary mt-1">
                      {course?.title || qItem.courseId}
                      {lesson ? ` · Lesson: ${lesson.title}` : ''}
                    </p>
                    {course?.qaAdminGroup && course.qaAdminGroup.length > 0 && (
                      <p className="inline-flex items-center gap-1 font-body text-[12px] text-light-on-surface-variant mt-1">
                        <Users className="h-3.5 w-3.5 text-light-primary" />
                        <span>Q&amp;A Group: {course.qaAdminGroup.join(', ')}</span>
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-label text-label-sm ${
                        qItem.answer
                          ? 'bg-success-container text-on-success-container'
                          : 'bg-warning-container text-on-warning-container'
                      }`}
                    >
                      {qItem.answer ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" /> Answered
                        </>
                      ) : (
                        <>
                          <MessageSquare className="h-3.5 w-3.5" /> Pending
                        </>
                      )}
                    </span>
                    <Link
                      to={`/preview/${qItem.courseId}?lesson=${qItem.lessonId}`}
                      className="inline-flex items-center gap-1 rounded border border-light-outline-variant px-2.5 py-1 font-label text-label-sm text-light-on-surface hover:border-light-primary"
                    >
                      <span>Open Video</span>
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                  </div>
                </div>

                <p className="font-body text-body-md text-light-on-surface">{qItem.question}</p>

                {qItem.answer && (
                  <div className="rounded border-l-4 border-light-primary bg-light-surface p-3.5">
                    <p className="font-label text-label-md text-light-primary">
                      {qItem.answeredBy || 'Teacher Admin'}
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                      {qItem.answer}
                    </p>
                  </div>
                )}

                <form
                  onSubmit={(e) => handleAnswerSubmit(e, qItem)}
                  className="flex flex-col sm:flex-row gap-2.5"
                >
                  <input
                    type="text"
                    value={currentDraft}
                    onChange={(e) =>
                      setDraftAnswers((prev) => ({ ...prev, [qItem.id]: e.target.value }))
                    }
                    placeholder={
                      qItem.answer
                        ? 'Update or refine your answer...'
                        : 'Write your answer as Teacher Admin...'
                    }
                    className="flex-1 rounded border border-light-outline-variant bg-light-surface px-3.5 py-2 font-body text-body-md focus:border-light-primary focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-1.5 rounded bg-light-primary px-4 py-2 font-label text-label-lg text-light-on-primary hover:bg-primary-800 shrink-0"
                  >
                    <Send className="h-4 w-4" />
                    <span>{qItem.answer ? 'Update Answer' : 'Post Answer'}</span>
                  </button>
                </form>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );

  if (user?.role === 'admin') {
    return <AdminLayout pageTitle="Video Q&A Desk">{content}</AdminLayout>;
  }

  return (
    <div className="min-h-screen bg-light-surface text-light-on-surface flex flex-col">
      <header className="sticky top-0 z-20 border-b border-light-surface-container bg-light-surface-container-lowest">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded bg-light-primary text-light-on-primary">
              <GraduationCap className="h-5 w-5" />
            </span>
            <div>
              <span className="block font-headline text-title-md text-light-on-surface leading-tight">
                EMRC Learning Hub
              </span>
              <span className="inline-block rounded-full bg-light-primary-container px-2 py-0.5 font-label text-[11px] leading-none text-light-on-primary-container">
                Teacher Admin Q&amp;A
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:block text-right">
              <p className="font-label text-label-lg text-light-on-surface">{user?.name}</p>
              <p className="font-body text-body-sm text-light-on-surface-variant">{user?.subject}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                logout();
                navigate('/login?role=teacher_admin');
              }}
              className="inline-flex items-center gap-1.5 rounded border border-light-outline-variant px-3.5 py-2 font-label text-label-md text-light-on-surface hover:border-light-error hover:text-light-error"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">{content}</main>
    </div>
  );
};
