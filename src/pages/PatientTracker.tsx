import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
import type { Patient } from "@/lib/types/database"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog"
import { User, Plus, Activity } from "lucide-react"

const DEMO_USER_ID = "demo-user"

export function PatientTracker() {
  const [patients, setPatients] = useState<Patient[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({
    name: "", diagnosis: "", stage: "", date_of_birth: "",
    treatment_start: "", doctor_name: "", hospital: "", notes: "",
  })

  useEffect(() => {
    fetchPatients()
    const channel = supabase
      .channel("patients-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "patients" }, () => fetchPatients())
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [])

  async function fetchPatients() {
    const { data } = await supabase
      .from("patients")
      .select("*")
      .eq("user_id", DEMO_USER_ID)
      .order("created_at", { ascending: false })
    setPatients(data ?? [])
    setLoading(false)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    await supabase.from("patients").insert({
      ...form,
      stage: form.stage || null,
      date_of_birth: form.date_of_birth || null,
      treatment_start: form.treatment_start || null,
      doctor_name: form.doctor_name || null,
      hospital: form.hospital || null,
      notes: form.notes || null,
      user_id: DEMO_USER_ID,
    })
    setForm({ name: "", diagnosis: "", stage: "", date_of_birth: "", treatment_start: "", doctor_name: "", hospital: "", notes: "" })
    setOpen(false)
  }

  return (
    <div className="py-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[--color-foreground]">Patient Tracker</h1>
          <p className="text-sm text-[--color-muted-foreground]">Real-time patient monitoring</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm"><Plus className="h-4 w-4 mr-1" />Add Patient</Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle>New Patient</DialogTitle></DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1 col-span-2">
                  <Label htmlFor="name">Full Name *</Label>
                  <Input id="name" required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
                </div>
                <div className="space-y-1 col-span-2">
                  <Label htmlFor="diagnosis">Diagnosis *</Label>
                  <Input id="diagnosis" required value={form.diagnosis} onChange={e => setForm(f => ({ ...f, diagnosis: e.target.value }))} />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="stage">Stage</Label>
                  <Input id="stage" placeholder="e.g. Stage II" value={form.stage} onChange={e => setForm(f => ({ ...f, stage: e.target.value }))} />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="dob">Date of Birth</Label>
                  <Input id="dob" type="date" value={form.date_of_birth} onChange={e => setForm(f => ({ ...f, date_of_birth: e.target.value }))} />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="treatment_start">Treatment Start</Label>
                  <Input id="treatment_start" type="date" value={form.treatment_start} onChange={e => setForm(f => ({ ...f, treatment_start: e.target.value }))} />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="doctor">Doctor</Label>
                  <Input id="doctor" value={form.doctor_name} onChange={e => setForm(f => ({ ...f, doctor_name: e.target.value }))} />
                </div>
                <div className="space-y-1 col-span-2">
                  <Label htmlFor="hospital">Hospital / Clinic</Label>
                  <Input id="hospital" value={form.hospital} onChange={e => setForm(f => ({ ...f, hospital: e.target.value }))} />
                </div>
                <div className="space-y-1 col-span-2">
                  <Label htmlFor="notes">Notes</Label>
                  <Textarea id="notes" rows={3} value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
                </div>
              </div>
              <DialogFooter>
                <Button type="submit">Save Patient</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12 text-[--color-muted-foreground]">
          <Activity className="h-5 w-5 animate-pulse mr-2" /> Loading...
        </div>
      ) : patients.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center gap-3">
            <User className="h-10 w-10 text-[--color-muted-foreground]" />
            <p className="text-[--color-muted-foreground]">No patients yet. Add one to get started.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {patients.map(p => (
            <Card key={p.id}>
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <CardTitle className="text-base">{p.name}</CardTitle>
                  {p.stage && <Badge variant="secondary">{p.stage}</Badge>}
                </div>
                <p className="text-sm text-[--color-muted-foreground]">{p.diagnosis}</p>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                  {p.doctor_name && <><span className="text-[--color-muted-foreground]">Doctor</span><span>{p.doctor_name}</span></>}
                  {p.hospital && <><span className="text-[--color-muted-foreground]">Hospital</span><span>{p.hospital}</span></>}
                  {p.treatment_start && <><span className="text-[--color-muted-foreground]">Treatment start</span><span>{new Date(p.treatment_start).toLocaleDateString()}</span></>}
                </div>
                {p.notes && <p className="mt-2 text-sm text-[--color-muted-foreground] border-t border-[--color-border] pt-2">{p.notes}</p>}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
