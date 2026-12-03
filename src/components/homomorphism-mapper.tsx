import { useState, useRef, useEffect, useMemo, useCallback } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useI18n } from "@/i18n/I18nProvider";
import 'katex/dist/katex.min.css';

interface Arrow {
  fromX: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

function MorphismBadge({
  label,
  active,
  visible,
}: {
  label: string;
  active: boolean;
  visible: boolean;
}) {
  if (!visible) return null;
  return (
    <Badge
      className={cn(
        "text-xs font-medium transition-all",
        active
          ? "border-success/30 bg-success/15 text-success"
          : "border-border/60 bg-muted/40 text-muted-foreground/60 line-through opacity-50"
      )}
    >
      {active ? "✓ " : "✗ "}
      {label}
    </Badge>
  );
}

export default function HomomorphismMapper() {
  const { t } = useI18n();
  const [n, setN] = useState(6);
  const [m, setM] = useState(6);
  const [k, setK] = useState(1);
  const [selectedA, setSelectedA] = useState<number | null>(null);
  const [selectedB, setSelectedB] = useState<number | null>(null);
  const [hoveredX, setHoveredX] = useState<number | null>(null);
  const [arrows, setArrows] = useState<Arrow[]>([]);
  const [viewBox, setViewBox] = useState({ w: 800, h: 400 });
  const containerRef = useRef<HTMLDivElement>(null);

  const kVal = parseInt(k) || 0;

  const h = useCallback((x: number) => (kVal * x) % m, [kVal, m]);

  const isGlobalHomomorphism = useMemo(() => {
    for (let a = 0; a < n; a++) {
      for (let b = 0; b < n; b++) {
        const leftSide = h((a + b) % n);
        const rightSide = (h(a) + h(b)) % m;
        if (leftSide !== rightSide) return false;
      }
    }
    return true;
  }, [n, m, h]);

  const mapping = useMemo(() => {
    const map = new Map<number, number[]>();
    for (let x = 0; x < n; x++) {
      const y = h(x);
      if (!map.has(y)) map.set(y, []);
      map.get(y)!.push(x);
    }
    return map;
  }, [n, h]);

  const isInjective = useMemo(() => {
    if (!isGlobalHomomorphism) return false;
    for (const [, preimages] of mapping) {
      if (preimages.length > 1) return false;
    }
    return true;
  }, [mapping, isGlobalHomomorphism]);

  const isSurjective = useMemo(() => {
    if (!isGlobalHomomorphism) return false;
    for (let y = 0; y < m; y++) {
      if (!mapping.has(y)) return false;
    }
    return true;
  }, [mapping, m, isGlobalHomomorphism]);

  const isIsomorphic =
    isGlobalHomomorphism && isInjective && isSurjective && n === m;

  const recalcArrows = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;
    const cr = container.getBoundingClientRect();
    const newArrows: Arrow[] = [];

    for (let x = 0; x < n; x++) {
      const leftEl = container.querySelector(`[data-g-badge="${x}"]`);
      const y = h(x);
      const rightEl = container.querySelector(`[data-h-badge="${y}"]`);

      if (leftEl && rightEl) {
        const lr = leftEl.getBoundingClientRect();
        const rr = rightEl.getBoundingClientRect();
        newArrows.push({
          fromX: x,
          x1: lr.right - cr.left,
          y1: lr.top + lr.height / 2 - cr.top,
          x2: rr.left - cr.left,
          y2: rr.top + rr.height / 2 - cr.top,
        });
      }
    }
    setArrows(newArrows);
  }, [n, h]);

  const measureContainer = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setViewBox({ w: Math.round(rect.width), h: Math.round(rect.height) });
  }, []);

  useEffect(() => {
    measureContainer();
    recalcArrows();
    const ro = new ResizeObserver(() => {
      measureContainer();
      recalcArrows();
    });
    if (containerRef.current) ro.observe(containerRef.current);
    window.addEventListener("resize", recalcArrows);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", recalcArrows);
    };
  }, [measureContainer, recalcArrows, n, m, k]);

  useEffect(() => {
    if (selectedA !== null && selectedA >= n) setSelectedA(null);
    if (selectedB !== null && selectedB >= n) setSelectedB(null);
  }, [n]);

  const handleSelect = (x: number) => {
    if (selectedA === x) {
      setSelectedA(null);
    } else if (selectedB === x) {
      setSelectedB(null);
    } else if (selectedA === null) {
      setSelectedA(x);
    } else {
      setSelectedB(x);
    }
  };

  const verifyResult = useMemo(() => {
    if (selectedA === null || selectedB === null) return null;
    const a = selectedA;
    const b = selectedB;
    const sumModN = (a + b) % n;
    const hSum = h(sumModN);
    const hA = h(a);
    const hB = h(b);
    const hSumModM = (hA + hB) % m;
    const equal = hSum === hSumModM;
    return { a, b, sumModN, hSum, hA, hB, hSumModM, equal };
  }, [selectedA, selectedB, n, m, h]);


  return (
    
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-10">
      <p className="text-[16px] text-tertiary mb-4">Elementy algebry wyższej: homorfizmy, grupy Z<sub>n</sub></p>
      <div className="mb-6 text-left">
        
        <h1 className="text-primary truncate text-3xl font-semibold sm:text-3xl pb-6">
          {t.homomorphisms.title}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Sprawdź odwzorowanie homomorficzne między ustalonymi grupami G i H.
        </p>
      </div>

      <div className="flex flex-col gap-4">
        <div>
          <div className="pb-2">
            <CardTitle className="text-xm text-muted-foreground pb-4">
              • Grupa startowa
            </CardTitle>
          </div>
          <div>
            <div className="flex gap-3">
              <div className="font-mono text-xm text-muted-foreground">
                G = Z<sub>{n}</sub>
              </div>
              <Slider
                value={[n]}
                min={2}
                max={12}
                step={1}
                onValueChange={(v) => setN(v[0])}
                className="w-128"
              />
            </div>
          </div>
        </div>

        <div>
          <div className="pb-2">
            <CardTitle className="text-xm text-muted-foreground pb-4">
              • Grupa docelowa
            </CardTitle>
          </div>
          <div>
            <div className="flex gap-3">
              <div className="font-mono text-xm text-muted-foreground">
                H = Z<sub>{m}</sub>
              </div>
              <Slider
                value={[m]}
                min={2}
                max={12}
                step={1}
                onValueChange={(v) => setM(v[0])}
                className="w-128"
              />
            </div>
          </div>
        </div>

        <hr className="border-t border-border my-2" />

        <div>
          <div className="pb-2">
            <CardTitle className="text-xm text-muted-foreground pb-4">
              • Współczynnik odwzorowania (k)
            </CardTitle>
          </div>
          <div>
            <div className="flex gap-3 pb-5">
              <div className="font-mono text-xm text-muted-foreground">
                k = {k}
              </div>
              <Slider
                value={[k]}
                min={0}
                max={m}
                step={1}
                onValueChange={(v) => setK(v[0])}
                className="w-128"
              />
            </div>

            <div className="font-mono text-xm text-muted-foreground ">
              h(x) = ({k} &middot; x) mod {m}
            </div>
          </div>
        </div>

        <hr className="border-t border-border my-2" />
      </div>

      <div className="mb-6 mt-4 flex flex-wrap items-center gap-3">
        <Badge
          className={cn(
            "text-xs px-3 py-1 font-semibold",
            isGlobalHomomorphism
              ? "border-success/30 bg-success/15 text-success"
              : "border-destructive/30 bg-destructive/15 text-destructive"
          )}
        >
          {isGlobalHomomorphism
            ? `✓ ${t.homomorphisms.validHomomorphism}`
            : `✗ ${t.homomorphisms.invalidMap}`}
        </Badge>

        <MorphismBadge
          label={t.homomorphisms.monomorphism}
          active={isInjective}
          visible={isGlobalHomomorphism}
        />
        <MorphismBadge
          label={t.homomorphisms.epimorphism}
          active={isSurjective}
          visible={isGlobalHomomorphism}
        />
        <MorphismBadge
          label={t.homomorphisms.isomorphism}
          active={isIsomorphic}
          visible={isGlobalHomomorphism}
        />
      </div>

      <Card className="glass-card mb-6 overflow-hidden">
        <CardContent className="p-6">
          <div className="text-xm text-muted-foreground pb-4">
            {t.homomorphisms.instructions}
          </div>

          <div
            ref={containerRef}
            className="relative mx-auto flex max-w-2xl items-start justify-between px-4"
          >
            <div className="flex flex-col gap-2.5 py-2">
              <div className="mb-1 text-center font-mono text-xs font-semibold text-muted-foreground">
                G
              </div>
              {Array.from({ length: n }, (_, i) => {
                const isSelected = selectedA === i || selectedB === i;
                const isHovered = hoveredX === i;
                const label =
                  selectedA === i ? "a" : selectedB === i ? "b" : null;
                return (
                  <button
                    key={i}
                    data-g-badge={i}
                    onClick={() => handleSelect(i)}
                    onMouseEnter={() => setHoveredX(i)}
                    onMouseLeave={() => setHoveredX(null)}
                    className={cn(
                      "relative z-20 flex h-9 w-14 cursor-pointer items-center justify-center rounded-[5px] border font-mono text-xs",
                      isSelected
                        ? "border-primary bg-primary/20 font-bold text-primary ring-0 ring-primary"
                        : isHovered
                          ? "border-primary/60 bg-primary/5 text-foreground"
                          : "border-border bg-card text-foreground"
                    )}
                  >
                    {i}
                    {label && (
                      <span className="absolute -left-1.5 -top-1.5 z-20 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[9px] font-black text-primary-foreground">
                        {label}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col gap-2.5 py-2">
              <div className="mb-1 text-center font-mono text-xs font-semibold text-muted-foreground">
                H
              </div>
              {Array.from({ length: m }, (_, i) => {
                const isTargetedByHover =
                  hoveredX !== null && h(hoveredX) === i;
                const isTargetedByA =
                  selectedA !== null && h(selectedA) === i;
                const isTargetedByB =
                  selectedB !== null && h(selectedB) === i;
                const isHighlighted =
                  isTargetedByHover || isTargetedByA || isTargetedByB;

                return (
                  <div
                    key={i}
                    data-h-badge={i}
                    className={cn(
                      "relative z-20 flex h-9 w-14 items-center justify-center rounded-[5px] border font-mono text-xs",
                      isHighlighted
                        ? "border-primary/80 bg-primary/10 font-semibold text-primary shadow-tertiary"
                        : "border-border bg-card text-muted-foreground"
                    )}
                  >
                    {i}
                  </div>
                );
              })}
            </div>

            <svg
              className="pointer-events-none absolute inset-0 z-10"
              viewBox={`0 0 ${viewBox.w} ${viewBox.h}`}
              preserveAspectRatio="none"
              style={{
                width: "100%",
                height: "100%",
                overflow: "visible",
              }}
            >
              <defs>
                <marker
                  id="arrow-default"
                  markerWidth="6"
                  markerHeight="5"
                  refX="6"
                  refY="2.5"
                  orient="auto"
                >
                  <polygon
                    points="0 0, 6 2.5, 0 5"
                    fill="rgba(140,140,140,0.3)"
                  />
                </marker>
                <marker
                  id="arrow-active"
                  markerWidth="8"
                  markerHeight="6"
                  refX="8"
                  refY="3"
                  orient="auto"
                >
                  <polygon points="0 0, 8 3, 0 6" fill="var(--color-tertiary)" />
                </marker>
                <filter id="arrow-glow">
                  <feGaussianBlur stdDeviation="1.5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
              {arrows.map((arrow, i) => {
                const isHovered = hoveredX === arrow.fromX;
                const isSelectedA = selectedA === arrow.fromX;
                const isSelectedB = selectedB === arrow.fromX;
                const isHighlighted =
                  isHovered || isSelectedA || isSelectedB;

                const dx = arrow.x2 - arrow.x1;
                const cx1 = arrow.x1 + dx * 0.4;
                const cx2 = arrow.x1 + dx * 0.6;

                return (
                  <path
                    key={i}
                    d={`M ${arrow.x1} ${arrow.y1} C ${cx1} ${arrow.y1}, ${cx2} ${arrow.y2}, ${arrow.x2} ${arrow.y2}`}
                    fill="none"
                    stroke={
                      isHighlighted ? "var(--color-tertiary)" : "rgba(140,140,140,0.5)"
                    }
                    strokeWidth={isHighlighted ? 2.5 : 1.5}
                    opacity={
                      hoveredX !== null && !isHovered
                        ? 0.15
                        : isHighlighted
                          ? 1
                          : 0.7
                    }
                    markerEnd={
                      isHighlighted
                        ? "url(#arrow-active)"
                        : "url(#arrow-default)"
                    }
                    className="transition-all duration-250"
                  />
                );
              })}
            </svg>
          </div>
        </CardContent>
      </Card>

      {verifyResult && (
        <Card className="glass-card overflow-hidden">
          <CardHeader className="pb-2">
            <div className="text-xm text-muted-foreground pb-4">
              {t.homomorphisms.verificationTitle}
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="rounded-md border border-border/60 bg-muted/40 py-1.5 text-center font-mono text-sm font-semibold">
                h(a + b mod {n}) = (h(a) + h(b)) mod {m}
              </div>

              
              <div className="mt-2 flex items-center justify-center gap-2 border-t border-border/40 py-1">
                {verifyResult.equal && isGlobalHomomorphism ? (
                  <>
                    <CheckCircle2 className="h-5 w-5 text-success" />
                    <span className="text-sm font-semibold text-success">
                      {t.homomorphisms.structurePreserved}
                    </span>
                  </>
                ) : (
                  <>
                    <XCircle className="h-5 w-5 text-destructive" />
                    <span className="text-sm font-semibold text-destructive">
                      {t.homomorphisms.structureDestroyed}
                    </span>
                  </>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
