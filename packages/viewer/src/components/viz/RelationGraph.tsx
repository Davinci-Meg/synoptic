'use client'

import { useState, useCallback, useMemo, useEffect } from 'react'
import ReactFlow, {
  Node,
  Edge,
  Controls,
  MiniMap,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
} from 'reactflow'
import 'reactflow/dist/style.css'
import type {
  RelationshipEdge,
  SectionNode,
  NodePosition,
} from '@/lib/types'
import { EDGE_TYPE_COLORS } from '@/lib/types'

interface RelationGraphProps {
  edges: RelationshipEdge[]
  sections: SectionNode[]
  nodePositions?: NodePosition[]
  onNodeClick?: (sectionId: string, page: number) => void
  onAddEdge?: (edge: RelationshipEdge) => void
  onDeleteEdge?: (from: string, to: string) => void
  onUpdateEdgeType?: (
    from: string,
    to: string,
    type: RelationshipEdge['type']
  ) => void
  onNodePositionsChange?: (positions: NodePosition[]) => void
}

const EDGE_TYPES: RelationshipEdge['type'][] = [
  'prerequisite',
  'supports',
  'contradicts',
  'extends',
  'references',
]

/** Flatten all sections (including nested children) into a flat map by id */
function flattenSections(sections: SectionNode[]): Map<string, SectionNode> {
  const map = new Map<string, SectionNode>()
  function walk(nodes: SectionNode[]) {
    for (const n of nodes) {
      map.set(n.id, n)
      if (n.children?.length) walk(n.children)
    }
  }
  walk(sections)
  return map
}

