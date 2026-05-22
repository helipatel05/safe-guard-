import { useEffect, useRef, useCallback } from "react";

interface Options {
  threshold?: number;  // m/s² above gravity, default 18
  cooldownMs?: number; // ignore subsequent shakes, default 5000
  enabled?: boolean;
}

export function useShakeDetector(
  onShake: () => void,
  options: Options = {},
) {
  const { threshold = 18, cooldownMs = 5000, enabled = true } = options;

  const lastShakeRef = useRef<number>(0);
  const lastAccelRef = useRef({ x: 0, y: 0, z: 0 });

  const handleMotion = useCallback(
    (e: DeviceMotionEvent) => {
      const acc = e.accelerationIncludingGravity;
      if (!acc) return;

      const x = acc.x ?? 0;
      const y = acc.y ?? 0;
      const z = acc.z ?? 0;

      const dx = Math.abs(x - lastAccelRef.current.x);
      const dy = Math.abs(y - lastAccelRef.current.y);
      const dz = Math.abs(z - lastAccelRef.current.z);

      lastAccelRef.current = { x, y, z };

      if (dx + dy + dz > threshold) {
        const now = Date.now();
        if (now - lastShakeRef.current > cooldownMs) {
          lastShakeRef.current = now;
          onShake();
        }
      }
    },
    [onShake, threshold, cooldownMs],
  );

  useEffect(() => {
    if (!enabled) return;
    if (typeof window === "undefined") return;
    if (!window.DeviceMotionEvent) return;

    // iOS 13+ requires permission
    const requestAndListen = async () => {
      if (
        typeof (DeviceMotionEvent as unknown as { requestPermission?: () => Promise<string> })
          .requestPermission === "function"
      ) {
        try {
          const perm = await (
            DeviceMotionEvent as unknown as {
              requestPermission: () => Promise<string>;
            }
          ).requestPermission();
          if (perm !== "granted") return;
        } catch {
          return;
        }
      }
      window.addEventListener("devicemotion", handleMotion, { passive: true });
    };

    requestAndListen();
    return () => {
      window.removeEventListener("devicemotion", handleMotion);
    };
  }, [enabled, handleMotion]);
}
