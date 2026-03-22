import { useState, useRef } from "react"
import { BadgeCheck, Upload, X, Loader2, CheckCircle2, ShieldCheck, Star, Globe, Camera, AlertTriangle } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { cn } from "@/lib/utils"
import { useAuth } from "@/contexts/AuthContext"
import { supabase } from "@/integrations/supabase/client"
import { useToast } from "@/hooks/use-toast"
import confetti from "canvas-confetti"
import { CURRENCIES, detectCurrency, formatPrice, getAmountInSmallestUnit, type CurrencyInfo } from "@/lib/currencies"

type Step = "info" | "form" | "selfie" | "warning" | "success"

interface VerificationModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function VerificationModal({ open, onOpenChange }: VerificationModalProps) {
  const { user, profile, refreshProfile } = useAuth()
  const { toast } = useToast()
  const [step, setStep] = useState<Step>("info")
  const [idType, setIdType] = useState("")
  const [docFile, setDocFile] = useState<File | null>(null)
  const [docPreview, setDocPreview] = useState<string | null>(null)
  const [selfieFile, setSelfieFile] = useState<File | null>(null)
  const [selfiePreview, setSelfiePreview] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [currency, setCurrency] = useState<CurrencyInfo>(() => detectCurrency())
  const fileRef = useRef<HTMLInputElement>(null)
  const selfieRef = useRef<HTMLInputElement>(null)

