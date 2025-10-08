"use client"

import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

type Character = {
  x: number
  y: number
  width: number
  height: number
  color: string
  type: "boy" | "girl"
}

type Heart = {
  x: number
  y: number
  width: number
  height: number
  collected: boolean
}

type Star = {
  x: number
  y: number
  size: number
  speed: number
}

type StoryScene = {
  text: string
  duration: number
}

const STORY_SCENES: StoryScene[] = [
  { text: "Bir zamanlar, iki kalp birbirini buldu...", duration: 3000 },
  { text: "Birlikte bir yolculuğa çıktılar...", duration: 3000 },
  { text: "Her adımda sevgileri daha da güçlendi...", duration: 3000 },
  { text: "Engelleri birlikte aştılar...", duration: 3000 },
  { text: "Ve sonsuza kadar mutlu yaşadılar... ❤️", duration: 4000 },
]

export default function PixelGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [gameStarted, setGameStarted] = useState(false)
  const [gameComplete, setGameComplete] = useState(false)
  const [hearts, setHearts] = useState(0)
  const [currentScene, setCurrentScene] = useState(0)
  const [showStory, setShowStory] = useState(false)
  const [storyText, setStoryText] = useState("")

  const gameStateRef = useRef({
    boy: { x: 0, y: 0, width: 20, height: 24, color: "#60a5fa", type: "boy" as const },
    girl: { x: 0, y: 0, width: 20, height: 24, color: "#f472b6", type: "girl" as const },
    hearts: [] as Heart[],
    stars: [] as Star[],
    keys: {} as Record<string, boolean>,
    touchStart: { x: 0, y: 0 },
    touchCurrent: { x: 0, y: 0 },
    isTouching: false,
    lastHeartSpawn: 0,
    animationId: 0,
    sceneProgress: 0,
  })

  useEffect(() => {
    console.log("[v0] Component mounted, setting up canvas")
    const canvas = canvasRef.current
    if (!canvas) {
      console.log("[v0] Canvas ref not found")
      return
    }

    const ctx = canvas.getContext("2d")
    if (!ctx) {
      console.log("[v0] Could not get 2d context")
      return
    }

    console.log("[v0] Canvas context obtained successfully")

    // Set canvas size
    const updateCanvasSize = () => {
      const size = Math.min(window.innerWidth - 32, 600)
      canvas.width = size
      canvas.height = size
      gameStateRef.current.boy.x = size / 2 - 50
      gameStateRef.current.boy.y = size / 2
      gameStateRef.current.girl.x = size / 2 + 30
      gameStateRef.current.girl.y = size / 2
      console.log("[v0] Canvas size updated:", size)
    }
    updateCanvasSize()
    window.addEventListener("resize", updateCanvasSize)

    // Initialize stars
    for (let i = 0; i < 30; i++) {
      gameStateRef.current.stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 2 + 1,
        speed: Math.random() * 0.5 + 0.2,
      })
    }
    console.log("[v0] Stars initialized:", gameStateRef.current.stars.length)

    // Keyboard controls
    const handleKeyDown = (e: KeyboardEvent) => {
      gameStateRef.current.keys[e.key] = true
    }

    const handleKeyUp = (e: KeyboardEvent) => {
      gameStateRef.current.keys[e.key] = false
    }

    // Touch controls for mobile
    const handleTouchStart = (e: TouchEvent) => {
      e.preventDefault()
      const rect = canvas.getBoundingClientRect()
      const touch = e.touches[0]
      gameStateRef.current.touchStart = {
        x: touch.clientX - rect.left,
        y: touch.clientY - rect.top,
      }
      gameStateRef.current.touchCurrent = gameStateRef.current.touchStart
      gameStateRef.current.isTouching = true
    }

    const handleTouchMove = (e: TouchEvent) => {
      e.preventDefault()
      if (!gameStateRef.current.isTouching) return
      const rect = canvas.getBoundingClientRect()
      const touch = e.touches[0]
      gameStateRef.current.touchCurrent = {
        x: touch.clientX - rect.left,
        y: touch.clientY - rect.top,
      }
    }

    const handleTouchEnd = (e: TouchEvent) => {
      e.preventDefault()
      gameStateRef.current.isTouching = false
    }

    window.addEventListener("keydown", handleKeyDown)
    window.addEventListener("keyup", handleKeyUp)
    canvas.addEventListener("touchstart", handleTouchStart, { passive: false })
    canvas.addEventListener("touchmove", handleTouchMove, { passive: false })
    canvas.addEventListener("touchend", handleTouchEnd, { passive: false })

    return () => {
      window.removeEventListener("resize", updateCanvasSize)
      window.removeEventListener("keydown", handleKeyDown)
      window.removeEventListener("keyup", handleKeyUp)
      canvas.removeEventListener("touchstart", handleTouchStart)
      canvas.removeEventListener("touchmove", handleTouchMove)
      canvas.removeEventListener("touchend", handleTouchEnd)
      if (gameStateRef.current.animationId) {
        cancelAnimationFrame(gameStateRef.current.animationId)
      }
      console.log("[v0] Component cleanup")
    }
  }, [])

  const drawCharacter = (ctx: CanvasRenderingContext2D, char: Character) => {
    // Body
    ctx.fillStyle = char.color
    ctx.fillRect(char.x + 4, char.y + 8, 12, 12)

    // Head
    ctx.fillStyle = "#fbbf24"
    ctx.fillRect(char.x + 6, char.y, 8, 8)

    // Eyes
    ctx.fillStyle = "#000000"
    ctx.fillRect(char.x + 7, char.y + 2, 2, 2)
    ctx.fillRect(char.x + 11, char.y + 2, 2, 2)

    // Smile
    ctx.fillRect(char.x + 8, char.y + 5, 4, 1)

    // Legs
    ctx.fillStyle = char.color
    ctx.fillRect(char.x + 6, char.y + 20, 3, 4)
    ctx.fillRect(char.x + 11, char.y + 20, 3, 4)

    // Arms
    ctx.fillRect(char.x + 2, char.y + 10, 3, 6)
    ctx.fillRect(char.x + 15, char.y + 10, 3, 6)

    // Special feature for girl (bow)
    if (char.type === "girl") {
      ctx.fillStyle = "#ec4899"
      ctx.fillRect(char.x + 4, char.y - 2, 3, 3)
      ctx.fillRect(char.x + 13, char.y - 2, 3, 3)
    }
  }

  const drawHeart = (ctx: CanvasRenderingContext2D, x: number, y: number, size: number) => {
    ctx.fillStyle = "#f43f5e"
    // Simple pixel heart shape
    ctx.fillRect(x + size, y, size * 2, size)
    ctx.fillRect(x + size * 4, y, size * 2, size)
    ctx.fillRect(x, y + size, size * 7, size * 4)
    ctx.fillRect(x + size, y + size * 5, size * 5, size)
    ctx.fillRect(x + size * 2, y + size * 6, size * 3, size)
    ctx.fillRect(x + size * 3, y + size * 7, size, size)
  }

  const spawnHeart = () => {
    const canvas = canvasRef.current
    if (!canvas) return

    gameStateRef.current.hearts.push({
      x: Math.random() * (canvas.width - 40) + 20,
      y: Math.random() * (canvas.height - 40) + 20,
      width: 28,
      height: 32,
      collected: false,
    })
  }

  const checkHeartCollection = (char: Character, heart: Heart) => {
    return (
      char.x < heart.x + heart.width &&
      char.x + char.width > heart.x &&
      char.y < heart.y + heart.height &&
      char.y + char.height > heart.y
    )
  }

  const showStoryScene = (sceneIndex: number) => {
    if (sceneIndex >= STORY_SCENES.length) {
      setGameComplete(true)
      return
    }

    setShowStory(true)
    setStoryText(STORY_SCENES[sceneIndex].text)

    setTimeout(() => {
      setShowStory(false)
      setCurrentScene(sceneIndex + 1)
    }, STORY_SCENES[sceneIndex].duration)
  }

  const gameLoop = () => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) {
      console.log("[v0] Game loop: canvas or context not available")
      return
    }

    if (!gameStarted) {
      console.log("[v0] Game loop: game not started")
      return
    }

    if (gameComplete) {
      console.log("[v0] Game loop: game complete")
      return
    }

    const state = gameStateRef.current

    // Clear canvas with gradient background
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height)
    gradient.addColorStop(0, "#1e1b2e")
    gradient.addColorStop(1, "#3b2f4a")
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    // Draw animated stars
    state.stars.forEach((star) => {
      star.y += star.speed
      if (star.y > canvas.height) {
        star.y = 0
        star.x = Math.random() * canvas.width
      }

      ctx.fillStyle = `rgba(255, 255, 255, ${Math.random() * 0.5 + 0.5})`
      ctx.fillRect(star.x, star.y, star.size, star.size)
    })

    // Move characters together
    const speed = 3
    let dx = 0
    let dy = 0

    // Keyboard controls
    if (state.keys["ArrowLeft"] || state.keys["a"]) dx = -speed
    if (state.keys["ArrowRight"] || state.keys["d"]) dx = speed
    if (state.keys["ArrowUp"] || state.keys["w"]) dy = -speed
    if (state.keys["ArrowDown"] || state.keys["s"]) dy = speed

    // Touch controls
    if (state.isTouching) {
      const deltaX = state.touchCurrent.x - state.touchStart.x
      const deltaY = state.touchCurrent.y - state.touchStart.y
      const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY)

      if (distance > 10) {
        dx = (deltaX / distance) * speed
        dy = (deltaY / distance) * speed
      }
    }

    // Update both characters together
    if (dx !== 0 || dy !== 0) {
      state.boy.x = Math.max(0, Math.min(canvas.width - state.boy.width, state.boy.x + dx))
      state.boy.y = Math.max(0, Math.min(canvas.height - state.boy.height, state.boy.y + dy))
      state.girl.x = Math.max(0, Math.min(canvas.width - state.girl.width, state.girl.x + dx))
      state.girl.y = Math.max(0, Math.min(canvas.height - state.girl.height, state.girl.y + dy))
    }

    // Draw characters
    drawCharacter(ctx, state.boy)
    drawCharacter(ctx, state.girl)

    // Spawn hearts
    const now = Date.now()
    if (now - state.lastHeartSpawn > 2000 && state.hearts.length < 5) {
      spawnHeart()
      state.lastHeartSpawn = now
    }

    // Draw and check hearts
    state.hearts = state.hearts.filter((heart) => {
      if (heart.collected) return false

      // Check collection by either character
      if (checkHeartCollection(state.boy, heart) || checkHeartCollection(state.girl, heart)) {
        heart.collected = true
        setHearts((h) => {
          const newHearts = h + 1
          // Show story scenes at milestones
          if (newHearts === 5 || newHearts === 10 || newHearts === 15 || newHearts === 20 || newHearts === 25) {
            const sceneIndex = Math.floor(newHearts / 5) - 1
            if (sceneIndex < STORY_SCENES.length) {
              showStoryScene(sceneIndex)
            }
          }
          return newHearts
        })
        return false
      }

      // Draw heart with pulse animation
      const pulse = Math.sin(Date.now() * 0.005) * 2
      drawHeart(ctx, heart.x - pulse / 2, heart.y - pulse / 2, 4)

      return true
    })

    // Draw connection line between characters
    ctx.strokeStyle = "#f472b6"
    ctx.lineWidth = 2
    ctx.setLineDash([5, 5])
    ctx.beginPath()
    ctx.moveTo(state.boy.x + state.boy.width / 2, state.boy.y + state.boy.height / 2)
    ctx.lineTo(state.girl.x + state.girl.width / 2, state.girl.y + state.girl.height / 2)
    ctx.stroke()
    ctx.setLineDash([])

    state.animationId = requestAnimationFrame(gameLoop)
  }

  const startGame = () => {
    console.log("[v0] Starting game...")
    setGameStarted(true)
    setGameComplete(false)
    setHearts(0)
    setCurrentScene(0)
    gameStateRef.current.hearts = []
    gameStateRef.current.lastHeartSpawn = Date.now()
    console.log("[v0] Game state reset, starting game loop")
    gameLoop()
  }

  return (
    <div className="flex flex-col items-center gap-6 max-w-2xl mx-auto">
      <div className="text-center space-y-2">
        <h1 className="text-4xl md:text-5xl font-bold font-mono text-primary text-balance">Bizim Hikayemiz ❤️</h1>
        <p className="text-muted-foreground font-mono text-sm md:text-base">Sonsuz Bir Aşk Yolculuğu</p>
      </div>

      <Card className="p-4 md:p-6 bg-card border-2 border-border w-full">
        <div className="flex items-center justify-center gap-2 mb-4 font-mono text-sm md:text-base">
          <span className="text-2xl">❤️</span>
          <span className="text-foreground font-bold">{hearts}</span>
          <span className="text-muted-foreground">Kalp Toplandı</span>
        </div>

        <div className="relative">
          <canvas
            ref={canvasRef}
            className="border-4 border-primary rounded-lg bg-[#1e1b2e] w-full touch-none"
            style={{ imageRendering: "pixelated" }}
          />

          {!gameStarted && (
            <div className="absolute inset-0 flex items-center justify-center bg-background/95 rounded-lg">
              <div className="text-center space-y-4 p-4">
                <div className="space-y-2">
                  <p className="font-mono text-xs md:text-sm text-muted-foreground">
                    💻 WASD veya Ok Tuşları - Hareket
                  </p>
                  <p className="font-mono text-xs md:text-sm text-muted-foreground">📱 Dokunarak Sürükle - Hareket</p>
                  <p className="font-mono text-sm text-accent mt-4">
                    Birlikte kalpleri toplayın ve hikayenizi keşfedin!
                  </p>
                </div>
                <Button onClick={startGame} size="lg" className="font-mono">
                  BAŞLAT ❤️
                </Button>
              </div>
            </div>
          )}

          {showStory && (
            <div className="absolute inset-0 flex items-center justify-center bg-background/95 rounded-lg">
              <div className="text-center space-y-4 p-6">
                <p className="font-mono text-lg md:text-xl text-primary text-balance animate-fade-in">{storyText}</p>
              </div>
            </div>
          )}

          {gameComplete && (
            <div className="absolute inset-0 flex items-center justify-center bg-background/95 rounded-lg">
              <div className="text-center space-y-4 p-6">
                <h2 className="text-2xl md:text-3xl font-bold font-mono text-primary">Hikaye Tamamlandı! ❤️</h2>
                <p className="font-mono text-base md:text-lg text-foreground">
                  Toplam: <span className="text-accent font-bold">{hearts}</span> Kalp
                </p>
                <p className="font-mono text-sm text-muted-foreground text-balance">
                  Sevgimiz sonsuza kadar sürecek...
                </p>
                <Button onClick={startGame} size="lg" className="font-mono">
                  YENİDEN BAŞLA
                </Button>
              </div>
            </div>
          )}
        </div>

        <div className="mt-4 text-center">
          <p className="text-xs text-muted-foreground font-mono text-balance">
            İki kalp, bir yolculuk. Birlikte her şey daha güzel... 💕
          </p>
        </div>
      </Card>
    </div>
  )
}
