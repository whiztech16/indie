import { useEffect, useRef, useState } from "react";

// Keep native streaming unless the player fails or immediately skips the whole clip.
export function SavedVideo({ src, className }: { src: string; className: string }) {
  const player = useRef<HTMLVideoElement>(null);
  const started = useRef<number | null>(null);
  const played = useRef(false);
  const replay = useRef<(() => Promise<void>) | null>(null);
  const [fallback, setFallback] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!fallback) return;
    const controller = new AbortController();
    let localUrl: string | undefined;
    async function retry() {
      const response = await fetch(src, { signal: controller.signal });
      if (!response.ok) throw new Error("Video unavailable");
      const blob = await response.blob();
      if (controller.signal.aborted || !player.current) return;
      const load = async () => {
        const video = player.current;
        if (!video || controller.signal.aborted) return;
        if (localUrl) URL.revokeObjectURL(localUrl);
        localUrl = URL.createObjectURL(blob);
        video.src = localUrl;
        if (started.current !== null) await video.play();
      };
      replay.current = load;
      await load();
    }
    retry().catch(() => {
      if (!controller.signal.aborted) setFailed(true);
    });
    return () => {
      controller.abort();
      replay.current = null;
      if (localUrl) URL.revokeObjectURL(localUrl);
    };
  }, [fallback, src]);

  return (
    <>
      <video
        ref={player}
        src={src}
        controls
        className={className}
        onPlay={() => {
          started.current = performance.now();
        }}
        onTimeUpdate={({ currentTarget }) => {
          if (currentTarget.currentTime > 0 && currentTarget.currentTime < currentTarget.duration) {
            started.current = null;
            played.current = true;
          }
        }}
        onEnded={() => {
          if (started.current !== null && performance.now() - started.current < 1000) {
            if (!fallback) setFallback(true);
            else if (played.current && replay.current) {
              // Retry a broken seek once, reusing the bytes already downloaded.
              played.current = false;
              void replay.current().catch(() => setFailed(true));
            } else setFailed(true);
          }
        }}
        onError={() => fallback ? setFailed(true) : setFallback(true)}
      />
      {failed && <p role="alert" className="text-sm text-danger">Video unavailable. Reload or try an H.264 MP4.</p>}
    </>
  );
}
