import { store } from '../db/store';
import { ModerationReport } from '../types/index';

export class ModerationService {
  public static reportContent(
    targetType: ModerationReport['targetType'],
    targetId: string,
    reporterUsername: string,
    reason: string
  ): ModerationReport {
    const report: ModerationReport = {
      id: `rep_${Date.now()}`,
      targetType,
      targetId,
      reporterUsername,
      reason,
      status: 'PENDING',
      createdAt: new Date().toISOString(),
    };

    store.reports.unshift(report);
    return report;
  }

  public static getReports(): ModerationReport[] {
    return store.reports;
  }

  public static resolveReport(reportId: string, status: 'RESOLVED' | 'DISMISSED'): void {
    const rep = store.reports.find(r => r.id === reportId);
    if (rep) rep.status = status;
  }

  public static getAdminAnalytics() {
    const totalUsers = store.users.size;
    const totalDebates = store.debates.size;
    const totalQuestions = store.questions.size;
    const totalHotTakes = store.hotTakes.size;
    const totalCommunities = store.communities.size;
    const totalPredictions = store.predictions.size;

    let totalVotes = 0;
    store.debates.forEach(d => (totalVotes += d.totalVotes));
    store.questions.forEach(q => (totalVotes += q.totalVotes));

    let totalFpInCirculation = 0;
    store.users.forEach(u => (totalFpInCirculation += u.fp));

    return {
      dau: 4820,
      wau: 18450,
      mau: 62100,
      totalUsers,
      totalDebates,
      totalQuestions,
      totalHotTakes,
      totalCommunities,
      totalPredictions,
      totalVotes,
      totalFpInCirculation,
      pendingReports: store.reports.filter(r => r.status === 'PENDING').length,
    };
  }
}
