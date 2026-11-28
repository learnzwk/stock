/**
 * Minimal HTML → MDX/markdown converter for the legacy book content.
 * Handles only the tags actually present in tools/source.json + static.json.
 */

const VOID = new Set([
  'area',
  'base',
  'br',
  'col',
  'embed',
  'hr',
  'img',
  'input',
  'link',
  'meta',
  'param',
  'source',
  'track',
  'wbr',
]);

const ENTITIES = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  mdash: '—',
  ndash: '–',
  hellip: '…',
  middot: '·',
  times: '×',
  divide: '÷',
};

function decodeEntities(text) {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, name) => {
    if (name[0] === '#') {
      const hex = name[1]?.toLowerCase() === 'x';
      const code = Number.parseInt(name.slice(hex ? 2 : 1), hex ? 16 : 10);
      if (!Number.isFinite(code) || code < 0 || code > 0x10ffff) return m;
      try {
        return String.fromCodePoint(code);
      } catch {
        return m;
      }
    }
    return ENTITIES[name.toLowerCase()] ?? m;
  });
}

function parseAttrs(raw) {
  const attrs = {};
  for (const m of raw.matchAll(/([a-zA-Z-]+)\s*=\s*"([^"]*)"/g)) attrs[m[1]] = m[2];
  for (const m of raw.matchAll(/([a-zA-Z-]+)\s*=\s*'([^']*)'/g)) attrs[m[1]] = m[2];
  return attrs;
}

export function parseHTML(html) {
  const root = { tag: 'root', children: [] };
  const stack = [root];
  const re = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z0-9]+)((?:\s+[^>]*?)?)(\/?)>|([^<]+)/g;
  let m;
  while ((m = re.exec(html))) {
    if (m[0].startsWith('<!--')) continue;
    if (m[5] !== undefined) {
      const text = decodeEntities(m[5]);
      if (text.trim() === '' && !text.includes('\n')) {
        // keep a single space between inline tags, drop pure formatting whitespace
        stack[stack.length - 1].children.push({ tag: '#text', text: ' ' });
      } else {
        stack[stack.length - 1].children.push({ tag: '#text', text });
      }
      continue;
    }
    const closing = m[1] === '/';
    const tag = m[2].toLowerCase();
    const attrs = parseAttrs(m[3] || '');
    if (closing) {
      for (let i = stack.length - 1; i > 0; i--) {
        if (stack[i].tag === tag) {
          stack.length = i;
          break;
        }
      }
      continue;
    }
    const node = { tag, attrs, children: [] };
    stack[stack.length - 1].children.push(node);
    if (!VOID.has(tag) && !m[4]) stack.push(node);
  }
  return root;
}

function esc(text) {
  return text
    .replace(/\s+/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/([*_[\]`<>{}])/g, '\\$1');
}

function inlineChildren(node) {
  return (node.children || []).map(inlineNode).join('');
}

function inlineNode(node) {
  if (node.tag === '#text') return esc(node.text);
  if (node.tag === 'b' || node.tag === 'strong') {
    const inner = inlineChildren(node).trim();
    return inner ? `**${inner}**` : '';
  }
  if (node.tag === 'i' || node.tag === 'em') {
    const inner = inlineChildren(node).trim();
    return inner ? `*${inner}*` : '';
  }
  if (node.tag === 'br') return '<br />';
  if (node.tag === 'a') {
    const inner = inlineChildren(node).trim();
    const href = node.attrs.href || '#';
    return `[${inner}](${href})`;
  }
  return inlineChildren(node);
}

function tableToMarkdown(node) {
  const rows = [];
  const walk = (n) => {
    if (n.tag === 'tr') {
      const cells = n.children.filter((c) => c.tag === 'td' || c.tag === 'th');
      rows.push(cells.map((c) => inlineChildren(c).replace(/\s+/g, ' ').replace(/\|/g, '\\|').trim()));
      return;
    }
    for (const c of n.children || []) walk(c);
  };
  for (const c of node.children || []) walk(c);
  if (!rows.length) return '';
  const header = rows[0];
  const body = rows.slice(1).filter((r) => r.length === header.length);
  const sep = header.map(() => '---');
  const lines = [`| ${header.join(' | ')} |`, `| ${sep.join(' | ')} |`, ...body.map((r) => `| ${r.join(' | ')} |`)];
  return lines.join('\n');
}

function blockChildren(node, ctx) {
  return (node.children || [])
    .map((c) => blockNode(c, ctx))
    .filter(Boolean)
    .join('\n\n');
}

function blockNode(node, ctx) {
  if (node.tag === '#text') {
    const t = node.text.trim();
    return t ? esc(t) : '';
  }
  const heading = /^h([1-6])$/.exec(node.tag);
  if (heading) {
    const level = Math.min(6, Math.max(1, Number(heading[1]) + (ctx.headingShift || 0)));
    const text = inlineChildren(node).trim();
    return text ? `${'#'.repeat(level)} ${text}` : '';
  }
  if (node.tag === 'p') {
    const text = inlineChildren(node).trim();
    if (!text) return '';
    if ((node.attrs.class || '').includes('hint')) {
      return ctx.components
        ? `<Aside type="note">\n\n${text}\n\n</Aside>`
        : `<div class="legacy-hint">\n\n${text}\n\n</div>`;
    }
    return text;
  }
  if (node.tag === 'ul' || node.tag === 'ol') {
    const ordered = node.tag === 'ol';
    const items = node.children.filter((c) => c.tag === 'li');
    let idx = 0;
    const list = items
      .map((li) => {
        idx += 1;
        const prefix = ordered ? `${idx}. ` : '- ';
        const blocks = blockChildren(li, ctx).split('\n\n').filter(Boolean);
        const first = blocks.shift() || '';
        const rest = blocks
          .map((b) =>
            b
              .split('\n')
              .map((l) => `   ${l}`)
              .join('\n'),
          )
          .join('\n\n');
        return `${prefix}${first}${rest ? `\n\n${rest}` : ''}`;
      })
      .join('\n');
    const cls = (node.attrs.class || '').trim().split(/\s+/)[0];
    if (cls) return `<div class="legacy-${cls}">\n\n${list}\n\n</div>`;
    return list;
  }
  if (node.tag === 'table') {
    return tableToMarkdown(node);
  }
  if (node.tag === 'span' && (node.attrs.class || '').includes('formula')) {
    const text = inlineChildren(node).trim();
    if (ctx.components) return `<Formula>\n\n${text}\n\n</Formula>`;
    return `<span class="legacy-formula">${text}</span>`;
  }
  if (node.tag === 'div') {
    const cls = node.attrs.class || '';
    if (cls.includes('case') && ctx.components) {
      const inner = blockChildren(node, ctx);
      return `<Case>\n\n${inner}\n\n</Case>`;
    }
    if (cls.includes('inset') && ctx.components) return `<Inset>\n\n${blockChildren(node, ctx)}\n\n</Inset>`;
    if (cls.includes('table-scroll')) return blockChildren(node, ctx);
    const classes = cls
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((c) => `legacy-${c}`)
      .join(' ');
    const inner = blockChildren(node, ctx);
    return classes ? `<div class="${classes}">\n\n${inner}\n\n</div>` : inner;
  }
  if (node.tag === 'blockquote') {
    return blockChildren(node, ctx)
      .split('\n')
      .map((l) => `> ${l}`)
      .join('\n');
  }
  // section / root / unknown containers
  return blockChildren(node, ctx);
}

export function htmlToMarkdown(html, { headingShift = 0, components = false } = {}) {
  const root = parseHTML(html);
  return blockChildren(root, { headingShift, components })
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
