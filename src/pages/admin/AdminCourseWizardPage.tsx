import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Bold,
  Check,
  CheckCircle2,
  Code,
  Eye,
  FileText,
  GripVertical,
  HelpCircle,
  Italic,
  List,
  Play,
  PlayCircle,
  Plus,
  Send,
  Sparkles,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AdminLayout } from '../../layouts/AdminLayout';
import { httpClient } from '../../services/api/httpClient';
import { getYoutubeThumbnail, STITCH_IMAGES } from '../../assets/images';
import { AddLessonModal } from '../../components/modals/AddLessonModal';
import { CurriculumItemPreviewModal } from '../../components/modals/CurriculumItemPreviewModal';
import { EmptyState } from '../../components/ui/EmptyState';
import { LoadingState } from '../../components/ui/LoadingState';
import { Modal } from '../../components/ui/Modal';
import { SafeImage } from '../../components/ui/SafeImage';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { services } from '../../services';
import {
  Category,
  Course,
  CourseAudienceRole,
  CourseLesson,
  CourseMaterial,
  CourseModule,
  CourseStatus,
} from '../../types';
import {
  extractYoutubeId,
  formatCurrency,
  formatDurationMinutes,
} from '../../utils/format';

const THUMBNAIL_PRESETS = [
  STITCH_IMAGES.higherEd2047,
  STITCH_IMAGES.climateChange,
  STITCH_IMAGES.academicWriting,
  STITCH_IMAGES.geographyIndia,
  STITCH_IMAGES.socialWorkResearch,
];