export function RelationGraph({
  edges: relEdges,
  sections,
  nodePositions,
  onNodeClick,
  onAddEdge,
  onDeleteEdge,
  onUpdateEdgeType,
  onNodePositionsChange,
}: RelationGraphProps) {
  const [showTypeModal, setShowTypeModal] = useState(false)
  const [pendingConnection, setPendingConnection] = useState<Connection | null>(
    null
  )

  const sectionMap = useMemo(() => flattenSections(sections), [sections])

  // Build initial React Flow nodes and edges
  const { initialNodes, initialEdges } = useMemo(() => {
    // Collect unique section ids referenced by relationship edges
    const nodeIds = new Set<string>()
    relEdges.forEach((e) => {
      nodeIds.add(e.from)
      nodeIds.add(e.to)
    })

    const posMap = new Map<string, NodePosition>()
    nodePositions?.forEach((p) => posMap.set(p.id, p))

    const idArray = Array.from(nodeIds)
    const count = idArray.length

    const rfNodes: Node[] = idArray.map((id, i) => {
      const section = sectionMap.get(id)
      const pos = posMap.get(id)

      // Default layout: circle arrangement
      let x: number, y: number
      if (pos) {
        x = pos.x
        y = pos.y
      } else if (count <= 1) {
        x = 250
        y = 250
      } else {
        const angle = (2 * Math.PI * i) / count
        const radius = Math.max(150, count * 30)
        x = 250 + radius * Math.cos(angle)
        y = 250 + radius * Math.sin(angle)
      }

      return {
        id,
        position: { x, y },
        data: {
          label: section?.title ?? id,
          page: section?.page ?? 0,
        },
        style: {
          background: '#242836',
          border: '1px solid #2e3348',
          borderRadius: '8px',
          padding: '8px 12px',
          fontSize: '13px',
          color: '#e4e6f0',
        },
      }
    })

    const rfEdges: Edge[] = relEdges.map((e, i) => ({
      id: `edge-${i}-${e.from}-${e.to}`,
      source: e.from,
      target: e.to,
      label: e.label,
      animated: e.type === 'prerequisite',
      style: {
        stroke: EDGE_TYPE_COLORS[e.type],
        strokeWidth: 2,
      },
      labelStyle: {
        fill: '#8b8fa8',
        fontSize: 11,
      },
      labelBgStyle: {
        fill: '#1a1d27',
        fillOpacity: 0.8,
      },
      data: { relType: e.type, from: e.from, to: e.to },
    }))

    return { initialNodes: rfNodes, initialEdges: rfEdges }
  }, [relEdges, sections, sectionMap, nodePositions])

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes)
  const [rfEdges, setRfEdges, onEdgesChange] = useEdgesState(initialEdges)

  // Sync when props change
  useEffect(() => {
    setNodes(initialNodes)
    setRfEdges(initialEdges)
  }, [initialNodes, initialEdges, setNodes, setRfEdges])

  const handleNodeDragStop = useCallback(
    (_: React.MouseEvent, node: Node) => {
      if (onNodePositionsChange) {
        const positions: NodePosition[] = nodes.map((n) =>
          n.id === node.id
            ? { id: n.id, x: node.position.x, y: node.position.y }
            : { id: n.id, x: n.position.x, y: n.position.y }
        )
        onNodePositionsChange(positions)
      }
    },
    [nodes, onNodePositionsChange]
  )

  const handleConnect = useCallback(
    (connection: Connection) => {
      if (!connection.source || !connection.target) return
      if (onAddEdge) {
        setPendingConnection(connection)
        setShowTypeModal(true)
      } else {
        // If no handler, just add visually
        setRfEdges((eds) => addEdge(connection, eds))
      }
    },
    [onAddEdge, setRfEdges]
  )

  const handleTypeSelect = useCallback(
    (type: RelationshipEdge['type']) => {
      if (pendingConnection && pendingConnection.source && pendingConnection.target) {
        onAddEdge?.({
          from: pendingConnection.source,
          to: pendingConnection.target,
          type,
          label: type,
        })
      }
      setShowTypeModal(false)
      setPendingConnection(null)
    },
    [pendingConnection, onAddEdge]
  )

  const handleNodeClickInternal = useCallback(
    (_: React.MouseEvent, node: Node) => {
      const section = sectionMap.get(node.id)
      onNodeClick?.(node.id, section?.page ?? 0)
    },
    [sectionMap, onNodeClick]
  )

  if (
    (!relEdges || relEdges.length === 0) &&
    (!sections || sections.length === 0)
  ) {
    return (
      <div className="flex items-center justify-center h-full p-8 text-synoptic-text-muted text-sm">
        No relationships detected.
      </div>
    )
  }

  return (
    <div className="relative min-h-[500px] h-full">
      <ReactFlow
        nodes={nodes}
        edges={rfEdges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={handleConnect}
        onNodeClick={handleNodeClickInternal}
        onNodeDragStop={handleNodeDragStop}
        fitView
        proOptions={{ hideAttribution: true }}
      >
        <Controls
          style={{
            button: { backgroundColor: '#242836', color: '#e4e6f0', border: '1px solid #2e3348' },
          } as React.CSSProperties}
        />
        <MiniMap
          nodeColor={() => '#6c8cff'}
          maskColor="rgba(15, 17, 23, 0.7)"
          style={{ backgroundColor: '#1a1d27', border: '1px solid #2e3348' }}
        />
        <Background color="#2e3348" gap={20} />
      </ReactFlow>

      {/* Type selection modal */}
      {showTypeModal && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-synoptic-surface border border-synoptic-border rounded-xl p-4 shadow-xl">
            <p className="text-sm text-synoptic-text mb-3 font-medium">
              Select relationship type:
            </p>
            <div className="flex flex-col gap-1.5">
              {EDGE_TYPES.map((type) => (
                <button
                  key={type}
                  onClick={() => handleTypeSelect(type)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm text-synoptic-text hover:bg-synoptic-surface2 transition-colors text-left"
                >
                  <span
                    className="w-3 h-0.5 rounded-full inline-block"
                    style={{ backgroundColor: EDGE_TYPE_COLORS[type] }}
                  />
                  {type}
                </button>
              ))}
            </div>
            <button
              onClick={() => {
                setShowTypeModal(false)
                setPendingConnection(null)
              }}
              className="mt-3 w-full text-xs text-synoptic-text-muted hover:text-synoptic-text transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="absolute bottom-3 left-3 z-10 bg-synoptic-surface/90 border border-synoptic-border rounded-lg px-3 py-2 flex flex-wrap gap-3 text-xs">
        {EDGE_TYPES.map((type) => (
          <div key={type} className="flex items-center gap-1.5">
            <span
              className="w-4 h-0.5 rounded-full inline-block"
              style={{ backgroundColor: EDGE_TYPE_COLORS[type] }}
            />
            <span className="text-synoptic-text-muted">{type}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
