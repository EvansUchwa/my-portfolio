"use client";

import dynamic from "next/dynamic";

const ParticlesBg = dynamic(() => import("particles-bg"), { ssr: false });

export default function ParticlesBackground() {
  return <ParticlesBg type="cobweb" bg={true} color="#888c99" num={50} />;
}
