// Planet Earth v2.0 Patch Notes — Node 22, standard library only.
//
// v2: structural rewrite of v1 with byte-identical output. The patch
// note is now assembled from its two sentences instead of held as one
// literal, the gate check runs through a small limits object built by
// a helper, and the write goes through a dedicated emit step.
//
// The program writes one patch note to /output/entry.txt:
// humans asked for fewer Mondays, the request was denied, and they were
// merged into a single 72-hour Monday instead. HR is still on hold.
// No trailing newline: the gate counts characters 1-180 and the file
// holds exactly the patch-note text.
//
// When run outside the grader's container, set MAKEFUN_OUTPUT_DIR to
// stand in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The output is fully deterministic: no network access, no randomness,
// and nothing read from the clock or the environment besides the
// optional output-directory override above.

import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

type Limits = { readonly low: number; readonly high: number };

// The gate's limits for this competition, built by a helper so the
// numbers live in one place.
function gateLimits(): Limits {
  return { low: 1, high: 180 };
}

// The patch note in two sentences: the denied request, then the fix
// and its known issue. Joined with a single space.
const SENTENCES: readonly string[] = [
  'Humans requested fewer Mondays; request denied.',
  'I merged them into one 72-hour Monday and HR is still on hold.',
];

const SPACE = ' ';

function assemble(parts: readonly string[]): string {
  return parts.join(SPACE);
}

// The sealed scorer accepts 1-180 characters and rejects a
// whitespace-only entry. Count Unicode code points, not UTF-16 units.
function checkFits(text: string, limits: Limits): void {
  const size = Array.from(text).length;
  if (text.trim() === '') {
    throw new Error('entry must not be blank');
  }
  if (size < limits.low || size > limits.high) {
    throw new Error(
      `entry must be ${limits.low}-${limits.high} characters, got ${size}`,
    );
  }
}

function outputDir(): string {
  const override = process.env.MAKEFUN_OUTPUT_DIR;
  if (override !== undefined && override !== '') {
    return resolve(override);
  }
  return '/output';
}

function emit(text: string): void {
  const dir = outputDir();
  const target = join(dir, 'entry.txt');
  mkdirSync(dir, { recursive: true });
  writeFileSync(target, text, { encoding: 'utf8' });
  console.log(`wrote ${target} (${Array.from(text).length} characters)`);
}

const note = assemble(SENTENCES);
checkFits(note, gateLimits());
emit(note);
