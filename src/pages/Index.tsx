import { Navbar } from "@/components/navbar"
import { Hero } from "@/components/landing/hero"
import { HowItWorks } from "@/components/landing/how-it-works"
import { Categories } from "@/components/landing/categories"
import { FAQ } from "@/components/landing/faq"
import { Footer } from "@/components/footer"

const Index = () => {
  return (
    <main className="min-h-screen">
      <Navbar />
      <Hero />
      <HowItWorks />
      <Categories />
      <FAQ />
      <Footer />
    </main>
  )
}

export default Index
