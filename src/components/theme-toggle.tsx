import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useTheme } from "@/hooks/use-theme";
import { useI18n } from "@/i18n/I18nProvider";
import { cn } from "@/lib/utils";

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggleTheme } = useTheme();
  const { t } = useI18n();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  return (
    <button
  type="button"
  onClick={toggleTheme}
  className={cn("cursor-pointer text-sm text-tertiary hover:underline underline-offset-4 bg-transparent border-0 p-0", className)}
>
  <p className="dark:hidden">Wyłącz światło</p>
  <p className="hidden dark:inline">Włącz światło</p>
</button>
  );
}
