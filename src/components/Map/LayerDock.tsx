import { useEffect, useRef, useState } from "react";
import type { MapLayerSettings } from "../../utils/mapLayerSettings";
import LayerMixer from "./LayerMixer";
import LayersButton from "./LayersButton";

const COLLAPSE_MS = 220;

type LayerDockProps = {
  isOpen: boolean;
  openLabel: string;
  closeLabel: string;
  layerSettings: MapLayerSettings;
  onOpenChange: (open: boolean) => void;
  onOpenPanel: () => void;
  onLayerOpacityChange: (layer: keyof MapLayerSettings, value: number) => void;
};

export default function LayerDock({
  isOpen,
  openLabel,
  closeLabel,
  layerSettings,
  onOpenChange,
  onOpenPanel,
  onLayerOpacityChange,
}: LayerDockProps) {
  const dockRef = useRef<HTMLDivElement>(null);
  const collapseTimerRef = useRef<number | null>(null);
  const [isMounted, setIsMounted] = useState(isOpen);
  const [isExpanded, setIsExpanded] = useState(isOpen);

  useEffect(() => {
    if (isOpen) {
      if (collapseTimerRef.current !== null) {
        window.clearTimeout(collapseTimerRef.current);
        collapseTimerRef.current = null;
      }

      let expandFrame = 0;
      const mountFrame = requestAnimationFrame(() => {
        setIsMounted(true);
        setIsExpanded(false);
        expandFrame = requestAnimationFrame(() => {
          setIsExpanded(true);
        });
      });

      return () => {
        cancelAnimationFrame(mountFrame);
        cancelAnimationFrame(expandFrame);
      };
    }

    const collapseFrame = requestAnimationFrame(() => setIsExpanded(false));
    collapseTimerRef.current = window.setTimeout(() => {
      setIsMounted(false);
      collapseTimerRef.current = null;
    }, COLLAPSE_MS);

    return () => {
      cancelAnimationFrame(collapseFrame);
      if (collapseTimerRef.current !== null) {
        window.clearTimeout(collapseTimerRef.current);
        collapseTimerRef.current = null;
      }
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isExpanded) {
      return;
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (dockRef.current?.contains(event.target as Node)) {
        return;
      }

      onOpenChange(false);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [isExpanded, onOpenChange]);

  const dockClassName = [
    "layer-dock",
    isExpanded ? "layer-dock-open" : "",
    isMounted && !isExpanded && !isOpen ? "layer-dock-closing" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div ref={dockRef} className={dockClassName}>
      {isMounted && (
        <LayerMixer layerSettings={layerSettings} onLayerOpacityChange={onLayerOpacityChange} />
      )}
      <LayersButton
        isOpen={isExpanded}
        ariaLabel={isExpanded ? closeLabel : openLabel}
        onClick={() => onOpenChange(!isOpen)}
        onLongPress={onOpenPanel}
      />
    </div>
  );
}
