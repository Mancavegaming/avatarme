import { useEffect, useRef, useState, useCallback } from 'react'

interface UseWebcamReturn {
  videoRef: React.RefObject<HTMLVideoElement | null>
  devices: MediaDeviceInfo[]
  selectedDeviceId: string
  setSelectedDeviceId: (id: string) => void
  isActive: boolean
  start: () => Promise<void>
  stop: () => void
  error: string | null
}

export function useWebcam(): UseWebcamReturn {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([])
  const [selectedDeviceId, setSelectedDeviceId] = useState('')
  const [isActive, setIsActive] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Enumerate cameras lazily (only after a stream has been started)
  const enumerateDevices = useCallback(async () => {
    try {
      const allDevices = await navigator.mediaDevices.enumerateDevices()
      const cameras = allDevices.filter((d) => d.kind === 'videoinput')
      setDevices(cameras)
      if (cameras.length > 0 && !selectedDeviceId) {
        setSelectedDeviceId(cameras[0].deviceId)
      }
    } catch {
      // ignore — devices will populate after first start()
    }
  }, [selectedDeviceId])

  const start = useCallback(async () => {
    setError(null)
    try {
      const constraints: MediaStreamConstraints = {
        video: {
          deviceId: selectedDeviceId ? { exact: selectedDeviceId } : undefined,
          width: { ideal: 640 },
          height: { ideal: 480 },
          frameRate: { ideal: 30 }
        }
      }
      const stream = await navigator.mediaDevices.getUserMedia(constraints)
      streamRef.current = stream

      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
      }
      setIsActive(true)

      // Now that we have permission, enumerate to get device labels
      enumerateDevices()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start camera')
    }
  }, [selectedDeviceId, enumerateDevices])

  const stop = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop())
      streamRef.current = null
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
    setIsActive(false)
  }, [])

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop())
      }
    }
  }, [])

  return { videoRef, devices, selectedDeviceId, setSelectedDeviceId, isActive, start, stop, error }
}
