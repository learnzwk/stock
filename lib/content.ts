export interface TocItem {
  id: string;
  text: string;
  level: number;
}

export interface SectionContent {
  html: string;
  toc: TocItem[];
  data: {
    title?: string;
    description?: string;
    chapterCode?: string;
    sectionId?: string;
    sectionRole?: string;
    sectionRoleLabel?: string;
    stage?: number;
    order?: number;
    minutes?: number;
    status?: string;
    concepts?: string[];
  };
}

type SectionContentEntry = {
  html: string;
  title: string;
  description: string;
  sectionId: string;
};

type ChapterContent = {
  sections: Record<string, SectionContentEntry>;
};

type AssetFetcher = {
  fetch(input: string): Promise<Response>;
};

const chapterCache = new Map<string, Promise<ChapterContent | undefined>>();

async function readChapterContent(chapterCode: string): Promise<ChapterContent | undefined> {
  if (process.env.NEXT_PHASE !== 'phase-production-build') {
    try {
      const { getCloudflareContext } = await import('@opennextjs/cloudflare');
      const context = getCloudflareContext() as unknown as { env?: { ASSETS?: AssetFetcher } };
      const assets = context.env?.ASSETS;
      if (assets) {
        const response = await assets.fetch(new URL(`/data/sections/${chapterCode}.json`, 'https://assets.local').toString());
        if (response.ok) return (await response.json()) as ChapterContent;
      }
    } catch {
      // Build and local Node previews use the filesystem fallback below.
    }
  }

  try {
    const fs = await import('node:fs/promises');
    const path = await import('node:path');
    const raw = await fs.readFile(path.join(process.cwd(), 'public', 'data', 'sections', `${chapterCode}.json`), 'utf8');
    return JSON.parse(raw) as ChapterContent;
  } catch {
    return undefined;
  }
}

function loadChapterContent(chapterCode: string): Promise<ChapterContent | undefined> {
  let pending = chapterCache.get(chapterCode);
  if (!pending) {
    pending = readChapterContent(chapterCode);
    pending.then((content) => {
      if (!content) chapterCache.delete(chapterCode);
    }).catch(() => {
      chapterCache.delete(chapterCode);
    });
    chapterCache.set(chapterCode, pending);
  }
  return pending;
}

function headingSlug(text: string): string {
  const base = text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 80);
  return base || 'section';
}

function prepareSectionHtml(html: string): { html: string; toc: TocItem[] } {
  const toc: TocItem[] = [];
  const used = new Set<string>();

  const prepared = html.replace(/<h([2-3])>(.*?)<\/h\1>/g, (_match: string, level: string, inner: string) => {
    const text = String(inner)
      .replace(/<[^>]+>/g, '')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .trim();
    const base = headingSlug(text);
    let id = base;
    let suffix = 2;
    while (used.has(id)) {
      id = `${base}-${suffix}`;
      suffix += 1;
    }
    used.add(id);
    toc.push({ id, text, level: Number(level) });
    return `<h${level} id="${id}">${inner}</h${level}>`;
  });

  return { html: prepared, toc };
}

export async function getSectionContent(chapterCode: string, slug: string): Promise<SectionContent | undefined> {
  const chapter = await loadChapterContent(chapterCode);
  const entry = chapter?.sections[slug];
  if (!entry) return undefined;
  const prepared = prepareSectionHtml(entry.html);
  return {
    html: prepared.html,
    toc: prepared.toc,
    data: {
      title: entry.title,
      description: entry.description,
      chapterCode,
      sectionId: entry.sectionId,
    },
  };
}
