import { useRef, useEffect, useState, useCallback, useMemo } from 'react'

const NODE_COLORS = {
  main_topic: '#a78bfa',
  topic:      '#3b82f6',
  concept:    '#00d4ff',
  entity:     '#7c3aed',
  dependency: '#8b5cf6',
  fact:       '#10b981',
  gap:        '#f59e0b',
}

const NODE_SHAPES = {
  topic:      'circle',
  concept:    'circle',
  entity:     'square',
  dependency: 'diamond',
  fact:       'circle',
  gap:        'circle',
}

export default function NotebookGraph({ nodes = [], edges = [], selectedNode, onNodeSelect }) {
  const containerRef = useRef(null)
  const canvasRef = useRef(null)

  const [viewMode, setViewMode] = useState('tree') // 'tree' | 'force' | 'outline'
  const [searchQuery, setSearchQuery] = useState('')
  const [camera, setCamera] = useState({ x: 0, y: 0, k: 1 })
  const [expandedNodes, setExpandedNodes] = useState(new Set())
  const [isPanning, setIsPanning] = useState(false)
  const [panStart, setPanStart] = useState({ x: 0, y: 0 })
  const [hoveredNode, setHoveredNode] = useState(null)

  // Refs for smooth 60fps pan/zoom without stale closures
  const dragRef = useRef({
    active: false,
    pointerOnCard: false,
    startX: 0,
    startY: 0,
    camStartX: 0,
    camStartY: 0,
    hasMoved: false,
    suppressClick: false,
  })
  const touchStateRef = useRef({
    initialDist: null,
    initialZoom: 1,
    initialMid: { x: 0, y: 0 },
    initialCam: { x: 0, y: 0 },
    startPos: { x: 0, y: 0 },
    camStart: { x: 0, y: 0 },
    startTime: 0,
    hasMoved: false,
  })

  // Force simulation ref data
  const simRef = useRef({
    nodes: [],
    edges: [],
    dragNode: null,
    isPanning: false,
    panStart: { x: 0, y: 0 },
    camera: { x: 0, y: 0, k: 1 },
  })

  simRef.current.camera = camera

  // Identify root node
  const rootNode = useMemo(() => {
    if (!nodes.length) return null
    return nodes.find(n => n.is_root || n.id === 'root') || nodes[0]
  }, [nodes])

  // Automatically expand all parent branches on initial load so EVERY topic from the PDF is visible
  useEffect(() => {
    if (!nodes.length) return
    const initialExpanded = new Set()

    const root = nodes.find(n => n.is_root || n.id === 'root') || nodes[0]
    if (root) initialExpanded.add(root.id)

    nodes.forEach(n => {
      if (n.parent_id) {
        initialExpanded.add(n.parent_id)
      }
      if (n.parent_id === root?.id) {
        initialExpanded.add(n.id)
      }
    })

    setExpandedNodes(initialExpanded)
    // Auto-center once the initial expanded tree layout is measured
    const timer = setTimeout(() => fitCameraRef.current?.(), 60)
    return () => clearTimeout(timer)
  }, [nodes])

  const toggleExpand = (nodeId, e) => {
    if (e) {
      e.stopPropagation()
      e.preventDefault()
    }
    setExpandedNodes(prev => {
      const next = new Set(prev)
      if (next.has(nodeId)) {
        next.delete(nodeId)
      } else {
        next.add(nodeId)
      }
      return next
    })
  }

  // ─── Mindmap Tree Layout (Compact, non-overlapping spacious tree) ──
  const treeStructure = useMemo(() => {
    if (!nodes.length) return { root: null, childMap: new Map(), nodeMap: new Map() }

    const nodeMap = new Map(nodes.map(n => [n.id, n]))
    const childMap = new Map()

    nodes.forEach(n => {
      const pid = n.parent_id || (n.id !== rootNode?.id ? rootNode?.id : null)
      if (pid && pid !== n.id) {
        if (!childMap.has(pid)) childMap.set(pid, [])
        childMap.get(pid).push(n)
      }
    })

    return { root: rootNode, childMap, nodeMap }
  }, [nodes, rootNode])

  const expandAll = (e) => {
    if (e) e.stopPropagation()
    const allParents = new Set()
    treeStructure.childMap.forEach((children, pid) => {
      if (children.length > 0) allParents.add(pid)
    })
    setExpandedNodes(allParents)
    setTimeout(() => fitCameraRef.current?.(), 40)
  }

  const collapseToRoot = (e) => {
    if (e) e.stopPropagation()
    if (rootNode) setExpandedNodes(new Set([rootNode.id]))
    setTimeout(() => fitCameraRef.current?.(), 40)
  }

  const treeLayout = useMemo(() => {
    if (!treeStructure.root) return { layoutNodes: [], connections: [], bounds: null }

    const { root, childMap } = treeStructure
    const layoutNodes = []
    const connections = []

    const NODE_WIDTH = 205
    const NODE_HEIGHT = 44
    const LEVEL_GAP_X = 96
    const ROW_GAP_Y = 22

    const calculatePositions = (node, level = 0, startY = 0) => {
      const allChildren = childMap.get(node.id) || []
      const hasChildren = allChildren.length > 0
      const isExpanded = expandedNodes.has(node.id)
      const visibleChildren = isExpanded ? allChildren : []

      let nodeY = startY

      if (isExpanded && visibleChildren.length > 0) {
        let childStartY = startY
        const childYs = []

        visibleChildren.forEach(child => {
          const cy = calculatePositions(child, level + 1, childStartY)
          childYs.push(cy)
          childStartY += cy.subtreeHeight + ROW_GAP_Y
        })

        const subtreeHeight = Math.max(NODE_HEIGHT, childStartY - startY - ROW_GAP_Y)
        nodeY = startY + subtreeHeight / 2 - NODE_HEIGHT / 2

        layoutNodes.push({
          ...node,
          x: level * (NODE_WIDTH + LEVEL_GAP_X),
          y: nodeY,
          width: NODE_WIDTH,
          height: NODE_HEIGHT,
          level,
          hasChildren,
          isExpanded,
          childCount: allChildren.length,
          subtreeHeight
        })

        visibleChildren.forEach((child, idx) => {
          connections.push({
            id: `${node.id}->${child.id}`,
            fromX: level * (NODE_WIDTH + LEVEL_GAP_X) + NODE_WIDTH,
            fromY: nodeY + NODE_HEIGHT / 2,
            toX: (level + 1) * (NODE_WIDTH + LEVEL_GAP_X),
            toY: childYs[idx].nodeY + NODE_HEIGHT / 2,
            fromId: node.id,
            toId: child.id
          })
        })

        return { nodeY, subtreeHeight }
      } else {
        nodeY = startY
        layoutNodes.push({
          ...node,
          x: level * (NODE_WIDTH + LEVEL_GAP_X),
          y: nodeY,
          width: NODE_WIDTH,
          height: NODE_HEIGHT,
          level,
          hasChildren,
          isExpanded,
          childCount: allChildren.length,
          subtreeHeight: NODE_HEIGHT
        })
        return { nodeY, subtreeHeight: NODE_HEIGHT }
      }
    }

    calculatePositions(root, 0, 0)

    let bounds = null
    if (layoutNodes.length > 0) {
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity
      layoutNodes.forEach(n => {
        if (n.x < minX) minX = n.x
        if (n.x + n.width > maxX) maxX = n.x + n.width
        if (n.y < minY) minY = n.y
        if (n.y + n.height > maxY) maxY = n.y + n.height
      })
      const midY = (minY + maxY) / 2
      layoutNodes.forEach(n => { n.y -= midY })
      connections.forEach(c => {
        c.fromY -= midY
        c.toY -= midY
      })
      bounds = {
        minX,
        maxX,
        minY: minY - midY,
        maxY: maxY - midY,
        width: maxX - minX,
        height: maxY - minY,
      }
    }

    return { layoutNodes, connections, bounds }
  }, [treeStructure, expandedNodes])

  // ─── Anti-Collision 60FPS Physics Engine for Network Mode ──────────
  useEffect(() => {
    if (!nodes.length) return

    const nodeMap = new Map()
    const radius = Math.max(180, nodes.length * 28)

    const simNodes = nodes.map((n, i) => {
      const angle = (i / nodes.length) * 2 * Math.PI
      const existing = simRef.current.nodes.find(sn => sn.id === n.id)
      const obj = {
        ...n,
        x: existing ? existing.x : Math.cos(angle) * radius + (Math.random() - 0.5) * 60,
        y: existing ? existing.y : Math.sin(angle) * radius + (Math.random() - 0.5) * 60,
        vx: 0,
        vy: 0,
        radius: n.is_root || n.type === 'topic' ? 14 : 10,
        color: NODE_COLORS[n.type] || '#00d4ff',
      }
      nodeMap.set(n.id, obj)
      return obj
    })

    const validIds = new Set(simNodes.map(n => n.id))
    const simEdges = edges
      .filter(e => validIds.has(e.source) && validIds.has(e.target))
      .map(e => ({
        ...e,
        sourceNode: nodeMap.get(e.source),
        targetNode: nodeMap.get(e.target),
      }))

    simRef.current.nodes = simNodes
    simRef.current.edges = simEdges
  }, [nodes, edges])

  // Anti-collision physics loop
  useEffect(() => {
    if (viewMode !== 'force') return
    let animId
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')

    const MIN_NODE_DIST = 95 // Hard anti-collision threshold to keep text labels separated

    const stepPhysics = () => {
      const snodes = simRef.current.nodes
      const sedges = simRef.current.edges
      if (!snodes.length) return

      // 1. Hard Anti-Collision Resolution & Strong Repulsion
      for (let i = 0; i < snodes.length; i++) {
        for (let j = i + 1; j < snodes.length; j++) {
          const n1 = snodes[i]
          const n2 = snodes[j]
          let dx = n2.x - n1.x
          let dy = n2.y - n1.y
          let dist = Math.sqrt(dx * dx + dy * dy) || 0.1

          // Hard Collision Overlap Prevention
          const minDist = n1.radius + n2.radius + MIN_NODE_DIST
          if (dist < minDist) {
            const overlap = (minDist - dist) * 0.55
            const nx = dx / dist
            const ny = dy / dist
            if (n1 !== simRef.current.dragNode) {
              n1.x -= nx * overlap
              n1.y -= ny * overlap
            }
            if (n2 !== simRef.current.dragNode) {
              n2.x += nx * overlap
              n2.y += ny * overlap
            }
          }

          // Strong Long-Range Coulomb Repulsion
          if (dist < 650) {
            let force = 9500 / (dist * dist + 20)
            let fx = (dx / dist) * force
            let fy = (dy / dist) * force
            n1.vx -= fx
            n1.vy -= fy
            n2.vx += fx
            n2.vy += fy
          }
        }
      }

      // 2. Spring Attraction along Edges with Spacious Rest Length
      for (const e of sedges) {
        const n1 = e.sourceNode
        const n2 = e.targetNode
        if (!n1 || !n2) continue
        let dx = n2.x - n1.x
        let dy = n2.y - n1.y
        let dist = Math.sqrt(dx * dx + dy * dy) + 0.1
        let desired = 185 // Spacious resting distance between parent and child nodes
        let force = (dist - desired) * 0.022
        let fx = (dx / dist) * force
        let fy = (dy / dist) * force
        n1.vx += fx
        n1.vy += fy
        n2.vx -= fx
        n2.vy -= fy
      }

      // 3. Gentle Center Gravity (prevents tight central clumping)
      for (const n of snodes) {
        n.vx -= n.x * 0.0008
        n.vy -= n.y * 0.0008
        n.vx *= 0.85
        n.vy *= 0.85

        if (n !== simRef.current.dragNode) {
          n.x += n.vx
          n.y += n.vy
        }
      }
    }

    const draw = () => {
      if (!containerRef.current) return
      const w = containerRef.current.clientWidth
      const h = containerRef.current.clientHeight

      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
      }

      ctx.clearRect(0, 0, w, h)

      const cam = simRef.current.camera
      ctx.save()
      ctx.translate(w / 2 + cam.x, h / 2 + cam.y)
      ctx.scale(cam.k, cam.k)

      const snodes = simRef.current.nodes
      const sedges = simRef.current.edges

      // Draw Edges
      sedges.forEach(e => {
        const n1 = e.sourceNode
        const n2 = e.targetNode
        if (!n1 || !n2) return

        ctx.beginPath()
        ctx.moveTo(n1.x, n1.y)
        ctx.lineTo(n2.x, n2.y)
        ctx.strokeStyle = 'rgba(0, 212, 255, 0.25)'
        ctx.lineWidth = 1.5
        ctx.stroke()

        const isHover = hoveredNode && (hoveredNode.id === n1.id || hoveredNode.id === n2.id)
        if (isHover && e.label) {
          const mx = (n1.x + n2.x) / 2
          const my = (n1.y + n2.y) / 2
          ctx.font = '10px Outfit, sans-serif'
          ctx.fillStyle = 'rgba(0,212,255,0.85)'
          ctx.textAlign = 'center'
          ctx.fillText(e.label, mx, my - 4)
        }
      })

      // Draw Nodes
      snodes.forEach(n => {
        const isSelected = selectedNode && selectedNode.id === n.id
        const isHovered = hoveredNode && hoveredNode.id === n.id
        const r = isSelected ? n.radius + 4 : isHovered ? n.radius + 2 : n.radius

        // Outer glow
        const glowRad = r * (isSelected ? 3.5 : 2.5)
        const grad = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, glowRad)
        grad.addColorStop(0, `${n.color}${isSelected ? '85' : '45'}`)
        grad.addColorStop(1, `${n.color}00`)
        ctx.beginPath()
        ctx.arc(n.x, n.y, glowRad, 0, 2 * Math.PI)
        ctx.fillStyle = grad
        ctx.fill()

        // Selection Ring
        if (isSelected) {
          ctx.beginPath()
          ctx.arc(n.x, n.y, r + 5, 0, 2 * Math.PI)
          ctx.strokeStyle = n.color
          ctx.lineWidth = 2
          ctx.stroke()
        }

        // Node Shape
        if (NODE_SHAPES[n.type] === 'square') {
          ctx.beginPath()
          ctx.rect(n.x - r, n.y - r, r * 2, r * 2)
          ctx.fillStyle = n.color
          ctx.fill()
        } else if (NODE_SHAPES[n.type] === 'diamond') {
          ctx.save()
          ctx.translate(n.x, n.y)
          ctx.rotate(Math.PI / 4)
          ctx.beginPath()
          ctx.rect(-r, -r, r * 2, r * 2)
          ctx.fillStyle = n.color
          ctx.fill()
          ctx.restore()
        } else {
          ctx.beginPath()
          ctx.arc(n.x, n.y, r, 0, 2 * Math.PI)
          ctx.fillStyle = n.color
          ctx.fill()
        }

        // Title Label
        const fontSize = Math.max(12 / cam.k, 8)
        ctx.font = `${isSelected || isHovered ? '700' : '500'} ${fontSize}px Outfit, Inter, sans-serif`
        ctx.fillStyle = isSelected ? '#ffffff' : isHovered ? '#00d4ff' : 'rgba(255,255,255,0.9)'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'top'
        const title = n.title || n.id
        ctx.fillText(
          title.length > 25 ? title.slice(0, 23) + '…' : title,
          n.x,
          n.y + r + 5
        )
      })

      ctx.restore()
    }

    const loop = () => {
      stepPhysics()
      draw()
      animId = requestAnimationFrame(loop)
    }

    loop()
    return () => cancelAnimationFrame(animId)
  }, [viewMode, selectedNode, hoveredNode])

  // True bounding-box Fit View camera centering (works on any screen size)
  const fitCameraRef = useRef(null)
  const fitCamera = useCallback(() => {
    if (viewMode === 'force') {
      setCamera({ x: 0, y: 0, k: 0.85 })
      return
    }
    const container = containerRef.current
    const b = treeLayout.bounds
    if (!container || !b) {
      setCamera({ x: 40, y: 200, k: 0.85 })
      return
    }
    const cw = container.clientWidth || 600
    const ch = container.clientHeight || 480
    const padX = Math.min(48, cw * 0.08)
    const padY = 64 // Room for top toolbar & bottom zoom bar
    const availW = Math.max(cw - padX * 2, 120)
    const availH = Math.max(ch - padY * 2, 120)

    const fitK = Math.min(availW / Math.max(b.width, 1), availH / Math.max(b.height, 1), 1.05)
    // Never shrink below 72% on initial load so cards stay crisp and readable!
    const k = Math.max(fitK, 0.72)
    const rootLayout = treeLayout.layoutNodes.find(n => n.is_root || n.id === 'root') || treeLayout.layoutNodes[0]
    const cx = fitK < 0.72 && rootLayout ? rootLayout.x + rootLayout.width * 1.15 : (b.minX + b.maxX) / 2
    const cy = fitK < 0.72 && rootLayout ? rootLayout.y + rootLayout.height / 2 : (b.minY + b.maxY) / 2

    setCamera({
      x: Math.round(cw / 2 - cx * k),
      y: Math.round(ch / 2 - cy * k),
      k,
    })
  }, [viewMode, treeLayout.bounds, treeLayout.layoutNodes])

  const fitAllBounds = useCallback(() => {
    if (viewMode === 'force') {
      setCamera({ x: 0, y: 0, k: 0.75 })
      return
    }
    const container = containerRef.current
    const b = treeLayout.bounds
    if (!container || !b) return
    const cw = container.clientWidth || 600
    const ch = container.clientHeight || 480
    const k = Math.max(Math.min((cw - 80) / Math.max(b.width, 1), (ch - 110) / Math.max(b.height, 1), 1.05), 0.25)
    const cx = (b.minX + b.maxX) / 2
    const cy = (b.minY + b.maxY) / 2
    setCamera({ x: Math.round(cw / 2 - cx * k), y: Math.round(ch / 2 - cy * k), k })
  }, [viewMode, treeLayout.bounds])

  // Focus smoothly onto a specific node at readable 95% zoom
  const focusNode = useCallback((nodeId) => {
    const container = containerRef.current
    const target = treeLayout.layoutNodes.find(n => n.id === nodeId)
    if (!container || !target) return
    const cw = container.clientWidth || 600
    const ch = container.clientHeight || 480
    const k = 0.95
    const cx = target.x + target.width / 2
    const cy = target.y + target.height / 2
    setCamera({
      x: Math.round(cw / 2 - cx * k),
      y: Math.round(ch / 2 - cy * k),
      k,
    })
  }, [treeLayout.layoutNodes])

  const matchingNodes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return []
    return nodes.filter(n => (n.title || '').toLowerCase().includes(q) || (n.description || '').toLowerCase().includes(q))
  }, [nodes, searchQuery])

  fitCameraRef.current = fitCamera

  // Auto-fit once when nodes load or viewMode switches (not on every tiny expand so user keeps context)
  const hasFittedKeyRef = useRef('')
  useEffect(() => {
    if (!nodes.length) return
    const key = `${viewMode}:${nodes.map(n => n.id).join(',')}`
    if (hasFittedKeyRef.current !== key) {
      hasFittedKeyRef.current = key
      // Wait a frame so treeLayout.bounds & container dimensions are settled
      const raf = requestAnimationFrame(() => fitCameraRef.current?.())
      return () => cancelAnimationFrame(raf)
    }
  }, [nodes, viewMode])

  // Cursor-anchored smooth wheel zoom (uses native non-passive listener so page never scrolls while zooming)
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const onNativeWheel = (e) => {
      e.preventDefault()
      const rect = el.getBoundingClientRect()
      const mx = e.clientX - rect.left
      const my = e.clientY - rect.top
      const zoomFactor = e.deltaY < 0 ? 1.12 : 0.89

      setCamera(prev => {
        const nextK = Math.min(Math.max(prev.k * zoomFactor, 0.25), 3.0)
        if (viewMode === 'tree') {
          const ratio = nextK / prev.k
          return {
            k: nextK,
            x: mx - (mx - prev.x) * ratio,
            y: my - (my - prev.y) * ratio,
          }
        }
        return { ...prev, k: nextK }
      })
    }
    el.addEventListener('wheel', onNativeWheel, { passive: false })
    return () => el.removeEventListener('wheel', onNativeWheel)
  }, [viewMode])

  // Window-level mouse move/up listeners so panning never gets stuck when cursor leaves container
  useEffect(() => {
    const onWindowMouseMove = (e) => {
      if (viewMode === 'tree') {
        if (!dragRef.current.active) return
        const dx = e.clientX - dragRef.current.startX
        const dy = e.clientY - dragRef.current.startY
        if (Math.hypot(dx, dy) > 5) {
          dragRef.current.hasMoved = true
          dragRef.current.suppressClick = true
        }
        setCamera(prev => ({
          ...prev,
          x: dragRef.current.camStartX + dx,
          y: dragRef.current.camStartY + dy,
        }))
      }
    }

    const onWindowMouseUp = () => {
      if (dragRef.current.active) {
        dragRef.current.active = false
        setIsPanning(false)
        // Clear suppressClick right after click event fires
        setTimeout(() => { dragRef.current.suppressClick = false }, 0)
      }
    }

    window.addEventListener('mousemove', onWindowMouseMove)
    window.addEventListener('mouseup', onWindowMouseUp)
    return () => {
      window.removeEventListener('mousemove', onWindowMouseMove)
      window.removeEventListener('mouseup', onWindowMouseUp)
    }
  }, [viewMode])

  // Helper to zoom smoothly around the center of the viewport (for +/- buttons)
  const zoomBy = (factor) => {
    const el = containerRef.current
    const cx = el ? el.clientWidth / 2 : 300
    const cy = el ? el.clientHeight / 2 : 240
    setCamera(prev => {
      const nextK = Math.min(Math.max(prev.k * factor, 0.25), 3.0)
      if (viewMode === 'tree') {
        const ratio = nextK / prev.k
        return {
          k: nextK,
          x: cx - (cx - prev.x) * ratio,
          y: cy - (cy - prev.y) * ratio,
        }
      }
      return { ...prev, k: nextK }
    })
  }

  // Mouse Interaction Handlers
  const getCanvasCoords = (e) => {
    if (!containerRef.current) return { worldX: 0, worldY: 0, mx: 0, my: 0 }
    const rect = containerRef.current.getBoundingClientRect()
    const w = containerRef.current.clientWidth
    const h = containerRef.current.clientHeight
    const mx = e.clientX - rect.left
    const my = e.clientY - rect.top
    const cam = simRef.current.camera

    const worldX = (mx - w / 2 - cam.x) / cam.k
    const worldY = (my - h / 2 - cam.y) / cam.k
    return { worldX, worldY, mx, my }
  }

  const handleMouseDown = e => {
    // Ignore toolbar/controls/expand button clicks
    if (e.target.closest('.graph-ui-control') || e.target.closest('.node-expand-btn')) return
    if (e.button !== 0) return

    if (viewMode === 'tree') {
      dragRef.current = {
        active: true,
        pointerOnCard: !!e.target.closest('.mindmap-node-card'),
        startX: e.clientX,
        startY: e.clientY,
        camStartX: simRef.current.camera.x,
        camStartY: simRef.current.camera.y,
        hasMoved: false,
        suppressClick: false,
      }
      setIsPanning(true)
    } else {
      const { worldX, worldY, mx, my } = getCanvasCoords(e)
      const hit = simRef.current.nodes.find(n => {
        const dx = n.x - worldX
        const dy = n.y - worldY
        return dx * dx + dy * dy <= (n.radius + 8) * (n.radius + 8)
      })

      if (hit) {
        simRef.current.dragNode = hit
      } else {
        simRef.current.isPanning = true
        simRef.current.panStart = { x: mx - simRef.current.camera.x, y: my - simRef.current.camera.y }
        setIsPanning(true)
      }
    }
  }

  const handleMouseMove = e => {
    if (viewMode !== 'force') return
    const { worldX, worldY, mx, my } = getCanvasCoords(e)

    if (simRef.current.dragNode) {
      simRef.current.dragNode.x = worldX
      simRef.current.dragNode.y = worldY
      return
    }

    if (simRef.current.isPanning) {
      setCamera(prev => ({
        ...prev,
        x: mx - simRef.current.panStart.x,
        y: my - simRef.current.panStart.y,
      }))
      return
    }

    const hit = simRef.current.nodes.find(n => {
      const dx = n.x - worldX
      const dy = n.y - worldY
      return dx * dx + dy * dy <= (n.radius + 8) * (n.radius + 8)
    })

    setHoveredNode(hit || null)
  }

  const handleMouseUp = e => {
    if (viewMode === 'force') {
      if (simRef.current.dragNode) {
        if (onNodeSelect) onNodeSelect(simRef.current.dragNode)
        simRef.current.dragNode = null
      } else if (!simRef.current.isPanning) {
        const { worldX, worldY } = getCanvasCoords(e)
        const hit = simRef.current.nodes.find(n => {
          const dx = n.x - worldX
          const dy = n.y - worldY
          return dx * dx + dy * dy <= (n.radius + 8) * (n.radius + 8)
        })
        if (hit && onNodeSelect) onNodeSelect(hit)
      }
      simRef.current.isPanning = false
      setIsPanning(false)
    }
  }

  // ── Touch Interaction Handlers (Smooth 1-finger pan anywhere + 2-finger midpoint pinch-zoom) ──
  const handleTouchStart = e => {
    if (e.target.closest('.graph-ui-control') || e.target.closest('.node-expand-btn')) return

    if (e.touches.length === 1) {
      const t = e.touches[0]
      touchStateRef.current.startTime = Date.now()
      touchStateRef.current.hasMoved = false
      touchStateRef.current.startPos = { x: t.clientX, y: t.clientY }
      touchStateRef.current.camStart = { x: simRef.current.camera.x, y: simRef.current.camera.y }
      touchStateRef.current.initialDist = null

      if (viewMode === 'tree') {
        setIsPanning(true)
      } else {
        const { worldX, worldY, mx, my } = getCanvasCoords({ clientX: t.clientX, clientY: t.clientY })
        const hit = simRef.current.nodes.find(n => {
          const dx = n.x - worldX
          const dy = n.y - worldY
          return dx * dx + dy * dy <= (n.radius + 18) * (n.radius + 18)
        })

        if (hit) {
          simRef.current.dragNode = hit
        } else {
          simRef.current.isPanning = true
          simRef.current.panStart = { x: mx - simRef.current.camera.x, y: my - simRef.current.camera.y }
          setIsPanning(true)
        }
      }
    } else if (e.touches.length === 2 && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect()
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      )
      const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2 - rect.left
      const midY = (e.touches[0].clientY + e.touches[1].clientY) / 2 - rect.top
      touchStateRef.current.initialDist = dist
      touchStateRef.current.initialZoom = simRef.current.camera.k
      touchStateRef.current.initialMid = { x: midX, y: midY }
      touchStateRef.current.initialCam = { x: simRef.current.camera.x, y: simRef.current.camera.y }
      touchStateRef.current.hasMoved = true
      setIsPanning(false)
    }
  }

  const handleTouchMove = e => {
    if (e.target.closest('.graph-ui-control')) return

    if (e.touches.length === 1 && !touchStateRef.current.initialDist) {
      const t = e.touches[0]
      const rawDx = t.clientX - touchStateRef.current.startPos.x
      const rawDy = t.clientY - touchStateRef.current.startPos.y
      if (Math.hypot(rawDx, rawDy) > 6) touchStateRef.current.hasMoved = true

      if (viewMode === 'tree') {
        setCamera(prev => ({
          ...prev,
          x: touchStateRef.current.camStart.x + rawDx,
          y: touchStateRef.current.camStart.y + rawDy,
        }))
      } else {
        const { worldX, worldY, mx, my } = getCanvasCoords({ clientX: t.clientX, clientY: t.clientY })
        if (simRef.current.dragNode) {
          simRef.current.dragNode.x = worldX
          simRef.current.dragNode.y = worldY
          return
        }
        if (simRef.current.isPanning) {
          setCamera(prev => ({
            ...prev,
            x: mx - simRef.current.panStart.x,
            y: my - simRef.current.panStart.y,
          }))
        }
      }
    } else if (e.touches.length === 2 && touchStateRef.current.initialDist && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect()
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      )
      const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2 - rect.left
      const midY = (e.touches[0].clientY + e.touches[1].clientY) / 2 - rect.top
      const scale = dist / touchStateRef.current.initialDist
      const nextK = Math.min(Math.max(touchStateRef.current.initialZoom * scale, 0.25), 3.0)
      const ratio = nextK / touchStateRef.current.initialZoom
      const { x: iMidX, y: iMidY } = touchStateRef.current.initialMid
      const { x: iCamX, y: iCamY } = touchStateRef.current.initialCam

      setCamera({
        k: nextK,
        x: midX - (iMidX - iCamX) * ratio,
        y: midY - (iMidY - iCamY) * ratio,
      })
    }
  }

  const handleTouchEnd = e => {
    const elapsed = Date.now() - touchStateRef.current.startTime
    const hasMoved = touchStateRef.current.hasMoved

    if (!hasMoved && elapsed < 400 && e.changedTouches.length === 1) {
      const t = e.changedTouches[0]
      if (viewMode === 'force') {
        const { worldX, worldY } = getCanvasCoords({ clientX: t.clientX, clientY: t.clientY })
        const hit = simRef.current.nodes.find(n => {
          const dx = n.x - worldX
          const dy = n.y - worldY
          return dx * dx + dy * dy <= (n.radius + 18) * (n.radius + 18)
        })
        if (hit && onNodeSelect) {
          onNodeSelect(hit)
        }
      }
    }

    if (viewMode === 'tree' && hasMoved) {
      dragRef.current.suppressClick = true
      setTimeout(() => { dragRef.current.suppressClick = false }, 60)
    }

    if (simRef.current.dragNode) {
      if (onNodeSelect && !hasMoved) onNodeSelect(simRef.current.dragNode)
      simRef.current.dragNode = null
    }
    simRef.current.isPanning = false
    setIsPanning(false)
    if (e.touches.length === 0) {
      touchStateRef.current.initialDist = null
    }
  }

  if (!nodes.length) return null

  return (
    <div
      ref={containerRef}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
      style={{
        width: '100%',
        height: '100%',
        position: 'relative',
        background: '#040810',
        overflow: 'hidden',
        userSelect: 'none',
        touchAction: 'none',
        cursor: isPanning ? 'grabbing' : hoveredNode ? 'pointer' : 'grab',
      }}
    >
      {/* Background Grid */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `radial-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px)`,
          backgroundSize: '24px 24px',
          pointerEvents: 'none',
        }}
      />

      {/* Toolbar Switcher + Search */}
      <div
        className="graph-ui-control"
        style={{
          position: 'absolute',
          top: 12,
          left: 12,
          right: 12,
          zIndex: 25,
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            display: 'flex',
            gap: 4,
            background: 'rgba(15, 23, 42, 0.92)',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            padding: '4px',
            borderRadius: 10,
            backdropFilter: 'blur(12px)',
            pointerEvents: 'auto',
          }}
        >
          <button
            type="button"
            onClick={() => setViewMode('tree')}
            style={{
              padding: '5px 10px',
              borderRadius: 7,
              border: 'none',
              background: viewMode === 'tree' ? 'linear-gradient(135deg, #0284c7, #6366f1)' : 'transparent',
              color: viewMode === 'tree' ? '#ffffff' : '#94a3b8',
              fontSize: 12,
              fontFamily: 'Outfit, sans-serif',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            🌳 Tree
          </button>
          <button
            type="button"
            onClick={() => setViewMode('outline')}
            style={{
              padding: '5px 10px',
              borderRadius: 7,
              border: 'none',
              background: viewMode === 'outline' ? 'linear-gradient(135deg, #0284c7, #6366f1)' : 'transparent',
              color: viewMode === 'outline' ? '#ffffff' : '#94a3b8',
              fontSize: 12,
              fontFamily: 'Outfit, sans-serif',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            📑 Outline
          </button>
          <button
            type="button"
            onClick={() => setViewMode('force')}
            style={{
              padding: '5px 10px',
              borderRadius: 7,
              border: 'none',
              background: viewMode === 'force' ? 'linear-gradient(135deg, #0284c7, #6366f1)' : 'transparent',
              color: viewMode === 'force' ? '#ffffff' : '#94a3b8',
              fontSize: 12,
              fontFamily: 'Outfit, sans-serif',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            🕸️ Web
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6, pointerEvents: 'auto' }}>
          <div style={{ position: 'relative' }}>
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter' && matchingNodes.length > 0) {
                  const hit = matchingNodes[0]
                  if (onNodeSelect) onNodeSelect(hit)
                  if (viewMode === 'tree') focusNode(hit.id)
                }
              }}
              placeholder="🔍 Find topic..."
              style={{
                width: 155,
                minHeight: 34,
                height: 34,
                padding: '0 10px',
                borderRadius: 9,
                background: 'rgba(15, 23, 42, 0.92)',
                border: '1px solid rgba(255, 255, 255, 0.14)',
                color: '#f1f5f9',
                fontSize: 12,
                fontFamily: 'Inter, sans-serif',
                outline: 'none',
              }}
            />
            {searchQuery.trim() && matchingNodes.length > 0 && viewMode !== 'outline' && (
              <div
                style={{
                  position: 'absolute',
                  top: 38,
                  right: 0,
                  width: 220,
                  maxHeight: 200,
                  overflowY: 'auto',
                  background: 'rgba(10, 18, 34, 0.98)',
                  border: '1px solid rgba(56, 189, 248, 0.35)',
                  borderRadius: 10,
                  padding: 4,
                  zIndex: 40,
                  boxShadow: '0 12px 30px rgba(0,0,0,0.65)',
                }}
              >
                {matchingNodes.slice(0, 8).map(m => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      if (onNodeSelect) onNodeSelect(m)
                      if (viewMode === 'tree') focusNode(m.id)
                      setSearchQuery('')
                    }}
                    style={{
                      width: '100%',
                      textAlign: 'left',
                      padding: '6px 8px',
                      borderRadius: 7,
                      border: 'none',
                      background: 'transparent',
                      color: '#e2e8f0',
                      fontSize: 12,
                      fontFamily: 'Outfit, sans-serif',
                      cursor: 'pointer',
                      display: 'block',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {m.title}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div
            className="hidden md:flex items-center gap-2"
            style={{
              background: 'rgba(15, 23, 42, 0.9)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: 10,
              padding: '6px 11px',
              color: '#94a3b8',
              fontSize: 11.5,
              fontFamily: 'Outfit, sans-serif',
            }}
          >
            <span>{nodes.length} Nodes · {edges.length} Edges</span>
          </div>
        </div>
      </div>

      {/* MODE 1: Mindmap Tree View */}
      {viewMode === 'tree' && (
        <div
          style={{
            width: '100%',
            height: '100%',
            transform: `translate3d(${camera.x}px, ${camera.y}px, 0) scale(${camera.k})`,
            transformOrigin: '0 0',
            willChange: 'transform',
            position: 'absolute',
            inset: 0,
          }}
        >
          <svg
            style={{
              position: 'absolute',
              overflow: 'visible',
              width: '100%',
              height: '100%',
              pointerEvents: 'none',
            }}
          >
            <defs>
              <linearGradient id="curveGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#818cf8" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.8" />
              </linearGradient>
            </defs>
            {treeLayout.connections.map(conn => {
              const dx = Math.abs(conn.toX - conn.fromX) * 0.48
              const pathD = `M ${conn.fromX} ${conn.fromY} C ${conn.fromX + dx} ${conn.fromY}, ${conn.toX - dx} ${conn.toY}, ${conn.toX} ${conn.toY}`

              return (
                <path
                  key={conn.id}
                  d={pathD}
                  fill="none"
                  stroke="url(#curveGradient)"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              )
            })}
          </svg>

          {treeLayout.layoutNodes.map(node => {
            const isSelected = selectedNode && selectedNode.id === node.id
            const isRootNode = node.is_root || node.id === 'root'
            const hasChildren = node.hasChildren
            const isExpanded = node.isExpanded

            return (
              <div
                key={node.id}
                className="mindmap-node-card"
                onClick={() => {
                  if (dragRef.current.suppressClick) return
                  if (onNodeSelect) onNodeSelect(node)
                }}
                style={{
                  position: 'absolute',
                  left: node.x,
                  top: node.y,
                  width: node.width,
                  minHeight: node.height,
                  background: isRootNode
                    ? 'linear-gradient(135deg, rgba(99, 102, 241, 0.35), rgba(30, 41, 59, 0.95))'
                    : isSelected
                    ? 'linear-gradient(135deg, rgba(56, 189, 248, 0.3), rgba(30, 41, 59, 0.95))'
                    : 'rgba(30, 41, 59, 0.88)',
                  border: `1.5px solid ${
                    isSelected
                      ? '#38bdf8'
                      : isRootNode
                      ? '#818cf8'
                      : 'rgba(255, 255, 255, 0.14)'
                  }`,
                  borderRadius: isRootNode ? 14 : 12,
                  padding: '8px 12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                  backdropFilter: 'blur(12px)',
                  boxShadow: isSelected
                    ? '0 0 20px rgba(56, 189, 248, 0.4)'
                    : isRootNode
                    ? '0 0 25px rgba(129, 140, 248, 0.3)'
                    : '0 4px 16px rgba(0, 0, 0, 0.4)',
                  cursor: isPanning ? 'grabbing' : 'pointer',
                  transition: 'border-color 0.2s ease, box-shadow 0.2s ease, background 0.2s ease',
                  zIndex: isSelected ? 15 : isRootNode ? 10 : 5,
                }}
              >
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p
                    title={node.title}
                    style={{
                      color: isSelected || isRootNode ? '#ffffff' : '#f1f5f9',
                      fontSize: isRootNode ? 13.5 : 12.5,
                      fontFamily: 'Outfit, sans-serif',
                      fontWeight: isRootNode ? 700 : 600,
                      lineHeight: 1.3,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {node.title}
                  </p>
                </div>

                {hasChildren && (
                  <button
                    type="button"
                    className="node-expand-btn"
                    onClick={e => toggleExpand(node.id, e)}
                    style={{
                      minWidth: 26,
                      width: 26,
                      minHeight: 26,
                      height: 26,
                      padding: 0,
                      borderRadius: '50%',
                      background: isExpanded ? 'rgba(56, 189, 248, 0.2)' : 'rgba(255, 255, 255, 0.08)',
                      border: `1px solid ${isExpanded ? '#38bdf8' : 'rgba(255, 255, 255, 0.25)'}`,
                      color: isExpanded ? '#38bdf8' : '#cbd5e1',
                      fontSize: 12,
                      fontFamily: 'Outfit, sans-serif',
                      fontWeight: 'bold',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      flexShrink: 0,
                      transition: 'all 0.2s ease',
                    }}
                    title={isExpanded ? 'Collapse subtopics' : `Expand ${node.childCount || ''} subtopics`}
                  >
                    {isExpanded ? '−' : '+'}
                  </button>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* MODE 2: 2D Force Physics Canvas View */}
      {viewMode === 'force' && (
        <canvas
          ref={canvasRef}
          style={{
            display: 'block',
            width: '100%',
            height: '100%',
            position: 'absolute',
            inset: 0,
          }}
        />
      )}

      {/* MODE 3: Clean Scrollable Hierarchical Outline View (Zero Panning Struggle) */}
      {viewMode === 'outline' && (
        <div
          className="graph-ui-control"
          style={{
            position: 'absolute',
            inset: 0,
            padding: '64px 16px 68px',
            overflowY: 'auto',
            WebkitOverflowScrolling: 'touch',
            zIndex: 15,
          }}
        >
          <div style={{ maxWidth: 680, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
            {nodes
              .filter(n => {
                const q = searchQuery.trim().toLowerCase()
                if (!q) return true
                return (n.title || '').toLowerCase().includes(q) || (n.description || '').toLowerCase().includes(q)
              })
              .map(n => {
                const isSelected = selectedNode && selectedNode.id === n.id
                const isRoot = n.is_root || n.id === 'root'
                const parent = n.parent_id ? treeStructure.nodeMap.get(n.parent_id) : null
                return (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => onNodeSelect && onNodeSelect(n)}
                    style={{
                      width: '100%',
                      textAlign: 'left',
                      padding: '11px 14px',
                      marginLeft: isRoot ? 0 : n.parent_id === rootNode?.id ? 12 : 26,
                      maxWidth: 'calc(100% - 26px)',
                      borderRadius: 12,
                      background: isSelected
                        ? 'rgba(56, 189, 248, 0.16)'
                        : isRoot
                          ? 'rgba(99, 102, 241, 0.18)'
                          : 'rgba(15, 23, 42, 0.85)',
                      border: `1px solid ${isSelected ? '#38bdf8' : isRoot ? '#818cf8' : 'rgba(255,255,255,0.1)'}`,
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 4,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                      <span style={{ fontFamily: 'Outfit, sans-serif', fontWeight: isRoot ? 800 : 600, fontSize: 13.5, color: '#f8fafc' }}>
                        {isRoot ? '◆ ' : '↳ '}{n.title}
                      </span>
                      <span style={{ fontSize: 10, fontFamily: 'JetBrains Mono, monospace', color: '#38bdf8', textTransform: 'uppercase', flexShrink: 0 }}>
                        {n.type || 'concept'}
                      </span>
                    </div>
                    {parent && !isRoot && (
                      <span style={{ fontSize: 10.5, color: 'rgba(255,255,255,0.4)', fontFamily: 'Outfit, sans-serif' }}>
                        Under: {parent.title}
                      </span>
                    )}
                    {n.description && (
                      <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)', fontFamily: 'Inter, sans-serif', lineHeight: 1.45 }}>
                        {n.description}
                      </span>
                    )}
                  </button>
                )
              })}
          </div>
        </div>
      )}

      {/* Subtle pan/zoom hint */}
      <div
        className="graph-ui-control hidden sm:flex"
        style={{
          position: 'absolute',
          bottom: 14,
          left: 14,
          zIndex: 25,
          padding: '4px 10px',
          borderRadius: 8,
          background: 'rgba(15, 23, 42, 0.72)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          color: 'rgba(255, 255, 255, 0.45)',
          fontSize: 11,
          fontFamily: 'Outfit, sans-serif',
          pointerEvents: 'none',
        }}
      >
        Drag anywhere to move · Scroll or pinch to zoom
      </div>

      {/* Expand/Collapse + Zoom / Reset Controls */}
      <div
        className="graph-ui-control"
        style={{
          position: 'absolute',
          bottom: 12,
          right: 12,
          left: 12,
          zIndex: 25,
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'flex-end',
          alignItems: 'center',
          gap: 6,
          pointerEvents: 'none',
        }}
      >
        {viewMode === 'tree' && (
          <div style={{ display: 'flex', gap: 5, pointerEvents: 'auto' }}>
            <button
              type="button"
              onClick={expandAll}
              style={{
                padding: '0 10px',
                minHeight: 34,
                height: 34,
                borderRadius: 8,
                background: 'rgba(15, 23, 42, 0.9)',
                border: '1px solid rgba(255, 255, 255, 0.14)',
                color: '#cbd5e1',
                fontSize: 11,
                fontFamily: 'Outfit, sans-serif',
                fontWeight: 600,
                cursor: 'pointer',
                backdropFilter: 'blur(12px)',
              }}
            >
              Expand All
            </button>
            <button
              type="button"
              onClick={collapseToRoot}
              style={{
                padding: '0 10px',
                minHeight: 34,
                height: 34,
                borderRadius: 8,
                background: 'rgba(15, 23, 42, 0.9)',
                border: '1px solid rgba(255, 255, 255, 0.14)',
                color: '#cbd5e1',
                fontSize: 11,
                fontFamily: 'Outfit, sans-serif',
                fontWeight: 600,
                cursor: 'pointer',
                backdropFilter: 'blur(12px)',
              }}
            >
              Collapse
            </button>
          </div>
        )}

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            background: 'rgba(15, 23, 42, 0.9)',
            border: '1px solid rgba(255, 255, 255, 0.14)',
            borderRadius: 10,
            padding: '3px',
            backdropFilter: 'blur(12px)',
            pointerEvents: 'auto',
          }}
        >
          <button
            type="button"
            onClick={() => zoomBy(0.8)}
            aria-label="Zoom out"
            style={{
              minWidth: 32,
              width: 32,
              minHeight: 32,
              height: 32,
              borderRadius: 7,
              background: 'rgba(255, 255, 255, 0.05)',
              border: 'none',
              color: '#38bdf8',
              fontSize: 16,
              fontWeight: 'bold',
              cursor: 'pointer',
            }}
          >
            −
          </button>
          <button
            type="button"
            onClick={fitCamera}
            title="Reset zoom & center tree"
            style={{
              padding: '0 8px',
              minHeight: 32,
              height: 32,
              borderRadius: 7,
              background: 'transparent',
              border: 'none',
              color: '#e2e8f0',
              fontSize: 11,
              fontFamily: 'JetBrains Mono, monospace',
              fontWeight: 600,
              cursor: 'pointer',
              minWidth: 46,
            }}
          >
            {Math.round(camera.k * 100)}%
          </button>
          <button
            type="button"
            onClick={() => zoomBy(1.25)}
            aria-label="Zoom in"
            style={{
              minWidth: 32,
              width: 32,
              minHeight: 32,
              height: 32,
              borderRadius: 7,
              background: 'rgba(255, 255, 255, 0.05)',
              border: 'none',
              color: '#38bdf8',
              fontSize: 16,
              fontWeight: 'bold',
              cursor: 'pointer',
            }}
          >
            +
          </button>
          <button
            type="button"
            onClick={fitAllBounds}
            style={{
              padding: '0 10px',
              minHeight: 32,
              height: 32,
              borderRadius: 7,
              background: 'rgba(56, 189, 248, 0.14)',
              border: '1px solid rgba(56, 189, 248, 0.3)',
              color: '#7dd3fc',
              fontSize: 11,
              fontFamily: 'Outfit, sans-serif',
              fontWeight: 600,
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            ⊞ Fit All
          </button>
        </div>
      </div>
    </div>
  )
}
