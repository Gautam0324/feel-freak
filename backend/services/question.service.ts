import { store } from '../db/store';
import { Question } from '../types/index';
import { XpEngine } from './game/xp.engine';
import { ReputationEngine } from './game/reputation.engine';

export class QuestionService {
  public static getAllQuestions(category?: string): Question[] {
    let list = Array.from(store.questions.values());
    if (category && category !== 'All') {
      list = list.filter(q => q.category.toLowerCase().includes(category.toLowerCase()));
    }
    return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  public static getDailyGlobal(): Question | undefined {
    return Array.from(store.questions.values()).find(q => q.isDailyGlobal);
  }

  public static voteQuestion(
    questionId: string,
    userId: string,
    vote: 'YES' | 'NO'
  ): { question: Question; xpResult: { fpAwarded: number; newTotalFp: number; levelUp: boolean } } {
    const question = store.questions.get(questionId);
    if (!question) throw new Error('Question not found');

    if (question.userVote === vote) {
      return {
        question,
        xpResult: { fpAwarded: 0, newTotalFp: store.users.get(userId)?.fp || 0, levelUp: false },
      };
    }

    if (question.userVote) {
      if (question.userVote === 'YES') question.votesYes--;
      else question.votesNo--;
    } else {
      question.totalVotes++;
    }

    if (vote === 'YES') question.votesYes++;
    else question.votesNo++;

    question.userVote = vote;

    const xpResult = XpEngine.awardXP(userId, XpEngine.getRuleAmount('VOTE_QUESTION'), `Voted on question: ${question.title.slice(0, 30)}...`, 'QUESTION');
    ReputationEngine.adjustReputation(userId, 2);

    return { question, xpResult };
  }

  public static createQuestion(userId: string, data: {
    title: string;
    description?: string;
    communityId: string;
    category: string;
    tags?: string[];
  }): { question: Question; xpResult: { fpAwarded: number; newTotalFp: number; levelUp: boolean } } {
    const user = store.users.get(userId);
    const comm = store.communities.get(data.communityId);
    if (!user || !comm) throw new Error('User or community not found');

    const newQ: Question = {
      id: `q_${Date.now()}`,
      title: data.title,
      description: data.description,
      communityId: comm.id,
      communityName: comm.name,
      communityIcon: comm.icon,
      authorId: user.id,
      authorUsername: user.username,
      authorAvatar: user.avatar,
      authorRole: user.role,
      category: data.category || comm.category,
      votesYes: 0,
      votesNo: 0,
      totalVotes: 0,
      commentsCount: 0,
      createdAt: new Date().toISOString(),
      tags: data.tags || [comm.category],
    };

    store.questions.set(newQ.id, newQ);
    user.stats.questionsCreated++;

    const xpResult = XpEngine.awardXP(userId, XpEngine.getRuleAmount('CREATE_QUESTION'), `Asked question: ${data.title.slice(0, 30)}...`, 'QUESTION');
    return { question: newQ, xpResult };
  }
}
