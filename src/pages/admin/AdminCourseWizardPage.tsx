import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Bold,
  CheckCircle2,
  Code,
  FileText,
  Film,
  GripVertical,
  HelpCircle,
  Italic,
  List,
  PlayCircle,
  Plus,
  Send,
  Trash2,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { STITCH_IMAGES } from '../../assets/images';
import { LoadingState } from '../../components/ui/LoadingState';
import { SafeImage } from '../../components/ui/SafeImage';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { services } from '../../services';
import { Category, Course, CourseLesson, CourseModule, CourseStatus } from '../../types';

export const AdminCourseWizardPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const { showToast } = useToast();

  useDocumentTitle(isEditing ? 'Edit Course Studio — OU Learning Hub Admin' : 'New Course Studio — OU Learning Hub Admin');

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  // Step 1
  const [title, setTitle] = useState('AI-Powered Assessment & Rapid Feedback Loops');
  const [subtitle, setSubtitle] = useState(
    'Design standards-aligned exit tickets, rubrics, and differentiated scaffolds.'
  );
  const [description, setDescription] = useState(
    'Equip K–12 classroom educators with practical assessment workflows, single-point rubrics, and inclusive feedback routines.'
  );
  const [categoryId, setCategoryId] = useState('cat-digital-he');
  const [subcategory, setSubcategory] = useState('SWAYAM 4-Quadrant MOOC');
  const [language, setLanguage] = useState('English');
  const [difficulty, setDifficulty] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Intermediate');
  const [trainerName, setTrainerName] = useState('Prof. Patrick Anthony');
  const [thumbnail, setThumbnail] = useState<string>(STITCH_IMAGES.higherEd2047);

  // Step 2
  const [modules, setModules] = useState<CourseModule[]>([
    {
      id: 'mod-wiz-1',
      title: 'Module 1: Foundations & Rubric Architecture',
      lessons: [
        {
          id: 'les-wiz-1',
          title: '1.1 Single-Point vs. Analytic Rubrics',
          type: 'video',
          duration: '12:30',
          durationMinutes: 13,
          isFreePreview: true,
        },
        {
          id: 'les-wiz-2',
          title: '1.2 Educator Rubric Blueprint (PDF)',
          type: 'pdf',
          duration: 'PDF · 2.4 MB',
          durationMinutes: 10,
          fileSize: '2.4 MB',
        },
      ],
    },
  ]);
  const [newLessonTitle, setNewLessonTitle] = useState('');
  const [newLessonType, setNewLessonType] = useState<'video' | 'pdf' | 'quiz'>('video');

  // Step 3
  const [onlinePrice, setOnlinePrice] = useState(1499);
  const [offlinePrice, setOfflinePrice] = useState(2299);
  const [livePrice, setLivePrice] = useState(3999);
  const [basePrice, setBasePrice] = useState(2999);
  const [couponCode, setCouponCode] = useState('TEACH2026');

  // Step 4
  const [objectivesText, setObjectivesText] = useState(
    'Design standards-aligned unit assessments\nBuild tiered student feedback rubrics'
  );
  const [audienceText, setAudienceText] = useState(
    'K–12 classroom teachers and instructional coaches.'
  );
  const [pdHours, setPdHours] = useState(4.0);
  const [submittedBanner, setSubmittedBanner] = useState(false);

  useEffect(() => {
    Promise.all([services.categories.getAll(), id ? services.courses.getById(id) : Promise.resolve(undefined)]).then(
      ([cats, existing]) => {
        setCategories(cats);
        if (existing) {
          setTitle(existing.title);
          setSubtitle(existing.subtitle);
          setDescription(existing.description);
          setCategoryId(existing.categoryId);
          setSubcategory(existing.subcategory);
          setLanguage(existing.language);
          setDifficulty(existing.difficulty);
          setTrainerName(existing.trainerName);
          setThumbnail(existing.thumbnail);
          setModules(existing.modules);
          setOnlinePrice(existing.pricing.online);
          setOfflinePrice(existing.pricing.offline);
          setLivePrice(existing.pricing.live);
          setBasePrice(existing.pricing.basePrice);
          setCouponCode(existing.pricing.couponCode || '');
          setObjectivesText(existing.learningObjectives.join('\n'));
          setAudienceText(existing.targetAudience.join('\n'));
          setPdHours(existing.pdHours);
        }
        setLoading(false);
      }
    );
  }, [id]);

  const handleAddLesson = () => {
    const label = newLessonTitle.trim() || `1.${(modules[0]?.lessons.length || 0) + 1} Module Checkpoint Quiz`;
    const lesson: CourseLesson = {
      id: `les-wiz-${Date.now()}`,
      title: label,
      type: newLessonType,
      duration: newLessonType === 'quiz' ? '5 questions' : newLessonType === 'pdf' ? 'PDF' : '15:00',
      durationMinutes: 15,
    };
    setModules((prev) =>
      prev.map((m, idx) => (idx === 0 ? { ...m, lessons: [...m.lessons, lesson] } : m))
    );
    setNewLessonTitle('');
    showToast('Lesson added to curriculum.');
  };

  const handleRemoveLesson = (modId: string, lessonId: string) => {
    setModules((prev) =>
      prev.map((m) => (m.id === modId ? { ...m, lessons: m.lessons.filter((l) => l.id !== lessonId) } : m))
    );
  };

  const handleAddModule = () => {
    setModules((prev) => [
      ...prev,
      {
        id: `mod-wiz-${Date.now()}`,
        title: `Module ${prev.length + 1}: Classroom Implementation`,
        lessons: [],
      },
    ]);
  };

  const persistCourse = async (status: CourseStatus) => {
    if (!title.trim()) {
      showToast('Course title is required.', 'error');
      setStep(1);
      return;
    }

    const cat = categories.find((c) => c.id === categoryId);
    const payload = {
      title: title.trim(),
      subtitle: subtitle.trim(),
      description: description.trim(),
      categoryId,
      categoryName: cat?.name || 'EdTech & AI',
      subcategory,
      trainerName,
      trainerTitle: 'Curriculum & EdTech Lead',
      trainerBio: 'Master Trainer at OU Learning Hub.',
      trainerAvatar: STITCH_IMAGES.trainerElena,
      trainerTrainedCount: 2140,
      thumbnail,
      promoVideoName: 'intro-training.mp4 (2m 15s)',
      durationLabel: `${pdHours}h 00m`,
      gradeLevel: 'Grades K–12',
      language,
      difficulty,
      pdHours: Number(pdHours) || 4,
      status,
      tags: ['featured'] as ('featured' | 'popular' | 'trending')[],
      badgeLabel: 'Online · Offline · Live',
      badgeTone: 'primary' as const,
      pricing: {
        online: Number(onlinePrice) || 1499,
        offline: Number(offlinePrice) || 2299,
        live: Number(livePrice) || 3999,
        basePrice: Number(basePrice) || 2999,
        couponCode: couponCode.trim() || undefined,
      },
      learningObjectives: objectivesText.split('\n').map((s) => s.trim()).filter(Boolean),
      targetAudience: audienceText.split('\n').map((s) => s.trim()).filter(Boolean),
      modules,
      materials: [],
    };

    if (isEditing && id) {
      await services.courses.update(id, payload);
      showToast(`Saved changes to "${payload.title}" (${status}).`);
    } else {
      await services.courses.create(payload);
      showToast(`Created "${payload.title}" (${status}).`);
    }

    if (status === 'published') {
      setSubmittedBanner(true);
      setTimeout(() => navigate('/admin/courses'), 900);
    } else {
      navigate('/admin/courses');
    }
  };

  if (loading) {
    return <LoadingState label="Loading Course Studio..." />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      {/* Task Flow Header */}
      <header className="sticky top-0 z-30 border-b border-light-surface-container bg-light-surface-container-lowest">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
            <Link
              to="/admin/courses"
              className="inline-flex items-center gap-1.5 sm:gap-2 rounded border border-light-outline-variant bg-light-surface-container-lowest px-2.5 sm:px-3 py-1.5 font-label text-label-md sm:text-label-lg text-light-on-surface hover:bg-light-surface-container-low transition-colors shrink-0"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Back to Courses</span>
              <span className="sm:hidden">Back</span>
            </Link>
            <h1 className="font-headline text-title-md sm:text-title-lg text-light-on-surface truncate">
              {isEditing ? 'Edit Course Studio' : 'New Course Studio'}
            </h1>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => persistCourse('draft')}
              className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 sm:px-4 py-1.5 sm:py-2 font-label text-label-md sm:text-label-lg text-light-on-surface hover:bg-light-surface-container-low transition-colors"
            >
              Save Draft
            </button>
          </div>
        </div>
      </header>

      {/* Main Wizard Container */}
      <main className="flex-1 mx-auto w-full max-w-5xl px-4 sm:px-6 py-6 sm:py-8 flex flex-col gap-6 sm:gap-8">
        {/* 4-Step Progress Bar */}
        <nav
          aria-label="Course creation steps"
          className="rounded-md border border-light-surface-container bg-light-surface-container-lowest p-4 shadow-sm"
        >
          <ol className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {(
              [
                { num: 1, label: 'Basic Info' },
                { num: 2, label: 'Curriculum' },
                { num: 3, label: 'Pricing' },
                { num: 4, label: 'Publishing' },
              ] as const
            ).map((item) => {
              const active = step === item.num;
              return (
                <li key={item.num}>
                  <button
                    type="button"
                    onClick={() => setStep(item.num)}
                    className={`w-full flex items-center gap-3 rounded p-3 text-left transition-colors ${
                      active
                        ? 'bg-light-primary-container/60'
                        : 'bg-light-surface hover:bg-light-surface-container-low'
                    }`}
                  >
                    <span
                      className={`inline-flex h-7 w-7 items-center justify-center rounded-full font-label text-label-md shrink-0 ${
                        active
                          ? 'bg-light-primary text-light-on-primary'
                          : 'bg-light-surface-container text-light-on-surface-variant'
                      }`}
                    >
                      {item.num}
                    </span>
                    <span
                      className={`font-label text-label-lg truncate ${
                        active ? 'text-light-primary' : 'text-light-on-surface-variant'
                      }`}
                    >
                      {item.label}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        {/* Step 1: Basic Information */}
        {step === 1 && (
          <section className="rounded-md border border-light-surface-container bg-light-surface-container-lowest p-6 lg:p-8 shadow-sm flex flex-col gap-6">
            <div>
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Step 1: Basic Information
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                Define your training title, track, difficulty, and promotional media.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-lg text-light-on-surface">Course Title</span>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-lg text-light-on-surface">Subtitle</span>
                <input
                  type="text"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                />
              </label>

              <div className="flex flex-col gap-1.5">
                <span className="font-label text-label-lg text-light-on-surface">
                  Course Description
                </span>
                <div className="rounded border border-light-outline-variant overflow-hidden">
                  <div className="flex items-center gap-2 border-b border-light-surface-container bg-light-surface-container-low px-3 py-2 text-light-on-surface-variant">
                    <button type="button" className="rounded p-1 hover:bg-light-surface-container" aria-label="Bold">
                      <Bold className="h-4 w-4" />
                    </button>
                    <button type="button" className="rounded p-1 hover:bg-light-surface-container" aria-label="Italic">
                      <Italic className="h-4 w-4" />
                    </button>
                    <button type="button" className="rounded p-1 hover:bg-light-surface-container" aria-label="List">
                      <List className="h-4 w-4" />
                    </button>
                    <button type="button" className="rounded p-1 hover:bg-light-surface-container" aria-label="Code">
                      <Code className="h-4 w-4" />
                    </button>
                  </div>
                  <textarea
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full border-0 bg-light-surface-container-lowest px-3.5 py-3 font-body text-body-md text-light-on-surface focus:ring-0"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-lg text-light-on-surface">Category</span>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-lg text-light-on-surface">Master Trainer</span>
                  <input
                    type="text"
                    value={trainerName}
                    onChange={(e) => setTrainerName(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-lg text-light-on-surface">Language</span>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                  >
                    <option value="English">English</option>
                    <option value="Spanish">Spanish</option>
                    <option value="French">French</option>
                  </select>
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-lg text-light-on-surface">Difficulty</span>
                  <select
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value as Course['difficulty'])}
                    className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                <div className="rounded-md border border-dashed border-light-outline-variant bg-light-surface p-5 flex items-center gap-4">
                  <SafeImage
                    src={thumbnail}
                    alt="Course thumbnail"
                    className="h-20 w-32 rounded object-cover shrink-0"
                  />
                  <div>
                    <p className="font-label text-label-lg text-light-on-surface">Course Thumbnail</p>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      1280×720 JPG/PNG ready
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setThumbnail((prev) =>
                          prev === STITCH_IMAGES.higherEd2047
                            ? STITCH_IMAGES.climateChange
                            : STITCH_IMAGES.higherEd2047
                        );
                        showToast('Thumbnail preview updated.');
                      }}
                      className="mt-2 font-label text-label-md text-light-primary hover:underline"
                    >
                      Cycle Cover Image
                    </button>
                  </div>
                </div>

                <div className="rounded-md border border-dashed border-light-outline-variant bg-light-surface p-5 flex items-center gap-4">
                  <span className="inline-flex h-20 w-32 items-center justify-center rounded bg-light-primary-container text-light-primary shrink-0">
                    <Film className="h-7 w-7" />
                  </span>
                  <div>
                    <p className="font-label text-label-lg text-light-on-surface">Promotional Video</p>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      intro-training.mp4 (2m 15s)
                    </p>
                    <button
                      type="button"
                      onClick={() => showToast('Demo video verified for streaming.', 'info')}
                      className="mt-2 font-label text-label-md text-light-primary hover:underline"
                    >
                      Upload New Video
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Step 2: Curriculum */}
        {step === 2 && (
          <section className="rounded-md border border-light-surface-container bg-light-surface-container-lowest p-6 lg:p-8 shadow-sm flex flex-col gap-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Step 2: Curriculum Builder
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                  Organize modules, attach training videos, PDFs, quizzes, and mark free previews.
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddModule}
                className="inline-flex items-center gap-2 rounded border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2 font-label text-label-lg text-light-on-surface hover:bg-light-surface-container-low w-fit"
              >
                <Plus className="h-4 w-4" />
                <span>Add Module</span>
              </button>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 rounded-md border border-light-surface-container bg-light-surface p-4">
              <input
                type="text"
                value={newLessonTitle}
                onChange={(e) => setNewLessonTitle(e.target.value)}
                placeholder="New lesson title (e.g., 1.3 Classroom Observation Checklist)"
                className="flex-1 rounded border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2 font-body text-body-md text-light-on-surface"
              />
              <select
                value={newLessonType}
                onChange={(e) => setNewLessonType(e.target.value as 'video' | 'pdf' | 'quiz')}
                className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-md text-light-on-surface"
              >
                <option value="video">Video Lesson</option>
                <option value="pdf">PDF Handout</option>
                <option value="quiz">Checkpoint Quiz</option>
              </select>
              <button
                type="button"
                onClick={handleAddLesson}
                className="inline-flex items-center justify-center gap-2 rounded bg-light-primary px-4 py-2 font-label text-label-lg text-light-on-primary hover:bg-primary-800"
              >
                <Plus className="h-4 w-4" />
                <span>Add Lesson</span>
              </button>
            </div>

            {modules.map((mod) => (
              <div
                key={mod.id}
                className="rounded-md border border-light-surface-container bg-light-surface p-5 flex flex-col gap-3"
              >
                <div className="flex items-center justify-between">
                  <span className="font-title text-title-md text-light-on-surface">{mod.title}</span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    {mod.lessons.length} items
                  </span>
                </div>

                <div className="flex flex-col gap-2.5">
                  {mod.lessons.map((lesson) => (
                    <div
                      key={lesson.id}
                      className="flex items-center justify-between gap-3 rounded border border-light-surface-container bg-light-surface-container-lowest px-4 py-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <GripVertical className="h-4 w-4 text-light-outline shrink-0" />
                        {lesson.type === 'pdf' ? (
                          <FileText className="h-4 w-4 text-light-secondary shrink-0" />
                        ) : lesson.type === 'quiz' ? (
                          <HelpCircle className="h-4 w-4 text-light-primary shrink-0" />
                        ) : (
                          <PlayCircle className="h-4 w-4 text-light-primary shrink-0" />
                        )}
                        <span className="font-body text-body-md text-light-on-surface truncate">
                          {lesson.title}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        {lesson.isFreePreview && (
                          <span className="rounded-full bg-light-primary-container px-2.5 py-0.5 font-label text-label-md text-light-on-primary-container">
                            Free Preview
                          </span>
                        )}
                        <span className="font-mono text-mono-md text-light-outline">{lesson.duration}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveLesson(mod.id, lesson.id)}
                          aria-label={`Remove ${lesson.title}`}
                          className="text-light-outline hover:text-light-error"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </section>
        )}

        {/* Step 3: Pricing */}
        {step === 3 && (
          <section className="rounded-md border border-light-surface-container bg-light-surface-container-lowest p-6 lg:p-8 shadow-sm flex flex-col gap-6">
            <div>
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Step 3: Pricing &amp; Access Formats
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                Configure Online streaming, Offline download, Live workshop pricing, and promo codes.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-lg text-light-on-surface">Online Video (₹)</span>
                <input
                  type="number"
                  min={0}
                  value={onlinePrice}
                  onChange={(e) => setOnlinePrice(Number(e.target.value))}
                  className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-mono text-mono-md tabular-nums text-light-on-surface focus:border-light-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-lg text-light-on-surface">
                  Offline Download (₹)
                </span>
                <input
                  type="number"
                  min={0}
                  value={offlinePrice}
                  onChange={(e) => setOfflinePrice(Number(e.target.value))}
                  className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-mono text-mono-md tabular-nums text-light-on-surface focus:border-light-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-lg text-light-on-surface">
                  Live Workshop Seat (₹)
                </span>
                <input
                  type="number"
                  min={0}
                  value={livePrice}
                  onChange={(e) => setLivePrice(Number(e.target.value))}
                  className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-mono text-mono-md tabular-nums text-light-on-surface focus:border-light-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-lg text-light-on-surface">Base List Price (₹)</span>
                <input
                  type="number"
                  min={0}
                  value={basePrice}
                  onChange={(e) => setBasePrice(Number(e.target.value))}
                  className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-mono text-mono-md tabular-nums text-light-on-surface focus:border-light-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-lg text-light-on-surface">Promo Coupon Code</span>
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-mono text-mono-md text-light-on-surface focus:border-light-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-lg text-light-on-surface">Accredited PD Hours</span>
                <input
                  type="number"
                  step={0.5}
                  min={0.5}
                  value={pdHours}
                  onChange={(e) => setPdHours(Number(e.target.value))}
                  className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-mono text-mono-md tabular-nums text-light-on-surface focus:border-light-primary focus:outline-none"
                />
              </label>
            </div>
          </section>
        )}

        {/* Step 4: Publishing */}
        {step === 4 && (
          <section className="rounded-md border border-light-surface-container bg-light-surface-container-lowest p-6 lg:p-8 shadow-sm flex flex-col gap-6">
            <div>
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Step 4: Review &amp; Publish Training
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                Review learning objectives and publish directly to the Teacher catalog or save as draft.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-lg text-light-on-surface">
                  Learning Objectives (one per line)
                </span>
                <textarea
                  rows={4}
                  value={objectivesText}
                  onChange={(e) => setObjectivesText(e.target.value)}
                  className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-lg text-light-on-surface">Target Educators</span>
                <textarea
                  rows={4}
                  value={audienceText}
                  onChange={(e) => setAudienceText(e.target.value)}
                  className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                />
              </label>
            </div>

            {submittedBanner && (
              <div className="rounded-md border border-success bg-success-container p-4 flex items-center gap-3 text-on-success-container">
                <CheckCircle2 className="h-5 w-5 shrink-0" />
                <span className="font-label text-label-lg">
                  Training course published to Teacher Catalog!
                </span>
              </div>
            )}

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => persistCourse('draft')}
                className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-5 py-2.5 font-label text-label-lg text-light-on-surface hover:bg-light-surface-container-low"
              >
                Save as Draft
              </button>
              <button
                type="button"
                onClick={() => persistCourse('published')}
                className="inline-flex items-center gap-2 rounded bg-light-primary px-6 py-2.5 font-label text-label-lg text-light-on-primary shadow-sm hover:bg-primary-800 transition-colors"
              >
                <Send className="h-4 w-4" />
                <span>{isEditing ? 'Update & Publish' : 'Publish to Teacher Catalog'}</span>
              </button>
            </div>
          </section>
        )}

        {/* Wizard Footer Navigation */}
        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            disabled={step === 1}
            onClick={() => setStep((s) => (s > 1 ? ((s - 1) as 1 | 2 | 3 | 4) : s))}
            className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-5 py-2.5 font-label text-label-lg text-light-on-surface hover:bg-light-surface-container-low disabled:opacity-40 transition-colors"
          >
            Previous Step
          </button>
          {step < 4 && (
            <button
              type="button"
              onClick={() => setStep((s) => (s < 4 ? ((s + 1) as 1 | 2 | 3 | 4) : s))}
              className="rounded bg-light-primary px-5 py-2.5 font-label text-label-lg text-light-on-primary hover:bg-primary-800 transition-colors"
            >
              Next Step
            </button>
          )}
        </div>
      </main>
    </div>
  );
};
