import { NextRequest, NextResponse } from 'next/server';
import { AppController } from '../../../backend/controllers/app.controller';

// Force Node.js runtime (not edge) since we use in-memory Maps and Node modules
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// --- Express-compatible mock types ---
interface MockReq {
  params: Record<string, string>;
  query: Record<string, string>;
  body: unknown;
}

interface MockRes {
  _statusCode: number;
  _data: unknown;
  status(code: number): MockRes;
  json(data: unknown): MockRes;
}

function createMockRes(): MockRes {
  const res: MockRes = {
    _statusCode: 200,
    _data: null,
    status(code: number) {
      res._statusCode = code;
      return res;
    },
    json(data: unknown) {
      res._data = data;
      return res;
    },
  };
  return res;
}

// --- Route table ---
// Pattern segments prefixed with ':' are dynamic params
type RouteEntry = {
  method: string | string[];
  segments: string[];
  handler: any;
};

const ROUTES: RouteEntry[] = [
  // Auth / User
  { method: ['GET', 'POST'], segments: ['auth', 'check-username'],                        handler: AppController.checkUsername },
  { method: 'POST',  segments: ['auth', 'register'],                              handler: AppController.register },
  { method: 'POST',  segments: ['auth', 'login'],                                 handler: AppController.login },
  { method: 'POST',  segments: ['auth', 'forgot-password'],                       handler: AppController.forgotPassword },
  { method: 'POST',  segments: ['auth', 'reset-password'],                        handler: AppController.resetPassword },
  { method: 'GET',   segments: ['auth', 'me'],                                    handler: AppController.getMe },
  { method: 'GET',   segments: ['onboarding', 'status'],                          handler: AppController.getOnboardingStatus },
  { method: ['PATCH', 'POST', 'PUT'], segments: ['onboarding', 'status'],         handler: AppController.updateOnboardingStatus },
  { method: 'POST',  segments: ['onboarding', 'complete'],                        handler: AppController.updateOnboardingStatus },
  { method: 'PATCH', segments: ['users', 'me'],                                   handler: AppController.updateProfile },
  { method: 'POST',  segments: ['users', ':targetUserId', 'follow'],              handler: AppController.toggleFollowUser },
  { method: 'POST',  segments: ['streaks', 'checkin'],                            handler: AppController.streakCheckIn },
  { method: 'POST',  segments: ['missions', ':missionId', 'claim'],               handler: AppController.claimMission },
  { method: 'GET',   segments: ['users', 'search'],                               handler: AppController.searchUsers },
  { method: 'GET',   segments: ['users', ':username'],                            handler: AppController.getUserProfile },

  // Debates
  { method: 'GET',    segments: ['debates'],                                        handler: AppController.getDebates },
  { method: 'POST',   segments: ['debates'],                                        handler: AppController.createDebate },
  { method: 'DELETE', segments: ['debates', ':id'],                                 handler: AppController.deleteDebate },
  { method: 'GET',    segments: ['debates', ':id'],                                 handler: AppController.getDebateById },
  { method: 'POST',   segments: ['debates', ':id', 'vote'],                         handler: AppController.voteDebate },
  { method: 'POST',   segments: ['debates', ':id', 'react'],                        handler: AppController.reactDebate },
  { method: 'POST',   segments: ['debates', ':id', 'arguments'],                    handler: AppController.addArgument },
  { method: 'POST',   segments: ['debates', ':id', 'arguments', ':argId', 'upvote'], handler: AppController.upvoteArgument },
  { method: 'POST',   segments: ['debates', ':id', 'arguments', ':argId', 'reply'],  handler: AppController.replyArgument },

  // Questions
  { method: 'GET',    segments: ['questions'],                                      handler: AppController.getQuestions },
  { method: 'POST',   segments: ['questions'],                                      handler: AppController.createQuestion },
  { method: 'DELETE', segments: ['questions', ':id'],                               handler: AppController.deleteQuestion },
  { method: 'POST',   segments: ['questions', ':id', 'vote'],                       handler: AppController.voteQuestion },
  { method: 'POST',   segments: ['questions', ':id', 'react'],                      handler: AppController.reactQuestion },
  { method: 'GET',    segments: ['questions', ':id', 'comments'],                   handler: AppController.getQuestionComments },
  { method: 'POST',   segments: ['questions', ':id', 'comments'],                   handler: AppController.addQuestionComment },
  { method: 'POST',   segments: ['questions', ':id', 'comments', ':commentId', 'reply'], handler: AppController.replyQuestionComment },

  // Hot Takes
  { method: 'GET',    segments: ['hot-takes'],                                      handler: AppController.getHotTakes },
  { method: 'POST',   segments: ['hot-takes'],                                      handler: AppController.createHotTake },
  { method: 'DELETE', segments: ['hot-takes', ':id'],                               handler: AppController.deleteHotTake },
  { method: 'POST',   segments: ['hot-takes', ':id', 'react'],                      handler: AppController.reactHotTake },
  { method: 'POST',   segments: ['hot-takes', ':id', 'social-react'],               handler: AppController.socialReactHotTake },

  // Predictions
  { method: 'GET',   segments: ['predictions'],                                    handler: AppController.getPredictions },
  { method: 'POST',  segments: ['predictions'],                                    handler: AppController.createPrediction },
  { method: 'POST',  segments: ['predictions', ':id', 'enter'],                    handler: AppController.enterPrediction },

  // Battles
  { method: 'GET',   segments: ['battles'],                                        handler: AppController.getBattles },
  { method: 'POST',  segments: ['battles'],                                        handler: AppController.createBattle },
  { method: 'POST',  segments: ['battles', ':id', 'vote'],                         handler: AppController.voteBattle },
  { method: 'POST',  segments: ['battles', ':id', 'respond'],                      handler: AppController.respondToBattleChallenge },

  // Communities
  { method: 'GET',   segments: ['communities'],                                    handler: AppController.getCommunities },
  { method: 'POST',  segments: ['communities'],                                    handler: AppController.createCommunity },
  { method: 'GET',   segments: ['communities', ':slug'],                           handler: AppController.getCommunityBySlug },
  { method: 'POST',  segments: ['communities', ':id', 'join'],                     handler: AppController.toggleJoinCommunity },

  // Leaderboards
  { method: 'GET',   segments: ['leaderboards'],                                   handler: AppController.getLeaderboards },

  // Chat
  { method: 'GET',   segments: ['chat', 'conversations'],                          handler: AppController.getConversations },
  { method: 'GET',   segments: ['chat', ':roomType', ':roomId'],                   handler: AppController.getChat },
  { method: 'POST',  segments: ['chat', ':roomType', ':roomId'],                   handler: AppController.sendChat },

  // Admin & Moderation
  { method: 'POST',   segments: ['admin', 'verify-key'],                            handler: AppController.verifyAdminKey },
  { method: 'POST',   segments: ['admin', 'login'],                                 handler: AppController.adminLogin },
  { method: 'GET',    segments: ['admin', 'dashboard'],                             handler: AppController.getAdminDashboard },
  { method: 'POST',   segments: ['admin', 'users', 'role'],                         handler: AppController.changeUserRole },
  { method: 'POST',   segments: ['admin', 'users', 'status'],                       handler: AppController.changeUserStatus },
  { method: 'POST',   segments: ['admin', 'communities'],                           handler: AppController.adminCreateCommunity },
  { method: 'POST',   segments: ['moderation', 'report'],                           handler: AppController.reportContent },
  { method: 'PATCH',  segments: ['moderation', 'reports', ':id'],                   handler: AppController.resolveReport },

  // Coupons & Redemptions
  { method: 'GET',    segments: ['coupons'],                                        handler: AppController.getCoupons },
  { method: 'GET',    segments: ['coupons', 'my-redemptions'],                      handler: AppController.getUserRedemptions },
  { method: 'POST',   segments: ['coupons', ':id', 'redeem'],                       handler: AppController.redeemCoupon },
  { method: 'POST',   segments: ['admin', 'coupons'],                               handler: AppController.adminCreateCoupon },
  { method: 'PATCH',  segments: ['admin', 'coupons', ':id', 'status'],              handler: AppController.adminToggleCoupon },
  { method: 'DELETE', segments: ['admin', 'coupons', ':id'],                        handler: AppController.adminDeleteCoupon },

  // Automater API Route (Supports both GET for browser direct visits & POST for API calls)
  { method: ['GET', 'POST'], segments: ['admin', 'automater', 'trigger'], handler: AppController.triggerAutomater },
];

