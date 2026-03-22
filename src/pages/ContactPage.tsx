import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { motion } from "framer-motion";
import { Mail, Phone, MapPin, Clock } from "lucide-react";

const contactDetails = [
  {
    icon: Phone,
    title: "Phone",
    lines: ["+91 98765 43210", "+91 11 2345 6789"],
    color: "#7C3AED",
  },
  {
    icon: Mail,
    title: "Email",
    lines: ["support@volunteerhub.com", "shashank.kuv@gmail.com"],
    color: "#06B6D4",
  },
  {
    icon: MapPin,
    title: "Address",
    lines: ["123 Volunteer Lane, Sector 15", "MUmbai, India 400042"],
    color: "#EC4899",
  },
  {
    icon: Clock,
    title: "Working Hours",
    lines: ["Mon – Fri: 9:00 AM – 6:00 PM", "Sat: 10:00 AM – 2:00 PM"],
    color: "#f59e0b",
  },
];

const ContactPage = () => {
  return (
    <main className="min-h-screen">
      <Navbar />

      <section className="pt-32 pb-24">
        <div className="mx-auto max-w-5xl px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <span className="inline-block text-sm font-medium text-primary mb-3 tracking-wide uppercase">Contact</span>
            <h1 className="text-4xl sm:text-5xl font-bold text-foreground mb-4 text-balance">Get in Touch</h1>
            <p className="text-lg text-muted-foreground max-w-lg mx-auto leading-relaxed">
              Have questions or need help? Reach out to us through any of the channels below.
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 gap-6 max-w-3xl mx-auto">
            {contactDetails.map((item, i) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
              >
                <motion.div
                  whileHover={{ y: -6 }}
                  className="rounded-2xl bg-card border border-border p-6 hover:border-primary/30 transition-all duration-300 h-full"
                >
                  <div
                    className="inline-flex h-14 w-14 items-center justify-center rounded-2xl mb-4"
                    style={{ backgroundColor: `${item.color}15` }}
                  >
                    <item.icon className="h-7 w-7" style={{ color: item.color }} />
                  </div>
                  <h3 className="text-base font-semibold text-foreground mb-3">{item.title}</h3>
                  {item.lines.map((line) => (
                    <p key={line} className="text-sm text-muted-foreground leading-relaxed">
                      {line}
                    </p>
                  ))}
                </motion.div>
              </motion.div>
            ))}
          </div>

        </div>
      </section>

      <Footer />
    </main>
  );
};

export default ContactPage;
