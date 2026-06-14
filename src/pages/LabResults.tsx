import { useEffect, useRef, useState } from "react"
import { supabase } from "@/lib/supabase"
import type { LabResult } from "@/lib/types/database"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import { FlaskConical, Upload, FileText, ChevronDown, ChevronUp } from "lucide-react"
import * as pdfjsLib from "pdfjs-dist"

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString()

const DEMO_PATIENT_ID = "demo-patient"

interface ParsedRow {
  test: string
  value: string
  unit: string
  reference: string
  flag: "normal" | "high" | "low" | "critical"
}

export function LabResults() {
  const [results, setResults] = useState<LabResult[]>([])
  const [loading, setLoading] = useState(true)
  const [extracting, setExtracting] = useState(false)
  const [progress, setProgress] = useState(0)
  const [expanded, setExpanded] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    fetchResults()
  }, [])

  async function fetchResults() {
    const { data } = await supabase
      .from("lab_results")
      .select("*")
      .eq("patient_id", DEMO_PATIENT_ID)
      .order("test_date", { ascending: false })
    setResults(data ?? [])
    setLoading(false)
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setExtracting(true)
    setProgress(10)

    try {
      const arrayBuffer = await file.arrayBuffer()
      setProgress(30)

      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise
      setProgress(50)

      let fullText = ""
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i)
        const content = await page.getTextContent()
        fullText += content.items.map((item) => ("str" in item ? item.str : "")).join(" ") + "\n"
        setProgress(50 + Math.round((i / pdf.numPages) * 30))
      }

      setProgress(80)
      const parsed = parseLabText(fullText)
      setProgress(90)

      const testDate = new Date().toISOString().split("T")[0]
      await supabase.from("lab_results").insert({
        patient_id: DEMO_PATIENT_ID,
        test_date: testDate,
        file_name: file.name,
        extracted_data: parsed as unknown as import("@/lib/types/database").Json,
        notes: null,
      })

      setProgress(100)
      await fetchResults()
    } catch (err) {
      console.error("PDF extraction failed:", err)
      alert("Could not extract text from this PDF. Make sure it is a text-based (not scanned) PDF.")
    } finally {
      setExtracting(false)
      setProgress(0)
      if (fileRef.current) fileRef.current.value = ""
    }
  }

  return (
    <div className="py-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Lab Results</h1>
          <p className="text-sm text-[--color-muted-foreground]">Upload PDFs to extract test data</p>
        </div>
        <Button size="sm" onClick={() => fileRef.current?.click()} disabled={extracting}>
          <Upload className="h-4 w-4 mr-1" />
          {extracting ? "Processing..." : "Upload PDF"}
        </Button>
        <input ref={fileRef} type="file" accept=".pdf" className="hidden" onChange={handleFileChange} />
      </div>

      {extracting && (
        <Card>
          <CardContent className="py-6 space-y-3">
            <div className="flex items-center gap-2 text-sm">
              <FileText className="h-4 w-4 text-[--color-primary] animate-pulse" />
              <span>Extracting text from PDF...</span>
            </div>
            <Progress value={progress} />
          </CardContent>
        </Card>
      )}

      <div className="p-4 rounded-xl bg-blue-50 border border-blue-100 text-sm text-blue-700">
        <strong>Tip:</strong> Upload a text-based lab report PDF. Scanned images won't extract correctly. Results are parsed automatically into a table.
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12 text-[--color-muted-foreground]">
          <FlaskConical className="h-5 w-5 animate-pulse mr-2" /> Loading...
        </div>
      ) : results.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center gap-3">
            <FlaskConical className="h-10 w-10 text-[--color-muted-foreground]" />
            <p className="text-[--color-muted-foreground]">No lab results yet. Upload a PDF to get started.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {results.map(result => {
            const rows = (result.extracted_data as unknown as ParsedRow[]) ?? []
            const isOpen = expanded === result.id
            const abnormal = rows.filter(r => r.flag !== "normal").length
            return (
              <Card key={result.id}>
                <CardHeader className="pb-2 cursor-pointer" onClick={() => setExpanded(isOpen ? null : result.id)}>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-base">{result.file_name ?? "Lab Report"}</CardTitle>
                      <CardDescription>{new Date(result.test_date).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      {abnormal > 0 && <Badge variant="warning">{abnormal} abnormal</Badge>}
                      <Badge variant="secondary">{rows.length} tests</Badge>
                      {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </div>
                  </div>
                </CardHeader>
                {isOpen && rows.length > 0 && (
                  <CardContent className="pt-0">
                    <Separator className="mb-3" />
                    <div className="overflow-x-auto -mx-2">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-[--color-border]">
                            <th className="text-left py-2 px-2 text-xs font-semibold text-[--color-muted-foreground]">Test</th>
                            <th className="text-right py-2 px-2 text-xs font-semibold text-[--color-muted-foreground]">Value</th>
                            <th className="text-right py-2 px-2 text-xs font-semibold text-[--color-muted-foreground]">Unit</th>
                            <th className="text-right py-2 px-2 text-xs font-semibold text-[--color-muted-foreground]">Reference</th>
                            <th className="py-2 px-2" />
                          </tr>
                        </thead>
                        <tbody>
                          {rows.map((row, i) => (
                            <tr key={i} className="border-b border-[--color-border]/50 last:border-0">
                              <td className="py-2 px-2 font-medium">{row.test}</td>
                              <td className="py-2 px-2 text-right tabular-nums">{row.value}</td>
                              <td className="py-2 px-2 text-right text-[--color-muted-foreground]">{row.unit}</td>
                              <td className="py-2 px-2 text-right text-[--color-muted-foreground] text-xs">{row.reference}</td>
                              <td className="py-2 px-2 text-right">
                                {row.flag !== "normal" && (
                                  <Badge variant={row.flag === "critical" ? "destructive" : "warning"} className="text-xs">
                                    {row.flag.toUpperCase()}
                                  </Badge>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                )}
                {isOpen && rows.length === 0 && (
                  <CardContent className="pt-0">
                    <p className="text-sm text-[--color-muted-foreground]">No structured data could be extracted from this PDF.</p>
                  </CardContent>
                )}
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}

function parseLabText(text: string): ParsedRow[] {
  const rows: ParsedRow[] = []
  const lines = text.split(/\n+/).map(l => l.trim()).filter(Boolean)

  // Heuristic: look for lines that contain a number followed by optional unit and optional reference range
  const valuePattern = /([A-Za-z][A-Za-z0-9\s\(\)\/\-\.]+?)\s+([\d\.]+)\s*([a-zA-Z\/µ%]*)\s*(?:([\d\.\-\s<>]+))?\s*(H|L|HH|LL|HIGH|LOW|CRITICAL)?\s*$/i

  for (const line of lines) {
    const m = line.match(valuePattern)
    if (!m) continue

    const test = m[1].trim()
    const value = m[2].trim()
    const unit = (m[3] ?? "").trim()
    const reference = (m[4] ?? "").trim()
    const flagRaw = (m[5] ?? "").trim().toUpperCase()

    if (test.length < 2 || test.length > 60) continue
    if (isNaN(parseFloat(value))) continue

    let flag: ParsedRow["flag"] = "normal"
    if (flagRaw === "HH" || flagRaw === "CRITICAL") flag = "critical"
    else if (flagRaw === "H" || flagRaw === "HIGH") flag = "high"
    else if (flagRaw === "L" || flagRaw === "LOW" || flagRaw === "LL") flag = "low"

    rows.push({ test, value, unit, reference, flag })
  }

  return rows
}
