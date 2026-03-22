import { Link } from "react-router-dom"
import vhLogo from "@/assets/vh-logo.png"

const footerLinks = {
  Platform: [
    { label: "Find Opportunities", href: "/auth/login" },
    { label: "Post Opportunity", href: "/auth/login" },
    { label: "How It Works", href: "/#how-it-works" },
    { label: "Categories", href: "/#categories" },
  ],
  Company: [
    { label: "About Us", href: "/about" },
    { label: "FAQ", href: "/faq" },
    { label: "Contact Us", href: "/contact" },
  ],
}

export function Footer() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto max-w-7xl px-4 py-16">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <img src={vhLogo} alt="VolunteerHub" className="h-9 w-9 rounded-xl" />
              <span className="text-lg font-bold text-foreground">
                Volunteer<span className="gradient-text">Hub</span>
              </span>
            </Link>
            <p className="text-muted-foreground text-sm leading-relaxed max-w-sm">
              Connecting passionate volunteers with meaningful opportunities.
              From concerts to community service, find your next experience.
            </p>
          </div>

          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title}>
              <h3 className="text-sm font-semibold text-foreground mb-4">{title}</h3>
              <ul className="flex flex-col gap-3">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.href}
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-16 pt-8 border-t border-border flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            2026 VolunteerHub. All rights reserved.
          </p>
          <p className="text-sm text-muted-foreground">
            Developed by <span className="text-foreground font-medium">Shashank Kuveskar</span>
          </p>
        </div>
      </div>
    </footer>
  )
}
