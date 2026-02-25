import { create } from 'zustand';
import type {
  SynopticDocument,
  AnalysisData,
  PageStatsData,
  TabId,
  SectionNode,
  Reference,
  RelationshipEdge,
  NodePosition,
  PageAnnotation,
} from '@/lib/types';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Recursively walk a section tree and apply `updater` to the node whose id
 * matches.  Returns a *new* array (immutable-style) so we never mutate the
 * existing tree in place.
 */
function findAndUpdateSection(
  sections: SectionNode[],
  id: string,
  updater: (s: SectionNode) => SectionNode,
): SectionNode[] {
  return sections.map((section) => {
    if (section.id === id) {
      return updater(section);
    }
    if (section.children.length > 0) {
      const updatedChildren = findAndUpdateSection(section.children, id, updater);
      if (updatedChildren !== section.children) {
        return { ...section, children: updatedChildren };
      }
    }
    return section;
  });
}

/** Shallow convenience – deep-clone the document so immer is not needed. */
function cloneDoc(doc: SynopticDocument): SynopticDocument {
  return structuredClone(doc);
}

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

interface DocumentState {
  document: SynopticDocument | null;
  pdfFile: File | null;
  activeTab: TabId;

  // Tab
  setActiveTab: (tab: TabId) => void;

  // Loading
  loadFromJson: (analysisJson: AnalysisData, pageStatsJson: PageStatsData) => void;
  loadFromSynopticFile: (doc: SynopticDocument) => void;
  setPdfFile: (file: File) => void;

  // Section editing
  updateSectionTitle: (sectionId: string, title: string) => void;
  updateSectionColor: (sectionId: string, color: string) => void;
  updateSectionSummary: (sectionId: string, summary: string) => void;

  // Reference editing
  updateReference: (id: string, data: Partial<Omit<Reference, 'id'>>) => void;
  addReference: (ref: Reference) => void;
  deleteReference: (id: string) => void;

  // Edge editing
  addEdge: (edge: RelationshipEdge) => void;
  deleteEdge: (from: string, to: string) => void;
  updateEdgeType: (from: string, to: string, type: RelationshipEdge['type']) => void;
  updateNodePositions: (positions: NodePosition[]) => void;

  // Summary editing
  updateOverallSummary: (text: string) => void;
  updateSectionSummaryText: (sectionId: string, summary: string) => void;
  addKeyword: (keyword: string) => void;
  removeKeyword: (keyword: string) => void;

  // Page annotations
  addPageAnnotation: (annotation: Omit<PageAnnotation, 'createdAt'>) => void;
}

