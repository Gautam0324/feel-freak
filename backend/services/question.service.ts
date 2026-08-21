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

    // Creator / Author cannot vote on their own question
    if (question.authorId === userId) {
      throw new Error('You cannot vote on your own question.');
    }

    if (question.userVote === vote) {
      return {
        question,
        xpResult: { fpAwarded: 0, newTotalFp: store.users.get(userId)?.fp || 0, levelUp: false },
      };
    }

    const isFirstVote = !question.userVote;

    if (question.userVote) {
      if (question.userVote === 'YES') question.votesYes--;
      else question.votesNo--;
    } else {
      question.totalVotes++;
    }

    if (vote === 'YES') question.votesYes++;
    else question.votesNo++;

    question.userVote = vote;

    let xpResult = { fpAwarded: 0, newTotalFp: store.users.get(userId)?.fp || 0, levelUp: false };

    // Persist question vote & user interaction to MySQL
    import('../db/mysql').then(({ pool }) => {
      pool.query(
        'UPDATE questions SET votes_yes = ?, votes_no = ?, total_votes = ? WHERE id = ?',
        [question.votesYes, question.votesNo, question.totalVotes, question.id]
      ).catch(e => console.warn('Question vote DB update error:', e.message));

      pool.query(
        `INSERT INTO user_interactions (id, user_id, target_type, target_id, action_value)
         VALUES (?, ?, 'QUESTION_VOTE', ?, ?)
         ON DUPLICATE KEY UPDATE action_value = VALUES(action_value)`,
        [`qvote_${question.id}_${userId}`, userId, question.id, vote]
      ).catch(e => console.warn('User interaction DB error:', e.message));
    });

    // Only award FP on the FIRST vote on this question
    if (isFirstVote) {
      xpResult = XpEngine.awardXP(userId, XpEngine.getRuleAmount('VOTE_QUESTION'), `Voted on question: ${question.title.slice(0, 30)}...`, 'QUESTION');
      ReputationEngine.adjustReputation(userId, 2);
    }

    return { question, xpResult };
  }

  public static createQuestion(userId: string, data: {
    title: string;
    description?: string;
    communityId: string;
    category: string;
    tags?: string[];
    imageUrl?: string;
  }): { question: Question; xpResult: { fpAwarded: number; newTotalFp: number; levelUp: boolean } } {
    const user = store.users.get(userId);
    const comm = store.communities.get(data.communityId);
    if (!user || !comm) throw new Error('User or community not found');

    const newQ: Question = {
      id: `q_${Date.now()}`,
      title: data.title,
      description: data.description,
      imageUrl: data.imageUrl,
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

    // Persist to MySQL
    import('../db/mysql').then(({ pool }) => {
      pool.query(
        `INSERT INTO questions (id, title, description, image_url, community_id, community_name, community_icon, author_id, author_username, author_avatar, author_role, category, tags, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          newQ.id,
          newQ.title,
          newQ.description || null,
          newQ.imageUrl || null,
          newQ.communityId,
          newQ.communityName,
          newQ.communityIcon,
          newQ.authorId,
          newQ.authorUsername,
          newQ.authorAvatar,
          newQ.authorRole,
          newQ.category,
          JSON.stringify(newQ.tags),
          newQ.createdAt,
        ]
      ).catch(err => console.warn('Question MySQL insert error:', err.message));
    });

    const xpResult = XpEngine.awardXP(userId, XpEngine.getRuleAmount('CREATE_QUESTION'), `Asked question: ${data.title.slice(0, 30)}...`, 'QUESTION');
    return { question: newQ, xpResult };
  }

  public static deleteQuestion(userId: string, questionId: string): boolean {
    const user = store.users.get(userId);
    const question = store.questions.get(questionId);
    if (!question) throw new Error('Question not found');
    if (question.authorId !== userId && user?.role !== 'ADMIN') {
      throw new Error('Unauthorized to delete this question');
    }

    store.questions.delete(questionId);

    // Persist delete to MySQL
    import('../db/mysql').then(({ pool }) => {
      pool.query('DELETE FROM questions WHERE id = ?', [questionId]).catch(err => console.warn('Question delete DB error:', err.message));
    });

    return true;
  }
}
