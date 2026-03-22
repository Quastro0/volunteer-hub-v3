import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { motion } from "framer-motion"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

const faqs = [
  {
    question: "What is VolunteerHub?",
    answer:
      "VolunteerHub is a platform that connects volunteers with organizations hosting events, concerts, NGOs, and corporate experiences. You can browse opportunities, apply, and make a real impact in your community.",
  },
  {
    question: "How do I sign up as a volunteer?",
    answer:
      "Simply click the 'Sign Up' button on the top right, create your account with your email, and start exploring available volunteer opportunities from your dashboard.",
  },
  {
    question: "Can organizations post opportunities?",
    answer:
      "Yes! Organizations can sign up as a company, access their company dashboard, and post volunteer opportunities for events, community work, and more.",
  },
  {
    question: "Is VolunteerHub free to use?",
    answer:
      "Yes, VolunteerHub is completely free for both volunteers and organizations. Our goal is to make volunteering accessible to everyone.",
  },
  {
    question: "How do I apply for an opportunity?",
    answer:
      "After logging in as a volunteer, browse the available opportunities in your dashboard, view the details, and click 'Apply Now' to submit your application.",
  },
  {
    question: "What types of opportunities are available?",
    answer:
      "We offer a wide range of opportunities including concerts and music festivals, NGO and charity work, corporate social responsibility events, community service projects, and educational programs.",
  },
  {
    question: "Can I save opportunities and apply later?",
    answer:
      "Yes! You can save opportunities to your 'Saved' list in your volunteer dashboard and come back to apply whenever you're ready.",
  },
  {
    question: "How do organizations select volunteers?",
    answer:
      "Organizations can review all applications from their company dashboard, view volunteer profiles, and accept or decline applicants based on their requirements.",
  },
  {
    question: "Are the volunteering opportunities paid?",
    answer:
      "Some opportunities are paid while others are unpaid. Each listing clearly indicates whether it is a paid or unpaid position, along with the compensation details if applicable.",
  },
  {
    question: "How can I trust an opportunity listed on VolunteerHub?",
    answer:
      "Every organization on VolunteerHub can go through a verification process. Look for the verified badge (blue checkmark) on opportunity cards and detail pages — it means the company has been identity-verified by our team. You can also visit the organization's public profile to see how many events they've hosted, read their description, and check their website before applying.",
  },
  {
    question: "How can I contact VolunteerHub for support?",
    answer:
      "You can reach us via email at support@volunteerhub.com, call us at +91 98765 43210, or visit our Contact page for more details.",
  },
]

const FAQPage = () => {
  return (
    <main className="min-h-screen">
      <Navbar />

      <section className="pt-32 pb-24">
        <div className="mx-auto max-w-3xl px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <span className="inline-block text-sm font-medium text-primary mb-3 tracking-wide uppercase">
              FAQ
            </span>
            <h1 className="text-4xl sm:text-5xl font-bold text-foreground mb-4 text-balance">
              Frequently Asked Questions
            </h1>
            <p className="text-muted-foreground max-w-md mx-auto leading-relaxed">
              Everything you need to know about VolunteerHub.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <Accordion type="single" collapsible className="w-full">
              {faqs.map((faq, i) => (
                <AccordionItem key={i} value={`item-${i}`}>
                  <AccordionTrigger className="text-left text-foreground">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </motion.div>
        </div>
      </section>

      <Footer />
    </main>
  )
}

export default FAQPage
