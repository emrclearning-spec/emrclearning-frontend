import React, { useEffect, useState } from 'react';
import {
  FileText,
  HelpCircle,
  Link2,
  PlayCircle,
  Plus,
  UploadCloud,
} from 'lucide-react';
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

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const sizeLabel =
      file.size >= 1024 * 1024
        ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
        : `${Math.max(1, Math.round(file.size / 1024))} KB`;
    const objectUrl = URL.createObjectURL(file);
    setUploadedFileName(file.name);
    setUploadedFileSize(sizeLabel);
    setUploadedObjectUrl(objectUrl);
    if (!title.trim()) {
      setTitle(file.name.replace(/\.[^/.]+$/, ''));
    }
    if (lessonType === 'pdf') {
      setDuration(`PDF · ${sizeLabel}`);
    }
    setError('');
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
      subtitle={targetMod ? `Adding to ${targetMod.title}` : 'Select target module'}
      maxWidthClass="max-w-3xl"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {error && (
          <div className="rounded border border-light-error bg-light-error-container px-4 py-2.5 font-body text-body-sm text-light-on-error-container">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-light-on-surface">Target Module</span>
            <select
              value={targetModuleId}
              onChange={(e) => setTargetModuleId(e.target.value)}
              className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-body-md text-light-on-surface"
            >
              {modules.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.title || 'Untitled Module'}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-light-on-surface">Lesson Title</span>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., 1.4 Classroom Feedback Walkthrough"
              className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
            />
          </label>
        </div>

        {/* Lesson Type Picker */}
        <div className="flex flex-col gap-1.5">
          <span className="font-label text-label-md text-light-on-surface">Lesson Type</span>
          <div className="grid grid-cols-3 gap-2.5">
            {(
              [
                { id: 'video', label: 'Video Lesson', icon: PlayCircle },
                { id: 'pdf', label: 'PDF Handout', icon: FileText },
                { id: 'quiz', label: 'Checkpoint Quiz', icon: HelpCircle },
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
                  className={`flex items-center justify-center gap-2 rounded border px-3 py-2.5 font-label text-label-md transition-colors ${
                    active
                      ? 'border-light-primary bg-light-primary-container/50 text-light-primary'
                      : 'border-light-outline-variant bg-light-surface text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{opt.label}</span>
                </button>
              );
            })}
          </div>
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

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {lessonType === 'video' && (
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface">Duration Label</span>
              <input
                type="text"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="15:00"
                className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-mono text-mono-md"
              />
            </label>
          )}
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-light-on-surface">Estimated Minutes</span>
            <input
              type="number"
              min={1}
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(Math.max(1, Number(e.target.value) || 1))}
              className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-mono text-mono-md"
            />
          </label>
          <label className={`flex flex-col gap-1 ${lessonType === 'video' ? '' : 'sm:col-span-2'}`}>
            <span className="font-label text-label-md text-light-on-surface">Summary / Notes</span>
            <input
              type="text"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Brief overview for educators..."
              className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-body-sm"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-light-surface-container">
          <label className="inline-flex items-center gap-2 cursor-pointer font-label text-label-md text-light-on-surface">
            <input
              type="checkbox"
              checked={isFreePreview}
              onChange={(e) => setIsFreePreview(e.target.checked)}
              className="rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
            />
            <span>Mark as Free Preview</span>
          </label>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded border border-light-outline-variant px-4 py-2 font-label text-label-md text-light-on-surface"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded bg-light-primary px-5 py-2 font-label text-label-md text-light-on-primary hover:bg-primary-800"
            >
              <Plus className="h-4 w-4" />
              <span>Add to Module</span>
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
};
