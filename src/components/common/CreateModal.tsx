import React, { useState } from 'react';
import { Community } from '../../types';

interface CreateModalProps {
  communities: Community[];
  onClose: () => void;
  onSubmitDebate: (data: any) => Promise<void>;
  onSubmitQuestion: (data: any) => Promise<void>;
  onSubmitHotTake: (content: string, topic: string) => Promise<void>;
  onSubmitPrediction: (data: any) => Promise<void>;
  onSubmitCommunity: (data: any) => Promise<void>;
}

export const CreateModal: React.FC<CreateModalProps> = ({
  communities,
  onClose,
  onSubmitDebate,
  onSubmitQuestion,
  onSubmitHotTake,
  onSubmitPrediction,
  onSubmitCommunity,
}) => {
  const [contentType, setContentType] = useState<'DEBATE' | 'QUESTION' | 'HOT_TAKE' | 'PREDICTION' | 'TRIBE'>('DEBATE');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [sideA, setSideA] = useState('PRO');
  const [sideB, setSideB] = useState('CON');
  const [communityId, setCommunityId] = useState(communities[0]?.id || 'comm_tech');
  const [topic, setTopic] = useState('Technology');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (contentType === 'DEBATE') {
        const comm = communities.find(c => c.id === communityId) || communities[0];
        await onSubmitDebate({
          title,
          description,
          sideA,
          sideB,
          communityId: comm.id,
          communityName: comm.name,
          category: comm.name,
        });
      } else if (contentType === 'QUESTION') {
        const comm = communities.find(c => c.id === communityId) || communities[0];
        await onSubmitQuestion({
          title,
          communityId: comm.id,
          communityName: comm.name,
          communityIcon: comm.icon,
          category: comm.name,
        });
      } else if (contentType === 'HOT_TAKE') {
        await onSubmitHotTake(description || title, topic);
      } else if (contentType === 'PREDICTION') {
        await onSubmitPrediction({
          title,
          description,
          category: topic,
          resolvesAt: new Date(Date.now() + 86400000 * 7).toISOString(),
          options: [
            { text: sideA || 'Yes / Bull', odds: 1.8 },
            { text: sideB || 'No / Bear', odds: 2.2 },
          ],
        });
      } else if (contentType === 'TRIBE') {
        await onSubmitCommunity({
          name: title,
          slug: title.toLowerCase().replace(/\s+/g, '-'),
          description,
          icon: '⚡',
        });
      }
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl w-full max-w-lg shadow-2xl p-6 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
          <h2 className="text-sm font-bold text-white font-mono uppercase tracking-wider">
            Create Opinion Object
          </h2>
          <button
            onClick={onClose}
            className="text-neutral-400 hover:text-white transition-colors cursor-pointer text-sm"
          >
            ✕
          </button>
        </div>

        {/* Content Type Selector */}
        <div className="grid grid-cols-5 gap-1 p-1 bg-neutral-950 rounded-xl border border-neutral-800">
          {[
            { id: 'DEBATE', label: 'Debate' },
            { id: 'QUESTION', label: 'Poll' },
            { id: 'HOT_TAKE', label: 'Take' },
            { id: 'PREDICTION', label: 'Predict' },
            { id: 'TRIBE', label: 'Tribe' },
          ].map((type) => (
            <button
              key={type.id}
              type="button"
              onClick={() => setContentType(type.id as any)}
              className={`py-1.5 rounded-lg text-xs font-mono font-bold transition-colors cursor-pointer ${
                contentType === type.id
                  ? 'bg-amber-500 text-black'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              {type.label}
            </button>
          ))}
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="space-y-4 pt-1">
          {contentType !== 'HOT_TAKE' && (
            <div>
              <label className="block text-xs font-semibold text-neutral-400 mb-1 font-mono">
                {contentType === 'TRIBE' ? 'TRIBE NAME' : 'TITLE / MOTION'}
              </label>
              <input
                type="text"
                required
                placeholder={
                  contentType === 'DEBATE'
                    ? 'e.g. Will AI fully automate junior software engineering by 2027?'
                    : contentType === 'QUESTION'
                    ? 'e.g. Do you believe in love at first sight?'
                    : contentType === 'PREDICTION'
                    ? 'e.g. Bitcoin breaks $150,000 before Q4 2026'
                    : 'e.g. Cybernetic Realists'
                }
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-neutral-400 mb-1 font-mono">
              {contentType === 'HOT_TAKE' ? 'YOUR UNFILTERED TAKE' : 'CONTEXT / DESCRIPTION'}
            </label>
            <textarea
              rows={3}
              required
              placeholder={
                contentType === 'HOT_TAKE'
                  ? 'e.g. Open-plan offices were created solely to make middle managers look busy.'
                  : 'Provide context or steelmanned parameters...'
              }
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
            />
          </div>

          {contentType === 'DEBATE' && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-neutral-400 mb-1 font-mono">
                  SIDE A (PRO)
                </label>
                <input
                  type="text"
                  value={sideA}
                  onChange={(e) => setSideA(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-400 mb-1 font-mono">
                  SIDE B (CON)
                </label>
                <input
                  type="text"
                  value={sideB}
                  onChange={(e) => setSideB(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>
            </div>
          )}

          {(contentType === 'DEBATE' || contentType === 'QUESTION') && (
            <div>
              <label className="block text-xs font-semibold text-neutral-400 mb-1 font-mono">
                HOST IN TRIBE
              </label>
              <select
                value={communityId}
                onChange={(e) => setCommunityId(e.target.value)}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white"
              >
                {communities.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.icon} {c.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Footer Submit */}
          <div className="pt-2 flex items-center justify-end gap-3 border-t border-neutral-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-neutral-400 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 rounded-full bg-white text-black hover:bg-amber-500 text-xs font-black uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50"
            >
              {loading ? 'PUBLISHING...' : 'PUBLISH (+FP)'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
