import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
import type { Medication } from "@/lib/types/database"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Pill, Plus, Check, Clock } from "lucide-react"

const DEMO_PATIENT_ID = "demo-patient"
const FREQUENCIES = ["Once daily", "Twice daily", "Three times daily", "Every 4 hours", "Every 6 hours", "Every 8 hours", "Weekly", "As needed"]

export function MedicationTracker() {
  const [meds, setMeds] = useState<Medication[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({
    name: "", dosage: "", frequency: "Once daily", start_date: new Date().toISOString().split("T")[0],
    end_date: "", notes: "", times_per_day: 1,
  })

  useEffect(() => {
    fetchMeds()
    const channel = supabase
      .channel("meds-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "medications" }, () => fetchMeds())
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [])

  async function fetchMeds() {
    const { data } = await supabase
      .from("medications")
      .select("*")
      .eq("patient_id", DEMO_PATIENT_ID)
      .order("created_at", { ascending: false })
    setMeds(data ?? [])
    setLoading(false)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    await supabase.from("medications").insert({
      ...form,
      patient_id: DEMO_PATIENT_ID,
      end_date: form.end_date || null,
      notes: form.notes || null,
      is_active: true,
    })
    setForm({ name: "", dosage: "", frequency: "Once daily", start_date: new Date().toISOString().split("T")[0], end_date: "", notes: "", times_per_day: 1 })
    setOpen(false)
  }

  async function toggleActive(med: Medication) {
    await supabase.from("medications").update({ is_active: !med.is_active }).eq("id", med.id)
  }

  async function logDose(medicationId: string) {
    await supabase.from("medication_logs").insert({ medication_id: medicationId, taken_at: new Date().toISOString(), taken: true, notes: null })
  }

  const active = meds.filter(m => m.is_active)
  const inactive = meds.filter(m => !m.is_active)

  return (
    <div className="py-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Medication Tracker</h1>
          <p className="text-sm text-[--color-muted-foreground]">{active.length} active medication{active.length !== 1 ? "s" : ""}</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm"><Plus className="h-4 w-4 mr-1" />Add Med</Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle>Add Medication</DialogTitle></DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="space-y-1">
                <Label>Medication Name *</Label>
                <Input required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
              </div>
              <div className="space-y-1">
                <Label>Dosage *</Label>
                <Input required placeholder="e.g. 500mg" value={form.dosage} onChange={e => setForm(f => ({ ...f, dosage: e.target.value }))} />
              </div>
              <div className="space-y-1">
                <Label>Frequency</Label>
                <Select value={form.frequency} onValueChange={v => setForm(f => ({ ...f, frequency: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{FREQUENCIES.map(f => <SelectItem key={f} value={f}>{f}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>Start Date</Label>
                  <Input type="date" value={form.start_date} onChange={e => setForm(f => ({ ...f, start_date: e.target.value }))} />
                </div>
                <div className="space-y-1">
                  <Label>End Date</Label>
                  <Input type="date" value={form.end_date} onChange={e => setForm(f => ({ ...f, end_date: e.target.value }))} />
                </div>
              </div>
              <div className="space-y-1">
                <Label>Notes</Label>
                <Textarea rows={2} value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
              </div>
              <DialogFooter>
                <Button type="submit">Add Medication</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12 text-[--color-muted-foreground]">
          <Pill className="h-5 w-5 animate-pulse mr-2" /> Loading...
        </div>
      ) : (
        <>
          {active.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-sm font-semibold text-[--color-muted-foreground] uppercase tracking-wide">Active</h2>
              {active.map(med => (
                <Card key={med.id}>
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base">{med.name}</CardTitle>
                      <Switch checked={med.is_active} onCheckedChange={() => toggleActive(med)} />
                    </div>
                    <CardDescription>{med.dosage} · {med.frequency}</CardDescription>
                  </CardHeader>
                  <CardContent className="pt-0 flex items-center justify-between">
                    <div className="flex items-center gap-1 text-xs text-[--color-muted-foreground]">
                      <Clock className="h-3.5 w-3.5" />
                      Started {new Date(med.start_date).toLocaleDateString()}
                    </div>
                    <Button size="sm" variant="outline" onClick={() => logDose(med.id)}>
                      <Check className="h-3.5 w-3.5 mr-1" />Log Dose
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {inactive.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-sm font-semibold text-[--color-muted-foreground] uppercase tracking-wide">Inactive</h2>
              {inactive.map(med => (
                <Card key={med.id} className="opacity-60">
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base">{med.name}</CardTitle>
                      <Switch checked={med.is_active} onCheckedChange={() => toggleActive(med)} />
                    </div>
                    <CardDescription>{med.dosage} · {med.frequency}</CardDescription>
                  </CardHeader>
                </Card>
              ))}
            </div>
          )}

          {meds.length === 0 && (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12 text-center gap-3">
                <Pill className="h-10 w-10 text-[--color-muted-foreground]" />
                <p className="text-[--color-muted-foreground]">No medications added yet.</p>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  )
}
