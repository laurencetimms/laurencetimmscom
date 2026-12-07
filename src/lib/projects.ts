import { getCollection } from 'astro:content';
import { getTouched } from './github';

export const STATUS_LABEL = {
  playable: 'PLAYABLE',
  'in-progress': 'IN PROGRESS',
  sketch: 'SKETCH',
  parked: 'PARKED',
  usable: 'USABLE',
  production: 'PRODUCTION',
  TODO: 'TODO',
} as const;

/** Published projects, sorted by teletext page number, each with GitHub "touched" info. */
export async function getProjects() {
  const entries = (await getCollection('projects', ({ data }) => !data.draft)).sort(
    (a, b) => a.data.page - b.data.page,
  );
  return Promise.all(
    entries.map(async (entry) => ({
      entry,
      touched: await getTouched({
        repo: entry.data.repo,
        deployedPath: entry.data.deployedPath,
        compare: entry.data.compare,
      }),
    })),
  );
}

/** Fixed-width dot leader so NAME.....kind lines up in the character grid. */
export const ROW_WIDTH = 32;
export function leader(name: string, kind: string) {
  return '.'.repeat(Math.max(2, ROW_WIDTH - name.length - kind.length));
}

/** Width of the P100 feature panel in teletext columns (fits a 360px phone). */
export const FEATURE_COLS = 38;

/** Word-wrap to fixed columns, as a teletext editor would lay out a page. */
export function wrapCols(text: string, cols = FEATURE_COLS, maxLines = 4) {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(/\s+/).filter(Boolean)) {
    if (!line) line = word;
    else if (line.length + 1 + word.length <= cols) line += ` ${word}`;
    else { lines.push(line); line = word; }
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    lines.length = maxLines;
    lines[maxLines - 1] = `${lines[maxLines - 1].slice(0, cols - 3).trimEnd()}...`;
  }
  return lines;
}

/** Left and right text on one fixed-width row, padded between. */
export function spread(left: string, right: string, cols = FEATURE_COLS) {
  return left + ' '.repeat(Math.max(1, cols - left.length - right.length)) + right;
}
