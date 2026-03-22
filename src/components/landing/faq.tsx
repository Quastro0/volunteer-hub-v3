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
      "Simply click the 'Sign Up' button, create your account, and start exploring available volunteer opportunities from your dashboard.",
  },
  {
    question: "Can organizations post opportunities?",
    answer:
      "Yes! Organizations can sign up, access their company dashboard, and post volunteer opportunities for events, community work, and more.",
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
    question: "What types of volunteering categories are available?",
    answer:
      "We offer opportunities across concerts, festivals, NGOs, corporate events, and community work — so there's something for everyone.",
  },
  {
    question: "How can I contact VolunteerHub for support?",
    answer:
      "You can reach us via email at support@volunteerhub.com, call us at +91 98765 43210, or visit our Contact page for more details.",
  },
]

export function FAQ() {
  return (
    <section id="faq" className="py-24">
      <div className="mx-auto max-w-3xl px-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="inline-block text-sm font-medium text-primary mb-3 tracking-wide uppercase">
            Support
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4 text-balance">
            Frequently Asked Questions
          </h2>
          <p className="text-muted-foreground max-w-md mx-auto leading-relaxed">
            Got questions? We've got answers.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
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
  )
}
