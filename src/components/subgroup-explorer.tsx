import { useState, useMemo, useEffect, useRef } from "react";
import { Layers, Hash, Divide, Info, ChevronDown } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useI18n } from "@/i18n/I18nProvider";
import { Link } from "@tanstack/react-router";

export default function SubgroupExplorer() {
  const { t } = useI18n(); 
  const [n, setN] = useState(12);
  const [activeDivisor, setActiveDivisor] = useState(3);
  const [isOrderOpen, setIsOrderOpen] = useState(false);
  const orderDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOrderOpen) return;

    function handleMouseDown(event: MouseEvent) {
      if (!orderDropdownRef.current?.contains(event.target as Node)) {
        setIsOrderOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOrderOpen(false);
      }
    }

    document.addEventListener("mousedown", handleMouseDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOrderOpen]);

  const divisors = useMemo(() => {
    const divs: number[] = [];
    for (let i = 1; i <= n; i++) {
      if (n % i === 0) divs.push(i);
    }
    return divs.sort((a, b) => a - b);
  }, [n]);

  const currentDivisor = useMemo(() => {
    if (divisors.includes(activeDivisor)) return activeDivisor;
    return divisors[0] || 1;
  }, [divisors, activeDivisor]);

  const subgroupH = useMemo(() => {
    const generator = n / currentDivisor;
    const elements: number[] = [];
    for (let i = 0; i < currentDivisor; i++) {
      elements.push((i * generator) % n);
    }
    return {
      generator,
      size: currentDivisor,
      elements: elements.sort((a, b) => a - b),
    };
  }, [n, currentDivisor]);

  const cosetsData = useMemo(() => {
    const H = subgroupH.elements;
    const visited = new Set<number>();
    const allCosets: { defaultRep: number; selectedRep: number; elements: number[] }[] = [];

    for (let a = 0; a < n; a++) {
      if (!visited.has(a)) {
        const cosetElements = H.map((h) => (a + h) % n).sort((x, y) => x - y);
        cosetElements.forEach((el) => visited.add(el));

        allCosets.push({
          defaultRep: a,
          selectedRep: a, 
          elements: cosetElements,
        });
      }
    }
    return allCosets;
  }, [n, subgroupH]);

  const [customReps, setCustomReps] = useState<Record<number, number>>({});

  useMemo(() => {
    setCustomReps({});
  }, [n, currentDivisor]);

  const indexGtoH = n / subgroupH.size;

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-10">
      <p className="text-[16px] text-tertiary mb-4">Elementy algebry wyższej: podgrupy, warstwy, generator grupy</p>
      <div className="mb-8 text-left">
        
        <h1 className="text-primary truncate text-3xl font-semibold sm:text-3xl pb-6">
          {t.subgroups.title}
        </h1>
        <p className="mt-1 text-xm text-muted-foreground">
          Ustal grupę główną, wygeneruj podgrupy i oblicz warstwy swojej grupy Z<sub>n</sub>
        </p>
      </div>

      <div className="mb-6">
        <div>
          <div className="pb-2">
            <CardTitle className="text-xm text-muted-foreground pb-4">
              • Grupa główna
            </CardTitle>
          </div>
          <div>
            <div className="flex gap-3">
              <div className="font-mono text-xm text-muted-foreground">
                Z<sub>{n}</sub>
              </div>
              <Slider
                value={[n]}
                min={2}
                max={32}
                step={1}
                onValueChange={(v) => setN(v[0])}
                className="w-128"
              />
            </div>
          </div>
        </div>
      </div>

      <hr className="border-t border-border my-2" />

      <div className="flex flex-col gap-4 pt-4">
   
        <div className="lg:col-span-4 space-y-4">
          <div className="gap-50">
            <CardTitle className="text-xm text-muted-foreground pb-3">
              Dostępne podgrupy
            </CardTitle>
            <p className="text-xm text-muted-foreground">
              G = ⟨<i>a</i>⟩ to generator grupy. Są to wszystkie dodatnie dzielniki liczby <i>n</i>. Natomiast |H| = <i>m</i> to po prostu liczba elementów podgrupy H.{" "}
              <Link
                to="/notes-2"
                className="hover:underline underline-offset-4 whitespace-nowrap"
              >
                Zobacz więcej.
              </Link>
          </p>
          </div>
          
          <div className="relative" ref={orderDropdownRef}>
            <button
              type="button"
              onClick={() => setIsOrderOpen((open) => !open)}
              className="w-100 text-left p-3 border border-border rounded-md bg-background font-mono text-xs cursor-pointer flex justify-between items-center gap-3 hover:border-primary/40"
            >
              <div className="flex flex-col gap-2 min-w-0">
                <div className="flex items-center">
                  <span className="text-sm text-foreground">
                    H = {"{"}{subgroupH.elements.join(", ")}{"}"} 
                  </span>
                </div>
                <div className="text-muted-foreground text-xs">
                  G = ⟨{subgroupH.generator}⟩, |H| = {currentDivisor}
                </div>
              </div>
              <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
            </button>

            {isOrderOpen && (
              <div className="absolute top-full left-0 z-30 min-w-64 flex flex-col border border-border bg-background text-sm divide-y divide-border">
                {divisors.map((d) => {
                  const gen = n / d;
                  const isActive = d === currentDivisor;

                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => {
                        setActiveDivisor(d);
                        setIsOrderOpen(false);
                      }}
                      className={cn(
                        "py-2 px-3 text-left font-mono text-xs hover:underline underline-offset-4 cursor-pointer whitespace-nowrap",
                        isActive ? "font-bold text-foreground" : "text-muted-foreground"
                      )}
                    >
                      |H| = {d} · ⟨{gen}⟩
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <hr className="border-t border-border my-2" />

        <div>
          <div className="space-y-3">
            <div>
              <CardTitle className="text-xm text-muted-foreground pb-3">
                Warstwy
              </CardTitle>
              <div className="text-xm text-muted-foreground">
                Podział na {indexGtoH} warstwy względem podgrupy H. Razem zawierają wszystkie elementy grupy Z<sub>n</sub>
              </div>
            </div>

            <div className="space-y-3 pt-4">
              {cosetsData.map((coset) => {
                const currentRep = customReps[coset.defaultRep] ?? coset.defaultRep;

                return (
                  <div
                    key={coset.defaultRep}
                    className="pb-4 flex flex-col sm:flex-row gap-4"
                  >
                    <div className="space-y-1 text-left min-w-[120px]">
                      <div className="font-mono text-xl font-bold text-primary">
                        {currentRep} + H
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 items-center sm:justify-end flex-1">
                      {coset.elements.map((el) => {
                        const isRepresentative = currentRep === el;
                        return (
                          <button
                            key={el}
                            onClick={() => {
                              setCustomReps((prev) => ({
                                ...prev,
                                [coset.defaultRep]: el,
                              }));
                            }}
                            className={cn(
                              "h-8 w-11 font-mono text-xs border rounded-md transition-all flex items-center justify-center relative cursor-pointer",
                              isRepresentative
                                ? "bg-primary border-primary font-black text-primary-foreground shadow-md scale-105"
                                : "bg-muted/40 border-border text-foreground hover:border-primary/50 hover:bg-primary/5"
                            )}
                            title={t.subgroups.tooltip.replace("{el}", String(el))}
                          >
                            {el}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}