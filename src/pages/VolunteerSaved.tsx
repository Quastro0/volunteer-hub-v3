import { motion } from "framer-motion"
import { Bookmark, Loader2 } from "lucide-react"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { OpportunityCard } from "@/components/opportunity-card"
import { useSavedOpportunities } from "@/hooks/useSavedOpportunities"
import { mapOpportunity } from "@/hooks/useOpportunities"

const VolunteerSaved = () => {
  const { data: savedRows, isLoading } = useSavedOpportunities()
  const saved = savedRows?.map((row: any) => mapOpportunity(row.opportunities)).filter(Boolean) || []

  return (
    <div className="min-h-screen bg-background">
      <DashboardSidebar type="volunteer" />
      <main className="lg:pl-64 pt-16 lg:pt-0">
        <div className="p-6 lg:p-8 max-w-7xl mx-auto">
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
            <h1 className="text-2xl lg:text-3xl font-bold text-foreground mb-1">Saved Opportunities</h1>
            <p className="text-muted-foreground">Opportunities you have bookmarked for later.</p>
          </motion.div>

          {isLoading ? (
            <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
          ) : saved.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {saved.map((opp: any, i: number) => (
                <OpportunityCard key={opp.id} opportunity={opp} index={i} />
              ))}
            </div>
          ) : (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center py-20 text-center">
              <div className="h-16 w-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
                <Bookmark className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-1">No saved opportunities</h3>
              <p className="text-sm text-muted-foreground">Bookmark opportunities to see them here.</p>
            </motion.div>
          )}
        </div>
      </main>
    </div>
  )
}

export default VolunteerSaved
