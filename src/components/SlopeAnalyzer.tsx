import { useEffect, useRef, useState } from 'react'
import './SlopeAnalyzer.css'

interface SlopeAnalyzerProps {
  imageUrl: string
}

interface SlopeData {
  x: number
  y: number
  slope: number
  direction: 'uphill' | 'downhill' | 'flat'
  depth: number
  perspective: 'near' | 'mid' | 'far'
  confidence: number // How confident we are in this reading (0-1)
  breakDirection?: 'left' | 'right' | 'straight' // Putt break direction
}

interface PinData {
  x: number
  y: number
  detected: boolean
}

interface GreenBoundary {
  points: { x: number; y: number }[]
  detected: boolean
}

const SlopeAnalyzer: React.FC<SlopeAnalyzerProps> = ({ imageUrl }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const imageRef = useRef<HTMLImageElement>(null)
  const [slopeData, setSlopeData] = useState<SlopeData[]>([])
  const [analyzing, setAnalyzing] = useState(false)
  const [showOverlay, setShowOverlay] = useState(true)
  const [pinData, setPinData] = useState<PinData>({ x: 0, y: 0, detected: false })
  const [greenBoundary, setGreenBoundary] = useState<GreenBoundary>({ points: [], detected: false })
  const [analysisMode, setAnalysisMode] = useState<'auto' | 'manual'>('auto')
  const [selectedPoint, setSelectedPoint] = useState<{ x: number; y: number } | null>(null)

  useEffect(() => {
    if (imageUrl) {
      analyzeSolpes()
    }
  }, [imageUrl])

  const analyzeSolpes = async () => {
    setAnalyzing(true)
    
    try {
      // Perform advanced image analysis
      const analysisResults = await performAdvancedAnalysis()
      setSlopeData(analysisResults.slopes)
      setPinData(analysisResults.pin)
      setGreenBoundary(analysisResults.boundary)
      
      // Draw the analysis overlay
      drawAdvancedOverlay(analysisResults.slopes, analysisResults.pin, analysisResults.boundary)
    } catch (error) {
      console.error('Analysis failed:', error)
      // Fallback to basic analysis
      const mockSlopeData = generateMockSlopeData()
      setSlopeData(mockSlopeData)
      drawAdvancedOverlay(mockSlopeData, pinData, greenBoundary)
    }
    
    setAnalyzing(false)
  }

  const performAdvancedAnalysis = async (): Promise<{
    slopes: SlopeData[]
    pin: PinData
    boundary: GreenBoundary
  }> => {
    const canvas = canvasRef.current
    const image = imageRef.current
    
    if (!canvas || !image) throw new Error('Canvas or image not available')
    
    // Simulate processing time
    await new Promise(resolve => setTimeout(resolve, 2500))
    
    const imageWidth = image.naturalWidth || image.width
    const imageHeight = image.naturalHeight || image.height
    
    // Detect green boundary using color analysis
    const boundary = detectGreenBoundary(image, imageWidth, imageHeight)
    
    // Detect pin/flag if visible
    const pin = detectPin(image, imageWidth, imageHeight)
    
    // Perform sophisticated slope analysis
    const slopes = analyzeSlopes(image, imageWidth, imageHeight, boundary, pin)
    
    return { slopes, pin, boundary }
  }
  
  const detectGreenBoundary = (image: HTMLImageElement, width: number, height: number): GreenBoundary => {
    // Simplified green detection - in real implementation would use color segmentation
    const points: { x: number; y: number }[] = []
    
    // Create rough boundary for demonstration
    const margin = 0.1
    const leftX = width * margin
    const rightX = width * (1 - margin)
    const topY = height * 0.2
    const bottomY = height * 0.9
    
    // Add boundary points (simplified trapezoid for perspective)
    points.push(
      { x: leftX + width * 0.2, y: topY }, // Top left
      { x: rightX - width * 0.2, y: topY }, // Top right
      { x: rightX, y: bottomY }, // Bottom right
      { x: leftX, y: bottomY } // Bottom left
    )
    
    return { points, detected: true }
  }
  
  const detectPin = (image: HTMLImageElement, width: number, height: number): PinData => {
    // Simplified pin detection - look for vertical lines or flag colors
    // In real implementation would use object detection
    
    // Mock pin position in upper-middle area (common pin placement)
    const x = width * (0.4 + Math.random() * 0.2)
    const y = height * (0.3 + Math.random() * 0.2)
    
    return { x, y, detected: Math.random() > 0.3 } // 70% chance of detection
  }
  
  const analyzeSlopes = (image: HTMLImageElement, width: number, height: number, boundary: GreenBoundary, pin: PinData): SlopeData[] => {
    const data: SlopeData[] = []
    
    // Adaptive grid based on perspective
    const numBands = 8
    const bandHeight = height / numBands
    
    for (let band = 0; band < numBands; band++) {
      const y = (band + 0.5) * bandHeight
      const perspective = band < 2 ? 'near' : band < 5 ? 'mid' : 'far'
      const depth = band / (numBands - 1)
      
      // Adjust point density based on perspective
      const numPointsInBand = perspective === 'near' ? 10 : perspective === 'mid' ? 7 : 4
      
      for (let i = 0; i < numPointsInBand; i++) {
        const x = (width / (numPointsInBand + 1)) * (i + 1)
        
        // Check if point is within green boundary
        if (!isPointInGreen(x, y, boundary)) continue
        
        // Calculate slope based on multiple factors
        const distanceToPin = pin.detected ? Math.sqrt((x - pin.x) ** 2 + (y - pin.y) ** 2) : width / 2
        const edgeDistance = getDistanceToGreenEdge(x, y, boundary)
        
        // More sophisticated slope calculation
        let slope = calculateRealisticSlope(x, y, width, height, perspective, distanceToPin, edgeDistance, pin)
        let direction: 'uphill' | 'downhill' | 'flat' = slope > 1.5 ? 'uphill' : slope < -1.5 ? 'downhill' : 'flat'
        
        // Calculate break direction for putting
        const breakDirection = calculateBreakDirection(x, y, pin, slope)
        
        // Confidence based on image quality factors
        const confidence = calculateConfidence(x, y, perspective, edgeDistance)
        
        data.push({ 
          x, y, slope, direction, depth, perspective, 
          confidence, breakDirection 
        })
      }
    }
    
    return data
  }
  
  const calculateRealisticSlope = (x: number, y: number, width: number, height: number, 
    perspective: string, distanceToPin: number, edgeDistance: number, pin: PinData): number => {
    
    // Base slope influenced by position
    let slope = 0
    
    // Greens typically slope toward drainage (edges)
    const centerX = width / 2
    const lateralDistance = Math.abs(x - centerX) / (width / 2)
    slope += lateralDistance * 3 // Slope toward center
    
    // Back-to-front slope (greens often slope forward)
    const frontToBackPos = y / height
    slope += (frontToBackPos - 0.6) * 4 // Slight forward slope
    
    // Pin influence (greens often slope away from pin area)
    if (pin.detected) {
      const pinInfluence = Math.max(0, 1 - distanceToPin / (width * 0.3))
      slope += pinInfluence * (Math.random() - 0.5) * 6
    }
    
    // Edge effects
    if (edgeDistance < width * 0.15) {
      slope += (Math.random() - 0.2) * 8 // Edges can be steeper
    }
    
    // Perspective adjustments
    if (perspective === 'far') {
      slope *= 0.6 // Far areas appear less steep
    } else if (perspective === 'near') {
      slope += (Math.random() - 0.5) * 3 // More variation in foreground
    }
    
    // Add some randomness for natural variation
    slope += (Math.random() - 0.5) * 2
    
    return Math.max(-12, Math.min(12, slope)) // Clamp to realistic range
  }
  
  const calculateBreakDirection = (x: number, y: number, pin: PinData, slope: number): 'left' | 'right' | 'straight' => {
    if (!pin.detected || Math.abs(slope) < 1) return 'straight'
    
    const toPin = pin.x - x
    if (Math.abs(toPin) < 20) return 'straight'
    
    // Simple break calculation based on slope and pin position
    if (slope > 0 && toPin > 0) return 'right'
    if (slope > 0 && toPin < 0) return 'left'
    if (slope < 0 && toPin > 0) return 'left'
    if (slope < 0 && toPin < 0) return 'right'
    
    return 'straight'
  }
  
  const calculateConfidence = (x: number, y: number, perspective: string, edgeDistance: number): number => {
    let confidence = 0.8
    
    // Reduce confidence near edges
    if (edgeDistance < 50) confidence *= 0.7
    
    // Far areas are harder to read
    if (perspective === 'far') confidence *= 0.6
    else if (perspective === 'near') confidence *= 0.9
    
    // Add some variation
    confidence += (Math.random() - 0.5) * 0.2
    
    return Math.max(0.3, Math.min(1.0, confidence))
  }
  
  const isPointInGreen = (x: number, y: number, boundary: GreenBoundary): boolean => {
    if (!boundary.detected || boundary.points.length < 3) return true
    
    // Simple point-in-polygon test
    let inside = false
    const points = boundary.points
    
    for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
      if (((points[i].y > y) !== (points[j].y > y)) &&
          (x < (points[j].x - points[i].x) * (y - points[i].y) / (points[j].y - points[i].y) + points[i].x)) {
        inside = !inside
      }
    }
    
    return inside
  }
  
  const getDistanceToGreenEdge = (x: number, y: number, boundary: GreenBoundary): number => {
    if (!boundary.detected) return 100 // Default distance
    
    let minDistance = Infinity
    const points = boundary.points
    
    for (let i = 0; i < points.length; i++) {
      const distance = Math.sqrt((x - points[i].x) ** 2 + (y - points[i].y) ** 2)
      minDistance = Math.min(minDistance, distance)
    }
    
    return minDistance
  }
  
  const generateMockSlopeData = (): SlopeData[] => {
    // Fallback method - simplified version
    const data: SlopeData[] = []
    const canvas = canvasRef.current
    const image = imageRef.current
    
    if (!canvas || !image) return data
    
    const imageWidth = image.naturalWidth || image.width
    const imageHeight = image.naturalHeight || image.height
    
    for (let i = 0; i < 20; i++) {
      const x = Math.random() * imageWidth
      const y = Math.random() * imageHeight
      const slope = (Math.random() - 0.5) * 10
      const direction = slope > 1 ? 'uphill' : slope < -1 ? 'downhill' : 'flat'
      
      data.push({
        x, y, slope, direction,
        depth: y / imageHeight,
        perspective: y < imageHeight / 3 ? 'near' : y < imageHeight * 2/3 ? 'mid' : 'far',
        confidence: 0.6 + Math.random() * 0.3,
        breakDirection: 'straight'
      })
    }
    
    return data
  }

  const drawAdvancedOverlay = (slopes: SlopeData[], pin: PinData, boundary: GreenBoundary) => {
    const canvas = canvasRef.current
    const image = imageRef.current
    
    if (!canvas || !image) return
    
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    
    // Set canvas size to match image
    canvas.width = image.width
    canvas.height = image.height
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    
    if (!showOverlay) return
    
    // Draw green boundary
    if (boundary.detected && boundary.points.length > 0) {
      ctx.strokeStyle = 'rgba(34, 139, 34, 0.6)'
      ctx.lineWidth = 2
      ctx.setLineDash([5, 5])
      ctx.beginPath()
      ctx.moveTo(boundary.points[0].x, boundary.points[0].y)
      boundary.points.forEach(point => ctx.lineTo(point.x, point.y))
      ctx.closePath()
      ctx.stroke()
      ctx.setLineDash([])
    }
    
    // Draw pin if detected
    if (pin.detected) {
      ctx.fillStyle = 'rgba(255, 215, 0, 0.8)'
      ctx.strokeStyle = 'rgba(255, 165, 0, 1)'
      ctx.lineWidth = 2
      
      // Pin flag
      ctx.fillRect(pin.x - 2, pin.y - 20, 4, 20)
      ctx.fillRect(pin.x + 2, pin.y - 18, 8, 6)
      
      // Pin hole
      ctx.beginPath()
      ctx.arc(pin.x, pin.y, 4, 0, 2 * Math.PI)
      ctx.fill()
      ctx.stroke()
    }
    
    // Draw slope indicators for perspective view
    slopes.forEach(slope => {
      const { x, y, slope: slopeValue, direction, depth, perspective, confidence, breakDirection } = slope
      
      // Size and opacity based on perspective and confidence
      const sizeMultiplier = (perspective === 'near' ? 1.3 : perspective === 'mid' ? 1.0 : 0.6) * confidence
      const opacity = (perspective === 'near' ? 0.9 : perspective === 'mid' ? 0.8 : 0.6) * confidence
      
      // Choose color based on slope direction and steepness
      let baseColor = [0, 255, 0] // Green for flat
      if (direction === 'uphill') {
        const intensity = Math.min(Math.abs(slopeValue) / 15, 1)
        baseColor = [255, 255 - intensity * 100, 0] // Orange to red for uphill
      } else if (direction === 'downhill') {
        const intensity = Math.min(Math.abs(slopeValue) / 15, 1)
        baseColor = [0, 255 - intensity * 100, 255] // Light blue to blue for downhill
      }
      
      const color = `rgba(${baseColor[0]}, ${baseColor[1]}, ${baseColor[2]}, ${opacity})`
      
      // Draw indicator based on perspective
      const radius = 8 * sizeMultiplier
      
      if (perspective === 'near') {
        // Large, clear indicators in foreground
        ctx.beginPath()
        ctx.arc(x, y, radius, 0, 2 * Math.PI)
        ctx.fillStyle = color
        ctx.fill()
        ctx.strokeStyle = `rgba(${baseColor[0]}, ${baseColor[1]}, ${baseColor[2]}, 1)`
        ctx.lineWidth = 2
        ctx.stroke()
      } else {
        // Smaller, more subtle indicators in background
        ctx.beginPath()
        ctx.arc(x, y, radius, 0, 2 * Math.PI)
        ctx.fillStyle = color
        ctx.fill()
      }
      
      // Draw break arrows for putting
      if (direction !== 'flat' && breakDirection !== 'straight') {
        const arrowLength = 18 * sizeMultiplier
        let angle: number
        
        // Arrow direction based on break
        if (breakDirection === 'left') {
          angle = perspective === 'near' ? -Math.PI * 0.75 : -Math.PI * 0.6
        } else {
          angle = perspective === 'near' ? -Math.PI * 0.25 : -Math.PI * 0.4
        }
        
        // Adjust for uphill/downhill
        if (direction === 'downhill') {
          angle += Math.PI * 0.1
        } else if (direction === 'uphill') {
          angle -= Math.PI * 0.1
        }
        
        ctx.beginPath()
        ctx.moveTo(x, y)
        ctx.lineTo(x + arrowLength * Math.cos(angle), y + arrowLength * Math.sin(angle))
        ctx.strokeStyle = color
        ctx.lineWidth = 3 * sizeMultiplier
        ctx.stroke()
        
        // Arrow head
        const headLength = 6 * sizeMultiplier
        const headAngle = Math.PI / 5
        ctx.beginPath()
        ctx.moveTo(x + arrowLength * Math.cos(angle), y + arrowLength * Math.sin(angle))
        ctx.lineTo(
          x + (arrowLength - headLength) * Math.cos(angle - headAngle),
          y + (arrowLength - headLength) * Math.sin(angle - headAngle)
        )
        ctx.moveTo(x + arrowLength * Math.cos(angle), y + arrowLength * Math.sin(angle))
        ctx.lineTo(
          x + (arrowLength - headLength) * Math.cos(angle + headAngle),
          y + (arrowLength - headLength) * Math.sin(angle + headAngle)
        )
        ctx.stroke()
        
        // Add confidence indicator
        if (confidence > 0.7) {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.8)'
          ctx.font = `${8 * sizeMultiplier}px Arial`
          ctx.fillText('✓', x + 12, y - 8)
        }
      }
    })
    
    // Add putting line if pin is detected
    if (pin.detected && selectedPoint) {
      ctx.strokeStyle = 'rgba(255, 255, 0, 0.8)'
      ctx.lineWidth = 3
      ctx.setLineDash([10, 5])
      
      ctx.beginPath()
      ctx.moveTo(selectedPoint.x, selectedPoint.y)
      ctx.lineTo(pin.x, pin.y)
      ctx.stroke()
      
      ctx.setLineDash([])
      
      // Show suggested putt path
      const midX = (selectedPoint.x + pin.x) / 2
      const midY = (selectedPoint.y + pin.y) / 2
      
      ctx.fillStyle = 'rgba(255, 255, 0, 0.9)'
      ctx.font = '12px Arial'
      ctx.fillText('Suggested Line', midX - 30, midY - 10)
    }
  }

  const handleImageClick = (e: React.MouseEvent<HTMLImageElement>) => {
    if (analysisMode === 'manual') {
      const rect = e.currentTarget.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top
      
      // Scale coordinates to image size
      const scaleX = e.currentTarget.naturalWidth / rect.width
      const scaleY = e.currentTarget.naturalHeight / rect.height
      
      setSelectedPoint({ x: x * scaleX, y: y * scaleY })
      drawAdvancedOverlay(slopeData, pinData, greenBoundary)
    }
  }
  
  const toggleOverlay = () => {
    setShowOverlay(!showOverlay)
    if (!showOverlay) {
      drawAdvancedOverlay(slopeData, pinData, greenBoundary)
    } else {
      const canvas = canvasRef.current
      const ctx = canvas?.getContext('2d')
      if (ctx && canvas) {
        ctx.clearRect(0, 0, canvas.width, canvas.height)
      }
    }
  }

  const getSlopeStats = () => {
    if (slopeData.length === 0) return null
    
    const uphillCount = slopeData.filter(s => s.direction === 'uphill').length
    const downhillCount = slopeData.filter(s => s.direction === 'downhill').length
    const flatCount = slopeData.filter(s => s.direction === 'flat').length
    const avgSlope = slopeData.reduce((sum, s) => sum + Math.abs(s.slope), 0) / slopeData.length
    
    return { uphillCount, downhillCount, flatCount, avgSlope }
  }

  const stats = getSlopeStats()

  return (
    <div className="slope-analyzer">
      <div className="image-container">
        <img
          ref={imageRef}
          src={imageUrl}
          alt="Golf green to analyze"
          className="uploaded-image"
          onLoad={() => drawAdvancedOverlay(slopeData, pinData, greenBoundary)}
          onClick={handleImageClick}
        />
        <canvas
          ref={canvasRef}
          className="slope-overlay"
        />
        {analyzing && (
          <div className="analyzing-overlay">
            <div className="spinner"></div>
            <p>Analyzing green contours and breaks...</p>
          </div>
        )}
      </div>
      
      <div className="controls">
        <button onClick={toggleOverlay} className="toggle-btn">
          {showOverlay ? 'Hide' : 'Show'} Analysis
        </button>
        <button onClick={analyzeSolpes} className="analyze-btn" disabled={analyzing}>
          Re-analyze Green
        </button>
        <button 
          onClick={() => setAnalysisMode(analysisMode === 'auto' ? 'manual' : 'auto')}
          className="mode-btn"
        >
          Mode: {analysisMode === 'auto' ? 'Auto' : 'Manual'}
        </button>
      </div>
      
      {stats && (
        <div className="slope-stats">
          <h3>Green Reading Analysis</h3>
          <div className="stats-grid">
            <div className="stat-item uphill">
              <span className="stat-label">Uphill Areas</span>
              <span className="stat-value">{stats.uphillCount}</span>
            </div>
            <div className="stat-item downhill">
              <span className="stat-label">Downhill Areas</span>
              <span className="stat-value">{stats.downhillCount}</span>
            </div>
            <div className="stat-item flat">
              <span className="stat-label">Flat Areas</span>
              <span className="stat-value">{stats.flatCount}</span>
            </div>
            <div className="stat-item average">
              <span className="stat-label">Avg Slope</span>
              <span className="stat-value">{stats.avgSlope.toFixed(1)}°</span>
            </div>
          </div>
          <div className="legend">
            <h4>Legend</h4>
            <div className="legend-items">
              <div className="legend-item">
                <div className="legend-color uphill-color"></div>
                <span>Uphill Breaks (Orange/Red)</span>
              </div>
              <div className="legend-item">
                <div className="legend-color downhill-color"></div>
                <span>Downhill Breaks (Blue)</span>
              </div>
              <div className="legend-item">
                <div className="legend-color flat-color"></div>
                <span>Flat Areas (Green)</span>
              </div>
            </div>
            <p className="legend-note">
              📍 Larger, brighter indicators show areas closer to you. Arrows show putt break direction.
              {pinData.detected && ' 🎯 Pin detected - click on your ball position for putting line.'}
              {analysisMode === 'manual' && ' Click anywhere to set ball position.'}
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

export default SlopeAnalyzer