export const useDocumentStore = create<DocumentState>((set) => ({
  document: null,
  pdfFile: null,
  activeTab: 'structure',

  // ---- Tab ----------------------------------------------------------------

  setActiveTab: (tab) => set({ activeTab: tab }),

  // ---- Loading ------------------------------------------------------------

  loadFromJson: (analysisJson, pageStatsJson) => {
    const doc: SynopticDocument = {
      version: '0.2',
      title: analysisJson.title,
      analysis: analysisJson,
      pageStats: pageStatsJson,
      comments: [],
      pageAnnotations: [],
      nodePositions: [],
      editCount: 0,
    };
    set({ document: doc });
  },

  loadFromSynopticFile: (doc) => set({ document: doc }),

  setPdfFile: (file) => set({ pdfFile: file }),

  // ---- Section editing ----------------------------------------------------

  updateSectionTitle: (sectionId, title) =>
    set((state) => {
      if (!state.document) return state;
      const doc = cloneDoc(state.document);
      doc.analysis.structure.sections = findAndUpdateSection(
        doc.analysis.structure.sections,
        sectionId,
        (s) => ({ ...s, title }),
      );
      doc.editCount += 1;
      return { document: doc };
    }),

  updateSectionColor: (sectionId, color) =>
    set((state) => {
      if (!state.document) return state;
      const doc = cloneDoc(state.document);
      doc.analysis.structure.sections = findAndUpdateSection(
        doc.analysis.structure.sections,
        sectionId,
        (s) => ({ ...s, color }),
      );
      doc.editCount += 1;
      return { document: doc };
    }),

  updateSectionSummary: (sectionId, summary) =>
    set((state) => {
      if (!state.document) return state;
      const doc = cloneDoc(state.document);
      doc.analysis.structure.sections = findAndUpdateSection(
        doc.analysis.structure.sections,
        sectionId,
        (s) => ({ ...s, summary }),
      );
      doc.editCount += 1;
      return { document: doc };
    }),

  // ---- Reference editing --------------------------------------------------

  updateReference: (id, data) =>
    set((state) => {
      if (!state.document) return state;
      const doc = cloneDoc(state.document);
      doc.analysis.citations.references = doc.analysis.citations.references.map((ref) =>
        ref.id === id ? { ...ref, ...data } : ref,
      );
      doc.editCount += 1;
      return { document: doc };
    }),

  addReference: (ref) =>
    set((state) => {
      if (!state.document) return state;
      const doc = cloneDoc(state.document);
      doc.analysis.citations.references.push(ref);
      doc.editCount += 1;
      return { document: doc };
    }),

  deleteReference: (id) =>
    set((state) => {
      if (!state.document) return state;
      const doc = cloneDoc(state.document);
      doc.analysis.citations.references = doc.analysis.citations.references.filter(
        (ref) => ref.id !== id,
      );
      // Also remove in-text citations that reference this id
      doc.analysis.citations.inTextCitations = doc.analysis.citations.inTextCitations.filter(
        (c) => c.referenceId !== id,
      );
      doc.editCount += 1;
      return { document: doc };
    }),

  // ---- Edge editing -------------------------------------------------------

  addEdge: (edge) =>
    set((state) => {
      if (!state.document) return state;
      const doc = cloneDoc(state.document);
      doc.analysis.relationships.edges.push(edge);
      doc.editCount += 1;
      return { document: doc };
    }),

  deleteEdge: (from, to) =>
    set((state) => {
      if (!state.document) return state;
      const doc = cloneDoc(state.document);
      doc.analysis.relationships.edges = doc.analysis.relationships.edges.filter(
        (e) => !(e.from === from && e.to === to),
      );
      doc.editCount += 1;
      return { document: doc };
    }),

  updateEdgeType: (from, to, type) =>
    set((state) => {
      if (!state.document) return state;
      const doc = cloneDoc(state.document);
      doc.analysis.relationships.edges = doc.analysis.relationships.edges.map((e) =>
        e.from === from && e.to === to ? { ...e, type } : e,
      );
      doc.editCount += 1;
      return { document: doc };
    }),

  updateNodePositions: (positions) =>
    set((state) => {
      if (!state.document) return state;
      const doc = cloneDoc(state.document);
      doc.nodePositions = positions;
      doc.editCount += 1;
      return { document: doc };
    }),

  // ---- Summary editing ----------------------------------------------------

  updateOverallSummary: (text) =>
    set((state) => {
      if (!state.document) return state;
      const doc = cloneDoc(state.document);
      doc.analysis.summary.overall = text;
      doc.editCount += 1;
      return { document: doc };
    }),

  updateSectionSummaryText: (sectionId, summary) =>
    set((state) => {
      if (!state.document) return state;
      const doc = cloneDoc(state.document);
      const entry = doc.analysis.summary.sections.find((s) => s.id === sectionId);
      if (entry) {
        entry.summary = summary;
      } else {
        doc.analysis.summary.sections.push({ id: sectionId, summary });
      }
      doc.editCount += 1;
      return { document: doc };
    }),

  addKeyword: (keyword) =>
    set((state) => {
      if (!state.document) return state;
      const doc = cloneDoc(state.document);
      if (!doc.analysis.summary.keywords.includes(keyword)) {
        doc.analysis.summary.keywords.push(keyword);
        doc.editCount += 1;
      }
      return { document: doc };
    }),

  removeKeyword: (keyword) =>
    set((state) => {
      if (!state.document) return state;
      const doc = cloneDoc(state.document);
      doc.analysis.summary.keywords = doc.analysis.summary.keywords.filter((k) => k !== keyword);
      doc.editCount += 1;
      return { document: doc };
    }),

  // ---- Page annotations ---------------------------------------------------

  addPageAnnotation: (annotation) =>
    set((state) => {
      if (!state.document) return state;
      const doc = cloneDoc(state.document);
      doc.pageAnnotations.push({
        ...annotation,
        createdAt: new Date().toISOString(),
      });
      doc.editCount += 1;
      return { document: doc };
    }),
}));
