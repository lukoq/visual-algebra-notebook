import { Link } from "@tanstack/react-router";

interface DropdownMenuProps {
  setIsTocOpen: (isOpen: boolean) => void;
}

export function DropdownMenu({ setIsTocOpen }: DropdownMenuProps) {
  
  return (
    <div className="absolute top-full left-0 z-30 min-w-54 flex flex-col border border-border bg-background text-sm divide-y divide-border">
    <Link
        to="/notes-1"
        onClick={() => setIsTocOpen(false)}
        className="py-2 hover:underline underline-offset-4 px-3"
    >
        1. Elementy algebry wyższej
    </Link>
    <Link
        to="/notes-8"
        onClick={() => setIsTocOpen(false)}
        className="py-2 hover:underline underline-offset-4 px-3"
    >
        2. Kryptografia
    </Link>
    <Link
        to="/notes-13"
        onClick={() => setIsTocOpen(false)}
        className="py-2 hover:underline underline-offset-4 px-3"
    >
        3. Algorytmy kwantowe
    </Link>
    </div>
);
}