// Start the automated post daemon, Debate Lifecycle Engine & GA4 80% Audience Traffic Streamer (only in runtime, not during next build)
if (typeof global !== 'undefined' && process.env.NEXT_PHASE !== 'phase-production-build') {
  const globalWithWorkers = global as unknown as { 
    __automaterStarted?: boolean; 
    __ga4Started?: boolean; 
    __debateLifecycleStarted?: boolean;
    __outboxWorkerStarted?: boolean;
  };
  if (!globalWithWorkers.__automaterStarted) {
    globalWithWorkers.__automaterStarted = true;
    import('../../../backend/services/automater.service').then(({ AutomaterService }) => {
      AutomaterService.startAutomater(10);
    }).catch(err => console.error('[Automater Init Failed]', err));
  }

  if (!globalWithWorkers.__debateLifecycleStarted) {
    globalWithWorkers.__debateLifecycleStarted = true;
    import('../../../backend/services/debate.service').then(({ DebateService }) => {
      // Run once immediately on server boot
      DebateService.resolveExpiredDebates().catch(console.warn);
      // Run periodic resolution worker every 60 seconds
      setInterval(() => {
        DebateService.resolveExpiredDebates().catch(console.warn);
      }, 60 * 1000);
    }).catch(err => console.error('[Debate Lifecycle Init Failed]', err));
  }

  // Durable Reward Outbox Worker daemon (runs every 15s to guarantee reliable delivery)
  if (!globalWithWorkers.__outboxWorkerStarted) {
    globalWithWorkers.__outboxWorkerStarted = true;
    import('../../../backend/services/outbox.service').then(({ OutboxService }) => {
      OutboxService.processPendingEvents().catch(console.warn);
      setInterval(() => {
        OutboxService.processPendingEvents().catch(console.warn);
      }, 15 * 1000);
    }).catch(err => console.error('[Outbox Worker Init Failed]', err));
  }

  // Synthetic GA4 traffic simulation is strictly prohibited in production and fail-closed
  if (process.env.NODE_ENV !== 'production' && process.env.ENABLE_SYNTHETIC_TRAFFIC === 'true') {
    if (!globalWithWorkers.__ga4Started) {
      globalWithWorkers.__ga4Started = true;
      import('../../../backend/services/analytics.service').then(({ AnalyticsService }) => {
        AnalyticsService.startGA4TrafficStream();
      }).catch(err => console.error('[GA4 Stream Init Failed]', err));
    }
  }
}

