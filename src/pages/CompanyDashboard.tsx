import { useState, useRef } from "react"
import { motion } from "framer-motion"
import { Upload, CheckCircle, Loader2, X, ImageIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { categories } from "@/lib/data"
import { categoryDefaultImages } from "@/lib/category-images"
import { useCreateOpportunity } from "@/hooks/useOpportunities"
import { useAuth } from "@/contexts/AuthContext"
import { useToast } from "@/hooks/use-toast"
import { supabase } from "@/integrations/supabase/client"

const CURRENCY_OPTIONS = [
  { code: "INR", symbol: "₹", name: "Indian Rupee" },
  { code: "USD", symbol: "$", name: "US Dollar" },
  { code: "EUR", symbol: "€", name: "Euro" },
  { code: "GBP", symbol: "£", name: "British Pound" },
  { code: "AUD", symbol: "A$", name: "Australian Dollar" },
  { code: "CAD", symbol: "C$", name: "Canadian Dollar" },
  { code: "AED", symbol: "د.إ", name: "UAE Dirham" },
]

const CompanyDashboard = () => {
  const [submitted, setSubmitted] = useState(false)
  const [paymentType, setPaymentType] = useState("unpaid")
  const [selectedCategory, setSelectedCategory] = useState("community")
  const [selectedCurrency, setSelectedCurrency] = useState("INR")
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const createOpp = useCreateOpportunity()
  const { user } = useAuth()
  const { toast } = useToast()

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 10 * 1024 * 1024) {
      toast({ title: "File too large", description: "Max 10MB", variant: "destructive" })
      return
    }
    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
  }

  const removeImage = () => {
    setImageFile(null)
    setImagePreview(null)
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  const uploadImage = async (): Promise<string | null> => {
    if (!imageFile || !user) return null
    const ext = imageFile.name.split(".").pop()
    const path = `${user.id}/${Date.now()}.${ext}`
    const { error } = await supabase.storage.from("opportunity-images").upload(path, imageFile)
    if (error) throw error
    const { data } = supabase.storage.from("opportunity-images").getPublicUrl(path)
    return data.publicUrl
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const formData = new FormData(form)

    try {
      setUploading(true)
      let imageUrl: string | null = null
      if (imageFile) {
        imageUrl = await uploadImage()
      }

      const currency = CURRENCY_OPTIONS.find(c => c.code === selectedCurrency) || CURRENCY_OPTIONS[0]
      const rawAmount = formData.get("amount") as string
      const amount = paymentType === "paid" && rawAmount ? `${currency.symbol}${rawAmount}` : null

      await createOpp.mutateAsync({
        title: formData.get("title") as string,
        description: formData.get("description") as string,
        location: formData.get("location") as string,
        date: formData.get("date") as string,
        amount,
        slots: parseInt(formData.get("slots") as string) || 10,
        category: selectedCategory,
        image_url: imageUrl || undefined,
      })
      setSubmitted(true)
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" })
    } finally {
      setUploading(false)
    }
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-background">
        <DashboardSidebar type="company" />
        <main className="lg:pl-64 pt-16 lg:pt-0">
          <div className="p-6 lg:p-8 max-w-3xl mx-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center justify-center py-20 text-center"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring", bounce: 0.5 }}
                className="h-20 w-20 rounded-full bg-emerald-500/10 flex items-center justify-center mb-6"
              >
                <CheckCircle className="h-10 w-10 text-emerald-500" />
              </motion.div>
              <h2 className="text-2xl font-bold text-foreground mb-2">Opportunity Posted!</h2>
              <p className="text-muted-foreground mb-6">
                Your opportunity is now live. Volunteers will start applying soon.
              </p>
              <Button
                onClick={() => { setSubmitted(false); setPaymentType("unpaid"); setSelectedCategory("community"); setSelectedCurrency("INR"); removeImage() }}
                className="rounded-xl bg-primary text-primary-foreground hover:bg-primary/90"
              >
                Post Another
              </Button>
            </motion.div>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <DashboardSidebar type="company" />
      <main className="lg:pl-64 pt-16 lg:pt-0">
        <div className="p-6 lg:p-8 max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h1 className="text-2xl lg:text-3xl font-bold text-foreground mb-1">Post an Opportunity</h1>
            <p className="text-muted-foreground">Create a new volunteer opportunity listing.</p>
          </motion.div>

          <motion.form
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="rounded-2xl bg-card border border-border p-6"
            onSubmit={handleSubmit}
          >
            <div className="flex flex-col gap-5">
              <div>
                <Label htmlFor="title" className="text-sm font-medium text-foreground">Title</Label>
                <Input name="title" id="title" placeholder="e.g. Backstage Crew for Summer Fest" className="mt-1 h-11 rounded-xl bg-muted/50 border-border text-foreground placeholder:text-muted-foreground" required />
              </div>

              <div>
                <Label htmlFor="description" className="text-sm font-medium text-foreground">Description</Label>
                <textarea name="description" id="description" rows={4} placeholder="Describe the opportunity, responsibilities, and what volunteers can expect..." className="mt-1 w-full rounded-xl bg-muted/50 border border-border p-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none resize-none" required />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <Label htmlFor="location" className="text-sm font-medium text-foreground">Location</Label>
                  <Input name="location" id="location" placeholder="e.g. Mumbai, India" className="mt-1 h-11 rounded-xl bg-muted/50 border-border text-foreground placeholder:text-muted-foreground" required />
                </div>
                <div>
                  <Label htmlFor="date" className="text-sm font-medium text-foreground">Date</Label>
                  <Input name="date" id="date" type="date" className="mt-1 h-11 rounded-xl bg-muted/50 border-border text-foreground" required />
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <Label className="text-sm font-medium text-foreground">Payment Type</Label>
                  <div className="grid grid-cols-2 gap-3 mt-1">
                    {["Paid", "Unpaid"].map((type) => (
                      <label key={type} className={`flex items-center justify-center rounded-xl border py-3 cursor-pointer hover:border-primary/50 transition-colors text-sm font-medium ${paymentType === type.toLowerCase() ? "border-primary bg-primary/10 text-primary" : "border-border bg-muted/50 text-foreground"}`}>
                        <input type="radio" name="payment" value={type.toLowerCase()} className="sr-only" checked={paymentType === type.toLowerCase()} onChange={() => setPaymentType(type.toLowerCase())} />
                        {type}
                      </label>
                    ))}
                  </div>
                </div>
                <div>
                  <Label htmlFor="slots" className="text-sm font-medium text-foreground">Volunteer Slots</Label>
                  <Input name="slots" id="slots" type="number" placeholder="e.g. 25" className="mt-1 h-11 rounded-xl bg-muted/50 border-border text-foreground placeholder:text-muted-foreground" required />
                </div>
              </div>

              {paymentType === "paid" && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
                  <Label className="text-sm font-medium text-foreground">Amount <span className="text-xs text-muted-foreground font-normal">(per day)</span></Label>
                  <div className="flex gap-2 mt-1">
                    <select
                      value={selectedCurrency}
                      onChange={(e) => setSelectedCurrency(e.target.value)}
                      className="h-11 rounded-xl bg-muted/50 border border-border px-3 text-sm text-foreground focus:border-primary focus:outline-none cursor-pointer min-w-[110px]"
                    >
                      {CURRENCY_OPTIONS.map((c) => (
                        <option key={c.code} value={c.code}>{c.symbol} {c.code}</option>
                      ))}
                    </select>
                    <Input name="amount" id="amount" type="number" min="1" placeholder="e.g. 500" className="h-11 rounded-xl bg-muted/50 border-border text-foreground placeholder:text-muted-foreground flex-1" required />
                  </div>
                </motion.div>
              )}

              <div>
                <Label className="text-sm font-medium text-foreground">Category</Label>
                <div className="flex flex-wrap gap-2 mt-1">
                  {categories.map((cat) => (
                    <label key={cat.id} className={`px-4 py-2 rounded-xl border cursor-pointer hover:border-primary/50 transition-colors text-sm font-medium ${selectedCategory === cat.id ? "border-primary bg-primary/10 text-primary" : "border-border bg-muted/50 text-foreground"}`}>
                      <input type="radio" name="category" value={cat.id} className="sr-only" checked={selectedCategory === cat.id} onChange={() => setSelectedCategory(cat.id)} />
                      {cat.name}
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium text-foreground">Cover Image</Label>
                <p className="text-xs text-muted-foreground mt-0.5 mb-2">If no banner is uploaded, a default image will be used based on the event category (e.g. concerts → concert image).</p>
                {imagePreview ? (
                  <div className="relative mt-1 rounded-xl overflow-hidden border border-border">
                    <img src={imagePreview} alt="Preview" className="w-full h-40 object-cover" />
                    <button type="button" onClick={removeImage} className="absolute top-2 right-2 h-7 w-7 rounded-full bg-background/80 flex items-center justify-center hover:bg-background transition-colors">
                      <X className="h-4 w-4 text-foreground" />
                    </button>
                  </div>
                ) : (
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="mt-1 flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-muted/30 py-10 cursor-pointer hover:border-primary/50 transition-colors"
                  >
                    <Upload className="h-8 w-8 text-muted-foreground mb-2" />
                    <p className="text-sm text-muted-foreground">Click to upload or drag and drop</p>
                    <p className="text-xs text-muted-foreground mt-1">PNG, JPG up to 10MB</p>
                  </div>
                )}
                <input ref={fileInputRef} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={handleImageSelect} />
              </div>

              {/* Show default image preview for selected category */}
              {!imagePreview && (
                <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/30 border border-border">
                  <img src={categoryDefaultImages[selectedCategory] || categoryDefaultImages.community} alt="Default" className="h-12 w-20 rounded-lg object-cover" />
                  <div>
                    <p className="text-xs font-medium text-foreground">Default banner preview</p>
                    <p className="text-xs text-muted-foreground">This image will be used if no cover is uploaded</p>
                  </div>
                </div>
              )}

              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Button type="submit" disabled={createOpp.isPending || uploading} className="w-full h-12 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 text-base font-medium">
                  {(createOpp.isPending || uploading) ? <Loader2 className="h-5 w-5 animate-spin" /> : "Publish Opportunity"}
                </Button>
              </motion.div>
            </div>
          </motion.form>
        </div>
      </main>
    </div>
  )
}

export default CompanyDashboard
