import React, { useEffect, useState } from 'react';
import {
  DownloadCloud,
  ExternalLink,
  FileText,
  PlayCircle,
  UploadCloud,
} from 'lucide-react';
import { EMRC_CHANNEL_URL } from '../../assets/images';
import { uploadMediaFile } from '../../services/api/storageService';
import { CourseLesson } from '../../types';
import { extractYoutubeId } from '../../utils/format';
import { createBlankQuizQuestion, QuizBuilderPanel } from '../quiz/QuizBuilderPanel';
import { Modal } from '../ui/Modal';

interface CurriculumItemPreviewModalProps {
  open: boolean;
  onClose: () => void;
  lesson: CourseLesson | null;
  courseTitle: string;
  fallbackVideoId: string;
  onUpdateLesson: (patch: Partial<CourseLesson>) => void;
}

export const CurriculumItemPreviewModal: React.FC<CurriculumItemPreviewModalProps> = ({
  open,
  onClose,
  lesson,
  courseTitle,
  fallbackVideoId,
  onUpdateLesson,
}) => {
  const [videoUrlInput, setVideoUrlInput] = useState('');

  useEffect(() => {
    if (lesson) {
      setVideoUrlInput(
        lesson.youtubeVideoId || lesson.uploadedVideoUrl || lesson.quizUrl || ''
      );
    }
  }, [lesson?.id]);

  if (!lesson) return null;

  const hasDirectVideo = Boolean(
    lesson.uploadedVideoUrl && !lesson.uploadedVideoUrl.startsWith('blob:')
  );
  const resolvedVideoId =
    extractYoutubeId(videoUrlInput) ||
    extractYoutubeId(lesson.youtubeVideoId || '') ||
    fallbackVideoId ||
    '0gWXWQepgK8';

  const typeLabel =
    lesson.type === 'pdf'
      ? 'PDF Handout & Walkthrough Video'
      : lesson.type === 'quiz'
      ? 'Quiz Builder & Walkthrough Video'
      : 'Video Lesson Player';

  const handleVideoInputChange = (val: string) => {
    setVideoUrlInput(val);
    const parsedYt = extractYoutubeId(val);
    if (parsedYt) {
      onUpdateLesson({
        youtubeVideoId: parsedYt,
        uploadedVideoUrl: undefined,
        uploadedFileName: undefined,
      });
    } else if (lesson.type === 'quiz') {
      onUpdateLesson({ quizUrl: val.trim() || undefined });
    } else if (val.trim()) {
      onUpdateLesson({ uploadedVideoUrl: val.trim(), youtubeVideoId: undefined });
    } else {
      onUpdateLesson({ youtubeVideoId: undefined, uploadedVideoUrl: undefined });
    }
  };

  const handleVideoFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const uploaded = await uploadMediaFile(file, 'videos');
      const mediaUrl = uploaded.readSasUrl || uploaded.blobPath;
      onUpdateLesson({
        uploadedVideoUrl: mediaUrl,
        uploadedFileName: file.name,
        youtubeVideoId: undefined,
      });
      setVideoUrlInput(mediaUrl);
    } catch {
      // keep existing lesson state on failed upload
    }
  };

  const handlePdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const sizeLabel =
      file.size >= 1024 * 1024
        ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
        : `${Math.max(1, Math.round(file.size / 1024))} KB`;
    try {
      const uploaded = await uploadMediaFile(file, 'materials');
      onUpdateLesson({
        fileSize: sizeLabel,
        duration: `PDF · ${sizeLabel}`,
        pdfUrl: uploaded.readSasUrl || uploaded.blobPath,
        uploadedFileName: file.name,
        summary: lesson.summary || `Attached document: ${file.name}`,
      });
    } catch {
      // keep existing lesson state on failed upload
    }
  };

  const handleDownloadSamplePdf = () => {
    if (lesson.pdfUrl) {
      window.open(lesson.pdfUrl, '_blank', 'noreferrer');
      return;
    }
    const content = [
      'EMRC Learning Hub — Educator Handout Preview',
      `Course: ${courseTitle || 'Untitled Training Course'}`,
      `Item: ${lesson.title}`,
      '',
      lesson.summary || 'Structured classroom implementation guide and educator rubric reference.',
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${lesson.title.replace(/[^a-z0-9-_]+/gi, '_')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={lesson.title || 'Curriculum Item Preview'}
      subtitle={`${typeLabel} · ${lesson.duration}`}
      maxWidthClass="max-w-3xl"
    >
      <div className="flex flex-col gap-5">
        {/* Video Player Stage (shown for Video, Quiz, and PDF clicks) */}
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-label text-label-md text-light-primary">
              <PlayCircle className="h-4 w-4" aria-hidden="true" />
              <span>
                {hasDirectVideo && lesson.uploadedFileName
                  ? `Uploaded Video: ${lesson.uploadedFileName}`
                  : lesson.type === 'video'
                  ? 'Training Video Preview'
                  : `Accompanying ${lesson.type.toUpperCase()} Walkthrough Video`}
              </span>
            </span>
            <div className="flex items-center gap-3">
              {lesson.type === 'video' && (
                <label className="inline-flex items-center gap-1 font-label text-label-sm text-light-primary hover:underline cursor-pointer">
                  <UploadCloud className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Upload Video</span>
                  <input
                    type="file"
                    accept="video/*"
                    onChange={handleVideoFileUpload}
                    className="hidden"
                  />
                </label>
              )}
              {!hasDirectVideo && (
                <a
                  href={`https://www.youtube.com/watch?v=${resolvedVideoId}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-label text-label-sm text-light-on-surface-variant hover:text-light-primary"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Watch on YouTube</span>
                </a>
              )}
            </div>
          </div>

          <div className="aspect-video w-full overflow-hidden rounded-md border border-light-surface-container bg-dark-surface-container-lowest">
            {hasDirectVideo && lesson.uploadedVideoUrl ? (
              <video
                key={lesson.uploadedVideoUrl}
                src={lesson.uploadedVideoUrl}
                controls
                autoPlay
                className="h-full w-full"
              />
            ) : (
              <iframe
                key={resolvedVideoId}
                src={`https://www.youtube.com/embed/${resolvedVideoId}?autoplay=1&rel=0`}
                title={lesson.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="h-full w-full border-0"
              />
            )}
          </div>
        </div>

        {/* Quiz External URL + Question Builder */}
        {lesson.type === 'quiz' && (
          <div className="flex flex-col gap-3">
            {lesson.quizUrl && (
              <div className="rounded-md border border-light-surface-container bg-light-surface p-3.5 flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-label text-label-md text-light-on-surface">
                    External Quiz / Lesson URL
                  </p>
                  <p className="font-mono text-mono-md text-light-primary truncate">
                    {lesson.quizUrl}
                  </p>
                </div>
                <a
                  href={lesson.quizUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded border border-light-primary px-3 py-1.5 font-label text-label-sm text-light-primary hover:bg-light-primary hover:text-light-on-primary transition-colors"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>Open Quiz Link</span>
                </a>
              </div>
            )}
            <QuizBuilderPanel
              questions={lesson.quizQuestions || [createBlankQuizQuestion(1)]}
              passingScorePercent={lesson.passingScorePercent ?? 70}
              onChangeQuestions={(nextQuestions) =>
                onUpdateLesson({
                  quizQuestions: nextQuestions,
                  duration: `${nextQuestions.length} question${nextQuestions.length === 1 ? '' : 's'}`,
                })
              }
              onChangePassingScore={(score) => onUpdateLesson({ passingScorePercent: score })}
            />
          </div>
        )}

        {/* PDF Handout Preview Section */}
        {lesson.type === 'pdf' && (
          <div className="rounded-md border border-light-surface-container bg-light-surface p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3 min-w-0">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded bg-light-secondary-container text-light-secondary shrink-0">
                <FileText className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h3 className="font-title text-title-sm text-light-on-surface truncate">
                  {lesson.uploadedFileName || lesson.title}
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
                  {lesson.summary ||
                    'Printable educator reference guide, rubric checklist, and classroom implementation notes.'}
                </p>
                <p className="font-mono text-mono-md text-light-outline mt-1">
                  PDF Document · {lesson.fileSize || '2.0 MB'}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <label className="inline-flex items-center justify-center gap-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-label text-label-md text-light-on-surface hover:border-light-primary cursor-pointer">
                <UploadCloud className="h-4 w-4" aria-hidden="true" />
                <span>Upload PDF</span>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={handlePdfUpload}
                  className="hidden"
                />
              </label>
              <button
                type="button"
                onClick={handleDownloadSamplePdf}
                className="inline-flex items-center justify-center gap-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-label text-label-md text-light-primary hover:border-light-primary"
              >
                <DownloadCloud className="h-4 w-4" aria-hidden="true" />
                <span>{lesson.pdfUrl ? 'Open / Download PDF' : 'Download'}</span>
              </button>
            </div>
          </div>
        )}

        {/* Editable Item Details */}
        <div className="rounded-md border border-light-surface-container bg-light-surface-container-low/50 p-4 flex flex-col gap-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface">Item Title</span>
              <input
                type="text"
                value={lesson.title}
                onChange={(e) => onUpdateLesson({ title: e.target.value })}
                className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm text-light-on-surface focus:border-light-primary focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface">
                {lesson.type === 'quiz'
                  ? 'Lesson / Quiz URL or YouTube ID'
                  : 'YouTube URL, Video Link, or ID'}
              </span>
              <input
                type="text"
                value={videoUrlInput}
                onChange={(e) => handleVideoInputChange(e.target.value)}
                placeholder={`e.g., ${fallbackVideoId || '0gWXWQepgK8'} or URL`}
                className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-mono text-mono-md text-light-on-surface focus:border-light-primary focus:outline-none"
              />
            </label>
            {lesson.type === 'pdf' && (
              <label className="flex flex-col gap-1 sm:col-span-2">
                <span className="font-label text-label-md text-light-on-surface">
                  PDF Document Link URL
                </span>
                <input
                  type="text"
                  value={lesson.pdfUrl || ''}
                  onChange={(e) => onUpdateLesson({ pdfUrl: e.target.value || undefined })}
                  placeholder="https://osmania.ac.in/resources/handout.pdf"
                  className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-mono text-mono-md text-light-on-surface focus:border-light-primary focus:outline-none"
                />
              </label>
            )}
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface">
                Duration / Count Label
              </span>
              <input
                type="text"
                value={lesson.duration}
                onChange={(e) => onUpdateLesson({ duration: e.target.value })}
                placeholder="e.g., 15:00 or 5 questions"
                className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-mono text-mono-md text-light-on-surface focus:border-light-primary focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface">
                Estimated Minutes
              </span>
              <input
                type="number"
                min={1}
                value={lesson.durationMinutes}
                onChange={(e) =>
                  onUpdateLesson({ durationMinutes: Math.max(1, Number(e.target.value) || 1) })
                }
                className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-mono text-mono-md text-light-on-surface focus:border-light-primary focus:outline-none"
              />
            </label>
          </div>

          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-light-on-surface">
              Lesson Summary / Notes
            </span>
            <textarea
              rows={2}
              value={lesson.summary || ''}
              onChange={(e) => onUpdateLesson({ summary: e.target.value })}
              placeholder="Brief overview shown to teachers in the curriculum and player..."
              className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm text-light-on-surface focus:border-light-primary focus:outline-none"
            />
          </label>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <label className="inline-flex items-center gap-2 cursor-pointer font-label text-label-md text-light-on-surface">
              <input
                type="checkbox"
                checked={Boolean(lesson.isFreePreview)}
                onChange={(e) => onUpdateLesson({ isFreePreview: e.target.checked })}
                className="rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
              />
              <span>Mark as Free Preview</span>
            </label>
            <div className="flex items-center gap-3">
              <a
                href={EMRC_CHANNEL_URL}
                target="_blank"
                rel="noreferrer"
                className="font-label text-label-sm text-light-on-surface-variant hover:text-light-primary"
              >
                @EmrcOsmania Channel
              </a>
              <button
                type="button"
                onClick={onClose}
                className="rounded bg-light-primary px-4 py-1.5 font-label text-label-md text-light-on-primary hover:bg-primary-800"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
};
