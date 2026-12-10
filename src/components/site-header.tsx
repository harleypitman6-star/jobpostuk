import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { Camera, Crown, Images, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const items = [
  { to: "/", label: "Post your jobs", icon: Camera },
  { to: "/explore", label: "Look at others' work", icon: Images },
  { to: "/plans", label: "Upgrade plan", icon: Crown },
] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="hazard-stripe h-2" />
      <header className="mx-auto flex max-w-6xl items-center gap-3 px-5 py-5">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" size="icon" aria-label="Open menu"><Menu /></Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-72">
            <SheetHeader>
              <SheetTitle className="font-display text-xl">JOB<span className="text-primary">POST</span></SheetTitle>
            </SheetHeader>
            <nav className="flex flex-col gap-1 px-3">
              {items.map(({ to, label, icon: Icon }) => (
                <Link
                  key={to}
                  to={to}
                  onClick={() => setOpen(false)}
                  activeOptions={{ exact: true }}
                  className="flex items-center gap-3 rounded-md px-3 py-3 font-medium transition-colors hover:bg-muted data-[status=active]:bg-accent data-[status=active]:text-accent-foreground"
                >
                  <Icon className="size-5 text-primary" /> {label}
                </Link>
              ))}
            </nav>
          </SheetContent>
        </Sheet>
        <Link to="/" className="font-display text-2xl tracking-tight">
          JOB<span className="text-primary">POST</span>
        </Link>
        <span className="ml-auto hidden text-sm text-muted-foreground sm:block">For builders, sparkies, plumbers & every trade</span>
      </header>
    </>
  );
}
