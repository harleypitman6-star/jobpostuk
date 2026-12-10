import { Link } from "@tanstack/react-router";
import { Camera, Crown, Images, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

const items = [
  { to: "/", label: "Post your jobs", icon: Camera },
  { to: "/explore", label: "Look at others' work", icon: Images },
  { to: "/plans", label: "Upgrade plan", icon: Crown },
] as const;

export function SiteHeader() {
  return (
    <>
      <div className="hazard-stripe h-2" />
      <header className="mx-auto flex max-w-6xl items-center gap-3 px-5 py-5">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="icon" aria-label="Open menu" className="transition-all hover:-translate-y-0.5 hover:scale-105 hover:border-primary active:scale-95"><Menu /></Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-60">
            {items.map(({ to, label, icon: Icon }) => (
              <DropdownMenuItem key={to} asChild className="cursor-pointer gap-3 py-2.5 font-medium">
                <Link to={to}><Icon className="size-5 text-primary" /> {label}</Link>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <Link to="/" className="font-display text-2xl tracking-tight transition-all hover:scale-[1.04] hover:text-primary">
          JOB<span className="text-primary">POST</span>
        </Link>
        <span className="ml-auto hidden text-sm text-muted-foreground sm:block">For builders, sparkies, plumbers & every trade</span>
      </header>
    </>
  );
}
