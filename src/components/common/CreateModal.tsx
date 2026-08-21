import React, { useState, useRef } from 'react';
import { Community } from '../../types';
import { api } from '../../lib/api';
import { 
  Image as ImageIcon, 
  X, 
  Loader2, 
  Flame, 
  HelpCircle, 
  Swords, 
  TrendingUp, 
  Users, 
  Sparkles, 
  CheckCircle2, 
  UploadCloud,
  ChevronRight,
  Info
} from 'lucide-react';

interface CreateModalProps {
  communities: Community[];
  onClose: () => void;
  onSubmitDebate: (data: any) => Promise<void>;
  onSubmitQuestion: (data: any) => Promise<void>;
  onSubmitHotTake: (content: string, topic: string) => Promise<void>;
  onSubmitPrediction: (data: any) => Promise<void>;
  onSubmitCommunity: (data: any) => Promise<void>;
}

type TabType = 'DEBATE' | 'QUESTION' | 'HOT_TAKE';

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
    id: 'DEBATE',
    label: 'Debate',
    badge: 'Arena',
    icon: <Swords className="w-4 h-4" />,
    color: '#f59e0b',
    gradient: 'from-amber-500 to-orange-600',
    bgGlow: 'rgba(245, 158, 11, 0.15)',
    titlePlaceholder: 'e.g. Will AI fully automate junior software engineering by 2027?',
    descLabel: 'THESIS & CONTEXT (STEELMANNED)',
    descPlaceholder: 'Provide the context, key assumptions, and boundaries of this clash...',
    rewardFp: 25,
  },
  {
    id: 'QUESTION',
    label: 'Poll',
    badge: 'Consensus',
    icon: <HelpCircle className="w-4 h-4" />,
    color: '#3b82f6',
    gradient: 'from-blue-500 to-cyan-500',
    bgGlow: 'rgba(59, 130, 246, 0.15)',
    titlePlaceholder: 'e.g. Is remote work permanently superior to office culture?',
    descLabel: 'POLL DESCRIPTION & ELABORATION',
    descPlaceholder: 'Add optional reasoning or specifics to help people vote...',
    rewardFp: 15,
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

const PRESET_TOPICS = ['Technology', 'AI & Agents', 'Crypto & Web3', 'Philosophy', 'Culture', 'Startups'];

export const CreateModal: React.FC<CreateModalProps> = ({
  communities,
  onClose,
  onSubmitDebate,
  onSubmitQuestion,
  onSubmitHotTake,
  onSubmitPrediction,
  onSubmitCommunity,
}) => {
  const [contentType, setContentType] = useState<TabType>('DEBATE');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [sideA, setSideA] = useState('PRO');
  const [sideB, setSideB] = useState('CON');
  const [communityId, setCommunityId] = useState(communities[0]?.id || 'comm_ai');
  const [topic, setTopic] = useState('Technology');
  const [imageUrl, setImageUrl] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeTabConfig = TABS.find((t) => t.id === contentType) || TABS[0];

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
      if (contentType === 'DEBATE') {
        const comm = communities.find((c) => c.id === communityId) || communities[0];
        await onSubmitDebate({
          title: title.trim(),
          description: description.trim(),
          sideA: sideA.trim() || 'PRO',
          sideB: sideB.trim() || 'CON',
          communityId: comm?.id || 'comm_ai',
          communityName: comm?.name || 'AI Freaks',
          category: comm?.category || 'Technology',
          imageUrl: imageUrl || undefined,
        });
      } else if (contentType === 'QUESTION') {
        const comm = communities.find((c) => c.id === communityId) || communities[0];
        await onSubmitQuestion({
          title: title.trim(),
          description: description.trim(),
          communityId: comm?.id || 'comm_ai',
          communityName: comm?.name || 'AI Freaks',
          communityIcon: comm?.icon || '🤖',
          category: comm?.category || 'Technology',
          imageUrl: imageUrl || undefined,
        });
      } else if (contentType === 'HOT_TAKE') {
        await onSubmitHotTake(description.trim() || title.trim(), topic);
      } else if (contentType === 'PREDICTION') {
        await onSubmitPrediction({
          title: title.trim(),
          description: description.trim(),
          category: topic,
          imageUrl: imageUrl || undefined,
          resolvesAt: new Date(Date.now() + 86400000 * 7).toISOString(),
          options: [
            { text: sideA.trim() || 'Yes / Bull', odds: 1.8 },
            { text: sideB.trim() || 'No / Bear', odds: 2.2 },
          ],
        });
      } else if (contentType === 'TRIBE') {
        await onSubmitCommunity({
          name: title.trim(),
          tagline: description.trim().slice(0, 100) || 'An elite enclave of free thinkers.',
          description: description.trim(),
          icon: '⚡',
          category: topic || 'General',
          rules: ['Respect civilized debate', 'Steel-man opposing viewpoints'],
          banner: imageUrl || undefined,
        });
      }
      onClose();
    } catch (err) {
      console.error('Failed to submit opinion item:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 animate-fade-scale overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div 
        className="relative bg-[#0d0f17]/95 border border-white/10 rounded-3xl w-full max-w-2xl shadow-[0_24px_70px_rgba(0,0,0,0.8),0_0_40px_rgba(245,158,11,0.06)] overflow-hidden my-auto backdrop-filter backdrop-blur-xl"
        style={{
          boxShadow: `0 20px 60px rgba(0,0,0,0.8), 0 0 50px ${activeTabConfig.bgGlow}`,
        }}
      >
        {/* Subtle Ambient Top Glow Line */}
        <div 
          className={`h-1 w-full bg-gradient-to-r ${activeTabConfig.gradient} transition-all duration-500`} 
        />

        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-white/[0.07] flex items-center justify-between bg-white/[0.02]">
          <div className="flex items-center gap-3">
            <div 
              className={`w-9 h-9 rounded-xl flex items-center justify-center bg-gradient-to-br ${activeTabConfig.gradient} text-black font-black shadow-lg shadow-black/40`}
            >
              {activeTabConfig.icon}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-black text-white tracking-tight">
                  Spawn Opinion
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-white/10 text-neutral-300 border border-white/10">
                  {activeTabConfig.badge}
                </span>
              </div>
              <p className="text-xs text-neutral-400">
                Craft a debate, launch a community poll, or drop a hot take
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-mono font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>+{activeTabConfig.rewardFp} FP Reward</span>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full flex items-center justify-center text-neutral-400 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Segmented Type Navigator */}
        <div className="p-3 sm:px-6 bg-black/40 border-b border-white/[0.05]">
          <div className="grid grid-cols-3 gap-2 p-1.5 bg-[#131622] rounded-2xl border border-white/5">
            {TABS.map((tab) => {
              const isActive = contentType === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setContentType(tab.id)}
                  className={`relative py-2 px-1 rounded-xl text-xs font-medium transition-all duration-200 flex flex-col sm:flex-row items-center justify-center gap-1.5 cursor-pointer ${
                    isActive
                      ? 'text-white font-bold shadow-md'
                      : 'text-neutral-400 hover:text-neutral-200 hover:bg-white/[0.03]'
                  }`}
                  style={{
                    backgroundColor: isActive ? 'rgba(255,255,255,0.08)' : 'transparent',
                    border: isActive ? `1px solid ${tab.color}44` : '1px solid transparent',
                  }}
                >
                  <span style={{ color: isActive ? tab.color : 'inherit' }}>
                    {tab.icon}
                  </span>
                  <span className="truncate">{tab.label}</span>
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

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4.5 max-h-[68vh] overflow-y-auto custom-scrollbar">
          {/* Title or Motion Input (for non-hot-takes) */}
          {contentType !== 'HOT_TAKE' && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-bold tracking-wider text-neutral-300 font-mono flex items-center gap-1.5 uppercase">
                  <span>{contentType === 'TRIBE' ? 'Tribe Name' : 'Motion / Core Proposition'}</span>
                  <span className="text-rose-500">*</span>
                </label>
                <span className="text-[10px] text-neutral-500 font-mono">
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
                  className="w-full bg-[#131622]/80 hover:bg-[#131622] border border-white/10 focus:border-amber-500/80 rounded-2xl px-4 py-3 text-sm text-white placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20 transition-all font-medium"
                />
              </div>
            </div>
          )}

          {/* Topic / Category Selector for Hot Takes */}
          {contentType === 'HOT_TAKE' && (
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold tracking-wider text-neutral-300 font-mono uppercase">
                Category & Sector
              </label>
              <div className="flex flex-wrap gap-1.5">
                {PRESET_TOPICS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setTopic(item)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                      topic === item
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm font-semibold'
                        : 'bg-white/[0.04] text-neutral-400 hover:text-white border border-white/5 hover:border-white/10'
                    }`}
                  >
                    #{item}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Description or Take Body */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold tracking-wider text-neutral-300 font-mono flex items-center gap-1.5 uppercase">
                <span>{activeTabConfig.descLabel}</span>
                <span className="text-rose-500">*</span>
              </label>
              <span className="text-[10px] text-neutral-500 font-mono">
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
                className="w-full bg-[#131622]/80 hover:bg-[#131622] border border-white/10 focus:border-amber-500/80 rounded-2xl px-4 py-3 text-sm text-white placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20 transition-all font-medium resize-none leading-relaxed"
              />
            </div>
          </div>

          {/* Sides / Stances (Debate & Prediction) */}
          {contentType === 'DEBATE' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="space-y-1.5 p-3.5 rounded-2xl bg-emerald-500/[0.03] border border-emerald-500/20">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-emerald-400 font-mono flex items-center gap-1.5 uppercase">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    SIDE A (AFFIRMATIVE)
                  </span>
                </div>
                <input
                  type="text"
                  required
                  placeholder="e.g. PRO / In Favor"
                  value={sideA}
                  onChange={(e) => setSideA(e.target.value)}
                  className="w-full bg-[#10131d] border border-emerald-500/30 focus:border-emerald-400 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 font-medium"
                />
              </div>

              <div className="space-y-1.5 p-3.5 rounded-2xl bg-rose-500/[0.03] border border-rose-500/20">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-rose-400 font-mono flex items-center gap-1.5 uppercase">
                    <span className="w-2 h-2 rounded-full bg-rose-400 animate-pulse" />
                    SIDE B (OPPOSITION)
                  </span>
                </div>
                <input
                  type="text"
                  required
                  placeholder="e.g. CON / Against"
                  value={sideB}
                  onChange={(e) => setSideB(e.target.value)}
                  className="w-full bg-[#10131d] border border-rose-500/30 focus:border-rose-400 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-rose-500/20 font-medium"
                />
              </div>
            </div>
          )}

          {/* Tribe Host Selector */}
          {(contentType === 'DEBATE' || contentType === 'QUESTION') && (
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold tracking-wider text-neutral-300 font-mono flex items-center gap-1.5 uppercase">
                <span>HOST COMMUNITY / TRIBE</span>
              </label>
              <div className="relative">
                <select
                  value={communityId}
                  onChange={(e) => setCommunityId(e.target.value)}
                  className="w-full appearance-none bg-[#131622] hover:bg-[#181c2b] border border-white/10 focus:border-amber-500/80 rounded-2xl px-4 py-3 text-xs text-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 transition-all font-medium cursor-pointer"
                >
                  {communities.map((c) => (
                    <option key={c.id} value={c.id} className="bg-neutral-900 text-white py-1">
                      {c.icon} {c.name} ({c.category || 'General'})
                    </option>
                  ))}
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-neutral-400">
                  <ChevronRight className="w-4 h-4 rotate-90" />
                </div>
              </div>
            </div>
          )}

          {/* Media & Visual Banner Upload */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold tracking-wider text-neutral-300 font-mono uppercase flex items-center gap-1.5">
                <ImageIcon className="w-3.5 h-3.5 text-neutral-400" />
                <span>ATTACH MEDIA / COVER ART (OPTIONAL)</span>
              </label>
              {imageUrl && (
                <button
                  type="button"
                  onClick={() => setImageUrl('')}
                  className="text-[11px] text-rose-400 hover:text-rose-300 font-mono font-semibold"
                >
                  Remove
                </button>
              )}
            </div>

            {imageUrl ? (
              <div className="relative rounded-2xl overflow-hidden border border-white/15 bg-black/60 max-h-52 flex items-center justify-center group shadow-inner">
                <img src={imageUrl} alt="Uploaded preview" className="w-full max-h-52 object-cover" />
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
                className={`border-2 border-dashed rounded-2xl p-5 flex flex-col items-center justify-center gap-2 cursor-pointer transition-all ${
                  isDragOver
                    ? 'border-amber-400 bg-amber-500/10 scale-[0.99]'
                    : 'border-white/10 hover:border-amber-500/40 bg-[#131622]/40 hover:bg-[#131622]/80'
                }`}
              >
                {uploadingImage ? (
                  <div className="flex flex-col items-center gap-2 text-xs text-amber-400 font-mono py-2">
                    <Loader2 className="w-6 h-6 animate-spin" />
                    <span>Processing & Optimizing Image...</span>
                  </div>
                ) : (
                  <>
                    <div className="w-10 h-10 rounded-2xl bg-white/[0.05] border border-white/10 flex items-center justify-center text-neutral-300 group-hover:text-amber-400 transition-colors">
                      <UploadCloud className="w-5 h-5" />
                    </div>
                    <div className="text-center">
                      <span className="text-xs text-neutral-200 font-semibold block">
                        Click to upload or drag & drop cover banner
                      </span>
                      <span className="text-[10px] text-neutral-500 font-mono">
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

          {/* Action Button Footer */}
          <div className="pt-3 border-t border-white/[0.08] flex items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 text-neutral-400 text-xs">
              <Info className="w-3.5 h-3.5" />
              <span className="text-[11px]">Instant distribution across tribes</span>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold text-neutral-400 hover:text-white hover:bg-white/[0.05] transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading || uploadingImage}
                className={`relative px-7 py-2.5 rounded-2xl text-xs font-black uppercase tracking-wider transition-all duration-300 flex items-center gap-2 cursor-pointer shadow-lg disabled:opacity-50 disabled:cursor-not-allowed ${
                  loading
                    ? 'bg-neutral-800 text-neutral-400'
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
      </div>
    </div>
  );
};