// --- Pattern matching ---
function matchRoute(slug: string[], method: string): { handler: RouteEntry['handler']; params: Record<string, string> } | null {
  for (const route of ROUTES) {
    const methods = Array.isArray(route.method) ? route.method : [route.method];
    if (!methods.includes(method)) continue;
    if (slug.length !== route.segments.length) continue;

    const params: Record<string, string> = {};
    let matched = true;

    for (let i = 0; i < route.segments.length; i++) {
      const seg = route.segments[i];
      if (seg.startsWith(':')) {
        params[seg.slice(1)] = slug[i];
      } else if (seg !== slug[i]) {
        matched = false;
        break;
      }
    }

    if (matched) return { handler: route.handler, params };
  }
  return null;
}

// --- Main dispatch ---
async function dispatch(request: NextRequest, params: Promise<{ slug: string[] }>) {
  const { slug } = await params;
  const method = request.method.toUpperCase();

  const match = matchRoute(slug, method);

  if (!match) {
    return NextResponse.json(
      { success: false, error: { message: `Route not found: ${method} /api/${slug.join('/')}` } },
      { status: 404 }
    );
  }

  // Parse body for non-GET requests
  let body: unknown = {};
  if (method !== 'GET') {
    try {
      body = await request.json();
    } catch {
      body = {};
    }
  }

  // Build mock Express req
  const headersObj: Record<string, string> = {};
  request.headers.forEach((value, key) => {
    headersObj[key.toLowerCase()] = value;
  });

  const mockReq: MockReq & { headers: Record<string, string>; authHeader?: string } = {
    params: match.params,
    query: Object.fromEntries(request.nextUrl.searchParams.entries()),
    body,
    headers: headersObj,
    authHeader: request.headers.get('authorization') || undefined,
  };

  const mockRes = createMockRes();

  try {
    const { store } = await import('../../../backend/db/store');
    await store.ensureLoaded();
    await Promise.resolve(match.handler(mockReq as unknown as never, mockRes as unknown as never));
    return NextResponse.json(mockRes._data, { status: mockRes._statusCode });
  } catch (err: unknown) {
    console.error(`[API Error] ${method} /api/${slug.join('/')}:`, err);
    return NextResponse.json(
      { success: false, error: { message: (err as Error)?.message ?? 'Internal server error' } },
      { status: 500 }
    );
  }
}

// Export all HTTP method handlers
export async function GET(request: NextRequest, context: { params: Promise<{ slug: string[] }> }) {
  return dispatch(request, context.params);
}

export async function POST(request: NextRequest, context: { params: Promise<{ slug: string[] }> }) {
  return dispatch(request, context.params);
}

export async function PATCH(request: NextRequest, context: { params: Promise<{ slug: string[] }> }) {
  return dispatch(request, context.params);
}

export async function PUT(request: NextRequest, context: { params: Promise<{ slug: string[] }> }) {
  return dispatch(request, context.params);
}

export async function DELETE(request: NextRequest, context: { params: Promise<{ slug: string[] }> }) {
  return dispatch(request, context.params);
}
