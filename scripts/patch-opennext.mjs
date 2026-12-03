#!/usr/bin/env node
/**
 * OpenNext 在 Windows 上复制 pnpm 风格符号链接时会用相对路径创建链接，
 * 目标目录与 Next standalone 目录层级不同，导致 ENOENT。
 * 这里只在 Windows 上把这类链接改成实体复制；Linux/CI 保持原行为。
 */

import fs from 'node:fs';
import path from 'node:path';

const file = path.join(process.cwd(), 'node_modules', '@opennextjs', 'aws', 'dist', 'build', 'copyTracedFiles.js');
if (!fs.existsSync(file)) process.exit(0);

const original = `if (symlink) {
            try {
                symlinkSync(symlink, to);
            }`;
const patched = `if (symlink) {
            try {
                if (process.platform === "win32") {
                    const absoluteTarget = path.resolve(path.dirname(from), symlink);
                    cpSync(absoluteTarget, to, { recursive: true, force: true });
                } else {
                    symlinkSync(symlink, to);
                }
            }`;

let text = fs.readFileSync(file, 'utf8');
if (text.includes('if (process.platform === "win32")')) {
  console.log('OpenNext Windows symlink patch already applied');
} else if (text.includes(original)) {
  text = text.replace(original, patched);
  fs.writeFileSync(file, text, 'utf8');
  console.log('OpenNext Windows symlink patch applied');
} else {
  console.warn('OpenNext symlink block not found; patch skipped');
}
