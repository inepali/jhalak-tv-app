#!/usr/bin/env node
/**
 * Cross-platform Gradle runner: uses gradlew.bat on Windows, ./gradlew elsewhere.
 * Usage: node scripts/gradle.mjs <task> [...args]
 */
import {spawnSync} from 'node:child_process';
import {dirname, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const androidDir = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'android');
const isWin = process.platform === 'win32';
const cmd = isWin ? 'gradlew.bat' : './gradlew';

const result = spawnSync(cmd, process.argv.slice(2), {
  cwd: androidDir,
  stdio: 'inherit',
  shell: isWin,
});
process.exit(result.status ?? 1);
