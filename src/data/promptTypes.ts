import type { CategoryId, ToneId } from './taxonomy';

/** A compact source record: tone, main question, and an optional nudge. */
export type PromptSeed = readonly [tone: ToneId, text: string, followUp: string];

export interface Prompt {
  id: string;
  category: CategoryId;
  tone: ToneId;
  text: string;
  followUp: string;
}
