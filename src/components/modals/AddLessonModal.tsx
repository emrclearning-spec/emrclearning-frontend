import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  FileText,
  HelpCircle,
  Link2,
  PlayCircle,
  UploadCloud,
} from 'lucide-react';
import { uploadMediaFile } from '../../services/api/storageService';
import { CourseLesson, CourseModule, QuizQuestion } from '../../types';
import { extractYoutubeId } from '../../utils/format';
import { createBlankQuizQuestion, QuizBuilderPanel } from '../quiz/QuizBuilderPanel';
import { Modal } from '../ui/Modal';

interface AddLessonModalProps {
  open: boolean;
  onClose: () => void;
  modules: CourseModule[];
  initialModuleId: string;
  fallbackVideoId: string;
  onCreateLesson: (targetModuleId: string, lesson: CourseLesson) => void;
}

export const AddLessonModal: React.FC<AddLessonModalProps> = ({
  open,
  onClose,
  modules,
  initialModuleId,
  fallbackVideoId,
  onCreateLesson,
}) => {
  const [targetModuleId, setTargetModuleId] = useState(initialModuleId);
  const [title, setTitle] = useState('');
  const [lessonType, setLessonType] = useState<'video' | 'pdf' | 'quiz'>('video');
  const [sourceMode, setSourceMode] = useState<'link' | 'upload'>('link');
  const [lessonUrl, setLessonUrl] = useState('');
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [uploadedFileSize, setUploadedFileSize] = useState('');
  const [uploadedObjectUrl, setUploadedObjectUrl] = useState('');
  const [companionVideoUrl, setCompanionVideoUrl] = useState('');
  const [duration, setDuration] = useState('15:00');
  const [durationMinutes, setDurationMinutes] = useState(15);
  const [summary, setSummary] = useState('');
  const [isFreePreview, setIsFreePreview] = useState(false);
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([
    createBlankQuizQuestion(1),
  ]);
  const [passingScorePercent, setPassingScorePercent] = useState(70);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setTargetModuleId(initialModuleId || modules[0]?.id || '');
      setTitle('');
      setLessonType('video');
      setSourceMode('link');
      setLessonUrl('');
      setUploadedFileName('');
      setUploadedFileSize('');
      setUploadedObjectUrl('');
      setCompanionVideoUrl('');
      setDuration('15:00');
      setDurationMinutes(15);
      setSummary('');
      setIsFreePreview(false);
      setQuizQuestions([createBlankQuizQuestion(1)]);
      setPassingScorePercent(70);
      setError('');
    }
  }, [open, initialModuleId, modules]);

  const targetMod = modules.find((m) => m.id === targetModuleId) || modules[0];

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const sizeLabel =
      file.size >= 1024 * 1024
        ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
        : `${Math.max(1, Math.round(file.size / 1024))} KB`;
    setError('');
    setUploadedFileName(`${file.name} (uploading...)`);
    setUploadedFileSize(sizeLabel);
    if (lessonType === 'video') {
      const objectUrl = URL.createObjectURL(file);
      const videoEl = document.createElement('video');
      videoEl.preload = 'metadata';
      videoEl.onloadedmetadata = () => {
        if (Number.isFinite(videoEl.duration) && videoEl.duration > 0) {
          const totalSecs = Math.round(videoEl.duration);
          const mins = Math.floor(totalSecs / 60);
          const secs = totalSecs % 60;
          setDuration(`${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`);
          setDurationMinutes(Math.max(1, Math.round(totalSecs / 60)));
        }
        URL.revokeObjectURL(objectUrl);
      };
      videoEl.src = objectUrl;
    }
    if (!title.trim()) {
      setTitle(file.name.replace(/\.[^/.]+$/, ''));
    }
    if (lessonType === 'pdf') {
      setDuration(`PDF · ${sizeLabel}`);
    }
    try {
      const containerKey = lessonType === 'pdf' ? 'materials' : 'videos';
      const uploaded = await uploadMediaFile(file, containerKey);
      setUploadedFileName(file.name);
      setUploadedObjectUrl(uploaded.readSasUrl || uploaded.blobPath);
    } catch {
      setUploadedFileName('');
      setUploadedObjectUrl('');
      setError('Upload failed. Please check file type/size and try again.');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const mod = modules.find((m) => m.id === targetModuleId) || modules[0];
    if (!mod) {
      setError('Please select a target module.');
      return;
    }

    if (lessonType === 'video' && sourceMode === 'upload' && !uploadedObjectUrl) {
      setError('Please upload a video file or switch to Link URL.');
      return;
    }
    if (lessonType === 'pdf' && sourceMode === 'upload' && !uploadedObjectUrl) {
      setError('Please upload a PDF document or switch to Link URL.');
      return;
    }
    if (
      lessonType === 'quiz' &&
      !lessonUrl.trim() &&
      quizQuestions.some((q) => !q.prompt.trim())
    ) {
      setError('Please enter a prompt for every quiz question or provide a Quiz/Video URL.');
      return;
    }

    const itemNum = mod.lessons.length + 1;
    const defaultTitle =
      lessonType === 'quiz'
        ? `${itemNum}. Module Checkpoint Quiz`
        : lessonType === 'pdf'
        ? `${itemNum}. Educator Handout (PDF)`
        : `${itemNum}. EMRC Training Video`;
    const finalTitle = title.trim() || defaultTitle;

    let youtubeVideoId: string | undefined;
    let uploadedVideoUrl: string | undefined;
    let pdfUrl: string | undefined;
    let quizUrl: string | undefined;

    if (lessonType === 'video') {
      if (sourceMode === 'upload') {
        uploadedVideoUrl = uploadedObjectUrl;
      } else {
        const yt = extractYoutubeId(lessonUrl);
        if (yt) {
          youtubeVideoId = yt;
        } else if (lessonUrl.trim()) {
          uploadedVideoUrl = lessonUrl.trim();
        } else {
          youtubeVideoId = fallbackVideoId;
        }
      }
    } else if (lessonType === 'pdf') {
      if (sourceMode === 'upload') {
        pdfUrl = uploadedObjectUrl;
      } else if (lessonUrl.trim()) {
        pdfUrl = lessonUrl.trim();
      }
      youtubeVideoId = extractYoutubeId(companionVideoUrl) || fallbackVideoId;
    } else {
      const yt = extractYoutubeId(lessonUrl);
      if (yt) {
        youtubeVideoId = yt;
      } else if (lessonUrl.trim()) {
        quizUrl = lessonUrl.trim();
        youtubeVideoId = extractYoutubeId(companionVideoUrl) || fallbackVideoId;
      } else {
        youtubeVideoId = extractYoutubeId(companionVideoUrl) || fallbackVideoId;
      }
    }

    const validQuizQuestions =
      lessonType === 'quiz'
        ? quizQuestions.filter((q) => q.prompt.trim())
        : undefined;

    const finalDuration =
      lessonType === 'quiz'
        ? validQuizQuestions && validQuizQuestions.length > 0
          ? `${validQuizQuestions.length} question${validQuizQuestions.length === 1 ? '' : 's'}`
          : 'Quiz Link'
        : lessonType === 'pdf'
        ? uploadedFileSize
          ? `PDF · ${uploadedFileSize}`
          : 'PDF Handout'
        : duration.trim() || '15:00';

    const newLesson: CourseLesson = {
      id: `les-wiz-${Date.now()}`,
      title: finalTitle,
      type: lessonType,
      duration: finalDuration,
      durationMinutes: Math.max(1, Number(durationMinutes) || 15),
      isFreePreview,
      fileSize: lessonType === 'pdf' ? uploadedFileSize || '1.5 MB' : undefined,
      summary: summary.trim() || undefined,
      youtubeVideoId,
      uploadedVideoUrl,
      uploadedFileName: uploadedFileName || undefined,
      pdfUrl,
      quizUrl,
      quizQuestions: validQuizQuestions,
      passingScorePercent: lessonType === 'quiz' ? passingScorePercent : undefined,
    };

    onCreateLesson(mod.id, newLesson);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add Lesson Item"
      subtitle={targetMod ? targetMod.title : 'Select target module'}
      maxWidthClass="max-w-3xl"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        {error && (
          <div className="rounded border border-light-error bg-light-error-container px-4 py-2.5 font-body text-body-sm text-light-on-error-container">
            {error}
          </div>
        )}

        {/* 1. CHOOSE CONTENT FORMAT */}
        <div className="flex flex-col gap-2">
          <span className="font-label text-[11px] font-semibold uppercase tracking-wider text-light-on-surface-variant">
            1. Choose Content Format
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {(
              [
                { id: 'video', label: 'Video Lesson', desc: 'YouTube or MP4 upload', icon: PlayCircle },
                { id: 'pdf', label: 'PDF Handout', desc: 'Notes, slides & guides', icon: FileText },
                { id: 'quiz', label: 'Checkpoint Quiz', desc: 'MCQ knowledge check', icon: HelpCircle },
              ] as const
            ).map((opt) => {
              const Icon = opt.icon;
              const active = lessonType === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setLessonType(opt.id);
                    setError('');
                  }}
                  className={`relative flex items-center gap-3 rounded-lg border px-3.5 py-3 text-left transition-colors ${
                    active
                      ? 'border-2 border-light-primary bg-light-surface-container-lowest shadow-sm'
                      : 'border-light-outline-variant bg-light-surface-container-lowest hover:border-light-primary/50'
                  }`}
                >
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md ${
                      active ? 'bg-light-primary/10 text-light-primary' : 'bg-light-surface-container text-light-on-surface-variant'
                    }`}
                  >
                    <Icon className="h-4.5 w-4.5" />
                  </div>
                  <div className="min-w-0 pr-5">
                    <p className="font-label text-label-lg text-light-on-surface">{opt.label}</p>
                    <p className="font-body text-[11px] text-light-on-surface-variant truncate">{opt.desc}</p>
                  </div>
                  {active && (
                    <CheckCircle2 className="absolute right-2.5 top-2.5 h-4 w-4 text-light-primary" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. LESSON DETAILS */}
        <div className="flex flex-col gap-3">
          <span className="font-label text-[11px] font-semibold uppercase tracking-wider text-light-on-surface-variant">
            2. Lesson Details
          </span>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface">
              Lesson Title <span className="text-light-error">*</span>
            </span>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., 1.4 Classroom Feedback Walkthrough"
              className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface">
              Short Description / Educator Notes (Optional)
            </span>
            <input
              type="text"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Brief overview of key learning outcomes for teachers or students..."
              className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
            />
          </label>
        </div>

        {/* Video or PDF Source Action: Upload OR Link URL */}
        {(lessonType === 'video' || lessonType === 'pdf') && (
          <div className="rounded-md border border-light-surface-container bg-light-surface p-4 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-label text-label-md text-light-on-surface">
                {lessonType === 'video' ? 'Video Source' : 'PDF Document Source'}
              </span>
              <div className="inline-flex rounded border border-light-outline-variant bg-light-surface-container-lowest p-0.5">
                <button
                  type="button"
                  onClick={() => setSourceMode('link')}
                  className={`inline-flex items-center gap-1.5 rounded px-3 py-1 font-label text-label-sm transition-colors ${
                    sourceMode === 'link'
                      ? 'bg-light-primary text-light-on-primary'
                      : 'text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  <Link2 className="h-3.5 w-3.5" />
                  <span>Link URL</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSourceMode('upload')}
                  className={`inline-flex items-center gap-1.5 rounded px-3 py-1 font-label text-label-sm transition-colors ${
                    sourceMode === 'upload'
                      ? 'bg-light-primary text-light-on-primary'
                      : 'text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  <UploadCloud className="h-3.5 w-3.5" />
                  <span>Upload File</span>
                </button>
              </div>
            </div>

            {sourceMode === 'link' ? (
              <label className="flex flex-col gap-1">
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  {lessonType === 'video'
                    ? 'Paste YouTube URL / Video ID or direct MP4 link'
                    : 'Paste PDF Download or View URL'}
                </span>
                <input
                  type="text"
                  value={lessonUrl}
                  onChange={(e) => setLessonUrl(e.target.value)}
                  placeholder={
                    lessonType === 'video'
                      ? 'e.g., https://www.youtube.com/watch?v=0gWXWQepgK8 or MP4 URL'
                      : 'e.g., https://osmania.ac.in/resources/handout.pdf'
                  }
                  className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-mono text-mono-md text-light-on-surface focus:border-light-primary focus:outline-none"
                />
              </label>
            ) : (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded border border-dashed border-light-outline-variant bg-light-surface-container-lowest p-4">
                <div className="min-w-0">
                  <p className="font-label text-label-md text-light-on-surface truncate">
                    {uploadedFileName ||
                      (lessonType === 'video'
                        ? 'Choose a video file (.mp4, .webm, .mov)'
                        : 'Choose a PDF or document (.pdf, .docx)')}
                  </p>
                  {uploadedFileSize && (
                    <p className="font-mono text-mono-md text-light-primary mt-0.5">
                      Ready · {uploadedFileSize}
                    </p>
                  )}
                </div>
                <label className="inline-flex items-center justify-center gap-1.5 rounded bg-light-primary px-4 py-2 font-label text-label-md text-light-on-primary hover:bg-primary-800 cursor-pointer shrink-0">
                  <UploadCloud className="h-4 w-4" />
                  <span>{uploadedFileName ? 'Replace File' : 'Select File'}</span>
                  <input
                    type="file"
                    accept={lessonType === 'video' ? 'video/*' : '.pdf,.doc,.docx'}
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              </div>
            )}

            {lessonType === 'pdf' && (
              <label className="flex flex-col gap-1">
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Optional Companion Walkthrough Video URL / ID
                </span>
                <input
                  type="text"
                  value={companionVideoUrl}
                  onChange={(e) => setCompanionVideoUrl(e.target.value)}
                  placeholder={`Defaults to course video (${fallbackVideoId})`}
                  className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-1.5 font-mono text-mono-md text-light-on-surface"
                />
              </label>
            )}
          </div>
        )}

        {/* Quiz Source: Lesson / Quiz URL + Question Builder */}
        {lessonType === 'quiz' && (
          <div className="flex flex-col gap-3">
            <div className="rounded-md border border-light-surface-container bg-light-surface p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">
                  Lesson / Quiz URL (YouTube Walkthrough or External Quiz Form)
                </span>
                <input
                  type="text"
                  value={lessonUrl}
                  onChange={(e) => setLessonUrl(e.target.value)}
                  placeholder="YouTube URL/ID or external quiz link (e.g., Google Forms)"
                  className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-mono text-mono-md text-light-on-surface focus:border-light-primary focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">
                  Optional Companion Video URL / ID
                </span>
                <input
                  type="text"
                  value={companionVideoUrl}
                  onChange={(e) => setCompanionVideoUrl(e.target.value)}
                  placeholder={`Defaults to ${fallbackVideoId}`}
                  className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-mono text-mono-md text-light-on-surface focus:border-light-primary focus:outline-none"
                />
              </label>
            </div>

            <QuizBuilderPanel
              questions={quizQuestions}
              passingScorePercent={passingScorePercent}
              onChangeQuestions={setQuizQuestions}
              onChangePassingScore={setPassingScorePercent}
            />
          </div>
        )}

        {/* 4. METADATA & ACCESS */}
        <div className="flex flex-col gap-2">
          <span className="font-label text-[11px] font-semibold uppercase tracking-wider text-light-on-surface-variant">
            4. Metadata &amp; Access
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
            {lessonType === 'video' ? (
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Duration (mm:ss)</span>
                <div className="relative flex items-center">
                  <Clock className="pointer-events-none absolute left-3 h-4 w-4 text-light-on-surface-variant" />
                  <input
                    type="text"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    readOnly={sourceMode === 'upload'}
                    aria-readonly={sourceMode === 'upload'}
                    placeholder="15:00"
                    className={`w-full rounded-md border border-light-outline-variant pl-9 pr-3 py-2 font-mono text-mono-md focus:outline-none ${
                      sourceMode === 'upload'
                        ? 'bg-light-surface-container/50 text-light-on-surface-variant cursor-default'
                        : 'bg-light-surface-container-lowest text-light-on-surface focus:border-light-primary'
                    }`}
                  />
                </div>
                <span className="font-body text-[11px] text-light-on-surface-variant">
                  Auto-detected from YouTube when linked
                </span>
              </label>
            ) : (
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Estimated Minutes</span>
                <div className="relative flex items-center">
                  <Clock className="pointer-events-none absolute left-3 h-4 w-4 text-light-on-surface-variant" />
                  <input
                    type="number"
                    min={1}
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest pl-9 pr-3 py-2 font-mono text-mono-md text-light-on-surface focus:border-light-primary focus:outline-none"
                  />
                </div>
              </label>
            )}

            <div className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Access Setting</span>
              <div className="flex items-center justify-between gap-3 rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5">
                <div className="min-w-0">
                  <p className="font-label text-label-md text-light-on-surface">Free Storefront Preview</p>
                  <p className="font-body text-[11px] text-light-on-surface-variant">
                    Allow visitors to watch before enrolling
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={isFreePreview}
                  onClick={() => setIsFreePreview((prev) => !prev)}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                    isFreePreview ? 'bg-light-primary' : 'bg-light-outline-variant'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                      isFreePreview ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 pt-3 border-t border-light-surface-container">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-light-outline-variant px-4 py-2 font-label text-label-md text-light-on-surface hover:bg-light-surface-container"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-md bg-light-primary px-5 py-2 font-label text-label-md text-light-on-primary hover:bg-primary-800"
          >
            <span>Add Lesson to Module</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </form>
    </Modal>
  );
};
