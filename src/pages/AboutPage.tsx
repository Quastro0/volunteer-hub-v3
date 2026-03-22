import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { motion } from "framer-motion";
import vhLogo from "@/assets/vh-logo.png";

const team = [
  { name: "Shashank Kuveskar", role: "Founder & CEO" },
  { name: "Shubham borkar", role: "Head of Operations" },
  { name: "soham pawar", role: "Lead Developer" },
  { name: "Aneesh Mayekar", role: "Community Manager" },
];

const AboutPage = () => {
  return (
    <main className="min-h-screen">
      <Navbar />

      {/* Hero */}
      <section className="pt-32 pb-16">
        <div className="mx-auto max-w-4xl px-4 text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <img src={vhLogo} alt="VolunteerHub" className="h-20 w-20 rounded-2xl mx-auto mb-6" />
            <span className="inline-block text-sm font-medium text-primary mb-3 tracking-wide uppercase">About Us</span>
            <h1 className="text-4xl sm:text-5xl font-bold text-foreground mb-6 text-balance">
              Connecting Hearts with <span className="gradient-text">Purpose</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              VolunteerHub was founded with a simple mission — to make volunteering accessible, meaningful, and
              rewarding for everyone. We connect passionate individuals with organizations that need their skills, time,
              and enthusiasm.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Mission */}
      <section className="py-16 bg-muted/30">
        <div className="mx-auto max-w-5xl px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="text-3xl font-bold text-foreground mb-4">Our Mission</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                We aim to create a world where every person can easily find and contribute to causes they care about.
                Whether it's concerts, community events, NGO initiatives, or corporate social responsibility programs —
                we bring it all to one platform.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                Our goal is to bridge the gap between willing volunteers and organizations that need their support,
                creating meaningful experiences and lasting impact in communities across the country.
              </p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="grid grid-cols-2 gap-4"
            >
              {[
                { icon: "🤝", label: "Connect Volunteers" },
                { icon: "🎯", label: "Find Opportunities" },
                { icon: "🏢", label: "Partner with Orgs" },
                { icon: "⏱️", label: "Track Your Impact" },
              ].map((item) => (
                <div key={item.label} className="rounded-2xl bg-card border border-border p-6 text-center">
                  <p className="text-2xl mb-1">{item.icon}</p>
                  <p className="text-sm text-muted-foreground mt-1">{item.label}</p>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="py-24">
        <div className="mx-auto max-w-4xl px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <span className="inline-block text-sm font-medium text-primary mb-3 tracking-wide uppercase">Our Team</span>
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">The People Behind VolunteerHub</h2>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {team.map((member, i) => (
              <motion.div
                key={member.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
                className="rounded-2xl bg-card border border-border p-6 text-center hover:border-primary/30 transition-all duration-300"
              >
                <div className="h-16 w-16 rounded-full bg-primary/10 mx-auto mb-4 flex items-center justify-center">
                  <span className="text-xl font-bold text-primary">
                    {member.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-foreground">{member.name}</h3>
                <p className="text-xs text-muted-foreground mt-1">{member.role}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
};

export default AboutPage;