  const isProfileComplete = !!(
    profile?.avatar_url &&
    profile?.name &&
    (profile?.whatsapp || profile?.email)
  )

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 10 * 1024 * 1024) {
      toast({ title: "File too large", description: "Max 10MB", variant: "destructive" })
      return
    }
    setDocFile(file)
    setDocPreview(file.name)
  }

  const handleSelfieChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 10 * 1024 * 1024) {
      toast({ title: "File too large", description: "Max 10MB", variant: "destructive" })
      return
    }
    setSelfieFile(file)
    setSelfiePreview(URL.createObjectURL(file))
  }

  const fireConfetti = () => {
    const end = Date.now() + 1500
    const frame = () => {
      confetti({ particleCount: 3, angle: 60, spread: 55, origin: { x: 0, y: 0.7 } })
      confetti({ particleCount: 3, angle: 120, spread: 55, origin: { x: 1, y: 0.7 } })
      if (Date.now() < end) requestAnimationFrame(frame)
    }
    frame()
  }

  const handleProceedToPayment = async () => {
    if (!idType || !docFile || !selfieFile || !user) return
    setLoading(true)

    try {
      // Upload ID document
      const ext = docFile.name.split(".").pop()
      const path = `${user.id}/id-document.${ext}`
      const { error: uploadError } = await supabase.storage
        .from("verification-docs")
        .upload(path, docFile, { upsert: true })
      if (uploadError) throw uploadError
      const { data: urlData } = supabase.storage.from("verification-docs").getPublicUrl(path)
      const docUrl = urlData.publicUrl

      // Upload selfie
      const selfieExt = selfieFile.name.split(".").pop()
      const selfiePath = `${user.id}/selfie.${selfieExt}`
      const { error: selfieUploadError } = await supabase.storage
        .from("verification-docs")
        .upload(selfiePath, selfieFile, { upsert: true })
      if (selfieUploadError) throw selfieUploadError
      const { data: selfieUrlData } = supabase.storage.from("verification-docs").getPublicUrl(selfiePath)
      const selfieUrl = selfieUrlData.publicUrl

      const options = {
        key: "rzp_test_STRRNVXzJapbBH",
        amount: getAmountInSmallestUnit(currency),
        currency: currency.code,
        name: "VolunteerHub",
        description: "Organization Verification Fee",
        handler: async () => {
          const { error: updateError } = await supabase
            .from("users")
            .update({
              verification_status: "pending",
              id_type: idType,
              id_document_url: docUrl,
              selfie_url: selfieUrl,
            } as any)
            .eq("id", user.id)
          if (updateError) throw updateError

          await refreshProfile()
          setStep("success")
          setTimeout(fireConfetti, 300)
          setLoading(false)
        },
        prefill: {
          email: profile?.email || "",
          contact: profile?.whatsapp || "",
        },
        theme: { color: "#7c3aed" },
        modal: {
          ondismiss: () => setLoading(false),
        },
      }

      const rzp = new (window as any).Razorpay(options)
      rzp.open()
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" })
      setLoading(false)
    }
  }

  const handleClose = (val: boolean) => {
    if (!val) {
      setTimeout(() => {
        setStep("info")
        setIdType("")
        setDocFile(null)
        setDocPreview(null)
        setSelfieFile(null)
        setSelfiePreview(null)
      }, 200)
    }
    onOpenChange(val)
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className={cn(
        "sm:max-w-md rounded-2xl border-0 overflow-hidden p-0",
        !isProfileComplete && "animate-shake"
      )}>
        <div className="h-2 w-full bg-gradient-to-r from-purple-500 via-pink-500 to-cyan-400" />

        <div className="p-6">
        {!isProfileComplete ? (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-foreground">
                <BadgeCheck className="h-5 w-5 text-pink-500" /> Get Verified
              </DialogTitle>
              <DialogDescription>Complete your profile first.</DialogDescription>
            </DialogHeader>
            <div className="py-6 text-center">
              <div className="mx-auto mb-4 h-14 w-14 rounded-full bg-gradient-to-br from-pink-500/20 to-red-500/20 flex items-center justify-center animate-shake">
                <X className="h-6 w-6 text-pink-500" />
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Please complete your profile before requesting verification.
              </p>
              <p className="text-xs text-muted-foreground mt-2">
                Required: Profile image, company name, description, and contact info.
              </p>
            </div>
            <Button variant="outline" className="w-full rounded-xl border-pink-500/30 text-pink-500 hover:bg-pink-500/10" onClick={() => handleClose(false)}>
              Close
            </Button>
          </>
        ) : step === "info" ? (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-foreground">
                <BadgeCheck className="h-5 w-5 text-purple-500" /> Get Verified
              </DialogTitle>
              <DialogDescription>Verify your organization to build trust.</DialogDescription>
            </DialogHeader>
            <div className="py-4 space-y-4">
              <div className="rounded-xl bg-gradient-to-br from-purple-500/10 via-pink-500/10 to-cyan-400/10 border border-purple-500/20 p-5 text-center">
                <p className="text-sm text-muted-foreground mb-1">Verification Fee</p>
                <p className="text-3xl font-bold bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent">
                  {formatPrice(currency)}
                </p>
                <p className="text-xs text-muted-foreground mt-1">One-time payment</p>
                <div className="mt-3 flex items-center justify-center gap-2">
                  <Globe className="h-3.5 w-3.5 text-muted-foreground" />
                  <Select value={currency.code} onValueChange={(val) => {
                    const found = CURRENCIES.find(c => c.code === val)
                    if (found) setCurrency(found)
                  }}>
                    <SelectTrigger className="h-7 w-auto min-w-[130px] rounded-lg text-xs bg-background/50 border-purple-500/20 px-2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CURRENCIES.map(c => (
                        <SelectItem key={c.code} value={c.code} className="text-xs">
                          {c.symbol} {c.code} — {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-sm text-foreground rounded-lg p-2.5 bg-gradient-to-r from-purple-500/5 to-transparent">
                  <div className="h-7 w-7 rounded-full bg-purple-500/15 flex items-center justify-center shrink-0">
                    <ShieldCheck className="h-3.5 w-3.5 text-purple-500" />
                  </div>
                  <span>Verified badge on your profile</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-foreground rounded-lg p-2.5 bg-gradient-to-r from-cyan-500/5 to-transparent">
                  <div className="h-7 w-7 rounded-full bg-cyan-500/15 flex items-center justify-center shrink-0">
                    <Star className="h-3.5 w-3.5 text-cyan-500" />
                  </div>
                  <span>Increased trust from volunteers</span>
                </div>
              </div>
            </div>
            <Button className="w-full rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white border-0" onClick={() => setStep("form")}>
              Proceed
            </Button>
          </>
        ) : step === "form" ? (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-foreground">
                <BadgeCheck className="h-5 w-5 text-purple-500" /> Upload ID Document
              </DialogTitle>
              <DialogDescription>Step 1 of 2 — Upload your identification document.</DialogDescription>
            </DialogHeader>
            <div className="py-2 space-y-4">
              <div>
                <Label className="text-sm text-foreground">ID Type</Label>
                <Select value={idType} onValueChange={setIdType}>
                  <SelectTrigger className="mt-1 rounded-xl bg-purple-500/5 border-purple-500/20 focus:ring-purple-500/30">
                    <SelectValue placeholder="Select ID type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="passport">Passport</SelectItem>
                    <SelectItem value="national_id">National ID</SelectItem>
                    <SelectItem value="driving_license">Driving License</SelectItem>
                    <SelectItem value="company_registration">Company Registration Proof</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-sm text-foreground">Upload ID Document</Label>
                {docPreview ? (
                  <div className="mt-1 flex items-center gap-2 rounded-xl border border-green-500/30 bg-green-500/5 p-3">
                    <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0" />
                    <span className="text-sm text-foreground truncate flex-1">{docPreview}</span>
                    <button
                      type="button"
                      onClick={() => { setDocFile(null); setDocPreview(null); if (fileRef.current) fileRef.current.value = "" }}
                      className="h-6 w-6 rounded-full bg-muted flex items-center justify-center hover:bg-muted-foreground/20 transition-colors"
                    >
                      <X className="h-3 w-3 text-foreground" />
                    </button>
                  </div>
                ) : (
                  <label
                    htmlFor="doc-upload"
                    className="mt-1 flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-purple-500/30 bg-purple-500/5 py-6 cursor-pointer hover:border-pink-500/50 hover:bg-pink-500/5 transition-colors"
                  >
                    <Upload className="h-6 w-6 text-purple-400 mb-1" />
                    <p className="text-sm text-muted-foreground">Click to upload document</p>
                    <p className="text-xs text-muted-foreground mt-0.5">PDF, JPG, PNG up to 10MB</p>
                  </label>
                )}
                <input id="doc-upload" ref={fileRef} type="file" accept="image/*,.pdf" className="hidden" onChange={handleFileChange} />
              </div>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1 rounded-xl border-purple-500/20" onClick={() => setStep("info")}>
                Back
              </Button>
              <Button
                className="flex-1 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white border-0"
                disabled={!idType || !docFile}
                onClick={() => setStep("selfie")}
              >
                Next
              </Button>
            </div>
          </>
        ) : step === "selfie" ? (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-foreground">
                <Camera className="h-5 w-5 text-purple-500" /> Selfie with Document
              </DialogTitle>
              <DialogDescription>Step 2 of 2 — Take a selfie holding your ID document.</DialogDescription>
            </DialogHeader>
            <div className="py-2 space-y-4">
              <div className="rounded-xl bg-purple-500/5 border border-purple-500/20 p-4 text-center">
                <p className="text-sm text-muted-foreground">
                  Please upload a clear photo of yourself holding the ID document you submitted in the previous step.
                </p>
              </div>
              <div>
                <Label className="text-sm text-foreground">Upload Selfie</Label>
                {selfiePreview ? (
                  <div className="mt-1 relative">
                    <img
                      src={selfiePreview}
                      alt="Selfie preview"
                      className="w-full h-40 object-cover rounded-xl border border-green-500/30"
                    />
                    <button
                      type="button"
                      onClick={() => { setSelfieFile(null); setSelfiePreview(null); if (selfieRef.current) selfieRef.current.value = "" }}
                      className="absolute top-2 right-2 h-6 w-6 rounded-full bg-background/80 flex items-center justify-center hover:bg-muted transition-colors"
                    >
                      <X className="h-3 w-3 text-foreground" />
                    </button>
                  </div>
                ) : (
                  <label
                    htmlFor="selfie-upload"
                    className="mt-1 flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-purple-500/30 bg-purple-500/5 py-6 cursor-pointer hover:border-pink-500/50 hover:bg-pink-500/5 transition-colors"
                  >
                    <Camera className="h-6 w-6 text-purple-400 mb-1" />
                    <p className="text-sm text-muted-foreground">Click to upload selfie</p>
                    <p className="text-xs text-muted-foreground mt-0.5">JPG, PNG up to 10MB</p>
                  </label>
                )}
                <input id="selfie-upload" ref={selfieRef} type="file" accept="image/*" className="hidden" onChange={handleSelfieChange} />
              </div>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1 rounded-xl border-purple-500/20" onClick={() => setStep("form")}>
                Back
              </Button>
              <Button
                className="flex-1 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white border-0"
                disabled={!selfieFile}
                onClick={() => setStep("warning")}
              >
                Next
              </Button>
            </div>
          </>
        ) : step === "warning" ? (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-foreground">
                <AlertTriangle className="h-5 w-5 text-yellow-500" /> Important Notice
              </DialogTitle>
              <DialogDescription>Please read carefully before proceeding.</DialogDescription>
            </DialogHeader>
            <div className="py-4 space-y-3">
              <div className="rounded-xl bg-yellow-500/10 border border-yellow-500/30 p-4 space-y-3">
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="h-4 w-4 text-yellow-500 shrink-0 mt-0.5" />
                  <p className="text-sm text-foreground leading-relaxed">
                    VolunteerHub reserves the right to <span className="font-semibold">cancel your verification</span> at any time if you are found violating our community guidelines.
                  </p>
                </div>
                <div className="flex items-start gap-2.5">
                  <X className="h-4 w-4 text-destructive shrink-0 mt-0.5" />
                  <p className="text-sm text-foreground leading-relaxed">
                    Submitting <span className="font-semibold">fake, misleading, or misused information</span> — including joke submissions — will result in your verification being <span className="font-semibold text-destructive">permanently rejected</span>.
                  </p>
                </div>
                <div className="flex items-start gap-2.5">
                  <ShieldCheck className="h-4 w-4 text-destructive shrink-0 mt-0.5" />
                  <p className="text-sm text-foreground leading-relaxed">
                    In such cases, <span className="font-semibold text-destructive">no refund</span> will be issued. The verification fee is non-refundable as a policy measure.
                  </p>
                </div>
              </div>
              <p className="text-xs text-muted-foreground text-center">
                By proceeding, you confirm that all information provided is accurate and genuine.
              </p>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1 rounded-xl border-yellow-500/20" onClick={() => setStep("selfie")}>
                Back
              </Button>
              <Button
                className="flex-1 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white border-0"
                disabled={loading}
                onClick={handleProceedToPayment}
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "I Agree & Pay"}
              </Button>
            </div>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-foreground">
                <CheckCircle2 className="h-5 w-5 text-green-500" /> Payment Successful
              </DialogTitle>
              <DialogDescription>Your request has been submitted.</DialogDescription>
            </DialogHeader>
            <div className="py-6 text-center">
              <div className="mx-auto mb-4 h-16 w-16 rounded-full bg-gradient-to-br from-green-400/20 to-cyan-400/20 flex items-center justify-center">
                <CheckCircle2 className="h-8 w-8 text-green-500" />
              </div>
              <p className="text-base text-foreground font-semibold mb-1">
                Congratulations! 🎉
              </p>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Your verification request is under review. Our team will get back to you shortly.
              </p>
            </div>
            <Button className="w-full rounded-xl bg-gradient-to-r from-green-500 to-cyan-500 hover:from-green-600 hover:to-cyan-600 text-white border-0" onClick={() => handleClose(false)}>
              Done
            </Button>
          </>
        )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
