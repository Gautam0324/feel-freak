import { store } from '../../backend/db/store';
import { Debate, Question, HotTake, Prediction, FreakBattle, Community } from '../types';

export interface InitialServerData {
  debates: Debate[];
  questions: Question[];
  dailyQuestion?: Question;
  hotTakes: HotTake[];
  predictions: Prediction[];
  battles: FreakBattle[];
  communities: Community[];
}

export async function getInitialServerData(): Promise<InitialServerData> {
  try {
    await store.ensureLoaded();

    // 1. Debates
    const debates: Debate[] = Array.from(store.debates.values() as IterableIterator<Debate>).sort(
      (a: Debate, b: Debate) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    // 2. Questions & Daily
    const questions: Question[] = Array.from(store.questions.values() as IterableIterator<Question>).sort(
      (a: Question, b: Question) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    const dailyQuestion = questions.find(q => q.isDailyGlobal) || questions[0];

    // 3. Hot Takes
    const hotTakes: HotTake[] = Array.from(store.hotTakes.values() as IterableIterator<HotTake>).sort(
      (a: HotTake, b: HotTake) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    // 4. Predictions
    const predictions: Prediction[] = Array.from(store.predictions.values() as IterableIterator<Prediction>).sort(
      (a: Prediction, b: Prediction) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    // 5. Battles
    const battles: FreakBattle[] = Array.from(store.battles.values() as IterableIterator<FreakBattle>);

    // 6. Communities
    const communities: Community[] = Array.from(store.communities.values() as IterableIterator<Community>).sort(
      (a: Community, b: Community) => (b.memberCount || 0) - (a.memberCount || 0)
    );

    return {
      debates: JSON.parse(JSON.stringify(debates)),
      questions: JSON.parse(JSON.stringify(questions)),
      dailyQuestion: dailyQuestion ? JSON.parse(JSON.stringify(dailyQuestion)) : undefined,
      hotTakes: JSON.parse(JSON.stringify(hotTakes)),
      predictions: JSON.parse(JSON.stringify(predictions)),
      battles: JSON.parse(JSON.stringify(battles)),
      communities: JSON.parse(JSON.stringify(communities)),
    };
  } catch (error) {
    console.error('Server data pre-fetch error:', error);
    return {
      debates: [],
      questions: [],
      dailyQuestion: undefined,
      hotTakes: [],
      predictions: [],
      battles: [],
      communities: [],
    };
  }
}
