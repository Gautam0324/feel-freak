import React, { useState, useRef } from 'react';
import { Community } from '../../types';
import { api } from '../../lib/api';
import { 
  Image as ImageIcon, 
  X, 
  Loader2, 
  Flame, 
  HelpCircle, 
  BarChart2,
  Swords, 
  Users, 
  Sparkles, 
  CheckCircle2, 
  UploadCloud,
  ChevronRight,
  Info,
  MessageCircleQuestion,
  MessagesSquare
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
  color: string;
  gradient: string;
  bgGlow: string;
  titlePlaceholder: string;
  descLabel: string;
  descPlaceholder: string;
  rewardFp: number;
}

const TABS: TabConfig[] = [
  {
    id: 'QUESTION',
    label: 'Q&A',
    badge: 'Inquiry',
    icon: <MessageCircleQuestion className="w-4 h-4" />,
    color: '#06b6d4',
    gradient: 'from-cyan-500 to-blue-600',
    bgGlow: 'rgba(6, 182, 212, 0.15)',
    titlePlaceholder: 'e.g. How do senior engineers architect zero-downtime database migrations?',
    descLabel: 'QUESTION DETAILS & BACKGROUND',
    descPlaceholder: 'Provide context, technical stack, or specific constraints to get high-quality answers...',
    rewardFp: 20,
  },
  {
    id: 'POLL',
    label: 'Poll',
    badge: 'Sentiment',
    icon: <BarChart2 className="w-4 h-4" />,
    color: '#3b82f6',
    gradient: 'from-blue-500 to-indigo-600',
    bgGlow: 'rgba(59, 130, 246, 0.15)',
    titlePlaceholder: 'e.g. Is remote work permanently superior to office culture?',
    descLabel: 'POLL CONTEXT & PARAMETERS',
    descPlaceholder: 'Add optional background details to help the community vote YES or NO...',
    rewardFp: 15,
  },
  {
    id: 'DEBATE',
    label: 'Debate & Argument',
    badge: 'Arena',
    icon: <Swords className="w-4 h-4" />,
    color: '#f59e0b',
    gradient: 'from-amber-500 to-orange-600',
    bgGlow: 'rgba(245, 158, 11, 0.15)',
    titlePlaceholder: 'e.g. Will AI fully automate junior software engineering by 2027?',
    descLabel: 'THESIS & OPENING ARGUMENT (STEELMANNED)',
    descPlaceholder: 'Provide the context, key assumptions, and boundaries of this clash...',
    rewardFp: 25,
  },
  {
    id: 'DISCUSSION',
    label: 'Open Discussion',
    badge: 'Forum',
    icon: <MessagesSquare className="w-4 h-4" />,
    color: '#10b981',
    gradient: 'from-emerald-500 to-teal-500',
    bgGlow: 'rgba(16, 185, 129, 0.15)',
    titlePlaceholder: 'e.g. What is the most underrated habit for long-term deep focus?',
    descLabel: 'DISCUSSION PROMPT & SEED THOUGHT',
    descPlaceholder: 'Lay out your core question or perspective to start a nuanced community dialogue...',
    rewardFp: 20,
  },
  {
    id: 'HOT_TAKE',
    label: 'Hot Take',
    badge: 'Spicy',
    icon: <Flame className="w-4 h-4" />,
    color: '#ef4444',
    gradient: 'from-rose-500 to-orange-500',
    bgGlow: 'rgba(239, 68, 68, 0.15)',
    titlePlaceholder: '',
    descLabel: 'UNFILTERED RAW TAKE',
    descPlaceholder: 'Drop an unapologetic, controversial truth bomb. No sugarcoating...',
    rewardFp: 10,
  },
];

const PRESET_TOPICS = [
  'Technology',          // AI & Tech Freaks
  'Business',            // Startup & Business Freaks
  'Finance',             // Finance Freaks
  'Reading',             // Reading Freaks
  'Food & Drinks',       // Food & Drinks Freaks
  'Real Estate',         // Real Estate Freaks
  'Automobile',          // Automobile Freaks
  'Pet',                 // Pet Freaks
  'Shoes',               // Shoes Freaks
  'Art',                 // Art Freaks
  'Health & Wellness',   // Health & Wellness Freaks
  'Entertainment',       // Gaming, Movies & Music
  'Sports',              // Sports Freaks
  'Lifestyle',           // Travel & Fashion
];

