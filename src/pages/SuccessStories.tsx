import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
import type { SuccessStory } from "@/lib/types/database"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog"
import { Heart, Plus, User } from "lucide-react"

const DEMO_STORIES: SuccessStory[] = [
  { id: "1", created_at: "2024-01-15", author_name: "Maria S.", diagnosis: "Breast Cancer Stage II", story: "After 8 months of treatment, I am now 2 years cancer-free. The support I received from my family and medical team was incredible. Stay strong — there is hope.", treatment_duration: "8 months", is_anonymous: false, approved: true, user_id: null },
  { id: "2", created_at: "2024-03-20", author_name: "Anonymous", diagnosis: "Leukemia", story: "I was diagnosed at 34 and given a very uncertain prognosis. Today, 3 years later, I'm running half-marathons. Never stop fighting.", treatment_duration: "18 months", is_anonymous: true, approved: true, user_id: null },
]

export function SuccessStories() {
  const [stories, setStories] = useState<SuccessStory[]>(DEMO_STORIES)
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({
    author_name: "", diagnosis: "", story: "", treatment_duration: "", is_anonymous: false,
  })

  useEffect(() => {
    fetchStories()
  }, [])

  async function fetchStories() {
    const { data } = await supabase
      .from("success_stories")
      .select("*")
      .eq("approved", true)
      .order("created_at", { ascending: false })
    if (data && data.length > 0) setStories(data)
    setLoading(false)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    await supabase.from("success_stories").insert({
      ...form,
      author_name: form.is_anonymous ? "Anonymous" : form.author_name,
      treatment_duration: form.treatment_duration || null,
      approved: false,
      user_id: null,
    })
    setForm({ author_name: "", diagnosis: "", story: "", treatment_duration: "", is_anonymous: false })
    setOpen(false)
    alert("Your story has been submitted for review. Thank you for sharing!")
  }

  return (
    <div className="py-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Success Stories</h1>
          <p className="text-sm text-[--color-muted-foreground]">Inspiration from survivors</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm"><Plus className="h-4 w-4 mr-1" />Share Story</Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle>Share Your Story</DialogTitle></DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-lg bg-[--color-muted]">
                <div>
                  <p className="text-sm font-medium">Stay anonymous</p>
                  <p className="text-xs text-[--color-muted-foreground]">Your name won't be shown</p>
                </div>
                <Switch checked={form.is_anonymous} onCheckedChange={v => setForm(f => ({ ...f, is_anonymous: v }))} />
              </div>
              {!form.is_anonymous && (
                <div className="space-y-1">
                  <Label>Your Name *</Label>
                  <Input required={!form.is_anonymous} value={form.author_name} onChange={e => setForm(f => ({ ...f, author_name: e.target.value }))} />
                </div>
              )}
              <div className="space-y-1">
                <Label>Diagnosis *</Label>
                <Input required value={form.diagnosis} onChange={e => setForm(f => ({ ...f, diagnosis: e.target.value }))} />
              </div>
              <div className="space-y-1">
                <Label>Treatment Duration</Label>
                <Input placeholder="e.g. 6 months" value={form.treatment_duration} onChange={e => setForm(f => ({ ...f, treatment_duration: e.target.value }))} />
              </div>
              <div className="space-y-1">
                <Label>Your Story *</Label>
                <Textarea required rows={5} placeholder="Share your journey, what helped you, and words of encouragement..." value={form.story} onChange={e => setForm(f => ({ ...f, story: e.target.value }))} />
              </div>
              <DialogFooter><Button type="submit">Submit Story</Button></DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="p-4 rounded-xl bg-purple-50 border border-purple-100">
        <div className="flex items-center gap-2 text-purple-700 mb-1">
          <Heart className="h-4 w-4 fill-current" />
          <span className="text-sm font-semibold">You are not alone</span>
        </div>
        <p className="text-sm text-purple-600">Every story here is a reminder that recovery is possible. Share yours to inspire others.</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12 text-[--color-muted-foreground]">
          <Heart className="h-5 w-5 animate-pulse mr-2" /> Loading...
        </div>
      ) : (
        <div className="space-y-4">
          {stories.map(story => (
            <Card key={story.id}>
              <CardHeader className="pb-2">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-full bg-purple-100 flex items-center justify-center shrink-0">
                    <User className="h-4 w-4 text-purple-600" />
                  </div>
                  <div className="min-w-0">
                    <CardTitle className="text-sm">{story.author_name}</CardTitle>
                    <CardDescription className="text-xs">{story.diagnosis}</CardDescription>
                  </div>
                  {story.treatment_duration && <Badge variant="success" className="ml-auto shrink-0">{story.treatment_duration}</Badge>}
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <p className="text-sm leading-relaxed text-[--color-foreground]">{story.story}</p>
                <p className="mt-2 text-xs text-[--color-muted-foreground]">{new Date(story.created_at).toLocaleDateString("en-US", { year: "numeric", month: "long" })}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
