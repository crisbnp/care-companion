import { Outlet } from "react-router-dom"
import { BottomNav } from "./BottomNav"

export function AppShell() {
  return (
    <div className="flex flex-col min-h-svh">
      <main className="flex-1 pb-20 max-w-2xl mx-auto w-full px-4">
        <Outlet />
      </main>
      <BottomNav />
    </div>
  )
}
