import type { Answer, Overlay, Sources } from './app.contract.d.ts';
import { shellGrants, shellSources } from './features/shell/data.ts';
import {
  tasksGrants,
  tasksOverlay,
  tasksSources,
} from './features/tasks/data.ts';

export const grants = [shellGrants, tasksGrants].join('\n');

const sources: Sources = {
  ...shellSources,
  ...tasksSources,
};

export const answer: Answer = (source, args, store, storage, native) =>
  sources[source](args, store, storage, native);

export const overlay: Overlay = (source, args, current, writes) =>
  tasksOverlay(source, args, current, writes);
