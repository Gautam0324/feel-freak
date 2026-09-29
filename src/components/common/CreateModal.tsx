import React, { useState, useRef } from 'react';
import { Community } from '../../types';
import { api } from '../../lib/api';
import { 
  Image as ImageIcon, 
  X, 
  Loader2, 
  Flame, 
  BarChart2,
  Swords, 
  Sparkles, 
  CheckCircle2, 
  ChevronDown,
  MessageCircleQuestion,
  Plus,
  Trash2
} from 'lucide-react';

interface CreateModalProps {
  communities: Community[];
  initialTab?: TabType;
  onClose: () => void;
  onSubmitDebate: (data: any) => Promise<void>;
  onSubmitQuestion: (data: any) => Promise<void>;
  onSubmitHotTake: (content: string, topic: string) => Promise<void>;
  onSubmitPrediction: (data: any) => Promise<void>;
  onSubmitCommunity: (data: any) => Promise<void>;
}

type TabType = 'QUESTION' | 'POLL' | 'DEBATE' | 'DISCUSSION' | 'HOT_TAKE';

interface TabConfig {
  id: TabType;
  label: string;
  badge: string;
  icon: React.ReactNode;
  titlePlaceholder: string;
  descPlaceholder: string;
  rewardFp: number;
}

const TABS: TabConfig[] = [
  {
    id: 'QUESTION',
    label: 'Q&A / Post',
    badge: 'Inquiry',
    icon: <MessageCircleQuestion className="w-4 h-4" />,
    titlePlaceholder: 'What is your question or discussion topic?',
    descPlaceholder: 'Provide context, background details, or constraints (optional)...',
    rewardFp: 20,
  },
  {
    id: 'POLL',
    label: 'Poll',
    badge: 'Sentiment',
    icon: <BarChart2 className="w-4 h-4" />,
    titlePlaceholder: 'Ask a poll question to gauge community opinion...',
    descPlaceholder: 'Add optional context for voters...',
    rewardFp: 15,
  },
  {
    id: 'DEBATE',
    label: 'Debate',
    badge: 'Arena',
    icon: <Swords className="w-4 h-4" />,
    titlePlaceholder: 'What is the debate motion / thesis to clash over?',
    descPlaceholder: 'Outline the core contention and background of this debate...',
    rewardFp: 25,
  },
  {
    id: 'HOT_TAKE',
    label: 'Hot Take',
    badge: 'Spicy',
    icon: <Flame className="w-4 h-4" />,
    titlePlaceholder: 'Drop an unapologetic, controversial truth bomb...',
    descPlaceholder: 'Expand on your take (optional)...',
    rewardFp: 10,
  },
];

const PRESET_TOPICS = [
  'Technology',
  'Business',
  'Finance',
  'Reading',
  'Food & Drinks',
  'Real Estate',
  'Automobile',
  'Pet',
  'Shoes',
  'Art',
  'Health & Wellness',
  'Entertainment',
  'Sports',
  'Lifestyle',
];

