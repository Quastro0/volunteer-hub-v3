import { useState } from "react"
import { useSearchParams } from "react-router-dom"
import { motion } from "framer-motion"
import { Search, SlidersHorizontal, X, Loader2 } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { OpportunityCard } from "@/components/opportunity-card"
import { categories } from "@/lib/data"
import { useOpportunities } from "@/hooks/useOpportunities"

const OpportunitiesPage = () => {
  const [searchParams] = useSearchParams()
  const initialCategory = searchParams.get("category")
  const { data: opportunities = [], isLoading } = useOpportunities()

  const [search, setSearch] = useState("")
  const [paymentFilter, setPaymentFilter] = useState("All")
  const [statusFilter, setStatusFilter] = useState("All")
  const [sortOrder, setSortOrder] = useState("Default")
  const [categoryFilter, setCategoryFilter] = useState(
    initialCategory ? categories.find((c) => c.id === initialCategory)?.name || "All" : "All"
  )
  const [showFilters, setShowFilters] = useState(!!initialCategory)

  const filtered = opportunities
    .filter((opp) => {
      const matchesSearch =
        opp.title.toLowerCase().includes(search.toLowerCase()) ||
        opp.company.toLowerCase().includes(search.toLowerCase())
      const matchesPayment =
        paymentFilter === "All" ||
        (paymentFilter === "Paid" && opp.paid) ||
        (paymentFilter === "Unpaid" && !opp.paid)
      const matchesCategory =
        categoryFilter === "All" ||
        categories.find((c) => c.name === categoryFilter)?.id === opp.category
      const matchesStatus =
        statusFilter === "All" ||
        (statusFilter === "Active" && opp.status === "active") ||
        (statusFilter === "Closed" && opp.status === "closed")
      return matchesSearch && matchesPayment && matchesCategory && matchesStatus
    })
    .sort((a, b) => {
      if (sortOrder === "Default") return 0
      const dateA = a.rawDate ? new Date(a.rawDate).getTime() : 0
      const dateB = b.rawDate ? new Date(b.rawDate).getTime() : 0
      return sortOrder === "Newest First" ? dateB - dateA : dateA - dateB
    })

  const activeFilters = [paymentFilter, categoryFilter, statusFilter].filter((f) => f !== "All")

  return (
    <main className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-28 pb-16">
        <div className="mx-auto max-w-7xl px-4">
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
            <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-3 text-balance">
              All <span className="gradient-text">Opportunities</span>
            </h1>
            <p className="text-muted-foreground max-w-md mx-auto">Browse and apply to volunteer experiences across categories.</p>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="flex flex-col sm:flex-row gap-3 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search opportunities..." className="pl-10 h-11 rounded-xl bg-muted/50 border-border text-foreground placeholder:text-muted-foreground" />
            </div>
            <Button variant="outline" onClick={() => setShowFilters(!showFilters)} className="h-11 rounded-xl border-border text-foreground gap-2">
              <SlidersHorizontal className="h-4 w-4" /> Filters
              {activeFilters.length > 0 && <Badge className="ml-1 bg-primary text-primary-foreground text-xs h-5 w-5 p-0 flex items-center justify-center rounded-full">{activeFilters.length}</Badge>}
            </Button>
          </motion.div>

          {showFilters && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="mb-6 p-5 rounded-2xl bg-card border border-border">
              <div className="flex flex-col gap-4">
                <div className="flex flex-wrap gap-8">
                  <div>
                    <p className="text-sm font-medium text-foreground mb-2">Payment</p>
                    <div className="flex flex-wrap gap-2">
                      {["All", "Paid", "Unpaid"].map((opt) => (
                        <button key={opt} onClick={() => setPaymentFilter(opt)} className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${paymentFilter === opt ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"}`}>{opt}</button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground mb-2">Status</p>
                    <div className="flex flex-wrap gap-2">
                      {["All", "Active", "Closed"].map((opt) => (
                        <button key={opt} onClick={() => setStatusFilter(opt)} className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${statusFilter === opt ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"}`}>{opt}</button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground mb-2">Sort by Date</p>
                    <div className="flex flex-wrap gap-2">
                      {["Default", "Newest First", "Oldest First"].map((opt) => (
                        <button key={opt} onClick={() => setSortOrder(opt)} className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${sortOrder === opt ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"}`}>{opt}</button>
                      ))}
                    </div>
                  </div>
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground mb-2">Category</p>
                  <div className="flex flex-wrap gap-2">
                    {["All", ...categories.map((c) => c.name)].map((opt) => (
                      <button key={opt} onClick={() => setCategoryFilter(opt)} className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${categoryFilter === opt ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"}`}>{opt}</button>
                    ))}
                  </div>
                </div>
                {activeFilters.length > 0 && (
                  <button onClick={() => { setPaymentFilter("All"); setCategoryFilter("All"); setStatusFilter("All") }} className="flex items-center gap-1 text-sm text-destructive hover:underline self-start">
                    <X className="h-3 w-3" /> Clear all filters
                  </button>
                )}
              </div>
            </motion.div>
          )}

          <p className="text-sm text-muted-foreground mb-6">{filtered.length} {filtered.length === 1 ? "opportunity" : "opportunities"} found</p>

          {isLoading ? (
            <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
          ) : filtered.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((opp, i) => <OpportunityCard key={opp.id} opportunity={opp} index={i} />)}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="h-16 w-16 rounded-2xl bg-muted flex items-center justify-center mb-4"><Search className="h-8 w-8 text-muted-foreground" /></div>
              <h3 className="text-lg font-semibold text-foreground mb-1">No opportunities found</h3>
              <p className="text-sm text-muted-foreground">Try adjusting your filters.</p>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </main>
  )
}

export default OpportunitiesPage
