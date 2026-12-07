import { useState } from "react";
import { Info, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ModuloClock } from "@/components/modulo-clock";
import { orderOf, eulerPhi, isGenerator } from "@/lib/modulo";
import { useI18n } from "@/i18n/I18nProvider";

export function ModuloClockTool() {
  const { t } = useI18n();
  const [n, setN] = useState(12);
  const [g, setG] = useState<number | null>(1);

  const order = g === null ? null : orderOf(g, n);
  const phi = eulerPhi(n);
  const generator = g === null ? false : isGenerator(g, n);

  const handleNChange = (val: number) => {
    const next = Math.max(2, Math.min(24, val));
    setN(next);
    if (g !== null && g >= next) setG(null);
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-10">
      {/* Header */}
      <div className="mb-8 grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4 sm:flex sm:items-center sm:justify-between">
        <div className="min-w-0">
          
          <h1 className="text-gradient truncate text-3xl font-semibold tracking-tight leading-[2.0] sm:text-4xl">
            {t.clock.title}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">{t.clock.subtitle}</p>
        </div>

        <Sheet>
          <SheetContent className="w-full overflow-y-auto sm:max-w-md">
            <SheetHeader>
              <SheetTitle className="text-2xl tracking-tight">{t.info.title}</SheetTitle>
              <SheetDescription>{t.info.subtitle}</SheetDescription>
            </SheetHeader>

            <div className="mt-6 space-y-6 text-sm leading-relaxed">
              <Section title={t.info.whatTitle} body={t.info.whatBody} />
              <Section title={t.info.orderTitle} body={t.info.orderBody} />
              <Section title={t.info.generatorsTitle} body={t.info.generatorsBody} />

              <section className="rounded-lg border border-border bg-card/60 p-4">
                <h4 className="mb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {t.info.tryTitle}
                </h4>
                <p className="text-muted-foreground">{t.info.tryBody}</p>
              </section>
            </div>
          </SheetContent>
        </Sheet>
      </div>

      <div className="flex flex-col gap-4">
            <div>
              <CardTitle className="text-xm text-muted-foreground pb-4">
              • Rozmiar grupy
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
                  max={24}
                  step={1}
                  onValueChange={(v) => handleNChange(v[0])}
                  className="w-128"
                />
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setG(null)}
                  className="h-7 gap-1"
                >
                  <RotateCcw className="h-3 w-3" />
                </Button>
              </div>
            </div>
        </div>

        <hr className="border-t border-border my-2" />

      <div className="grid gap-6 py-3">
        <Card className="glass-card overflow-hidden max-w-3xl">
          <CardContent className="p-4 sm:p-6">
            <ModuloClock n={n} g={g} onSelect={setG} />
          </CardContent>
        </Card>

        <div className="flex flex-col gap-4">

          <div>
            <div>
              <CardTitle className="text-xl text-muted-foreground pb-4">
                • G = ⟨{g}⟩
              </CardTitle>
              <CardTitle className="text-xl text-muted-foreground pb-4">
                • |g| = {order}
              </CardTitle>
              <CardTitle className="text-xl text-muted-foreground pb-4">
                •  {g === null
                    ? t.clock.pickPrompt
                    : generator
                    ? t.clock.generatorYes(g, n)
                    : t.clock.generatorNo(g, n, order ?? 0)}
              </CardTitle>
              <CardTitle className="text-xl text-muted-foreground pb-4">
                • {t.clock.phiSubtitle(n)} = {phi}
              </CardTitle>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

function Section({ title, body }: { title: string; body: string }) {
  return (
    <section>
      <h3 className="mb-2 text-base font-semibold text-foreground">{title}</h3>
      <p className="text-muted-foreground">{body}</p>
    </section>
  );
}
