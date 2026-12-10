import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';

// The command line runs from source, so Node has to strip the types itself (22.18 or later).
const strips = Boolean((process.features as { typescript?: unknown }).typescript);
const cli = fileURLToPath(new URL('../src/cli.ts', import.meta.url));
const dir = mkdtempSync(join(tmpdir(), 'pillow-cli-'));
afterAll(() => rmSync(dir, { recursive: true, force: true }));

const run = (...args: string[]) => {
  const result = spawnSync(process.execPath, [cli, ...args], { cwd: dir, encoding: 'utf8' });
  return { code: result.status, out: result.stdout, err: result.stderr };
};

describe.skipIf(!strips)('command line', () => {
  it('turns away a color that is not hex, as the tools do', () => {
    const r = run('theme', '--base', 'banana');
    expect(r.code).toBe(2);
    expect(r.err).toContain('--base must be a hex color');
    expect(r.out).toBe('');
  });

  it('makes a theme from good colors, with the light at a negative angle as the help shows', () => {
    const r = run('theme', '--base', '#efe4f6', '--accent', '8a3bb8', '--light', '-45');
    expect(r.err).toBe('');
    expect(r.out).toContain('--pw-base: #efe4f6');
    expect(r.out).toContain('--pw-accent: #8a3bb8');
    expect(r.out).toContain('--pw-light: -45deg');
  });

  it('turns away levels that are not a number from 1 to 12, and writes no file', () => {
    for (const levels of ['abc', '0', '99', '']) {
      const r = run('contour', '--seed', 'x', '--levels', levels, '-o', 'bad.svg');
      expect(r.code, `--levels "${levels}"`).toBe(2);
      expect(r.err).toContain('--levels must be a number from 1 to 12');
    }
    expect(existsSync(join(dir, 'bad.svg'))).toBe(false);
  });

  it('draws a contour with lines in it', () => {
    const r = run('contour', '--seed', 'pale-reef-418', '--levels', '4', '--light', '-30');
    expect(r.code).toBe(0);
    expect(r.out.match(/<path/g)?.length).toBeGreaterThan(0);
  });

  it('never calls a check clean when a file was not read', () => {
    writeFileSync(join(dir, 'ok.tsx'), "import { Button } from '@adivrskic/pillow';\nexport const A = () => <Button>Go</Button>;\n");
    const clean = run('check', 'ok.tsx');
    expect(clean.code).toBe(0);
    expect(clean.out).toContain('No problems found.');

    const missing = run('check', 'nothere.tsx');
    expect(missing.code).toBe(2);
    expect(missing.err).toContain('nothere.tsx doesn’t exist.');
    expect(missing.out).not.toContain('No problems found');

    const both = run('check', 'nothere.tsx', 'ok.tsx');
    expect(both.code).toBe(2);
    expect(both.out).toContain('No problems found in the other files.');
  });
});
