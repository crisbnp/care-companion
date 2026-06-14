import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
import type { Resource } from "@/lib/types/database"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { BookOpen, Plus, ExternalLink, Pin } from "lucide-react"

const CATEGORIES = ["General", "Treatment", "Support", "Nutrition", "Mental Health", "Finance", "Research"]

const SEED_RESOURCES: Resource[] = [
  { id: "1", created_at: "", title: "American Cancer Society", url: "https://www.cancer.org", description: "Comprehensive cancer information, support, and research", category: "General", is_pinned: true, added_by: null },
  { id: "2", created_at: "", title: "National Cancer Institute", url: "https://www.cancer.gov", description: "NCI's cancer information including clinical trials", category: "Research", is_pinned: false, added_by: null },
  { id: "3", created_at: "", title: "Cancer Support Community", url: "https://www.cancersupportcommunity.org", description: "Emotional support and resources for patients and families", category: "Support", is_pinned: false, added_by: null },
]

export function Resources() {
  const [resources, setResources] = useState<Resource[]>(SEED_RESOURCES)
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [activeCategory, setActiveCategory] = useState("All")
  const [form, setForm] = useState({ title: "", url: "", description: "", category: "General" })

  useEffect(() => {
    fetchResources()
  }, [])

  async function fetchResources() {
    const { data } = await supabase.from("resources").select("*").order("is_pinned", { ascending: false })
    if (data && data.length > 0) setResources(data)
    setLoading(false)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const { data } = await supabase.from("resources").insert({
      ...form,
      description: form.description || null,
      is_pinned: false,
      added_by: null,
    }).select().single()
    if (data) setResources(r => [data, ...r])
    setForm({ title: "", url: "", description: "", category: "General" })
    setOpen(false)
  }

  const categories = ["All", ...CATEGORIES]
  const filtered = activeCategory === "All" ? resources : resources.filter(r => r.category === activeCategory)
  const pinned = filtered.filter(r => r.is_pinned)
  const unpinned = filtered.filter(r => !r.is_pinned)

  return (
    <div className="py-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Resources</h1>
          <p className="text-sm text-[--color-muted-foreground]">Helpful links and information</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm"><Plus className="h-4 w-4 mr-1" />Add Link</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Add Resource</DialogTitle></DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="space-y-1">
                <Label>Title *</Label>
                <Input required value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
              </div>
              <div className="space-y-1">
                <Label>URL *</Label>
                <Input required type="url" placeholder="https://" value={form.url} onChange={e => setForm(f => ({ ...f, url: e.target.value }))} />
              </div>
              <div className="space-y-1">
                <Label>Category</Label>
                <Select value={form.category} onValueChange={v => setForm(f => ({ ...f, category: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>Description</Label>
                <Textarea rows={2} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
              </div>
              <DialogFooter><Button type="submit">Add Resource</Button></DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="overflow-x-auto -mx-4 px-4">
        <div className="flex gap-2 pb-1 min-w-max">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3 py-1 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${activeCategory === cat ? "bg-[--color-primary] text-[--color-primary-foreground]" : "bg-[--color-secondary] text-[--color-secondary-foreground] hover:bg-[--color-secondary]/80"}`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12 text-[--color-muted-foreground]">
          <BookOpen className="h-5 w-5 animate-pulse mr-2" /> Loading...
        </div>
      ) : (
        <div className="space-y-3">
          {pinned.length > 0 && (
            <>
              <p className="text-xs font-semibold text-[--color-muted-foreground] uppercase tracking-wide flex items-center gap-1"><Pin className="h-3 w-3" />Pinned</p>
              {pinned.map(r => <ResourceCard key={r.id} resource={r} />)}
              {unpinned.length > 0 && <p className="text-xs font-semibold text-[--color-muted-foreground] uppercase tracking-wide mt-2">All Resources</p>}
            </>
          )}
          {unpinned.map(r => <ResourceCard key={r.id} resource={r} />)}
          {filtered.length === 0 && (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12 text-center gap-3">
                <BookOpen className="h-10 w-10 text-[--color-muted-foreground]" />
                <p className="text-[--color-muted-foreground]">No resources in this category.</p>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  )
}

function ResourceCard({ resource }: { resource: Resource }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-base leading-tight">{resource.title}</CardTitle>
          <Badge variant="secondary" className="shrink-0 text-xs">{resource.category}</Badge>
        </div>
        {resource.description && <p className="text-sm text-[--color-muted-foreground]">{resource.description}</p>}
      </CardHeader>
      <CardContent className="pt-0">
        <a href={resource.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm text-[--color-primary] hover:underline">
          <ExternalLink className="h-3.5 w-3.5" />
          {new URL(resource.url).hostname}
        </a>
      </CardContent>
    </Card>
  )
}
