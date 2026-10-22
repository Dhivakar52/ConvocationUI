import { useEffect, useRef, useState } from 'react'
import { Camera, CameraOff, RefreshCw } from 'lucide-react'

interface QRScannerCameraProps {
  onDetected: (value: string) => void
}

type BarcodeResult = { rawValue?: string }
type BarcodeDetectorInstance = {
  detect: (source: HTMLVideoElement) => Promise<BarcodeResult[]>
}
type BarcodeDetectorConstructor = new (options?: { formats?: string[] }) => BarcodeDetectorInstance

export function QRScannerCamera({ onDetected }: QRScannerCameraProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const onDetectedRef = useRef(onDetected)
  const lastDetectedRef = useRef('')
  const [restartKey, setRestartKey] = useState(0)
  const [cameraState, setCameraState] = useState<'requesting' | 'active' | 'error'>('requesting')
  const [message, setMessage] = useState('Requesting camera access…')

  useEffect(() => {
    onDetectedRef.current = onDetected
  }, [onDetected])

  useEffect(() => {
    let stream: MediaStream | null = null
    let animationFrame = 0
    let cancelled = false
    const videoElement = videoRef.current

    const startCamera = async () => {
      setCameraState('requesting')
      setMessage('Requesting camera access…')

      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraState('error')
        setMessage('Camera access is not supported in this browser.')
        return
      }

      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
          audio: false,
        })

        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop())
          return
        }

        const video = videoElement
        if (!video) return

        video.srcObject = stream
        await video.play()
        setCameraState('active')

        const BarcodeDetector = (
          window as unknown as { BarcodeDetector?: BarcodeDetectorConstructor }
        ).BarcodeDetector

        if (!BarcodeDetector) {
          setMessage('Camera active. Automatic QR detection is unavailable; enter the code below.')
          return
        }

        setMessage('Align the QR code inside the frame')
        const detector = new BarcodeDetector({ formats: ['qr_code'] })

        const scanFrame = async () => {
          if (cancelled) return

          if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
            try {
              const results = await detector.detect(video)
              const value = results[0]?.rawValue?.trim()

              if (value && value !== lastDetectedRef.current) {
                lastDetectedRef.current = value
                setMessage('QR code detected')
                onDetectedRef.current(value)
                window.setTimeout(() => {
                  lastDetectedRef.current = ''
                  if (!cancelled) setMessage('Align the QR code inside the frame')
                }, 1500)
              }
            } catch {
              // A transient frame decode error should not stop the camera loop.
            }
          }

          animationFrame = window.requestAnimationFrame(scanFrame)
        }

        animationFrame = window.requestAnimationFrame(scanFrame)
      } catch (error) {
        setCameraState('error')
        setMessage(
          error instanceof DOMException && error.name === 'NotAllowedError'
            ? 'Camera permission was denied. Allow access and try again.'
            : 'Unable to open the camera. Check that it is not in use elsewhere.',
        )
      }
    }

    void startCamera()

    return () => {
      cancelled = true
      window.cancelAnimationFrame(animationFrame)
      stream?.getTracks().forEach((track) => track.stop())
      if (videoElement) videoElement.srcObject = null
    }
  }, [restartKey])

  return (
    <section className="qr-camera" aria-label="QR code camera scanner">
      <div className="qr-camera-viewport">
        <video ref={videoRef} autoPlay muted playsInline />
        {cameraState !== 'active' && (
          <div className="qr-camera-placeholder">
            {cameraState === 'error' ? <CameraOff size={34} /> : <Camera size={34} />}
          </div>
        )}
        <div className="qr-scan-frame" aria-hidden="true">
          <i className="qr-corner qr-corner-top-left" />
          <i className="qr-corner qr-corner-top-right" />
          <i className="qr-corner qr-corner-bottom-left" />
          <i className="qr-corner qr-corner-bottom-right" />
          {cameraState === 'active' && <span className="qr-scan-line" />}
        </div>
      </div>
      <div className="qr-camera-status">
        <span className={cameraState === 'active' ? 'is-active' : ''} />
        <p>{message}</p>
        {cameraState === 'error' && (
          <button type="button" onClick={() => setRestartKey((value) => value + 1)}>
            <RefreshCw size={13} /> Try again
          </button>
        )}
      </div>
    </section>
  )
}

export default QRScannerCamera
