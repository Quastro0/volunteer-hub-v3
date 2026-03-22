import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useUpdateOpportunity } from "@/hooks/useOpportunities"
import { useToast } from "@/hooks/use-toast"
import { Loader2 } from "lucide-react"

const CURRENCY_OPTIONS = [
  { code: "INR", symbol: "₹" },
  { code: "USD", symbol: "$" },
  { code: "EUR", symbol: "€" },
  { code: "GBP", symbol: "£" },
  { code: "AUD", symbol: "A$" },
  { code: "CAD", symbol: "C$" },
  { code: "AED", symbol: "د.إ" },
]

interface EditOpportunityDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  opportunity: {
    id: string
    title: string
    description: string
    location: string
    rawDate: string
    amount?: string
    slots: number
  } | null
}

export function EditOpportunityDialog({ open, onOpenChange, opportunity }: EditOpportunityDialogProps) {
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [location, setLocation] = useState("")
  const [date, setDate] = useState("")
  const [currency, setCurrency] = useState("₹")
  const [rawAmount, setRawAmount] = useState("")
  const [slots, setSlots] = useState("")
  const updateOpp = useUpdateOpportunity()
  const { toast } = useToast()

  useEffect(() => {
    if (opportunity) {
      setTitle(opportunity.title)
      setDescription(opportunity.description)
      setLocation(opportunity.location)
      setDate(opportunity.rawDate)
      // Parse existing amount like "₹500" into currency symbol + number
      const amt = opportunity.amount || ""
      const matched = CURRENCY_OPTIONS.find(c => amt.startsWith(c.symbol))
      if (matched) {
        setCurrency(matched.symbol)
        setRawAmount(amt.slice(matched.symbol.length))
      } else {
        setCurrency("₹")
        setRawAmount(amt.replace(/[^0-9.]/g, ""))
      }
      setSlots(String(opportunity.slots))
    }
  }, [opportunity])

  const handleSave = async () => {
    if (!opportunity) return
    try {
      await updateOpp.mutateAsync({
        id: opportunity.id,
        title,
        description,
        location,
        date,
        amount: rawAmount ? `${currency}${rawAmount}` : null,
        slots: parseInt(slots) || 0,
      })
      toast({ title: "Updated", description: "Opportunity updated successfully." })
      onOpenChange(false)
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" })
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Opportunity</DialogTitle>
        </DialogHeader>
        <div className="grid gap-3 py-2">
          <div>
            <Label htmlFor="edit-title">Title</Label>
            <Input id="edit-title" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="edit-desc">Description</Label>
            <Textarea id="edit-desc" value={description} onChange={(e) => setDescription(e.target.value)} rows={3} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="edit-location">Location</Label>
              <Input id="edit-location" value={location} onChange={(e) => setLocation(e.target.value)} />
            </div>
            <div>
              <Label htmlFor="edit-date">Date</Label>
              <Input id="edit-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="edit-amount">Amount (per day)</Label>
              <div className="flex gap-1">
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="h-10 rounded-md border border-input bg-background px-2 text-sm"
                >
                  {CURRENCY_OPTIONS.map(c => (
                    <option key={c.code} value={c.symbol}>{c.symbol} {c.code}</option>
                  ))}
                </select>
                <Input id="edit-amount" type="number" value={rawAmount} onChange={(e) => setRawAmount(e.target.value)} placeholder="0" />
              </div>
            </div>
            <div>
              <Label htmlFor="edit-slots">Slots</Label>
              <Input id="edit-slots" type="number" value={slots} onChange={(e) => setSlots(e.target.value)} />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSave} disabled={updateOpp.isPending}>
            {updateOpp.isPending && <Loader2 className="h-4 w-4 mr-1 animate-spin" />}
            Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
