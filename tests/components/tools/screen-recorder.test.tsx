import { fireEvent, render, screen, waitFor } from "@testing-library/react"

import { ScreenRecorder } from "@/components/tools/screen-recorder"

describe("ScreenRecorder", () => {
  test("toggles microphone, starts screen recording with getDisplayMedia, pauses, and stops", async () => {
    const stopTrack = vi.fn()
    const mockStream = {
      getAudioTracks: () => [],
      getVideoTracks: () => [{ stop: stopTrack }],
      getTracks: () => [{ stop: stopTrack }],
    }

    const startMock = vi.fn()
    const pauseMock = vi.fn()
    const resumeMock = vi.fn()
    const stopMock = vi.fn(function (this: {
      state: string
      ondataavailable?: (e: { data: Blob }) => void
      onstop?: () => void
    }) {
      this.state = "inactive"
      this.ondataavailable?.({
        data: new Blob(["video-chunk"], { type: "video/webm" }),
      })
      this.onstop?.()
    })

    class MockMediaRecorder {
      state = "recording"
      ondataavailable?: (e: { data: Blob }) => void
      onstop?: () => void
      start = () => {
        this.state = "recording"
        startMock()
      }
      pause = () => {
        this.state = "paused"
        pauseMock()
      }
      resume = () => {
        this.state = "recording"
        resumeMock()
      }
      stop = stopMock
    }

    vi.stubGlobal("MediaRecorder", MockMediaRecorder)
    Object.defineProperty(navigator, "mediaDevices", {
      configurable: true,
      value: {
        getDisplayMedia: vi.fn().mockResolvedValue(mockStream),
        getUserMedia: vi.fn().mockResolvedValue(mockStream),
      },
    })

    try {
      render(<ScreenRecorder />)

      fireEvent.click(screen.getByRole("button", { name: /Mic Off/i }))
      expect(
        screen.getByRole("button", { name: /Mic On/i })
      ).toBeInTheDocument()

      fireEvent.click(screen.getByRole("button", { name: /Start Recording/i }))

      await waitFor(() => {
        expect(startMock).toHaveBeenCalledTimes(1)
        expect(screen.getByText("Recording")).toBeInTheDocument()
      })

      fireEvent.click(screen.getByRole("button", { name: /Pause/i }))
      expect(pauseMock).toHaveBeenCalledTimes(1)
      expect(screen.getByText("Paused")).toBeInTheDocument()

      fireEvent.click(screen.getByRole("button", { name: /Stop/i }))

      await waitFor(() => {
        expect(stopMock).toHaveBeenCalledTimes(1)
        expect(
          screen.getByRole("button", { name: /Record New Video/i })
        ).toBeInTheDocument()
      })
    } finally {
      vi.unstubAllGlobals()
    }
  })
})
