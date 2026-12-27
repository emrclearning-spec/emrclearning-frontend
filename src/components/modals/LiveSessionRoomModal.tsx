import React, { useEffect, useState } from 'react';
import {
  Copy,
  ExternalLink,
  Hand,
  MessageSquare,
  Mic,
  MicOff,
  Radio,
  Send,
  Users,
  Video,
  VideoOff,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { sanitizeExternalUrl } from '../../utils/safeUrl';
import { useToast } from '../../context/ToastContext';
import { LiveSession } from '../../types';
import { extractYoutubeId, sanitizeHttpUrl } from '../../utils/format';
import { Modal } from '../ui/Modal';

interface LiveMessage {
  id: string;
  author: string;
  role: string;
  text: string;
  time: string;
}

interface LiveSessionRoomModalProps {
  session: LiveSession | null;
  onClose: () => void;
  isHost?: boolean;
  onToggleLiveStatus?: (session: LiveSession) => void;
}

export const LiveSessionRoomModal: React.FC<LiveSessionRoomModalProps> = ({
  session,
  onClose,
  isHost = false,
  onToggleLiveStatus,
}) => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [micOn, setMicOn] = useState(false);
  const [camOn, setCamOn] = useState(false);
  const [handRaised, setHandRaised] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState<LiveMessage[]>([]);

  useEffect(() => {
    if (!session) return;
    setMicOn(isHost);
    setCamOn(isHost);
    setHandRaised(false);
    setMessages([
      {
        id: 'welcome-1',
        author: session.trainerName,
        role: 'Host · Master Trainer',
        text: `Welcome to "${session.title}". Feel free to share questions in the live chat or raise your hand during the Q&A segment.`,
        time: 'Just now',
      },
      {
        id: 'welcome-2',
        author: 'OU Faculty Participant',
        role: 'Teacher',
        text: 'Audio and slide feed are clear from Hyderabad!',
        time: '1 min ago',
      },
    ]);
  }, [session?.id, isHost]);

  if (!session) return null;

  const isLive = session.status === 'live';
  const streamVideoId = extractYoutubeId(session.youtubeVideoId || '') || '0gWXWQepgK8';
  const externalMeetingUrl =
    sanitizeHttpUrl(session.meetingUrl) ||
    (session.streamPlatform === 'Zoom'
      ? `https://zoom.us/j/${session.meetingRoomCode.replace(/\D/g, '') || '9841208042'}`
      : session.streamPlatform === 'Microsoft Teams'
      ? `https://teams.microsoft.com/l/meetup-join/${session.meetingRoomCode.toLowerCase()}`
      : session.streamPlatform === 'Google Meet'
      ? `https://meet.google.com/ou-${session.meetingRoomCode.toLowerCase()}`
      : '');

  const handleCopyInvite = () => {
    const shareText = `EMRC Learning Hub Live Session: ${session.title} | Room: ${session.meetingRoomCode}`;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(shareText).catch(() => {});
    }
    showToast(`Copied room invite (${session.meetingRoomCode}).`, 'info');
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed) return;
    setMessages((prev) => [
      ...prev,
      {
        id: `msg-${Date.now()}`,
        author: user?.name || (isHost ? session.trainerName : 'Guest Educator'),
        role: isHost ? 'Host' : user?.role === 'admin' ? 'Admin' : 'Teacher',
        text: trimmed,
        time: 'Now',
      },
    ]);
    setChatInput('');
  };

  return (
    <Modal
      open={Boolean(session)}
      onClose={onClose}
      title={session.title}
      subtitle={`Room ${session.meetingRoomCode} · Hosted by ${session.trainerName} (${session.streamPlatform || 'OU Live Room'})`}
      maxWidthClass="max-w-5xl"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Main Live Video & Controls */}
        <div className="lg:col-span-8 flex flex-col gap-3">
          <div className="relative aspect-video w-full overflow-hidden rounded-md border border-light-surface-container bg-dark-surface-container-lowest">
            <iframe
              key={`${session.id}-${streamVideoId}`}
              src={`https://www.youtube.com/embed/${streamVideoId}?autoplay=1&rel=0`}
              title={session.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="h-full w-full border-0"
            />
            <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-label text-label-sm ${
                  isLive
                    ? 'bg-light-secondary text-light-on-secondary'
                    : 'bg-dark-surface-container-lowest/90 text-dark-on-surface'
                }`}
              >
                <Radio className={`h-3.5 w-3.5 ${isLive ? 'animate-pulse' : ''}`} />
                <span>{isLive ? 'LIVE NOW' : 'SCHEDULED ROOM'}</span>
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-dark-surface-container-lowest/90 px-2.5 py-1 font-label text-label-sm text-dark-on-surface">
                <Users className="h-3.5 w-3.5" />
                <span>{session.bookedTeacherIds.length + 28} joined</span>
              </span>
            </div>
          </div>

          {/* Room Action Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-light-surface-container bg-light-surface p-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setMicOn((m) => !m)}
                className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 font-label text-label-md border transition-colors ${
                  micOn
                    ? 'border-light-primary bg-light-primary-container/50 text-light-primary'
                    : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant'
                }`}
              >
                {micOn ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
                <span>{micOn ? 'Mic On' : 'Mic Muted'}</span>
              </button>

              <button
                type="button"
                onClick={() => setCamOn((c) => !c)}
                className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 font-label text-label-md border transition-colors ${
                  camOn
                    ? 'border-light-primary bg-light-primary-container/50 text-light-primary'
                    : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant'
                }`}
              >
                {camOn ? <Video className="h-4 w-4" /> : <VideoOff className="h-4 w-4" />}
                <span>{camOn ? 'Camera On' : 'Camera Off'}</span>
              </button>

              {!isHost && (
                <button
                  type="button"
                  onClick={() => {
                    const next = !handRaised;
                    setHandRaised(next);
                    showToast(next ? 'Hand raised for trainer Q&A.' : 'Hand lowered.', 'info');
                  }}
                  className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 font-label text-label-md border transition-colors ${
                    handRaised
                      ? 'border-light-secondary bg-light-secondary-container text-light-secondary'
                      : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant'
                  }`}
                >
                  <Hand className="h-4 w-4" />
                  <span>{handRaised ? 'Hand Raised' : 'Raise Hand'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleCopyInvite}
                className="inline-flex items-center gap-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-1.5 font-label text-label-md text-light-on-surface hover:border-light-primary"
              >
                <Copy className="h-4 w-4" />
                <span>Copy Room Code</span>
              </button>

              <a
                href={sanitizeExternalUrl(externalMeetingUrl) || `https://www.youtube.com/watch?v=${streamVideoId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-1.5 font-label text-label-md text-light-primary hover:border-light-primary"
              >
                <ExternalLink className="h-4 w-4" />
                <span>
                  {externalMeetingUrl
                    ? `Open in ${session.streamPlatform || 'Meeting'}`
                    : 'External Stream'}
                </span>
              </a>
            </div>

            <div className="flex items-center gap-2">
              {isHost && onToggleLiveStatus && (
                <button
                  type="button"
                  onClick={() => onToggleLiveStatus(session)}
                  className={`rounded px-3 py-1.5 font-label text-label-md transition-colors ${
                    isLive
                      ? 'border border-light-error text-light-error hover:bg-light-error-container/30'
                      : 'bg-light-secondary text-light-on-secondary hover:bg-secondary-700'
                  }`}
                >
                  {isLive ? 'End Live Broadcast' : 'Go Live Now'}
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="rounded bg-light-primary px-4 py-1.5 font-label text-label-md text-light-on-primary hover:bg-primary-800"
              >
                Leave Room
              </button>
            </div>
          </div>

          <p className="font-body text-body-sm text-light-on-surface-variant">
            {isHost
              ? `Host controls active · ${session.bookedTeacherIds.length + 28}/${session.capacity} seats filled · Attendance syncs automatically.`
              : 'Attendance automatically logged toward your EMRC Learning Hub PD hours.'}
          </p>
        </div>

        {/* Live Session Chat / Q&A Panel */}
        <div className="lg:col-span-4 flex flex-col rounded-md border border-light-surface-container bg-light-surface h-80 lg:h-auto lg:min-h-[380px]">
          <div className="flex items-center justify-between border-b border-light-surface-container px-4 py-3">
            <span className="inline-flex items-center gap-2 font-title text-title-sm text-light-on-surface">
              <MessageSquare className="h-4 w-4 text-light-primary" />
              <span>Live Session Chat</span>
            </span>
            <span className="font-mono text-mono-md text-light-outline">{messages.length}</span>
          </div>

          <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-2.5">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className="rounded border border-light-surface-container bg-light-surface-container-lowest p-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label text-label-sm text-light-primary truncate">
                    {msg.author}
                  </span>
                  <span className="font-body text-[11px] text-light-outline shrink-0">{msg.time}</span>
                </div>
                <p className="font-body text-body-sm text-light-on-surface mt-1">{msg.text}</p>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleSendChat}
            className="border-t border-light-surface-container p-2.5 flex items-center gap-2 bg-light-surface-container-lowest"
          >
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Ask or reply live..."
              className="flex-1 min-w-0 rounded border border-light-outline-variant bg-light-surface px-3 py-1.5 font-body text-body-sm text-light-on-surface focus:border-light-primary focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="inline-flex h-8 w-8 items-center justify-center rounded bg-light-primary text-light-on-primary hover:bg-primary-800 shrink-0"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </Modal>
  );
};
