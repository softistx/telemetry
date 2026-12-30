import { expect, test } from 'bun:test';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
	buildIndex,
	INDEX_PATH,
	isFresh,
	isIndexed,
	packageFolders,
} from './plugin-index';

const root = join(import.meta.dir, '..');

test('the committed index is what the generator answers now', () => {
	expect(isFresh()).toBe(true);
});

test('every package has an entry and ships the docs it lists', () => {
	const index = buildIndex();
	for (const folder of packageFolders()) {
		const manifest = JSON.parse(
			readFileSync(join(root, 'packages', folder, 'package.json'), 'utf8'),
		);
		expect(index).toContain(`## ${manifest.name}\n`);
		expect(index).toContain(
			`node_modules/${manifest.name}/docs/troubleshooting.md`,
		);
		expect(manifest.files).toContain('docs');
	}
});

test('a page with `index: false` in its frontmatter is skipped', () => {
	const dir = mkdtempSync(join(tmpdir(), 'telemetry-index-'));
	const hidden = join(dir, 'hidden.md');
	const shown = join(dir, 'shown.md');
	writeFileSync(hidden, '---\nindex: false\n---\n# Hidden\n');
	writeFileSync(shown, '# Shown\n');
	expect(isIndexed(hidden)).toBe(false);
	expect(isIndexed(shown)).toBe(true);
});

test('a missing or edited index is stale', () => {
	const temp = mkdtempSync(join(tmpdir(), 'telemetry-root-'));
	mkdirSync(join(temp, 'packages', 'a', 'docs'), { recursive: true });
	writeFileSync(
		join(temp, 'packages', 'a', 'package.json'),
		JSON.stringify({
			name: '@softistx/a',
			description: 'd',
			exports: { '.': {} },
		}),
	);
	writeFileSync(join(temp, 'packages', 'a', 'docs', 'README.md'), '# A docs\n');
	expect(isFresh(temp)).toBe(false);
	mkdirSync(join(temp, INDEX_PATH, '..'), { recursive: true });
	writeFileSync(join(temp, INDEX_PATH), buildIndex(temp));
	expect(isFresh(temp)).toBe(true);
	writeFileSync(join(temp, INDEX_PATH), `${buildIndex(temp)}x`);
	expect(isFresh(temp)).toBe(false);
});
