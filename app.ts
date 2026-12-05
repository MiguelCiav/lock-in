import type { Answer, Sources } from './app.contract.d.ts';
import { shellGrants, shellSources } from './features/shell/data.ts';

export const grants = [shellGrants].join('\n');

const sources: Sources = {
  ...shellSources,
};

export const answer: Answer = (source, args, store, storage, native) =>
  sources[source](args, store, storage, native);
