import type { CategoryId } from './taxonomy';
import type { Prompt, PromptSeed } from './promptTypes';
import arts from './prompts/arts';
import belief from './prompts/belief';
import connection from './prompts/connection';
import history from './prompts/history';
import identity from './prompts/identity';
import money from './prompts/money';
import place from './prompts/place';
import play from './prompts/play';
import power from './prompts/power';
import science from './prompts/science';
import words from './prompts/words';
import work from './prompts/work';

const decks: Record<CategoryId, PromptSeed[]> = {
  words,
  money,
  belief,
  history,
  power,
  place,
  identity,
  arts,
  connection,
  science,
  work,
  play,
};

export const prompts: Prompt[] = (Object.keys(decks) as CategoryId[]).flatMap((category) =>
  decks[category].map(([tone, text, followUp], index) => ({
    id: `${category}-${String(index + 1).padStart(2, '0')}`,
    category,
    tone,
    text,
    followUp,
  })),
);

export const promptMap: Record<string, Prompt> = Object.fromEntries(
  prompts.map((prompt) => [prompt.id, prompt]),
);
