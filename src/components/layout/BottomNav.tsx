import { NavLink } from "react-router-dom"
import { Activity, Pill, BookOpen, Heart, FlaskConical } from "lucide-react"
import { cn } from "@/lib/utils"

const links = [
  { to: "/", label: "Tracker", icon: Activity },
  { to: "/medications", label: "Meds", icon: Pill },
  { to: "/resources", label: "Resources", icon: BookOpen },
  { to: "/stories", label: "Stories", icon: Heart },
  { to: "/lab-results", label: "Lab Results", icon: FlaskConical },
]

export function BottomNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-[--color-border] bg-[--color-background]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-2xl items-center justify-around px-2 py-2">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              cn(
                "flex flex-col items-center gap-0.5 px-3 py-1 rounded-lg transition-colors text-xs",
                isActive
                  ? "text-[--color-primary]"
                  : "text-[--color-muted-foreground] hover:text-[--color-foreground]"
              )
            }
          >
            <Icon className="h-5 w-5" />
            <span>{label}</span>
          </NavLink>
        ))}
      </div>
      <div className="h-safe-area-inset-bottom" />
    </nav>
  )
}