export const CreateModal: React.FC<CreateModalProps> = ({
  communities,
  initialTab = 'QUESTION',
  onClose,
  onSubmitDebate,
  onSubmitQuestion,
  onSubmitHotTake,
}) => {
  const [contentType, setContentType] = useState<TabType>(initialTab === 'DISCUSSION' ? 'QUESTION' : (initialTab as TabType));
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [showAnswerField, setShowAnswerField] = useState(false);
  const [initialAnswer, setInitialAnswer] = useState('');
  const [sideA, setSideA] = useState('PRO');
  const [sideB, setSideB] = useState('CON');
  const [pollOptions, setPollOptions] = useState<string[]>(['Option 1', 'Option 2']);
  const [communityId, setCommunityId] = useState(communities[0]?.id || 'comm_ai');
  const [topic, setTopic] = useState('Technology');
  const [imageUrl, setImageUrl] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeTabConfig = TABS.find((t) => t.id === contentType) || TABS[0];

  const handleAddPollOption = () => {
    if (pollOptions.length < 10) {
      setPollOptions([...pollOptions, `Option ${pollOptions.length + 1}`]);
    }
  };

  const handleRemovePollOption = (index: number) => {
    if (pollOptions.length > 2) {
      setPollOptions(pollOptions.filter((_, i) => i !== index));
    }
  };

  const handlePollOptionChange = (index: number, val: string) => {
    const next = [...pollOptions];
    next[index] = val;
    setPollOptions(next);
  };

  const [uploadError, setUploadError] = useState<string | null>(null);

  const processFile = async (file: File) => {
    if (!file) return;
    setUploadingImage(true);
    setUploadError(null);
    try {
      const res = await api.uploadImage(file, 'post');
      if (res && res.url) {
        setImageUrl(res.url);
        setUploadError(null);
      }
    } catch (err: any) {
      const message = err.message || 'Image rejected by content safety moderation';
      setUploadError(message);
      setImageUrl('');
      if (fileInputRef.current) fileInputRef.current.value = '';
    } finally {
      setUploadingImage(false);
    }
  };

  const handleImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() && contentType !== 'HOT_TAKE') return;
    setLoading(true);
    try {
      const comm = communities.find((c) => c.id === communityId) || communities[0];

      if (contentType === 'QUESTION') {
        await onSubmitQuestion({
          title: title.trim(),
          description: initialAnswer.trim() 
            ? (description.trim() ? `${description.trim()}\n\n💡 Author's Answer: ${initialAnswer.trim()}` : `💡 Author's Answer: ${initialAnswer.trim()}`)
            : description.trim(),
          communityId: comm?.id || 'comm_ai',
          communityName: comm?.name || 'AI Freaks',
          communityIcon: comm?.icon || '❓',
          category: comm?.category || topic || 'Technology',
          imageUrl: imageUrl || undefined,
        });
      } else if (contentType === 'POLL') {
        const validOptions = pollOptions.map(o => o.trim()).filter(Boolean);
        await onSubmitQuestion({
          title: title.trim(),
          description: description.trim(),
          communityId: comm?.id || 'comm_ai',
          communityName: comm?.name || 'AI Freaks',
          communityIcon: comm?.icon || '📊',
          category: comm?.category || topic || 'Technology',
          imageUrl: imageUrl || undefined,
          options: validOptions.length >= 2 ? validOptions : ['YES', 'NO'],
        });
      } else if (contentType === 'DEBATE') {
        await onSubmitDebate({
          title: title.trim(),
          description: description.trim(),
          sideA: sideA.trim() || 'PRO',
          sideB: sideB.trim() || 'CON',
          communityId: comm?.id || 'comm_ai',
          communityName: comm?.name || 'AI Freaks',
          category: comm?.category || topic || 'Technology',
          imageUrl: imageUrl || undefined,
        });
      } else if (contentType === 'HOT_TAKE') {
        await onSubmitHotTake(title.trim() || description.trim(), topic);
      }
      onClose();
    } catch (err) {
      console.error('Failed to submit post:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div 
        className="relative rounded-t-3xl sm:rounded-3xl w-full max-w-2xl overflow-hidden my-auto max-h-[92vh] sm:max-h-[85vh] flex flex-col shadow-2xl border transition-all duration-200"
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
        }}
      >
        <div 
          className="px-5 py-3.5 border-b flex items-center justify-between shrink-0"
          style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-surface-secondary)' }}
        >
          <div className="flex items-center gap-2">
            <h2 className="text-base font-black tracking-tight" style={{ color: 'var(--color-text-primary)' }}>
              Create Post
            </h2>
            <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold border border-amber-500/20 flex items-center gap-1 font-mono">
              <Sparkles className="w-3 h-3" />
              +{activeTabConfig.rewardFp} FP
            </span>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer hover:bg-black/5 dark:hover:bg-white/10"
            style={{ color: 'var(--color-text-muted)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div 
          className="p-3 sm:px-5 border-b flex items-center gap-3 flex-wrap justify-between shrink-0"
          style={{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border)' }}
        >
          <div className="relative">
            <select
              value={communityId}
              onChange={(e) => setCommunityId(e.target.value)}
              className="appearance-none border rounded-xl pl-3 pr-8 py-1.5 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-amber-500/20 cursor-pointer shadow-sm"
              style={{
                backgroundColor: 'var(--color-surface)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text-primary)',
              }}
            >
              {communities.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.icon} {c.name}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none opacity-60" />
          </div>

          <div 
            className="flex items-center gap-1 p-1 rounded-xl border overflow-x-auto no-scrollbar"
            style={{ backgroundColor: 'var(--color-surface)', borderColor: 'var(--color-border)' }}
          >
            {TABS.map((tab) => {
              const isActive = contentType === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setContentType(tab.id)}
                  className={`py-1 px-2.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-amber-500 text-black shadow-sm'
                      : 'hover:opacity-80 text-[var(--color-text-secondary)]'
                  }`}
                >
                  <span>{tab.icon}</span>
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 overflow-y-auto custom-scrollbar flex-1">
          <div className="space-y-1">
            <input
              type="text"
              required
              maxLength={200}
              placeholder={activeTabConfig.titlePlaceholder}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full border rounded-2xl px-4 py-3 text-base font-bold focus:outline-none focus:ring-2 focus:ring-amber-500/20 transition-all placeholder:font-normal placeholder:text-neutral-400"
              style={{
                backgroundColor: 'var(--color-surface-secondary)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text-primary)',
              }}
              autoFocus
            />
          </div>

          <div className="space-y-1">
            <textarea
              rows={contentType === 'HOT_TAKE' ? 3 : 4}
              maxLength={1500}
              placeholder={activeTabConfig.descPlaceholder}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full border rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 transition-all resize-none leading-relaxed"
              style={{
                backgroundColor: 'var(--color-surface-secondary)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text-primary)',
              }}
            />
          </div>

          {contentType === 'QUESTION' && (
            <div className="space-y-2">
              {!showAnswerField && !initialAnswer ? (
                <button
                  type="button"
                  onClick={() => setShowAnswerField(true)}
                  className="text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1.5 cursor-pointer py-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add your own answer or perspective (Optional)</span>
                </button>
              ) : (
                <div 
                  className="p-3.5 rounded-2xl border space-y-1.5 transition-all"
                  style={{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border)' }}
                >
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 text-amber-600 dark:text-amber-400">
                      <span>💡 Author's Answer / Perspective</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setInitialAnswer('');
                        setShowAnswerField(false);
                      }}
                      className="text-[11px] text-neutral-400 hover:text-rose-500 font-semibold cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    maxLength={500}
                    placeholder="Share your answer or take on this question..."
                    value={initialAnswer}
                    onChange={(e) => setInitialAnswer(e.target.value)}
                    className="w-full border rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                    style={{
                      backgroundColor: 'var(--color-surface)',
                      borderColor: 'var(--color-border)',
                      color: 'var(--color-text-primary)',
                    }}
                  />
                </div>
              )}
            </div>
          )}

          {/* Poll Options Builder */}
          {contentType === 'POLL' && (
            <div 
              className="p-3.5 rounded-2xl border space-y-2.5"
              style={{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border)' }}
            >
              <div className="flex items-center justify-between text-xs font-bold" style={{ color: 'var(--color-text-secondary)' }}>
                <span>POLL OPTIONS</span>
                <span className="text-[10px] opacity-70">Min 2, Max 10</span>
              </div>
              <div className="space-y-2">
                {pollOptions.map((opt, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      required
                      placeholder={`Option ${idx + 1}...`}
                      value={opt}
                      onChange={(e) => handlePollOptionChange(idx, e.target.value)}
                      className="flex-1 border rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                      style={{
                        backgroundColor: 'var(--color-surface)',
                        borderColor: 'var(--color-border)',
                        color: 'var(--color-text-primary)',
                      }}
                    />
                    {pollOptions.length > 2 && (
                      <button
                        type="button"
                        onClick={() => handleRemovePollOption(idx)}
                        className="p-1.5 rounded-lg text-neutral-400 hover:text-rose-500 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              {pollOptions.length < 10 && (
                <button
                  type="button"
                  onClick={handleAddPollOption}
                  className="w-full py-1.5 border border-dashed rounded-xl text-xs font-bold text-amber-600 dark:text-amber-400 hover:bg-amber-500/10 transition-colors cursor-pointer"
                  style={{ borderColor: 'var(--color-border)' }}
                >
                  + Add Option
                </button>
              )}
            </div>
          )}

          {/* Debate Sides Builder */}
          {contentType === 'DEBATE' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div 
                className="p-3 rounded-2xl border space-y-1.5"
                style={{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border)' }}
              >
                <span className="text-[10px] font-black uppercase text-emerald-500 block">SIDE A (PRO / AFFIRMATIVE)</span>
                <input
                  type="text"
                  required
                  placeholder="e.g. PRO / In Favor"
                  value={sideA}
                  onChange={(e) => setSideA(e.target.value)}
                  className="w-full border rounded-xl px-3 py-2 text-xs focus:outline-none"
                  style={{
                    backgroundColor: 'var(--color-surface)',
                    borderColor: 'var(--color-border)',
                    color: 'var(--color-text-primary)',
                  }}
                />
              </div>
              <div 
                className="p-3 rounded-2xl border space-y-1.5"
                style={{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border)' }}
              >
                <span className="text-[10px] font-black uppercase text-rose-500 block">SIDE B (CON / OPPOSITION)</span>
                <input
                  type="text"
                  required
                  placeholder="e.g. CON / Against"
                  value={sideB}
                  onChange={(e) => setSideB(e.target.value)}
                  className="w-full border rounded-xl px-3 py-2 text-xs focus:outline-none"
                  style={{
                    backgroundColor: 'var(--color-surface)',
                    borderColor: 'var(--color-border)',
                    color: 'var(--color-text-primary)',
                  }}
                />
              </div>
            </div>
          )}

          {/* Vision Moderation Safety Rejection Alert */}
          {uploadError && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs flex items-center justify-between gap-2 animate-in fade-in duration-200">
              <div className="flex items-center gap-2">
                <span className="font-bold">⚠️ Safety Warning:</span>
                <span>{uploadError}</span>
              </div>
              <button
                type="button"
                onClick={() => setUploadError(null)}
                className="p-1 hover:bg-rose-500/20 rounded text-rose-500 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Attached Media Preview (Image or Video) */}
          {imageUrl && (() => {
            const isVideo = /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(imageUrl) || imageUrl.includes('/uploads/video/');
            return (
              <div className="relative rounded-2xl overflow-hidden border max-h-60 group shadow-sm flex items-center justify-center bg-black/40" style={{ borderColor: 'var(--color-border)' }}>
                {isVideo ? (
                  <video src={imageUrl} controls className="max-h-60 w-full object-contain rounded-2xl" />
                ) : (
                  <img src={imageUrl} alt="Attachment" className="max-h-60 w-full object-contain" />
                )}
                <button
                  type="button"
                  onClick={() => setImageUrl('')}
                  className="absolute top-2.5 right-2.5 p-1.5 bg-black/80 hover:bg-rose-600 text-white rounded-full transition-colors cursor-pointer shadow z-20"
                  title="Remove media"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })()}

          {/* Hidden File Input for Image & Video */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,video/mp4,video/webm,video/quicktime"
            onChange={handleImageFile}
            className="hidden"
          />

          {/* Reddit-Style Bottom Toolbar */}
          <div 
            className="pt-3 border-t flex items-center justify-between gap-3 flex-wrap shrink-0"
            style={{ borderColor: 'var(--color-border)' }}
          >
            {/* Left Toolbar: Attachment button & Topic tag */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingImage}
                className="px-3 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 hover:border-amber-500 hover:text-amber-500"
                style={{
                  backgroundColor: 'var(--color-surface-secondary)',
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-text-secondary)',
                }}
                title="Attach an image, screenshot, or video"
              >
                {uploadingImage ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <ImageIcon className="w-3.5 h-3.5 text-amber-500" />
                )}
                <span>{imageUrl ? 'Change Media' : 'Attach Image / Video'}</span>
              </button>

              <select
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="appearance-none border rounded-xl px-2.5 py-1.5 text-xs font-semibold focus:outline-none cursor-pointer"
                style={{
                  backgroundColor: 'var(--color-surface-secondary)',
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-text-secondary)',
                }}
              >
                {PRESET_TOPICS.map((t) => (
                  <option key={t} value={t}>
                    #{t}
                  </option>
                ))}
              </select>
            </div>

            {/* Right Toolbar: Cancel & Post */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-bold hover:opacity-80 transition-opacity cursor-pointer"
                style={{ color: 'var(--color-text-muted)' }}
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={loading || uploadingImage || (!title.trim() && contentType !== 'HOT_TAKE')}
                className="px-5 py-2 rounded-xl bg-[#f97316] hover:bg-[#ea580c] text-white text-xs font-black uppercase tracking-wider transition-all cursor-pointer shadow-md disabled:opacity-50 flex items-center gap-1.5"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Publishing...</span>
                  </>
                ) : (
                  <span>Post (+{activeTabConfig.rewardFp} FP)</span>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

