export const MIN_SCORE = -15;
export const MAX_SCORE = 15;
export const SCORE_SPAN = MAX_SCORE - MIN_SCORE;
export const SCORE_COUNT = SCORE_SPAN + 1;

export const STAGES = [
  "梁化",
  "小难梁",
  "梁白开",
  "梁子",
  "梁武峰",
  "梁圣",
  "梁祖",
] as const;

export type StageName = (typeof STAGES)[number];

// 档位均分整条滑杆：第一档在最小值，最后一档在最大值。
export const SCORES_PER_STAGE = SCORE_SPAN / (STAGES.length - 1);

// 排在最前面、还没有人像素材的档位数量，这些档位显示占位图。
export const PLACEHOLDER_STAGE_COUNT = 1;

export interface ScoreDescription {
  score: number;
  displayScore: number;
  levelIndex: number;
  stage: StageName;
  stageIndex: number;
  stageProgress: number;
  trackProgress: number;
  isPlaceholder: boolean;
}

export function clampScore(score: number): number {
  return Math.min(MAX_SCORE, Math.max(MIN_SCORE, score));
}

export function describeScore(rawScore: number): ScoreDescription {
  const score = clampScore(rawScore);
  const displayScore = Math.round(score);
  const levelIndex = displayScore - MIN_SCORE;
  const stageIndex = Math.min(
    STAGES.length - 1,
    Math.floor(levelIndex / SCORES_PER_STAGE),
  );
  const isFinalStage = stageIndex === STAGES.length - 1;
  const stageProgress = isFinalStage
    ? 0
    : (levelIndex - stageIndex * SCORES_PER_STAGE) / SCORES_PER_STAGE;

  return {
    score,
    displayScore,
    levelIndex,
    stage: STAGES[stageIndex],
    stageIndex,
    stageProgress,
    trackProgress: (score - MIN_SCORE) / SCORE_SPAN,
    isPlaceholder: stageIndex < PLACEHOLDER_STAGE_COUNT,
  };
}

export function formatSignedScore(score: number): string {
  const rounded = Math.round(score);
  if (rounded === 0) return "00";
  const magnitude = String(Math.abs(rounded)).padStart(2, "0");
  return rounded > 0 ? `+${magnitude}` : `-${magnitude}`;
}