export const CreateModal: React.FC<CreateModalProps> = ({
  communities,
  initialTab = 'QUESTION',
  onClose,
  onSubmitDebate,
  onSubmitQuestion,
  onSubmitHotTake,
  onSubmitPrediction,
  onSubmitCommunity,
}) => {
  const [contentType, setContentType] = useState<TabType>(initialTab);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [initialAnswer, setInitialAnswer] = useState('');
  const [sideA, setSideA] = useState('PRO');
  const [sideB, setSideB] = useState('CON');
  const [pollOptions, setPollOptions] = useState<string[]>(['Option 1', 'Option 2']);
  const [creatorStance, setCreatorStance] = useState<'A' | 'B'>('A');
  const [communityId, setCommunityId] = useState(communities[0]?.id || 'comm_ai');
  const [topic, setTopic] = useState('Technology');
  const [imageUrl, setImageUrl] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeTabConfig = TABS.find((t) => t.id === contentType) || TABS[0];

  const handleAddPollOption = () => {
    if (pollOptions.length < 20) {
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

  const processFile = async (file: File) => {
    if (!file) return;
    setUploadingImage(true);
    try {
      const res = await api.uploadImage(file, 'post');
      if (res && res.url) {
        setImageUrl(res.url);
      }
    } catch (err) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setImageUrl(reader.result);
        }
      };
      reader.readAsDataURL(file);
    } finally {
      setUploadingImage(false);
    }
  };

  const handleImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const comm = communities.find((c) => c.id === communityId) || communities[0];

      if (contentType === 'QUESTION') {
        // Dedicated Question & Answer post
        await onSubmitQuestion({
          title: title.trim(),
          description: initialAnswer.trim() 
            ? `${description.trim()}\n\n💡 Author's Answer: ${initialAnswer.trim()}` 
            : description.trim(),
          communityId: comm?.id || 'comm_ai',
          communityName: comm?.name || 'AI Freaks',
          communityIcon: comm?.icon || '❓',
          category: comm?.category || topic || 'Technology',
          imageUrl: imageUrl || undefined,
        });
      } else if (contentType === 'POLL') {
        // Multiple Options Poll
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
        // Structured Affirmative vs Opposition Debate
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
      } else if (contentType === 'DISCUSSION') {
        // Open Discussion Topic
        await onSubmitDebate({
          title: title.trim(),
          description: description.trim(),
          sideA: 'Agree / Support',
          sideB: 'Counter / Alternative',
          communityId: comm?.id || 'comm_ai',
          communityName: comm?.name || 'AI Freaks',
          category: comm?.category || topic || 'Philosophy',
          imageUrl: imageUrl || undefined,
        });
      } else if (contentType === 'HOT_TAKE') {
        await onSubmitHotTake(description.trim() || title.trim(), topic);
      }
      onClose();
    } catch (err) {
      console.error('Failed to submit opinion item:', err);
    } finally {
      setLoading(false);
    }
  };

  const selectedCommunity = communities.find((c) => c.id === communityId) || communities[0] || {
    id: 'comm_ai',
    name: 'AI Freaks',
    category: 'Technology',
    icon: '🤖',
  };

  return (
    <div 
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 lg:p-6 animate-fade-scale overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div 
        className="relative border rounded-t-3xl sm:rounded-3xl w-full max-w-full sm:max-w-2xl lg:max-w-5xl overflow-hidden my-auto max-h-[92vh] sm:max-h-[88vh] flex flex-col backdrop-filter backdrop-blur-xl transition-all duration-300 shadow-2xl"
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
          boxShadow: `0 24px 70px rgba(0,0,0,0.25), 0 0 60px ${activeTabConfig.bgGlow}`,
        }}
      >
        {/* Ambient Top Glow Line */}
        <div 
          className={`h-1.5 w-full bg-gradient-to-r ${activeTabConfig.gradient} transition-all duration-500 shrink-0`} 
        />

        {/* Modal Header */}
        <div 
          className="px-4 sm:px-6 py-3.5 sm:py-4 border-b flex items-center justify-between shrink-0"
          style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-surface-secondary)' }}
        >
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
            <div 
              className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center bg-gradient-to-br ${activeTabConfig.gradient} text-black font-black shadow-md shrink-0`}
            >
              {activeTabConfig.icon}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-bold tracking-tight truncate" style={{ color: 'var(--color-text-primary)' }}>
                  Spawn Opinion & Dialogue
                </h2>
                <span 
                  className="px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-semibold uppercase tracking-wider border shrink-0 hidden sm:inline"
                  style={{
                    backgroundColor: 'var(--color-surface)',
                    borderColor: 'var(--color-border)',
                    color: 'var(--color-text-secondary)',
                  }}
                >
                  {activeTabConfig.badge}
                </span>
              </div>
              <p className="text-[11px] sm:text-xs truncate hidden sm:block" style={{ color: 'var(--color-text-muted)' }}>
                Post questions & answers, consensus polls, structured debates, or open discussions
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0 ml-2">
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-600 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>+{activeTabConfig.rewardFp} FP</span>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer hover:bg-black/5 dark:hover:bg-white/10"
              style={{ color: 'var(--color-text-muted)' }}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Segmented Type Navigator - Horizontally Scrollable on Mobile */}
        <div 
          className="p-2 sm:p-3 sm:px-6 border-b shrink-0"
          style={{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border)' }}
        >
          <div 
            className="flex items-center gap-1 sm:grid sm:grid-cols-5 p-1 rounded-2xl border overflow-x-auto no-scrollbar"
            style={{ backgroundColor: 'var(--color-surface)', borderColor: 'var(--color-border)' }}
          >
            {TABS.map((tab) => {
              const isActive = contentType === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setContentType(tab.id)}
                  className={`relative py-2 px-3 sm:px-2 rounded-xl text-xs font-semibold transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer shrink-0 sm:shrink ${
                    isActive
                      ? 'shadow-sm font-bold'
                      : 'hover:opacity-80'
                  }`}
                  style={{
                    backgroundColor: isActive ? 'var(--color-surface-hover)' : 'transparent',
                    border: isActive ? `1px solid ${tab.color}55` : '1px solid transparent',
                    color: isActive ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
                  }}
                >
                  <span style={{ color: isActive ? tab.color : 'inherit' }}>
                    {tab.icon}
                  </span>
                  <span className="whitespace-nowrap">{tab.label}</span>
                  {isActive && (
                    <span 
                      className="absolute -bottom-1 w-4 h-0.5 rounded-full"
                      style={{ backgroundColor: tab.color }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Dual Pane: Left = Inputs Form, Right = Real-Time Desktop Live Preview */}
        <div 
          className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x max-h-[72vh] overflow-y-auto w-full"
          style={{ borderColor: 'var(--color-border)' }}
        >
          {/* LEFT FORM PANE (Full width on mobile, Cols: 7 on Desktop) */}
          <form onSubmit={handleSubmit} className="col-span-1 lg:col-span-7 p-4 sm:p-6 space-y-4 sm:space-y-4.5 overflow-y-auto custom-scrollbar flex flex-col justify-between w-full">
            <div className="space-y-4.5">
              {/* Title or Motion Input */}
              {contentType !== 'HOT_TAKE' && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold tracking-wider flex items-center gap-1.5 uppercase" style={{ color: 'var(--color-text-secondary)' }}>
                      <span>
                        {contentType === 'QUESTION'
                          ? 'Question / Inquiry'
                          : contentType === 'POLL'
                          ? 'Poll Question'
                          : contentType === 'DISCUSSION'
                          ? 'Discussion Topic'
                          : 'Debate Motion'}
                      </span>
                      <span className="text-rose-500">*</span>
                    </label>
                    <span className="text-[10px]" style={{ color: 'var(--color-text-muted)' }}>
                      {title.length}/140
                    </span>
                  </div>
                  <div className="relative group">
                    <input
                      type="text"
                      required
                      maxLength={140}
                      placeholder={activeTabConfig.titlePlaceholder}
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full border rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 transition-all font-medium"
                      style={{
                        backgroundColor: 'var(--color-surface-secondary)',
                        borderColor: 'var(--color-border)',
                        color: 'var(--color-text-primary)',
                      }}
                    />
                  </div>
                </div>
              )}

              {/* Topic / Category Selector */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold tracking-wider uppercase" style={{ color: 'var(--color-text-secondary)' }}>
                  Category & Domain Tag
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {PRESET_TOPICS.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setTopic(item)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer border ${
                        topic === item
                          ? 'bg-amber-500/15 text-amber-600 border-amber-500/40 shadow-sm font-bold'
                          : 'hover:border-amber-500/30'
                      }`}
                      style={{
                        backgroundColor: topic === item ? 'rgba(245, 158, 11, 0.12)' : 'var(--color-surface-secondary)',
                        borderColor: topic === item ? 'rgba(245, 158, 11, 0.4)' : 'var(--color-border)',
                        color: topic === item ? '#d97706' : 'var(--color-text-secondary)',
                      }}
                    >
                      #{item}
                    </button>
                  ))}
                </div>
              </div>

              {/* Description, Context or Take Body */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold tracking-wider flex items-center gap-1.5 uppercase" style={{ color: 'var(--color-text-secondary)' }}>
                    <span>{activeTabConfig.descLabel}</span>
                    <span className="text-rose-500">*</span>
                  </label>
                  <span className="text-[10px]" style={{ color: 'var(--color-text-muted)' }}>
                    {description.length}/1000
                  </span>
                </div>
                <div className="relative group">
                  <textarea
                    rows={contentType === 'HOT_TAKE' ? 4 : 3}
                    required
                    maxLength={1000}
                    placeholder={activeTabConfig.descPlaceholder}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full border rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 transition-all font-medium resize-none leading-relaxed"
                    style={{
                      backgroundColor: 'var(--color-surface-secondary)',
                      borderColor: 'var(--color-border)',
                      color: 'var(--color-text-primary)',
                    }}
                  />
                </div>
              </div>

              {/* Question: Author's Seed Answer / Stance */}
              {contentType === 'QUESTION' && (
                <div 
                  className="space-y-1.5 p-3.5 rounded-2xl border"
                  style={{ backgroundColor: 'rgba(6, 182, 212, 0.05)', borderColor: 'rgba(6, 182, 212, 0.25)' }}
                >
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-cyan-600 flex items-center gap-1.5 uppercase">
                      <span>Author's Seed Answer / Initial Perspective (Optional)</span>
                    </label>
                    <span className="text-[10px]" style={{ color: 'var(--color-text-muted)' }}>
                      {initialAnswer.length}/300
                    </span>
                  </div>
                  <input
                    type="text"
                    maxLength={300}
                    placeholder="e.g. Use Blue-Green deployments with dual schema compatibility..."
                    value={initialAnswer}
                    onChange={(e) => setInitialAnswer(e.target.value)}
                    className="w-full border rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-cyan-500/20 font-medium"
                    style={{
                      backgroundColor: 'var(--color-surface)',
                      borderColor: 'rgba(6, 182, 212, 0.3)',
                      color: 'var(--color-text-primary)',
                    }}
                  />
                </div>
              )}

              {/* Poll: Multiple Options Builder */}
              {contentType === 'POLL' && (
                <div 
                  className="space-y-3 p-4 rounded-2xl border"
                  style={{ backgroundColor: 'rgba(59, 130, 246, 0.04)', borderColor: 'rgba(59, 130, 246, 0.25)' }}
                >
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-blue-600 flex items-center gap-1.5 uppercase">
                      <BarChart2 className="w-3.5 h-3.5" />
                      <span>Poll Options ({pollOptions.length}/20)</span>
                    </label>
                    <span className="text-[10px]" style={{ color: 'var(--color-text-muted)' }}>
                      Min 2, Max 20 options
                    </span>
                  </div>

                  <div className="space-y-2 max-h-72 overflow-y-auto custom-scrollbar pr-1">
                    {pollOptions.map((opt, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <span 
                          className="w-6 h-6 rounded-lg flex items-center justify-center text-[10px] font-bold shrink-0 border"
                          style={{
                            backgroundColor: 'rgba(59, 130, 246, 0.1)',
                            borderColor: 'rgba(59, 130, 246, 0.3)',
                            color: '#2563eb',
                          }}
                        >
                          {idx < 26 ? String.fromCharCode(65 + idx) : `${idx + 1}`}
                        </span>
                        <input
                          type="text"
                          required
                          maxLength={120}
                          placeholder={`Option ${idx + 1} text...`}
                          value={opt}
                          onChange={(e) => handlePollOptionChange(idx, e.target.value)}
                          className="flex-1 border rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 font-medium"
                          style={{
                            backgroundColor: 'var(--color-surface)',
                            borderColor: 'rgba(59, 130, 246, 0.25)',
                            color: 'var(--color-text-primary)',
                          }}
                        />
                        {pollOptions.length > 2 && (
                          <button
                            type="button"
                            onClick={() => handleRemovePollOption(idx)}
                            className="p-1.5 rounded-lg hover:bg-rose-500/10 hover:text-rose-500 text-neutral-400 transition-colors cursor-pointer"
                            title="Remove option"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>

                  {pollOptions.length < 20 && (
                    <button
                      type="button"
                      onClick={handleAddPollOption}
                      className="w-full py-2 px-3 rounded-xl border border-dashed text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer hover:bg-blue-500/10 text-blue-600"
                      style={{ borderColor: 'rgba(59, 130, 246, 0.3)' }}
                    >
                      <span>+ Add Another Option ({pollOptions.length}/20)</span>
                    </button>
                  )}
                </div>
              )}

              {/* Sides / Stances (Debate & Arguments) */}
              {contentType === 'DEBATE' && (
                <div className="space-y-3 pt-1">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div 
                      className="space-y-1.5 p-3 rounded-2xl border"
                      style={{ backgroundColor: 'rgba(16, 185, 129, 0.05)', borderColor: 'rgba(16, 185, 129, 0.25)' }}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-emerald-600 flex items-center gap-1.5 uppercase">
                          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                          SIDE A (PRO / AFFIRMATIVE)
                        </span>
                      </div>
                      <input
                        type="text"
                        required
                        placeholder="e.g. PRO / In Favor"
                        value={sideA}
                        onChange={(e) => setSideA(e.target.value)}
                        className="w-full border rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 font-medium"
                        style={{
                          backgroundColor: 'var(--color-surface)',
                          borderColor: 'rgba(16, 185, 129, 0.3)',
                          color: 'var(--color-text-primary)',
                        }}
                      />
                    </div>

                    <div 
                      className="space-y-1.5 p-3 rounded-2xl border"
                      style={{ backgroundColor: 'rgba(244, 63, 94, 0.05)', borderColor: 'rgba(244, 63, 94, 0.25)' }}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-rose-600 flex items-center gap-1.5 uppercase">
                          <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                          SIDE B (CON / OPPOSITION)
                        </span>
                      </div>
                      <input
                        type="text"
                        required
                        placeholder="e.g. CON / Against"
                        value={sideB}
                        onChange={(e) => setSideB(e.target.value)}
                        className="w-full border rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-rose-500/20 font-medium"
                        style={{
                          backgroundColor: 'var(--color-surface)',
                          borderColor: 'rgba(244, 63, 94, 0.3)',
                          color: 'var(--color-text-primary)',
                        }}
                      />
                    </div>
                  </div>

                  {/* Creator Initial Stance Choice */}
                  <div 
                    className="p-3 rounded-2xl border flex items-center justify-between gap-3"
                    style={{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border)' }}
                  >
                    <span className="text-xs font-semibold" style={{ color: 'var(--color-text-secondary)' }}>
                      Your Initial Creator Stance:
                    </span>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => setCreatorStance('A')}
                        className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                          creatorStance === 'A'
                            ? 'bg-emerald-500 text-black border-emerald-500'
                            : 'hover:opacity-80'
                        }`}
                        style={{
                          backgroundColor: creatorStance === 'A' ? '#10b981' : 'var(--color-surface)',
                          borderColor: creatorStance === 'A' ? '#10b981' : 'var(--color-border)',
                          color: creatorStance === 'A' ? '#000000' : 'var(--color-text-primary)',
                        }}
                      >
                        Argue {sideA || 'Side A'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setCreatorStance('B')}
                        className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                          creatorStance === 'B'
                            ? 'bg-rose-500 text-white border-rose-500'
                            : 'hover:opacity-80'
                        }`}
                        style={{
                          backgroundColor: creatorStance === 'B' ? '#f43f5e' : 'var(--color-surface)',
                          borderColor: creatorStance === 'B' ? '#f43f5e' : 'var(--color-border)',
                          color: creatorStance === 'B' ? '#ffffff' : 'var(--color-text-primary)',
                        }}
                      >
                        Argue {sideB || 'Side B'}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Tribe Host Selector */}
              {contentType !== 'HOT_TAKE' && (
                <div className="space-y-1.5">
                  <label className="text-xs font-bold tracking-wider flex items-center gap-1.5 uppercase" style={{ color: 'var(--color-text-secondary)' }}>
                    <span>HOST COMMUNITY / TRIBE</span>
                  </label>
                  <div className="relative">
                    <select
                      value={communityId}
                      onChange={(e) => setCommunityId(e.target.value)}
                      className="w-full appearance-none border rounded-2xl px-4 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500/20 transition-all font-medium cursor-pointer"
                      style={{
                        backgroundColor: 'var(--color-surface-secondary)',
                        borderColor: 'var(--color-border)',
                        color: 'var(--color-text-primary)',
                      }}
                    >
                      {communities.map((c) => (
                        <option key={c.id} value={c.id} className="py-1">
                          {c.icon} {c.name} ({c.category || 'General'})
                        </option>
                      ))}
                    </select>
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'var(--color-text-muted)' }}>
                      <ChevronRight className="w-4 h-4 rotate-90" />
                    </div>
                  </div>
                </div>
              )}

              {/* Media & Visual Banner Upload */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold tracking-wider uppercase flex items-center gap-1.5" style={{ color: 'var(--color-text-secondary)' }}>
                    <ImageIcon className="w-3.5 h-3.5 text-neutral-400" />
                    <span>ATTACH MEDIA / COVER ART (OPTIONAL)</span>
                  </label>
                  {imageUrl && (
                    <button
                      type="button"
                      onClick={() => setImageUrl('')}
                      className="text-xs text-rose-500 hover:text-rose-600 font-semibold cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                </div>

                {imageUrl ? (
                  <div className="relative rounded-2xl overflow-hidden border max-h-44 flex items-center justify-center group shadow-inner" style={{ borderColor: 'var(--color-border)' }}>
                    <img src={imageUrl} alt="Uploaded preview" className="w-full max-h-44 object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between p-3">
                      <span className="text-xs text-white font-medium flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        Cover attached
                      </span>
                      <button
                        type="button"
                        onClick={() => setImageUrl('')}
                        className="p-1.5 rounded-full bg-rose-600/90 text-white hover:bg-rose-600 transition-colors shadow-lg cursor-pointer"
                        title="Remove image"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragOver(true);
                    }}
                    onDragLeave={() => setIsDragOver(false)}
                    onDrop={handleDrop}
                    className={`border-2 border-dashed rounded-2xl p-4 flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-all ${
                      isDragOver
                        ? 'border-amber-500 bg-amber-500/10 scale-[0.99]'
                        : 'hover:border-amber-500/50'
                    }`}
                    style={{
                      backgroundColor: 'var(--color-surface-secondary)',
                      borderColor: isDragOver ? '#f59e0b' : 'var(--color-border)',
                    }}
                  >
                    {uploadingImage ? (
                      <div className="flex flex-col items-center gap-2 text-xs text-amber-500 font-semibold py-1">
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span>Processing Image...</span>
                      </div>
                    ) : (
                      <>
                        <div className="w-8 h-8 rounded-xl border flex items-center justify-center" style={{ backgroundColor: 'var(--color-surface)', borderColor: 'var(--color-border)', color: 'var(--color-text-secondary)' }}>
                          <UploadCloud className="w-4 h-4" />
                        </div>
                        <div className="text-center">
                          <span className="text-xs font-semibold block" style={{ color: 'var(--color-text-primary)' }}>
                            Upload cover banner or drag & drop
                          </span>
                          <span className="text-[10px]" style={{ color: 'var(--color-text-muted)' }}>
                            PNG, JPG, WEBP, GIF up to 8MB
                          </span>
                        </div>
                      </>
                    )}
                  </div>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageFile}
                  className="hidden"
                />
              </div>
            </div>

            {/* Action Button Footer inside left pane */}
            <div className="pt-4 border-t flex items-center justify-between gap-3 mt-4" style={{ borderColor: 'var(--color-border)' }}>
              <div className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--color-text-muted)' }}>
                <Info className="w-3.5 h-3.5" />
                <span className="text-xs">Instant distribution across arena</span>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer hover:bg-black/5 dark:hover:bg-white/5"
                  style={{ color: 'var(--color-text-secondary)' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading || uploadingImage}
                  className={`relative px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-300 flex items-center gap-2 cursor-pointer shadow-lg disabled:opacity-50 disabled:cursor-not-allowed ${
                    loading
                      ? 'bg-neutral-300 text-neutral-600'
                      : `bg-gradient-to-r ${activeTabConfig.gradient} text-black hover:brightness-110 hover:shadow-xl hover:scale-[1.02] active:scale-[0.98]`
                  }`}
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Broadcasting...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5 fill-black" />
                      <span>Publish (+{activeTabConfig.rewardFp} FP)</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>

          {/* RIGHT LIVE PREVIEW PANE (Cols: 5) - Hidden on Mobile */}
          <div 
            className="hidden lg:flex lg:col-span-5 p-6 flex-col justify-between overflow-y-auto custom-scrollbar"
            style={{ backgroundColor: 'var(--color-surface-secondary)' }}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between pb-2 border-b" style={{ borderColor: 'var(--color-border)' }}>
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </span>
                  <span className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--color-text-secondary)' }}>
                    Live Feed Preview
                  </span>
                </div>
                <span className="text-[10px] uppercase font-semibold" style={{ color: 'var(--color-text-muted)' }}>
                  Desktop & Mobile Card
                </span>
              </div>

              {/* Dynamic Live Rendered Card */}
              <div 
                className="rounded-2xl border p-5 space-y-3.5 shadow-md relative overflow-hidden transition-all"
                style={{
                  backgroundColor: 'var(--color-surface)',
                  borderColor: 'var(--color-border)',
                }}
              >
                {/* Ambient Card Corner Accent */}
                <div 
                  className="absolute top-0 right-0 w-32 h-32 blur-3xl pointer-events-none rounded-full"
                  style={{ backgroundColor: activeTabConfig.bgGlow }}
                />

                {/* Card Top Badges */}
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span 
                      className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full border"
                      style={{ 
                        color: activeTabConfig.color, 
                        backgroundColor: 'var(--color-surface-secondary)',
                        borderColor: 'var(--color-border)' 
                      }}
                    >
                      {contentType === 'HOT_TAKE' ? `#${topic}` : selectedCommunity.name}
                    </span>
                    <span style={{ color: 'var(--color-text-muted)' }}>•</span>
                    <span className="text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>@you (Author)</span>
                  </div>
                  <div className="flex items-center gap-1 text-[10px] font-bold text-amber-600 bg-amber-500/10 px-2 py-0.5 rounded-lg border border-amber-500/20">
                    <span>+{activeTabConfig.rewardFp} FP</span>
                  </div>
                </div>

                {/* Title Preview */}
                {contentType !== 'HOT_TAKE' ? (
                  <h3 className="text-base font-bold leading-snug tracking-tight" style={{ color: 'var(--color-text-primary)' }}>
                    {title || (
                      <span style={{ color: 'var(--color-text-muted)' }}>
                        {activeTabConfig.titlePlaceholder}
                      </span>
                    )}
                  </h3>
                ) : null}

                {/* Image Cover Preview in Card */}
                {imageUrl && (
                  <div className="rounded-xl overflow-hidden border max-h-44 flex items-center justify-center" style={{ borderColor: 'var(--color-border)' }}>
                    <img src={imageUrl} alt="Card preview" className="w-full max-h-44 object-cover" />
                  </div>
                )}

                {/* Description Preview */}
                <p className="text-xs leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                  {description || (
                    <span style={{ color: 'var(--color-text-muted)' }}>
                      {activeTabConfig.descPlaceholder}
                    </span>
                  )}
                </p>

                {/* 1. Q&A PREVIEW */}
                {contentType === 'QUESTION' && (
                  <div className="space-y-2.5 pt-2 border-t" style={{ borderColor: 'var(--color-border)' }}>
                    {initialAnswer && (
                      <div 
                        className="p-3 rounded-xl border text-xs"
                        style={{
                          backgroundColor: 'rgba(6, 182, 212, 0.08)',
                          borderColor: 'rgba(6, 182, 212, 0.25)',
                          color: 'var(--color-text-primary)',
                        }}
                      >
                        <span className="font-bold text-[10px] uppercase text-cyan-600 block mb-0.5">💡 Author's Answer</span>
                        {initialAnswer}
                      </div>
                    )}
                    <div 
                      className="flex items-center justify-between p-2.5 rounded-xl border text-xs"
                      style={{
                        backgroundColor: 'var(--color-surface-secondary)',
                        borderColor: 'var(--color-border)',
                        color: 'var(--color-text-secondary)',
                      }}
                    >
                      <span className="text-xs">💬 0 community answers</span>
                      <button 
                        type="button" 
                        className="px-3 py-1 rounded-lg text-xs font-semibold border cursor-pointer"
                        style={{
                          backgroundColor: 'rgba(6, 182, 212, 0.15)',
                          color: '#0891b2',
                          borderColor: 'rgba(6, 182, 212, 0.3)',
                        }}
                      >
                        + Answer
                      </button>
                    </div>
                  </div>
                )}

                {/* 2. POLL PREVIEW */}
                {contentType === 'POLL' && (
                  <div className="space-y-2.5 pt-2 border-t" style={{ borderColor: 'var(--color-border)' }}>
                    <div className="space-y-2">
                      {pollOptions.map((opt, idx) => {
                        const count = pollOptions.length;
                        const pct = Math.round(100 / count);
                        const colors = ['#2563eb', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#06b6d4'];
                        const col = colors[idx % colors.length];

                        return (
                          <div key={idx} className="space-y-1">
                            <div className="flex items-center justify-between text-xs font-semibold">
                              <span className="flex items-center gap-1.5 truncate max-w-[180px]" style={{ color: 'var(--color-text-primary)' }}>
                                <span 
                                  className="w-4 h-4 rounded text-[9px] font-bold flex items-center justify-center shrink-0"
                                  style={{ backgroundColor: `${col}20`, color: col }}
                                >
                                  {String.fromCharCode(65 + idx)}
                                </span>
                                <span className="truncate">{opt || `Option ${idx + 1}`}</span>
                              </span>
                              <span className="text-[11px] font-mono font-bold" style={{ color: col }}>
                                {pct}% (0)
                              </span>
                            </div>
                            <div className="h-2 w-full rounded-full overflow-hidden border" style={{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border)' }}>
                              <div className="h-full rounded-full transition-all duration-300" style={{ width: `${pct}%`, backgroundColor: col }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 3. DEBATE PREVIEW */}
                {contentType === 'DEBATE' && (
                  <div className="space-y-2 pt-2 border-t" style={{ borderColor: 'var(--color-border)' }}>
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-emerald-600 truncate max-w-[120px]">{sideA || 'PRO'}: 50%</span>
                      <span className="text-rose-600 truncate max-w-[120px]">{sideB || 'CON'}: 50%</span>
                    </div>
                    <div className="h-2 w-full rounded-full flex overflow-hidden border" style={{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border)' }}>
                      <div className="h-full bg-emerald-500 w-1/2" />
                      <div className="h-full bg-rose-500 w-1/2" />
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <div className="py-1.5 px-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 text-xs font-bold text-center truncate">
                        ARGUE {sideA || 'PRO'}
                      </div>
                      <div className="py-1.5 px-2 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 text-xs font-bold text-center truncate">
                        ARGUE {sideB || 'CON'}
                      </div>
                    </div>
                  </div>
                )}

                {/* 4. OPEN DISCUSSION PREVIEW */}
                {contentType === 'DISCUSSION' && (
                  <div className="space-y-2 pt-2 border-t" style={{ borderColor: 'var(--color-border)' }}>
                    <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-between text-xs text-emerald-700 dark:text-emerald-300">
                      <span className="font-semibold text-xs">💬 Open for community discussion</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-bold">0 Arguments</span>
                    </div>
                  </div>
                )}

                {/* 5. HOT TAKE PREVIEW */}
                {contentType === 'HOT_TAKE' && (
                  <div className="space-y-2 pt-2 border-t" style={{ borderColor: 'var(--color-border)' }}>
                    <div className="grid grid-cols-3 gap-1.5 text-xs font-bold">
                      <div className="py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 text-center">
                        🔥 AGREE (0)
                      </div>
                      <div className="py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-600 text-center">
                        🤔 MAYBE (0)
                      </div>
                      <div className="py-1.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 text-center">
                        ❄️ DISAGREE (0)
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Quick Helper / Feedback Note */}
            <div className="pt-4 border-t border-white/[0.05] text-[11px] text-neutral-400 font-mono flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>Preview updates in real-time as you type.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

