"use client";

import { useEffect, useRef, useState } from "react";

const PAGE_WIDTH = 794;

export function ScaledPreview({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(0.6);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width } = entry.contentRect;
      if (width > 0) setZoom(Math.min(1, width / PAGE_WIDTH));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="w-full min-w-0">
      {/* zoom en vez de transform para que el alto haga reflow */}
      <div className="mx-auto w-fit overflow-hidden rounded-md shadow-lg" style={{ zoom }}>
        {children}
      </div>
    </div>
  );
}
