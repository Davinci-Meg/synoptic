// === Types inherited from v0.1 ===

export interface SectionNode {
  id: string;
  title: string;
  level: number;
  page: number;
  charCount: number;
  summary: string;
  children: SectionNode[];
  color?: string;
  collapsed?: boolean;
}

export interface Reference {
  id: string;
  label: string;
  title: string;
  authors: string;
  year?: number;
}

export interface InTextCitation {
  referenceId: string;
  page: number;
  context: string;
}

export interface RelationshipEdge {
  from: string;
  to: string;
  type: 'prerequisite' | 'supports' | 'contradicts' | 'extends' | 'references';
  label: string;
}

export interface PageStats {
  page: number;
  charCount: number;
  lineCount: number;
  wordCount: number;
  density: number;
  hasFigures: boolean;
  hasTables: boolean;
  citationCount: number;
}

export interface PageStatsData {
  totalPages: number;
  totalChars: number;
  totalWords: number;
  avgCharsPerPage: number;
  estimatedReadingMinutes: number;
  pages: PageStats[];
}

export interface AnalysisData {
  title: string;
  structure: { sections: SectionNode[] };
  citations: { references: Reference[]; inTextCitations: InTextCitation[] };
  relationships: { edges: RelationshipEdge[] };
  summary: { overall: string; keywords: string[]; sections: { id: string; summary: string }[] };
}

// === v0.2 additions ===

export interface Comment {
  id: string;
  targetType: 'section' | 'page' | 'reference' | 'edge' | 'summary';
  targetId: string;
  text: string;
  author: string;
  createdAt: string;
  color?: string;
}

export interface PageAnnotation {
  pageNumber: number;
  text: string;
  createdAt: string;
}

export interface NodePosition {
  id: string;
  x: number;
  y: number;
}

export interface SynopticDocument {
  version: '0.2';
  title: string;
  analysis: AnalysisData;
  pageStats: PageStatsData;
  comments: Comment[];
  pageAnnotations: PageAnnotation[];
  nodePositions: NodePosition[];
  editCount: number;
}

export type TabId = 'structure' | 'heatmap' | 'citations' | 'relationships' | 'summary';

export const SECTION_COLORS = {
  blue: '#6c8cff',
  green: '#4ade80',
  orange: '#fb923c',
  purple: '#a78bfa',
  red: '#f87171',
} as const;

export const EDGE_TYPE_COLORS: Record<RelationshipEdge['type'], string> = {
  prerequisite: '#fb923c',
  supports: '#4ade80',
  contradicts: '#f87171',
  extends: '#a78bfa',
  references: '#8b8fa8',
};