export const AdminCourseWizardPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const { showToast } = useToast();
  const descriptionRef = useRef<HTMLTextAreaElement | null>(null);

  useDocumentTitle(
    isEditing
      ? 'Edit Course Studio — EMRC Learning Hub Admin'
      : 'New Course Studio — EMRC Learning Hub Admin'
  );

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Step 1: Basic Info & Media
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('cat-digital-he');
  const [subcategory, setSubcategory] = useState('EMRC Digital Pedagogy');
  const [gradeLevel, setGradeLevel] = useState('UG / PG Faculty · OU Hyderabad');
  const [language, setLanguage] = useState('English');
  const [difficulty, setDifficulty] = useState<Course['difficulty']>('Intermediate');
  const [targetAudienceRole, setTargetAudienceRole] = useState<CourseAudienceRole>('teacher');
  const [qaAdminGroup, setQaAdminGroup] = useState<string[]>(['Prof. Patrick Anthony']);
  const [trainerName, setTrainerName] = useState('Prof. Patrick Anthony');
  const [trainerTitle, setTrainerTitle] = useState('EMRC Production & Faculty Lead');
  const [trainers, setTrainers] = useState<
    { id?: string; name: string; role?: string; title?: string; subject?: string; dept?: string; department?: string }[]
  >([]);
  const trainersFetched = useRef(false);

  useEffect(() => {
    if (trainersFetched.current) return;
    trainersFetched.current = true;
    httpClient
      .get<
        { id?: string; name: string; role?: string; title?: string; subject?: string; dept?: string; department?: string }[]
      >('/admin/trainers')
      .then((res) => {
        const list = res.data || [];
        setTrainers(list);
        if (!id && list.length > 0) {
          const first = list[0];
          setTrainerName(first.name);
          setTrainerTitle(first.title || first.subject || first.department || first.dept || first.role || '');
        }
      })
      .catch(() => {
        // Keep existing defaults if endpoint fails
      });
  }, [id]);
  const [trainerBio, setTrainerBio] = useState(
    'Master Trainer and curriculum lead at EMRC Osmania University, Hyderabad.'
  );
  const [trainerAvatar, setTrainerAvatar] = useState<string>(STITCH_IMAGES.trainerElena);
  const [trainerTrainedCount, setTrainerTrainedCount] = useState<number>(2140);
  const [thumbnail, setThumbnail] = useState<string>('');
  const [thumbnailUrlInput, setThumbnailUrlInput] = useState('');
  const [promoYoutubeId, setPromoYoutubeId] = useState<string>('');
  const [promoVideoName, setPromoVideoName] = useState('');
  const [youtubePlaylistUrl, setYoutubePlaylistUrl] = useState(
    'https://www.youtube.com/@EmrcOsmania/playlists'
  );
  const [promoModalOpen, setPromoModalOpen] = useState(false);

  // Step 2: Curriculum & Materials
  const [modules, setModules] = useState<CourseModule[]>([
    {
      id: 'mod-wiz-1',
      title: 'Module 1: Core Foundations & Instructional Design',
      lessons: [
        {
          id: 'les-wiz-1',
          title: '1.1 Digital Pedagogy Foundations',
          type: 'video',
          duration: '12:30',
          durationMinutes: 13,
          isFreePreview: true,
          youtubeVideoId: '0QBxWMIfL5g',
          summary: 'Core video lecture introducing digital teaching practices.',
        },
        {
          id: 'les-wiz-2',
          title: '1.2 Educator Handout & Rubric Blueprint (PDF)',
          type: 'pdf',
          duration: 'PDF · 2.4 MB',
          durationMinutes: 10,
          fileSize: '2.4 MB',
          youtubeVideoId: '0gWXWQepgK8',
          summary: 'Downloadable rubric checklist and classroom reference guide.',
        },
        {
          id: 'les-wiz-3',
          title: '1.3 Formative Assessment Checkpoint Quiz',
          type: 'quiz',
          duration: '1 question',
          durationMinutes: 10,
          passingScorePercent: 70,
          youtubeVideoId: '70Qm8zwO_0w',
          summary: 'Quick self-assessment to check mastery before moving forward.',
          quizQuestions: [
            {
              id: 'qq-wiz-init-1',
              prompt: 'Which rubric strategy gives students clear, actionable formative feedback?',
              options: [
                'Single-point rubric aligned to measurable outcomes',
                'Unweighted score without comments',
                'Once-a-semester summative rank only',
                'Peer grading without criteria',
              ],
              correctOptionIndex: 0,
              explanation:
                'Single-point rubrics highlight strengths and next steps aligned with learning objectives.',
            },
          ],
        },
      ],
    },
  ]);
  const [materials, setMaterials] = useState<CourseMaterial[]>([]);
  const [addLessonModuleId, setAddLessonModuleId] = useState<string | null>(null);
  const [dragSource, setDragSource] = useState<{ moduleId: string; lessonId: string } | null>(null);
  const [dragOverTarget, setDragOverTarget] = useState<{
    moduleId: string;
    lessonId?: string;
  } | null>(null);
  const [newMaterialTitle, setNewMaterialTitle] = useState('');
  const [newMaterialType, setNewMaterialType] = useState<CourseMaterial['fileType']>('PDF');
  const [newMaterialDesc, setNewMaterialDesc] = useState('');
  const [previewTarget, setPreviewTarget] = useState<{ moduleId: string; lessonId: string } | null>(
    null
  );

  // Step 3: Pricing
  const [onlinePrice, setOnlinePrice] = useState(1499);
  const [offlinePrice, setOfflinePrice] = useState(2299);
  const [livePrice, setLivePrice] = useState(3999);
  const [basePrice, setBasePrice] = useState(2999);
  const [couponCode, setCouponCode] = useState('OU2026');

  // Step 4: Publishing
  const [objectivesText, setObjectivesText] = useState('');
  const [audienceText, setAudienceText] = useState('');
  const [pdHours, setPdHours] = useState(4.0);
  const [tags, setTags] = useState<('featured' | 'popular' | 'trending')[]>(['featured']);
  const [publishStatus, setPublishStatus] = useState<CourseStatus>('published');
  const [submittedBanner, setSubmittedBanner] = useState(false);

  useEffect(() => {
    setLoading(true);
    setNotFound(false);
    Promise.all([
      services.categories.getAll(),
      id ? services.courses.getById(id) : Promise.resolve(undefined),
    ]).then(([cats, existing]) => {
      const preferredId = existing?.categoryId;
      const byName = new Map<string, Category>();
      for (const cat of cats) {
        const key = cat.name.trim().toLowerCase();
        const prev = byName.get(key);
        if (!prev || (preferredId && cat.id === preferredId)) {
          byName.set(key, cat);
        }
      }
      setCategories(Array.from(byName.values()));
      if (id && !existing) {
        setNotFound(true);
        setLoading(false);
        return;
      }
      if (existing) {
        setTitle(existing.title);
        setSubtitle(existing.subtitle);
        setDescription(existing.description);
        setCategoryId(existing.categoryId);
        setSubcategory(existing.subcategory);
        setGradeLevel(existing.gradeLevel);
        setLanguage(existing.language);
        setDifficulty(existing.difficulty);
        setTargetAudienceRole(existing.targetAudienceRole || 'teacher');
        setQaAdminGroup(
          existing.qaAdminGroup?.length ? existing.qaAdminGroup : [existing.trainerName]
        );
        setTrainerName(existing.trainerName);
        setTrainerTitle(existing.trainerTitle);
        setTrainerBio(existing.trainerBio);
        setTrainerAvatar(existing.trainerAvatar);
        setTrainerTrainedCount(existing.trainerTrainedCount);
        setThumbnail(existing.thumbnail);
        setPromoVideoName(existing.promoVideoName || 'EMRC-OU-Training.mp4');
        setYoutubePlaylistUrl(existing.youtubePlaylistUrl || '');
        setModules(existing.modules.length > 0 ? existing.modules : []);
        setMaterials(existing.materials || []);
        const firstVideo = existing.modules
          .flatMap((m) => m.lessons)
          .find((l) => Boolean(l.youtubeVideoId))?.youtubeVideoId;
        if (firstVideo) {
          setPromoYoutubeId(firstVideo);
        }
        setOnlinePrice(existing.pricing.online);
        setOfflinePrice(existing.pricing.offline);
        setLivePrice(existing.pricing.live);
        setBasePrice(existing.pricing.basePrice);
        setCouponCode(existing.pricing.couponCode || '');
        setObjectivesText(existing.learningObjectives.join('\n'));
        setAudienceText(existing.targetAudience.join('\n'));
        setPdHours(existing.pdHours);
        setTags(existing.tags || []);
        setPublishStatus(existing.status);
      } else if (cats[0]) {
        setCategoryId(cats[0].id);
      }
    })
      .catch(() => {
        showToast('Unable to load course studio data from server.', 'error');
      })
      .finally(() => {
        setLoading(false);
      });
  }, [id]);

  const firstCourseVideoId = useMemo(() => {
    for (const mod of modules) {
      for (const lesson of mod.lessons) {
        if (lesson.type === 'video' && lesson.youtubeId) {
          const extracted = extractYoutubeId(lesson.youtubeId);
          if (extracted) return extracted;
        }
      }
    }
    return '';
  }, [modules]);

  const effectiveThumbnail =
    thumbnail.trim() ||
    (firstCourseVideoId ? getYoutubeThumbnail(firstCourseVideoId) : STITCH_IMAGES.higherEd2047);

  const effectivePromoYoutubeId =
    extractYoutubeId(promoYoutubeId) || firstCourseVideoId || '0gWXWQepgK8';

  const curriculumStats = useMemo(() => {
    const allLessons = modules.flatMap((m) => m.lessons);
    const totalMinutes = allLessons.reduce((sum, l) => sum + (l.durationMinutes || 0), 0);
    return {
      moduleCount: modules.length,
      lessonCount: allLessons.length,
      videoCount: allLessons.filter((l) => l.type === 'video').length,
      pdfCount: allLessons.filter((l) => l.type === 'pdf').length,
      quizCount: allLessons.filter((l) => l.type === 'quiz').length,
      totalMinutes,
      durationLabel: totalMinutes > 0 ? formatDurationMinutes(totalMinutes) : `${pdHours}h 00m`,
    };
  }, [modules, pdHours]);

  const fallbackVideoId =
    extractYoutubeId(promoYoutubeId) ||
    modules.flatMap((m) => m.lessons).find((l) => l.youtubeVideoId)?.youtubeVideoId ||
    '0gWXWQepgK8';

  const activePreviewLesson = previewTarget
    ? modules
        .find((m) => m.id === previewTarget.moduleId)
        ?.lessons.find((l) => l.id === previewTarget.lessonId) || null
    : null;

  const applyDescriptionFormat = (wrapperStart: string, wrapperEnd = '', placeholder = 'text') => {
    const el = descriptionRef.current;
    if (!el) {
      setDescription((prev) => `${prev}${prev ? '\n' : ''}${wrapperStart}${placeholder}${wrapperEnd}`);
      return;
    }
    const start = el.selectionStart ?? description.length;
    const end = el.selectionEnd ?? description.length;
    const selected = description.slice(start, end) || placeholder;
    const next =
      description.slice(0, start) + wrapperStart + selected + wrapperEnd + description.slice(end);
    setDescription(next);
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + wrapperStart.length, start + wrapperStart.length + selected.length);
    }, 0);
  };

  const handleLoadSampleTemplate = () => {
    setTitle('AI-Powered Assessment & Rapid Feedback Loops');
    setSubtitle('Design standards-aligned exit tickets, rubrics, and differentiated scaffolds.');
    setDescription(
      'Equip university and K–12 educators with practical assessment workflows, single-point rubrics, and inclusive feedback routines aligned with EMRC Osmania University standards.'
    );
    setObjectivesText(
      'Design standards-aligned unit assessments\nBuild tiered educator feedback rubrics\nIntegrate rapid formative checks into lectures'
    );
    setAudienceText(
      'University & affiliated college faculty across Telangana\nAcademic coordinators designing digital coursework'
    );
    setErrors({});
    showToast('Sample course template loaded.', 'info');
  };

  const handleThumbnailUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      showToast('Please select an image smaller than 2 MB.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setThumbnail(reader.result);
        showToast('Custom course thumbnail loaded.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleApplyThumbnailUrl = () => {
    const trimmed = thumbnailUrlInput.trim();
    if (!trimmed) return;
    const ytId = extractYoutubeId(trimmed);
    setThumbnail(ytId ? getYoutubeThumbnail(ytId) : trimmed);
    setThumbnailUrlInput('');
    showToast('Thumbnail URL applied.');
  };

  const handleUpdatePreviewLesson = (patch: Partial<CourseLesson>) => {
    if (!previewTarget) return;
    setModules((prev) =>
      prev.map((m) =>
        m.id === previewTarget.moduleId
          ? {
              ...m,
              lessons: m.lessons.map((l) =>
                l.id === previewTarget.lessonId ? { ...l, ...patch } : l
              ),
            }
          : m
      )
    );
  };

  const handleCreateLesson = (targetModId: string, lesson: CourseLesson) => {
    setModules((prev) =>
      prev.map((m) => (m.id === targetModId ? { ...m, lessons: [...m.lessons, lesson] } : m))
    );
    setErrors((prev) => {
      const next = { ...prev };
      delete next.curriculum;
      return next;
    });
    showToast(`Added "${lesson.title}" to module.`);
  };

  const handleDropLesson = (targetModuleId: string, targetLessonId?: string) => {
    if (!dragSource) return;
    if (dragSource.moduleId === targetModuleId && dragSource.lessonId === targetLessonId) {
      setDragSource(null);
      setDragOverTarget(null);
      return;
    }

    let movedLesson: CourseLesson | undefined;
    const withoutSource = modules.map((m) => {
      if (m.id !== dragSource.moduleId) return m;
      movedLesson = m.lessons.find((l) => l.id === dragSource.lessonId);
      return {
        ...m,
        lessons: m.lessons.filter((l) => l.id !== dragSource.lessonId),
      };
    });

    if (!movedLesson) {
      setDragSource(null);
      setDragOverTarget(null);
      return;
    }

    const updatedModules = withoutSource.map((m) => {
      if (m.id !== targetModuleId) return m;
      const nextLessons = [...m.lessons];
      if (targetLessonId) {
        const idx = nextLessons.findIndex((l) => l.id === targetLessonId);
        if (idx >= 0) {
          nextLessons.splice(idx, 0, movedLesson!);
          return { ...m, lessons: nextLessons };
        }
      }
      nextLessons.push(movedLesson!);
      return { ...m, lessons: nextLessons };
    });

    setModules(updatedModules);
    const targetModTitle = modules.find((m) => m.id === targetModuleId)?.title || 'target module';
    if (dragSource.moduleId !== targetModuleId) {
      showToast(`Moved "${movedLesson.title}" to ${targetModTitle}.`, 'info');
    }
    setDragSource(null);
    setDragOverTarget(null);
  };

  const handleRemoveLesson = (modId: string, lessonId: string) => {
    setModules((prev) =>
      prev.map((m) =>
        m.id === modId ? { ...m, lessons: m.lessons.filter((l) => l.id !== lessonId) } : m
      )
    );
  };

  const handleMoveLesson = (modId: string, index: number, direction: -1 | 1) => {
    setModules((prev) =>
      prev.map((m) => {
        if (m.id !== modId) return m;
        const target = index + direction;
        if (target < 0 || target >= m.lessons.length) return m;
        const reordered = [...m.lessons];
        const [moved] = reordered.splice(index, 1);
        reordered.splice(target, 0, moved);
        return { ...m, lessons: reordered };
      })
    );
  };

  const handleAddModule = () => {
    const newId = `mod-wiz-${Date.now()}`;
    setModules((prev) => [
      ...prev,
      {
        id: newId,
        title: `Module ${prev.length + 1}: Classroom Implementation`,
        lessons: [],
      },
    ]);
  };

  const handleRenameModule = (modId: string, newTitle: string) => {
    setModules((prev) => prev.map((m) => (m.id === modId ? { ...m, title: newTitle } : m)));
  };

  const handleRemoveModule = (modId: string) => {
    if (modules.length <= 1) {
      showToast('A course must contain at least one module.', 'error');
      return;
    }
    const nextModules = modules.filter((m) => m.id !== modId);
    setModules(nextModules);
  };

  const handleAddMaterial = () => {
    const cleanTitle = newMaterialTitle.trim();
    if (!cleanTitle) {
      showToast('Please enter a material file name (e.g., Faculty-Rubric.pdf).', 'error');
      return;
    }
    const mat: CourseMaterial = {
      id: `mat-wiz-${Date.now()}`,
      title: cleanTitle,
      fileType: newMaterialType,
      size: '1.2 MB',
      description: newMaterialDesc.trim() || 'Downloadable educator reference resource.',
    };
    setMaterials((prev) => [...prev, mat]);
    setNewMaterialTitle('');
    setNewMaterialDesc('');
    showToast('Downloadable resource attached to course.');
  };

  const handleRemoveMaterial = (matId: string) => {
    setMaterials((prev) => prev.filter((m) => m.id !== matId));
  };

  const toggleTag = (tag: 'featured' | 'popular' | 'trending') => {
    setTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]));
  };

  const validateForSave = (targetStatus: CourseStatus): boolean => {
    const nextErrors: Record<string, string> = {};
    let firstInvalidStep: 1 | 2 | 3 | 4 | null = null;

    if (!title.trim() || title.trim().length < 3) {
      nextErrors.title = 'Course title must be at least 3 characters.';
      firstInvalidStep = 1;
    }
    if (!subtitle.trim()) {
      nextErrors.subtitle = 'Please add a short course subtitle.';
      firstInvalidStep ??= 1;
    }
    if (!description.trim() || description.trim().length < 15) {
      nextErrors.description = 'Description must be at least 15 characters.';
      firstInvalidStep ??= 1;
    }
    if (!trainerName.trim()) {
      nextErrors.trainerName = 'Master trainer name is required.';
      firstInvalidStep ??= 1;
    }
    if (!categoryId) {
      nextErrors.categoryId = 'Category is required.';
      firstInvalidStep ??= 1;
    }
    if (!subcategory.trim()) {
      nextErrors.subcategory = 'Subcategory is required.';
      firstInvalidStep ??= 1;
    }
    if (!language.trim()) {
      nextErrors.language = 'Language is required.';
      firstInvalidStep ??= 1;
    }
    if (!targetAudienceRole) {
      nextErrors.targetAudienceRole = 'Target portal audience is required.';
      firstInvalidStep ??= 1;
    }
    if (!difficulty) {
      nextErrors.difficulty = 'Difficulty level is required.';
      firstInvalidStep ??= 1;
    }
    if (!gradeLevel.trim()) {
      nextErrors.gradeLevel = 'Target academic level is required.';
      firstInvalidStep ??= 1;
    }

    if (modules.length === 0) {
      nextErrors.curriculum = 'Add at least one module to the curriculum.';
      firstInvalidStep ??= 2;
    } else if (modules.some((m) => !m.title.trim())) {
      nextErrors.curriculum = 'Every module must have a title.';
      firstInvalidStep ??= 2;
    } else if (targetStatus !== 'draft' && curriculumStats.lessonCount === 0) {
      nextErrors.curriculum = 'Add at least one video, PDF, or quiz item before publishing.';
      firstInvalidStep ??= 2;
    }

    if (onlinePrice < 0 || offlinePrice < 0 || livePrice < 0 || basePrice < 0) {
      nextErrors.pricing = 'Pricing values cannot be negative.';
      firstInvalidStep ??= 3;
    }
    if (pdHours < 0.5) {
      nextErrors.pdHours = 'PD hours must be at least 0.5.';
      firstInvalidStep ??= 3;
    }

    const parsedObjectives = objectivesText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    if (targetStatus !== 'draft' && parsedObjectives.length === 0) {
      nextErrors.objectives = 'Add at least one learning objective before publishing.';
      firstInvalidStep ??= 4;
    }

    setErrors(nextErrors);
    if (firstInvalidStep !== null) {
      setStep(firstInvalidStep);
      const firstMessage = Object.values(nextErrors)[0];
      showToast(firstMessage, 'error');
      return false;
    }
    return true;
  };

  const persistCourse = async (status: CourseStatus) => {
    if (saving || !validateForSave(status)) return;

    setSaving(true);
    try {
      const cat = categories.find((c) => c.id === categoryId);
      const parsedObjectives = objectivesText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      const parsedAudience = audienceText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);

      const payload = {
        title: title.trim(),
        subtitle: subtitle.trim(),
        description: description.trim(),
        categoryId,
        categoryName: cat?.name || 'Digital Higher Ed',
        subcategory: subcategory.trim() || 'EMRC Digital Pedagogy',
        trainerName: trainerName.trim(),
        trainerTitle: trainerTitle.trim() || 'EMRC Faculty Lead',
        trainerBio: trainerBio.trim() || 'Master Trainer at EMRC Learning Hub.',
        trainerAvatar: trainerAvatar || STITCH_IMAGES.trainerElena,
        trainerTrainedCount,
        thumbnail: effectiveThumbnail,
        promoVideoName: promoVideoName.trim() || `promo-${effectivePromoYoutubeId}.mp4`,
        youtubePlaylistUrl: youtubePlaylistUrl.trim() || undefined,
        durationLabel: curriculumStats.durationLabel,
        gradeLevel: gradeLevel.trim() || 'UG / PG Faculty · OU Hyderabad',
        language,
        difficulty,
        pdHours: Number(pdHours) || 4,
        status,
        targetAudienceRole,
        qaAdminGroup,
        tags,
        badgeLabel:
          status === 'draft'
            ? 'Draft'
            : status === 'pending'
            ? 'Pending Review'
            : 'Online · Offline · Live',
        badgeTone:
          status === 'pending' ? ('secondary' as const) : ('primary' as const),
        pricing: {
          online: Number(onlinePrice) || 0,
          offline: Number(offlinePrice) || 0,
          live: Number(livePrice) || 0,
          basePrice: Math.max(Number(basePrice) || 0, Number(onlinePrice) || 0),
          couponCode: couponCode.trim() || undefined,
        },
        learningObjectives:
          parsedObjectives.length > 0
            ? parsedObjectives
            : ['Apply EMRC instructional strategies in university classrooms'],
        targetAudience:
          parsedAudience.length > 0
            ? parsedAudience
            : ['University & affiliated college educators'],
        modules,
        materials,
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
        setTimeout(() => navigate('/admin/courses'), 750);
      } else {
        navigate('/admin/courses');
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to save course.', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingState label="Loading Course Studio..." />;
  }

  if (notFound) {
    const validateStep1 = (): boolean => {
    const step1Errors: Record<string, string> = {};
    if (!title.trim() || title.trim().length < 3) {
      step1Errors.title = 'Course title must be at least 3 characters.';
    }
    if (!subtitle.trim()) {
      step1Errors.subtitle = 'Please add a short course subtitle.';
    }
    if (!description.trim() || description.trim().length < 15) {
      step1Errors.description = 'Description must be at least 15 characters.';
    }
    if (!categoryId) {
      step1Errors.categoryId = 'Category is required.';
    }
    if (!subcategory.trim()) {
      step1Errors.subcategory = 'Subcategory is required.';
    }
    if (!language.trim()) {
      step1Errors.language = 'Language is required.';
    }
    if (!targetAudienceRole) {
      step1Errors.targetAudienceRole = 'Target portal audience is required.';
    }
    if (!difficulty) {
      step1Errors.difficulty = 'Difficulty level is required.';
    }
    if (!gradeLevel.trim()) {
      step1Errors.gradeLevel = 'Target academic level is required.';
    }
    if (!trainerName.trim()) {
      step1Errors.trainerName = 'Master trainer name is required.';
    }
    setErrors(step1Errors);
    if (Object.keys(step1Errors).length > 0) {
      showToast('Please fill in all mandatory (*) fields before continuing.', 'error');
      return false;
    }
    return true;
  };

  return (
      <div className="min-h-screen flex items-center justify-center bg-light-surface p-6">
        <div className="max-w-md w-full">
          <EmptyState
            title="Training Course Not Found"
            description="The course you tried to edit could not be located in your catalog."
            action={
              <Link
                to="/admin/courses"
                className="inline-flex items-center gap-2 rounded bg-light-primary px-4 py-2 font-label text-label-lg text-light-on-primary"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Courses</span>
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  const validateStep1 = (): boolean => {
    const step1Errors: Record<string, string> = {};
    if (!title.trim() || title.trim().length < 3) {
      step1Errors.title = 'Course title must be at least 3 characters.';
    }
    if (!subtitle.trim()) {
      step1Errors.subtitle = 'Please add a short course subtitle.';
    }
    if (!description.trim() || description.trim().length < 15) {
      step1Errors.description = 'Description must be at least 15 characters.';
    }
    if (!categoryId) {
      step1Errors.categoryId = 'Category is required.';
    }
    if (!subcategory.trim()) {
      step1Errors.subcategory = 'Subcategory is required.';
    }
    if (!language.trim()) {
      step1Errors.language = 'Language is required.';
    }
    if (!targetAudienceRole) {
      step1Errors.targetAudienceRole = 'Target portal audience is required.';
    }
    if (!difficulty) {
      step1Errors.difficulty = 'Difficulty level is required.';
    }
    if (!gradeLevel.trim()) {
      step1Errors.gradeLevel = 'Target academic level is required.';
    }
    if (!trainerName.trim()) {
      step1Errors.trainerName = 'Master trainer name is required.';
    }
    setErrors(step1Errors);
    if (Object.keys(step1Errors).length > 0) {
      showToast('Please fill in all mandatory (*) fields before continuing.', 'error');
      return false;
    }
    return true;
  };

  return (
    <AdminLayout pageTitle={isEditing ? 'Edit Course Studio' : 'New Course Studio'}>
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
            <Link
              to="/admin/courses"
              className="inline-flex items-center gap-1.5 sm:gap-2 rounded border border-light-outline-variant bg-light-surface-container-lowest px-2.5 sm:px-3 py-1.5 font-label text-label-md sm:text-label-lg text-light-on-surface hover:bg-light-surface-container-low transition-colors shrink-0"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Back to Courses</span>
              <span className="sm:hidden">Back</span>
            </Link>
            <h1 className="font-headline text-headline-md text-light-on-surface truncate">
              {isEditing ? 'Edit Course Studio' : 'New Course Studio'}
            </h1>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              disabled={saving}
              onClick={() => persistCourse('draft')}
              className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 sm:px-4 py-1.5 sm:py-2 font-label text-label-md sm:text-label-lg text-light-on-surface hover:bg-light-surface-container-low disabled:opacity-50 transition-colors"
            >
              {saving ? 'Saving...' : 'Save Draft'}
            </button>
          </div>
        </div>
      </div>

      {/* Main Wizard Container */}
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 py-6 sm:py-8 flex flex-col gap-6">
        {/* 4-Step Progress Bar */}
        <nav
          aria-label="Course creation steps"
          className="rounded-xl border border-light-surface-container bg-light-surface-container-lowest px-6 py-3 shadow-sm"
        >
          <ol className="mx-auto flex max-w-2xl items-center justify-between gap-2">
            {(
              [
                { num: 1, label: 'Basic Info' },
                { num: 2, label: 'Curriculum' },
                { num: 3, label: 'Pricing' },
                { num: 4, label: 'Publishing' },
              ] as const
            ).map((item, idx) => {
              const active = step === item.num;
              const completed = step > item.num;
              return (
                <React.Fragment key={item.num}>
                  <li className="flex-1">
                    <button
                      type="button"
                      onClick={() => {
                        if (step === 1 && item.num > 1 && !validateStep1()) return;
                        setStep(item.num);
                      }}
                      className={`w-full flex items-center justify-center gap-2.5 py-2 px-2 text-center transition-colors border-b-2 ${
                        active
                          ? 'border-light-primary'
                          : 'border-transparent hover:border-light-outline-variant/50'
                      }`}
                    >
                      <span
                        className={`inline-flex h-6 w-6 items-center justify-center rounded-full font-label text-label-sm shrink-0 ${
                          completed
                            ? 'bg-emerald-600 text-white'
                            : active
                            ? 'bg-light-primary text-light-on-primary'
                            : 'bg-light-surface-container text-light-on-surface-variant'
                        }`}
                      >
                        {completed ? <Check className="h-3.5 w-3.5" /> : item.num}
                      </span>
                      <span
                        className={`font-label text-label-md whitespace-nowrap ${
                          active
                            ? 'text-light-primary font-semibold'
                            : completed
                            ? 'text-light-on-surface'
                            : 'text-light-on-surface-variant'
                        }`}
                      >
                        {item.label}
                      </span>
                    </button>
                  </li>
                  {idx < 3 && (
                    <div
                      aria-hidden="true"
                      className={`hidden sm:block h-px w-8 shrink-0 ${
                        step > item.num ? 'bg-emerald-500' : 'bg-light-outline-variant/60'
                      }`}
                    />
                  )}
                </React.Fragment>
              );
            })}
          </ol>
        </nav>

        {/* Step 1: Basic Information */}
        {step === 1 && (
          <section className="rounded-md border border-light-surface-container bg-light-surface-container-lowest p-6 lg:p-8 shadow-sm flex flex-col gap-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Step 1: Basic Information
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                  Define your training title, track, difficulty, and promotional media.
                </p>
              </div>
              {!isEditing && (
                <button
                  type="button"
                  onClick={handleLoadSampleTemplate}
                  className="inline-flex items-center gap-1.5 rounded border border-light-outline-variant bg-light-surface px-3 py-1.5 font-label text-label-md text-light-primary hover:border-light-primary w-fit"
                >
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>Load Sample Template</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-5">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-lg text-light-on-surface">Course Title *</span>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., AI-Powered Assessment & Rapid Feedback Loops"
                  className={`w-full rounded border px-3.5 py-2.5 font-body text-body-md text-light-on-surface focus:outline-none ${
                    errors.title
                      ? 'border-light-error bg-light-error-container/20'
                      : 'border-light-outline-variant bg-light-surface-container-lowest focus:border-light-primary'
                  }`}
                />
                {errors.title && (
                  <span className="font-body text-body-sm text-light-error">{errors.title}</span>
                )}
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-lg text-light-on-surface">Subtitle *</span>
                <input
                  type="text"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="Concise one-line overview of what teachers will achieve"
                  className={`w-full rounded border px-3.5 py-2.5 font-body text-body-md text-light-on-surface focus:outline-none ${
                    errors.subtitle
                      ? 'border-light-error bg-light-error-container/20'
                      : 'border-light-outline-variant bg-light-surface-container-lowest focus:border-light-primary'
                  }`}
                />
                {errors.subtitle && (
                  <span className="font-body text-body-sm text-light-error">{errors.subtitle}</span>
                )}
              </label>

              <div className="flex flex-col gap-1.5">
                <span className="font-label text-label-lg text-light-on-surface">
                  Course Description *
                </span>
                <div
                  className={`rounded border overflow-hidden ${
                    errors.description ? 'border-light-error' : 'border-light-outline-variant'
                  }`}
                >
                  <div className="flex items-center gap-2 border-b border-light-surface-container bg-light-surface-container-low px-3 py-2 text-light-on-surface-variant">
                    <button
                      type="button"
                      onClick={() => applyDescriptionFormat('**', '**', 'bold text')}
                      className="rounded p-1 hover:bg-light-surface-container"
                      aria-label="Bold"
                    >
                      <Bold className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => applyDescriptionFormat('*', '*', 'italic text')}
                      className="rounded p-1 hover:bg-light-surface-container"
                      aria-label="Italic"
                    >
                      <Italic className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => applyDescriptionFormat('\n- ', '', 'Key module highlight')}
                      className="rounded p-1 hover:bg-light-surface-container"
                      aria-label="List"
                    >
                      <List className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => applyDescriptionFormat('`', '`', 'code')}
                      className="rounded p-1 hover:bg-light-surface-container"
                      aria-label="Code"
                    >
                      <Code className="h-4 w-4" />
                    </button>
                  </div>
                  <textarea
                    ref={descriptionRef}
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe the EMRC Osmania University curriculum, teaching methodologies, and classroom outcomes..."
                    className="w-full border-0 bg-light-surface-container-lowest px-3.5 py-3 font-body text-body-md text-light-on-surface focus:ring-0"
                  />
                </div>
                {errors.description && (
                  <span className="font-body text-body-sm text-light-error">{errors.description}</span>
                )}
              </div>

              {/* Classification & Academic Audience */}
              <div className="rounded-lg border border-light-surface-container bg-light-surface-container-lowest p-5 sm:p-6 flex flex-col gap-5">
                <div>
                  <h3 className="font-headline text-title-lg text-light-on-surface">
                    Classification &amp; Academic Audience
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
                    Define category, language, and institutional target level
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-lg text-light-on-surface">Category *</span>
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
                    <span className="font-label text-label-lg text-light-on-surface">Subcategory *</span>
                    <input
                      type="text"
                      value={subcategory}
                      onChange={(e) => setSubcategory(e.target.value)}
                      placeholder="e.g., EMRC Digital Pedagogy"
                      className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                    />
                    {errors.subcategory && (
                      <span className="font-body text-body-sm text-light-error">{errors.subcategory}</span>
                    )}
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-lg text-light-on-surface">Language *</span>
                    <select
                      value={language}
                      onChange={(e) => setLanguage(e.target.value)}
                      className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                    >
                      <option value="English">English</option>
                      <option value="Sanskrit & English">Sanskrit &amp; English</option>
                      <option value="Telugu">Telugu</option>
                      <option value="Hindi">Hindi</option>
                      <option value="Urdu">Urdu</option>
                      <option value="English & Telugu">English &amp; Telugu</option>
                    </select>
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-lg text-light-on-surface">Target Portal Audience *</span>
                    <select
                      value={targetAudienceRole}
                      onChange={(e) => setTargetAudienceRole(e.target.value as CourseAudienceRole)}
                      className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                    >
                      <option value="teacher">Teachers Only</option>
                      <option value="student">Students Only (Sanskrit / Subject)</option>
                      <option value="both">Both Teachers &amp; Students</option>
                    </select>
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-lg text-light-on-surface">Difficulty Level *</span>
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

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-lg text-light-on-surface">Target Academic Level *</span>
                    <input
                      type="text"
                      value={gradeLevel}
                      onChange={(e) => setGradeLevel(e.target.value)}
                      placeholder="UG / PG Faculty · OU Hyderabad"
                      className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                    />
                    {errors.gradeLevel && (
                      <span className="font-body text-body-sm text-light-error">{errors.gradeLevel}</span>
                    )}
                  </label>
                </div>
              </div>

              {/* Faculty & Q&A Mentors */}
              <div className="rounded-lg border border-light-surface-container bg-light-surface-container-lowest p-5 sm:p-6 flex flex-col gap-5">
                <div>
                  <h3 className="font-headline text-title-lg text-light-on-surface">
                    Faculty &amp; Q&amp;A Mentors
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
                    Assign instructors and course discussion mentors
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-lg text-light-on-surface">Master Trainer *</span>
                    <select
                      value={trainerName}
                      onChange={(e) => {
                        const selectedName = e.target.value;
                        setTrainerName(selectedName);
                        const list = trainers.length > 0
                          ? trainers
                          : [
                              { name: 'Prof. Patrick Anthony', title: 'EMRC Production & Faculty Lead' },
                              { name: 'Dr. S. Padmavathi', title: 'Associate Professor · Osmania University' },
                              { name: 'Dr. Kavitha Rao', title: 'Assistant Professor · Environmental & STEM Studies' },
                              { name: 'Dr. Farhana Begum', title: 'EMRC Osmania Lecture Series · Academic Writing' },
                            ];
                        const match = list.find((t) => t.name === selectedName);
                        if (match) {
                          setTrainerTitle(
                            match.title || match.subject || match.department || match.dept || match.role || ''
                          );
                        }
                      }}
                      className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                    >
                      {(trainers.length > 0
                        ? trainers
                        : [
                            { name: 'Prof. Patrick Anthony', title: 'EMRC Production & Faculty Lead' },
                            { name: 'Dr. S. Padmavathi', title: 'Associate Professor · Osmania University' },
                            { name: 'Dr. Kavitha Rao', title: 'Assistant Professor · Environmental & STEM Studies' },
                            { name: 'Dr. Farhana Begum', title: 'EMRC Osmania Lecture Series · Academic Writing' },
                          ]
                      ).map((t) => (
                        <option key={t.id ?? t.name} value={t.name}>
                          {t.name}
                        </option>
                      ))}
                    </select>
                    {errors.trainerName && (
                      <span className="font-body text-body-sm text-light-error">{errors.trainerName}</span>
                    )}
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-lg text-light-on-surface">Trainer Role / Dept.</span>
                    <input
                      type="text"
                      readOnly
                      value={trainerTitle}
                      className="rounded border border-light-outline-variant bg-light-surface px-3 py-2.5 font-body text-body-md text-light-on-surface-variant cursor-not-allowed focus:outline-none"
                    />
                  </label>
                </div>

                {/* Teacher Admin Q&A Group Assignment */}
                <div className="rounded-md border border-light-surface-container bg-light-surface p-4 flex flex-col gap-2.5">
                  <div>
                    <span className="font-label text-label-lg text-light-on-surface">
                      Teacher Admin Q&amp;A Group (Video Mentors)
                    </span>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      Assign Teacher Admins who can answer learner Q&amp;A questions on this course&apos;s videos.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { name: 'Prof. Patrick Anthony', code: 'PA' },
                      { name: 'Dr. S. Padmavathi', code: 'SP' },
                      { name: 'Dr. Kavitha Rao', code: 'KR' },
                      { name: 'Dr. Farhana Begum', code: 'FB' },
                    ].map(({ name: mentor, code }) => {
                      const selected = qaAdminGroup.includes(mentor);
                      const validateStep1 = (): boolean => {
    const step1Errors: Record<string, string> = {};
    if (!title.trim() || title.trim().length < 3) {
      step1Errors.title = 'Course title must be at least 3 characters.';
    }
    if (!subtitle.trim()) {
      step1Errors.subtitle = 'Please add a short course subtitle.';
    }
    if (!description.trim() || description.trim().length < 15) {
      step1Errors.description = 'Description must be at least 15 characters.';
    }
    if (!categoryId) {
      step1Errors.categoryId = 'Category is required.';
    }
    if (!subcategory.trim()) {
      step1Errors.subcategory = 'Subcategory is required.';
    }
    if (!language.trim()) {
      step1Errors.language = 'Language is required.';
    }
    if (!targetAudienceRole) {
      step1Errors.targetAudienceRole = 'Target portal audience is required.';
    }
    if (!difficulty) {
      step1Errors.difficulty = 'Difficulty level is required.';
    }
    if (!gradeLevel.trim()) {
      step1Errors.gradeLevel = 'Target academic level is required.';
    }
    if (!trainerName.trim()) {
      step1Errors.trainerName = 'Master trainer name is required.';
    }
    setErrors(step1Errors);
    if (Object.keys(step1Errors).length > 0) {
      showToast('Please fill in all mandatory (*) fields before continuing.', 'error');
      return false;
    }
    return true;
  };

  return (
                        <button
                          key={mentor}
                          type="button"
                          onClick={() =>
                            setQaAdminGroup((prev) =>
                              prev.includes(mentor)
                                ? prev.filter((m) => m !== mentor)
                                : [...prev, mentor]
                            )
                          }
                          className={`rounded-full px-3.5 py-1.5 font-label text-label-md transition-colors ${
                            selected
                              ? 'bg-[#4F46E5] text-white shadow-sm'
                              : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:border-[#4F46E5]'
                          }`}
                        >
                          {selected ? `✓ ${code} - ${mentor}` : `${code} - ${mentor}`}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                <div className="rounded-md border border-dashed border-light-outline-variant bg-light-surface p-5 flex flex-col gap-3">
                  <div className="flex items-center gap-4">
                    <SafeImage
                      src={effectiveThumbnail}
                      alt="Course thumbnail"
                      className="h-20 w-32 rounded object-cover shrink-0 border border-light-surface-container"
                    />
                    <div className="min-w-0">
                      <p className="font-label text-label-lg text-light-on-surface">
                        Course Thumbnail <span className="font-body text-body-sm text-light-on-surface-variant">(Optional)</span>
                      </p>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {thumbnail ? 'Upload JPG/PNG or cycle EMRC presets' : firstCourseVideoId ? 'Using thumbnail from course video' : 'Upload JPG/PNG or cycle EMRC presets'}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-3">
                        <label className="inline-flex items-center gap-1 font-label text-label-md text-light-primary hover:underline cursor-pointer">
                          <UploadCloud className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Upload Image</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleThumbnailUpload}
                            className="hidden"
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            const idx = THUMBNAIL_PRESETS.indexOf(thumbnail);
                            setThumbnail(THUMBNAIL_PRESETS[(idx + 1) % THUMBNAIL_PRESETS.length]);
                          }}
                          className="font-label text-label-md text-light-on-surface-variant hover:text-light-primary"
                        >
                          Cycle Preset
                        </button>
                        {thumbnail && (
                          <button
                            type="button"
                            onClick={() => {
                              setThumbnail('');
                              setThumbnailUrlInput('');
                            }}
                            className="font-label text-label-md text-light-on-surface-variant hover:text-light-error"
                          >
                            Clear
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={thumbnailUrlInput}
                      onChange={(e) => setThumbnailUrlInput(e.target.value)}
                      placeholder="Paste thumbnail URL or YouTube link..."
                      className="flex-1 rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-1.5 font-body text-body-sm text-light-on-surface"
                    />
                    <button
                      type="button"
                      onClick={handleApplyThumbnailUrl}
                      className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-1.5 font-label text-label-sm text-light-on-surface hover:border-light-primary"
                    >
                      Apply
                    </button>
                  </div>
                </div>

                <div className="rounded-md border border-dashed border-light-outline-variant bg-light-surface p-5 flex flex-col justify-between gap-3">
                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() => setPromoModalOpen(true)}
                      aria-label="Preview promotional video"
                      className="relative h-20 w-32 rounded overflow-hidden shrink-0 group border border-light-surface-container"
                    >
                      <SafeImage
                        src={getYoutubeThumbnail(effectivePromoYoutubeId)}
                        alt="Promotional video preview"
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute inset-0 flex items-center justify-center bg-light-inverse-surface/40 text-light-on-primary group-hover:bg-light-inverse-surface/55 transition-colors">
                        <Play className="h-6 w-6 fill-current" />
                      </span>
                    </button>
                    <div className="min-w-0">
                      <p className="font-label text-label-lg text-light-on-surface">
                        Promotional Video <span className="font-body text-body-sm text-light-on-surface-variant">(Optional)</span>
                      </p>
                      <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                        YouTube ID: {effectivePromoYoutubeId}
                        {!extractYoutubeId(promoYoutubeId) && firstCourseVideoId ? ' (from course video)' : ''}
                      </p>
                      <button
                        type="button"
                        onClick={() => setPromoModalOpen(true)}
                        className="mt-2 font-label text-label-md text-light-primary hover:underline"
                      >
                        Play &amp; Change Promo Video
                      </button>
                    </div>
                  </div>
                  <input
                    type="text"
                    value={youtubePlaylistUrl}
                    onChange={(e) => setYoutubePlaylistUrl(e.target.value)}
                    placeholder="Optional @EmrcOsmania Playlist URL..."
                    aria-label="EMRC YouTube Playlist URL"
                    className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-1.5 font-mono text-mono-md text-light-on-surface"
                  />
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
                  Organize modules, attach training videos, PDFs, or quizzes, and click any item to preview video.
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

            {errors.curriculum && (
              <div className="rounded border border-light-error bg-light-error-container px-4 py-3 font-body text-body-sm text-light-on-error-container">
                {errors.curriculum}
              </div>
            )}

            <p className="font-body text-body-sm text-light-on-surface-variant">
              Tip: Click <strong>+ Add Lesson</strong> on any module to add a Video, PDF, or Quiz,
              or drag items using the handle icon to move them between modules.
            </p>

            {modules.map((mod) => {
              const isModuleDropTarget =
                dragSource !== null &&
                dragOverTarget?.moduleId === mod.id &&
                !dragOverTarget.lessonId;

              const validateStep1 = (): boolean => {
    const step1Errors: Record<string, string> = {};
    if (!title.trim() || title.trim().length < 3) {
      step1Errors.title = 'Course title must be at least 3 characters.';
    }
    if (!subtitle.trim()) {
      step1Errors.subtitle = 'Please add a short course subtitle.';
    }
    if (!description.trim() || description.trim().length < 15) {
      step1Errors.description = 'Description must be at least 15 characters.';
    }
    if (!categoryId) {
      step1Errors.categoryId = 'Category is required.';
    }
    if (!subcategory.trim()) {
      step1Errors.subcategory = 'Subcategory is required.';
    }
    if (!language.trim()) {
      step1Errors.language = 'Language is required.';
    }
    if (!targetAudienceRole) {
      step1Errors.targetAudienceRole = 'Target portal audience is required.';
    }
    if (!difficulty) {
      step1Errors.difficulty = 'Difficulty level is required.';
    }
    if (!gradeLevel.trim()) {
      step1Errors.gradeLevel = 'Target academic level is required.';
    }
    if (!trainerName.trim()) {
      step1Errors.trainerName = 'Master trainer name is required.';
    }
    setErrors(step1Errors);
    if (Object.keys(step1Errors).length > 0) {
      showToast('Please fill in all mandatory (*) fields before continuing.', 'error');
      return false;
    }
    return true;
  };

  return (
                <div
                  key={mod.id}
                  onDragOver={(e) => {
                    e.preventDefault();
                    if (dragSource) {
                      setDragOverTarget((prev) =>
                        prev?.moduleId === mod.id && !prev.lessonId ? prev : { moduleId: mod.id }
                      );
                    }
                  }}
                  onDragLeave={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                      setDragOverTarget((prev) => (prev?.moduleId === mod.id ? null : prev));
                    }
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    handleDropLesson(mod.id);
                  }}
                  className={`rounded-md border p-4 sm:p-5 flex flex-col gap-3 transition-colors ${
                    isModuleDropTarget
                      ? 'border-light-primary bg-light-primary-container/20 ring-2 ring-light-primary/30'
                      : 'border-light-surface-container bg-light-surface'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <input
                      type="text"
                      value={mod.title}
                      onChange={(e) => handleRenameModule(mod.id, e.target.value)}
                      aria-label="Module title"
                      className="flex-1 rounded border border-transparent hover:border-light-outline-variant focus:border-light-primary bg-transparent focus:bg-light-surface-container-lowest px-2 py-1 font-title text-title-md text-light-on-surface focus:outline-none"
                    />
                    <div className="flex items-center gap-2.5 shrink-0 px-2 sm:px-0">
                      <span className="font-body text-body-sm text-light-on-surface-variant">
                        {mod.lessons.length} items
                      </span>
                      <button
                        type="button"
                        onClick={() => setAddLessonModuleId(mod.id)}
                        title={`Add lesson to ${mod.title}`}
                        aria-label={`Add lesson to ${mod.title}`}
                        className="inline-flex items-center gap-1 rounded bg-light-primary px-2.5 py-1.5 font-label text-label-sm text-light-on-primary hover:bg-primary-800 transition-colors"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Add Lesson</span>
                      </button>
                      {modules.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveModule(mod.id)}
                          aria-label={`Delete module ${mod.title}`}
                          className="text-light-outline hover:text-light-error p-1"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  {mod.lessons.length === 0 ? (
                    <div className="rounded border border-dashed border-light-outline-variant bg-light-surface-container-lowest px-4 py-5 text-center flex flex-col items-center gap-2">
                      <p className="font-body text-body-sm text-light-outline">
                        No items in this module yet. Drop a lesson here or click + Add Lesson.
                      </p>
                      <button
                        type="button"
                        onClick={() => setAddLessonModuleId(mod.id)}
                        className="inline-flex items-center gap-1.5 rounded border border-light-primary px-3 py-1.5 font-label text-label-sm text-light-primary hover:bg-light-primary-container/20"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Add Video, PDF, or Quiz</span>
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2.5">
                      {mod.lessons.map((lesson, idx) => {
                        const isBeingDragged = dragSource?.lessonId === lesson.id;
                        const isDropBefore =
                          dragSource !== null &&
                          dragOverTarget?.moduleId === mod.id &&
                          dragOverTarget?.lessonId === lesson.id &&
                          dragSource.lessonId !== lesson.id;

                        const validateStep1 = (): boolean => {
    const step1Errors: Record<string, string> = {};
    if (!title.trim() || title.trim().length < 3) {
      step1Errors.title = 'Course title must be at least 3 characters.';
    }
    if (!subtitle.trim()) {
      step1Errors.subtitle = 'Please add a short course subtitle.';
    }
    if (!description.trim() || description.trim().length < 15) {
      step1Errors.description = 'Description must be at least 15 characters.';
    }
    if (!categoryId) {
      step1Errors.categoryId = 'Category is required.';
    }
    if (!subcategory.trim()) {
      step1Errors.subcategory = 'Subcategory is required.';
    }
    if (!language.trim()) {
      step1Errors.language = 'Language is required.';
    }
    if (!targetAudienceRole) {
      step1Errors.targetAudienceRole = 'Target portal audience is required.';
    }
    if (!difficulty) {
      step1Errors.difficulty = 'Difficulty level is required.';
    }
    if (!gradeLevel.trim()) {
      step1Errors.gradeLevel = 'Target academic level is required.';
    }
    if (!trainerName.trim()) {
      step1Errors.trainerName = 'Master trainer name is required.';
    }
    setErrors(step1Errors);
    if (Object.keys(step1Errors).length > 0) {
      showToast('Please fill in all mandatory (*) fields before continuing.', 'error');
      return false;
    }
    return true;
  };

  return (
                          <div
                            key={lesson.id}
                            role="button"
                            tabIndex={0}
                            draggable
                            onDragStart={(e) => {
                              e.dataTransfer.effectAllowed = 'move';
                              e.dataTransfer.setData('text/plain', lesson.id);
                              setDragSource({ moduleId: mod.id, lessonId: lesson.id });
                            }}
                            onDragOver={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              if (dragSource && dragSource.lessonId !== lesson.id) {
                                setDragOverTarget({ moduleId: mod.id, lessonId: lesson.id });
                              }
                            }}
                            onDrop={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              handleDropLesson(mod.id, lesson.id);
                            }}
                            onDragEnd={() => {
                              setDragSource(null);
                              setDragOverTarget(null);
                            }}
                            onClick={() => setPreviewTarget({ moduleId: mod.id, lessonId: lesson.id })}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                setPreviewTarget({ moduleId: mod.id, lessonId: lesson.id });
                              }
                            }}
                            className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 rounded border bg-light-surface-container-lowest px-4 py-3 cursor-pointer transition-all ${
                              isBeingDragged
                                ? 'opacity-50 border-dashed border-light-primary'
                                : isDropBefore
                                ? 'border-light-primary ring-2 ring-light-primary/30'
                                : 'border-light-surface-container hover:border-light-primary hover:bg-light-primary-container/10'
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <span
                                title="Drag to reorder or move to another module"
                                className="cursor-grab active:cursor-grabbing text-light-outline hover:text-light-primary shrink-0"
                              >
                                <GripVertical className="h-4 w-4" />
                              </span>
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
                            <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0 flex-wrap">
                              {lesson.isFreePreview && (
                                <span className="rounded-full bg-light-primary-container px-2.5 py-0.5 font-label text-label-md text-light-on-primary-container">
                                  Free Preview
                                </span>
                              )}
                              <span className="inline-flex items-center gap-1 rounded bg-light-surface px-2.5 py-1 font-label text-label-sm text-light-primary border border-light-surface-container">
                                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>
                                  {lesson.type === 'video'
                                    ? 'Watch Video'
                                    : lesson.type === 'quiz'
                                    ? 'Quiz & Video'
                                    : 'PDF & Video'}
                                </span>
                              </span>
                              <span className="font-mono text-mono-md text-light-outline">
                                {lesson.duration}
                              </span>
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleMoveLesson(mod.id, idx, -1);
                                }}
                                aria-label="Move item up"
                                className="text-light-outline hover:text-light-primary disabled:opacity-30"
                              >
                                <ArrowUp className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                disabled={idx === mod.lessons.length - 1}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleMoveLesson(mod.id, idx, 1);
                                }}
                                aria-label="Move item down"
                                className="text-light-outline hover:text-light-primary disabled:opacity-30"
                              >
                                <ArrowDown className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleRemoveLesson(mod.id, lesson.id);
                                }}
                                aria-label={`Remove ${lesson.title}`}
                                className="text-light-outline hover:text-light-error"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}

            {/* Downloadable Course Materials */}
            <div className="rounded-md border border-light-surface-container bg-light-surface p-5 flex flex-col gap-4">
              <div>
                <h3 className="font-title text-title-md text-light-on-surface">
                  Downloadable Lesson Plans &amp; Handouts ({materials.length})
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Resources displayed in the Course Player &ldquo;Lesson Plans&rdquo; tab.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                <input
                  type="text"
                  value={newMaterialTitle}
                  onChange={(e) => setNewMaterialTitle(e.target.value)}
                  placeholder="File name (e.g., Rubric-Checklist.pdf)"
                  className="sm:col-span-4 rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm"
                />
                <select
                  value={newMaterialType}
                  onChange={(e) => setNewMaterialType(e.target.value as CourseMaterial['fileType'])}
                  aria-label="Resource file type"
                  className="sm:col-span-2 rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm"
                >
                  <option value="PDF">PDF</option>
                  <option value="DOCX">DOCX</option>
                  <option value="PPTX">PPTX</option>
                  <option value="ZIP">ZIP</option>
                </select>
                <input
                  type="text"
                  value={newMaterialDesc}
                  onChange={(e) => setNewMaterialDesc(e.target.value)}
                  placeholder="Short resource description..."
                  className="sm:col-span-4 rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm"
                />
                <button
                  type="button"
                  onClick={handleAddMaterial}
                  className="sm:col-span-2 rounded border border-light-primary bg-light-surface-container-lowest px-3 py-2 font-label text-label-md text-light-primary hover:bg-light-primary hover:text-light-on-primary transition-colors"
                >
                  Add File
                </button>
              </div>
              {materials.length > 0 && (
                <div className="flex flex-col gap-2">
                  {materials.map((mat) => (
                    <div
                      key={mat.id}
                      className="flex items-center justify-between gap-3 rounded border border-light-surface-container bg-light-surface-container-lowest px-3.5 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="font-label text-label-md text-light-on-surface truncate">
                          {mat.title}{' '}
                          <span className="font-mono text-mono-md text-light-outline">
                            ({mat.fileType} · {mat.size})
                          </span>
                        </p>
                        <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                          {mat.description}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveMaterial(mat.id)}
                        aria-label={`Remove ${mat.title}`}
                        className="text-light-outline hover:text-light-error shrink-0"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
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

            {errors.pricing && (
              <div className="rounded border border-light-error bg-light-error-container px-4 py-3 font-body text-body-sm text-light-on-error-container">
                {errors.pricing}
              </div>
            )}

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
                {errors.pdHours && (
                  <span className="font-body text-body-sm text-light-error">{errors.pdHours}</span>
                )}
              </label>
            </div>
          </section>
        )}

        {/* Step 4: Publishing */}
        {step === 4 && (
          <div className="flex flex-col gap-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
              {/* Left 2 columns */}
              <div className="lg:col-span-2 flex flex-col gap-5">
                {/* Learning Outcomes & Target Audience */}
                <section className="rounded-xl border border-light-surface-container bg-light-surface-container-lowest p-5 sm:p-6 shadow-sm flex flex-col gap-4">
                  <div>
                    <h2 className="font-headline text-title-lg text-light-on-surface">
                      Step 4: Learning Outcomes &amp; Target Audience
                    </h2>
                    <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
                      Displayed on the public storefront syllabus and UGC / EMRC completion certificate.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <label className="flex flex-col gap-1.5">
                      <span className="font-label text-label-md text-light-on-surface">
                        Learning Objectives (one per line) <span className="text-light-error">*</span>
                      </span>
                      <textarea
                        rows={4}
                        value={objectivesText}
                        onChange={(e) => setObjectivesText(e.target.value)}
                        placeholder="Design standards-aligned unit assessments&#10;Build tiered educator feedback rubrics"
                        className={`rounded-lg border px-3.5 py-2.5 font-body text-body-sm text-light-on-surface focus:outline-none ${
                          errors.objectives
                            ? 'border-light-error bg-light-error-container/20'
                            : 'border-light-outline-variant bg-light-surface-container-lowest focus:border-light-primary'
                        }`}
                      />
                      {errors.objectives && (
                        <span className="font-body text-body-sm text-light-error">{errors.objectives}</span>
                      )}
                    </label>
                    <label className="flex flex-col gap-1.5">
                      <span className="font-label text-label-md text-light-on-surface">
                        Target Educators &amp; Learners
                      </span>
                      <textarea
                        rows={4}
                        value={audienceText}
                        onChange={(e) => setAudienceText(e.target.value)}
                        placeholder="University & affiliated college faculty&#10;Academic coordinators and mentors"
                        className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-body-sm text-light-on-surface focus:border-light-primary focus:outline-none"
                      />
                    </label>
                  </div>
                </section>

                {/* Catalog Visibility & Workflow Status */}
                <section className="rounded-xl border border-light-surface-container bg-light-surface-container-lowest p-5 sm:p-6 shadow-sm flex flex-col gap-4">
                  <h3 className="font-headline text-title-lg text-light-on-surface">
                    Catalog Visibility &amp; Workflow Status
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="flex flex-col gap-2">
                      <span className="font-label text-label-md text-light-on-surface">
                        Storefront Visibility Tags
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {(['featured', 'popular', 'trending'] as const).map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => toggleTag(tag)}
                            className={`rounded-full px-3.5 py-1.5 font-label text-label-md capitalize transition-colors ${
                              tags.includes(tag)
                                ? 'bg-light-primary text-light-on-primary'
                                : 'border border-light-outline-variant bg-light-surface text-light-on-surface-variant hover:border-light-primary/50'
                            }`}
                          >
                            {tag}
                          </button>
                        ))}
                      </div>
                      <p className="font-body text-[11px] text-light-on-surface-variant">
                        Highlight this course on the homepage hero &amp; featured tracks.
                      </p>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <span className="font-label text-label-md text-light-on-surface">
                        Target Workflow Status
                      </span>
                      <select
                        value={publishStatus}
                        onChange={(e) => setPublishStatus(e.target.value as CourseStatus)}
                        className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2 font-body text-body-sm text-light-on-surface focus:border-light-primary focus:outline-none"
                      >
                        <option value="published">Published (Live in Teacher &amp; Student Catalog)</option>
                        <option value="pending">Pending Review</option>
                        <option value="draft">Draft (Admin Only)</option>
                      </select>
                      <p className="font-body text-[11px] text-light-on-surface-variant">
                        Learners can enroll immediately upon publishing.
                      </p>
                    </div>
                  </div>
                </section>

                {/* Final Configuration Audit Summary */}
                <section className="rounded-xl border border-light-surface-container bg-light-surface-container-lowest p-5 sm:p-6 shadow-sm flex flex-col gap-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-headline text-title-lg text-light-on-surface">
                      Final Configuration Audit Summary
                    </h3>
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="font-label text-label-md text-light-primary hover:underline"
                    >
                      Edit Any Step
                    </button>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="rounded-lg border border-light-surface-container bg-light-surface p-3">
                      <p className="font-label text-[11px] text-light-outline">Course Title</p>
                      <p className="font-title text-title-sm text-light-on-surface truncate mt-0.5">
                        {title.trim() || 'Untitled Course'}
                      </p>
                      <p className="font-body text-[11px] text-light-on-surface-variant truncate mt-0.5">
                        {categories.find((c) => c.id === categoryId)?.name || 'Category'} · {difficulty}
                      </p>
                    </div>
                    <div className="rounded-lg border border-light-surface-container bg-light-surface p-3">
                      <p className="font-label text-[11px] text-light-outline">Curriculum Breakdown</p>
                      <p className="font-title text-title-sm text-light-on-surface mt-0.5">
                        {curriculumStats.videoCount} Video · {curriculumStats.pdfCount} PDF · {curriculumStats.quizCount} Quiz
                      </p>
                      <p className="font-body text-[11px] text-light-on-surface-variant mt-0.5">
                        {modules.length} Module{modules.length === 1 ? '' : 's'} · {curriculumStats.lessonCount} Lessons
                      </p>
                    </div>
                    <div className="rounded-lg border border-light-surface-container bg-light-surface p-3">
                      <p className="font-label text-[11px] text-light-outline">Total Duration</p>
                      <p className="font-title text-title-sm text-light-on-surface mt-0.5">
                        {curriculumStats.durationLabel} · {pdHours} PD Hours
                      </p>
                      <p className="font-body text-[11px] text-light-on-surface-variant mt-0.5">
                        UGC / CEC Accredited
                      </p>
                    </div>
                    <div className="rounded-lg border border-light-surface-container bg-light-surface p-3">
                      <p className="font-label text-[11px] text-light-outline">Pricing Tiers</p>
                      <p className="font-title text-title-sm text-light-primary mt-0.5 truncate">
                        {formatCurrency(onlinePrice)} / {formatCurrency(offlinePrice)} / {formatCurrency(livePrice)}
                      </p>
                      <p className="font-body text-[11px] text-light-on-surface-variant truncate mt-0.5">
                        {couponCode ? `Promo: ${couponCode}` : 'Standard Pricing'}
                      </p>
                    </div>
                  </div>
                </section>
              </div>

              {/* Right 1 column: Preview & Checklist */}
              <div className="flex flex-col gap-5">
                <section className="rounded-xl border border-light-surface-container bg-light-surface-container-lowest p-5 shadow-sm flex flex-col gap-3">
                  <div>
                    <h3 className="font-headline text-title-md text-light-on-surface">
                      Final Storefront Listing Preview
                    </h3>
                    <p className="font-body text-[11px] text-light-on-surface-variant">
                      Published course catalog appearance
                    </p>
                  </div>
                  <div className="flex gap-3 rounded-lg border border-light-surface-container bg-light-surface p-3">
                    <SafeImage
                      src={effectiveThumbnail}
                      alt="Course preview"
                      className="h-20 w-28 rounded-md object-cover shrink-0 border border-light-surface-container"
                    />
                    <div className="min-w-0 flex-1 flex flex-col justify-between">
                      <div>
                        <p className="font-body text-[11px] text-light-on-surface-variant truncate">
                          {categories.find((c) => c.id === categoryId)?.name || 'Academic Writing'} · {difficulty}
                        </p>
                        <p className="font-title text-title-sm text-light-on-surface line-clamp-2 leading-snug">
                          {title.trim() || 'Untitled Course'}
                        </p>
                        <p className="font-body text-[11px] text-light-on-surface-variant truncate mt-0.5">
                          {trainerName || 'EMRC Faculty'} · EMRC OU
                        </p>
                      </div>
                      <div className="flex items-center justify-between gap-2 mt-2">
                        <span className="font-mono text-label-md font-semibold text-light-on-surface">
                          {formatCurrency(onlinePrice)}
                        </span>
                        <span className="rounded bg-light-primary px-2.5 py-1 font-label text-[11px] text-light-on-primary">
                          Enroll Now
                        </span>
                      </div>
                    </div>
                  </div>
                </section>

                <section className="rounded-xl border border-light-surface-container bg-light-surface-container-lowest p-5 shadow-sm flex flex-col gap-3">
                  <h3 className="font-headline text-title-md text-light-on-surface">
                    Pre-Publish Launch Checklist
                  </h3>
                  <ul className="flex flex-col gap-2 font-body text-body-sm text-light-on-surface-variant">
                    <li className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                      <span>Basic info &amp; cover thumbnail verified</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                      <span>{modules.length} module{modules.length === 1 ? '' : 's'} &amp; {curriculumStats.lessonCount} lessons validated</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                      <span>INR pricing tiers &amp; PD hours set</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                      <span>Learning objectives &amp; visibility ready</span>
                    </li>
                  </ul>
                </section>
              </div>
            </div>

            {submittedBanner && (
              <div className="rounded-md border border-success bg-success-container p-4 flex items-center gap-3 text-on-success-container">
                <CheckCircle2 className="h-5 w-5 shrink-0" />
                <span className="font-label text-label-lg">
                  Training course published to Teacher Catalog!
                </span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                disabled={saving}
                onClick={() => persistCourse('draft')}
                className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-5 py-2.5 font-label text-label-lg text-light-on-surface hover:bg-light-surface-container-low disabled:opacity-50"
              >
                Save as Draft
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => persistCourse(publishStatus === 'draft' ? 'published' : publishStatus)}
                className="inline-flex items-center gap-2 rounded-lg bg-light-primary px-6 py-2.5 font-label text-label-lg text-light-on-primary shadow-sm hover:bg-primary-800 disabled:opacity-50 transition-colors"
              >
                <Send className="h-4 w-4" />
                <span>
                  {saving
                    ? 'Saving...'
                    : isEditing
                    ? 'Update & Publish'
                    : 'Publish to Catalog'}
                </span>
              </button>
            </div>
          </div>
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
              onClick={() => {
                if (step === 1 && !validateStep1()) return;
                setStep((s) => (s < 4 ? ((s + 1) as 1 | 2 | 3 | 4) : s));
              }}
              className="rounded bg-light-primary px-5 py-2.5 font-label text-label-lg text-light-on-primary hover:bg-primary-800 transition-colors"
            >
              Next Step
            </button>
          )}
        </div>
      </main>

      <CurriculumItemPreviewModal
        open={Boolean(activePreviewLesson)}
        onClose={() => setPreviewTarget(null)}
        lesson={activePreviewLesson}
        courseTitle={title}
        fallbackVideoId={fallbackVideoId}
        onUpdateLesson={handleUpdatePreviewLesson}
      />

      <AddLessonModal
        open={Boolean(addLessonModuleId)}
        onClose={() => setAddLessonModuleId(null)}
        modules={modules}
        initialModuleId={addLessonModuleId || modules[0]?.id || ''}
        fallbackVideoId={fallbackVideoId}
        onCreateLesson={handleCreateLesson}
      />

      <Modal
        open={promoModalOpen}
        onClose={() => setPromoModalOpen(false)}
        title="Promotional Video Preview"
        subtitle={title || 'Course Promo Video'}
        maxWidthClass="max-w-3xl"
      >
        <div className="flex flex-col gap-4">
          <div className="aspect-video w-full overflow-hidden rounded-md border border-light-surface-container bg-dark-surface-container-lowest">
            <iframe
              key={effectivePromoYoutubeId}
              src={`https://www.youtube.com/embed/${effectivePromoYoutubeId}?autoplay=1&rel=0`}
              title="Course Promotional Video"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="h-full w-full border-0"
            />
          </div>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface">
              Promotional YouTube Video URL or ID
            </span>
            <input
              type="text"
              value={promoYoutubeId}
              onChange={(e) => {
                const parsed = extractYoutubeId(e.target.value);
                setPromoYoutubeId(parsed || e.target.value);
              }}
              placeholder="e.g., 0gWXWQepgK8 or https://www.youtube.com/watch?v=..."
              className="rounded border border-light-outline-variant bg-light-surface px-3.5 py-2 font-mono text-mono-md text-light-on-surface focus:border-light-primary focus:outline-none"
            />
          </label>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setPromoModalOpen(false)}
              className="rounded bg-light-primary px-4 py-2 font-label text-label-lg text-light-on-primary hover:bg-primary-800"
            >
              Done
            </button>
          </div>
        </div>
      </Modal>
    </AdminLayout>
  );
};
