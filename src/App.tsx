import { BrowserRouter, Routes, Route } from "react-router-dom"
import { AppShell } from "@/components/layout/AppShell"
import { PatientTracker } from "@/pages/PatientTracker"
import { MedicationTracker } from "@/pages/MedicationTracker"
import { Resources } from "@/pages/Resources"
import { SuccessStories } from "@/pages/SuccessStories"
import { LabResults } from "@/pages/LabResults"

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<PatientTracker />} />
          <Route path="medications" element={<MedicationTracker />} />
          <Route path="resources" element={<Resources />} />
          <Route path="stories" element={<SuccessStories />} />
          <Route path="lab-results" element={<LabResults />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
