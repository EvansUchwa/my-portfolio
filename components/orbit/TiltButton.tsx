"use client";

import { useEffect, useState } from "react";

type IOSOrientation = typeof DeviceOrientationEvent & { requestPermission?: () => Promise<string> };

/** Sur iPhone, le gyroscope demande une autorisation : on la propose discrètement. */
export default function TiltButton() {
  const [needed, setNeeded] = useState(false);
  useEffect(() => {
    const D = (window as unknown as { DeviceOrientationEvent?: IOSOrientation }).DeviceOrientationEvent;
    if (D?.requestPermission && matchMedia("(pointer: coarse)").matches) setNeeded(true);
  }, []);
  if (!needed) return null;
  return (
    <button
      type="button"
      className="tilt chip"
      data-tactile
      onClick={async () => {
        try {
          await (DeviceOrientationEvent as IOSOrientation).requestPermission?.();
        } finally {
          setNeeded(false);
        }
      }}
    >
      Inclinez le téléphone pour bouger le noyau
    </button>
  );
}
