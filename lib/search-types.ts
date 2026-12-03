export type SearchKind = 'chapter' | 'section' | 'concept' | 'term' | 'project' | 'lab' | 'case';

export interface SearchItem {
  id: string;
  kind: SearchKind;
  title: string;
  subtitle: string;
  href: string;
  keywords: string;
  meta?: string;
}
