export type Opportunity = {
  id: string
  title: string
  company: string
  description: string
  location: string
  date: string
  category: "concerts" | "festivals" | "ngos" | "corporate" | "community"
  paid: boolean
  amount?: string
  image: string
  slots: number
  applicants: number
}

export type Category = {
  id: string
  name: string
  icon: string
  count: number
  color: string
}

export const opportunities: Opportunity[] = [
  {
    id: "1",
    title: "Backstage Crew for Summer Music Fest",
    company: "LiveNation Events",
    description: "Join our backstage crew for the biggest summer music festival. Help with artist coordination, stage management, and crowd control. A once-in-a-lifetime experience with access to all performances and backstage areas.",
    location: "Mumbai, India",
    date: "Mar 15, 2026",
    category: "concerts",
    paid: true,
    amount: "$150/day",
    image: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=800&h=600&fit=crop",
    slots: 25,
    applicants: 89,
  },
  {
    id: "2",
    title: "Beach Cleanup & Marine Conservation",
    company: "Ocean Warriors NGO",
    description: "Help us clean up the coastline and protect marine life. This weekend event includes beach cleanup, coral reef monitoring, and community education about ocean conservation.",
    location: "Goa, India",
    date: "Mar 22, 2026",
    category: "ngos",
    paid: false,
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&h=600&fit=crop",
    slots: 50,
    applicants: 34,
  },
  {
    id: "3",
    title: "Tech Conference Event Staff",
    company: "TechCorp Global",
    description: "Be part of the largest tech conference in Asia. Assist with registration, panel coordination, networking events, and VIP management. Great opportunity for tech enthusiasts.",
    location: "Bangalore, India",
    date: "Apr 5, 2026",
    category: "corporate",
    paid: true,
    amount: "$200/day",
    image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&h=600&fit=crop",
    slots: 40,
    applicants: 112,
  },
  {
    id: "4",
    title: "Holi Festival Volunteer Coordinator",
    company: "Cultural Festivals Inc.",
    description: "Coordinate volunteers for the grand Holi celebration. Manage color stations, food distribution, music stages, and safety protocols for over 10,000 attendees.",
    location: "Delhi, India",
    date: "Mar 14, 2026",
    category: "festivals",
    paid: true,
    amount: "$100/day",
    image: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=800&h=600&fit=crop",
    slots: 30,
    applicants: 67,
  },
  {
    id: "5",
    title: "Community Kitchen Weekend Drive",
    company: "Feed The People Foundation",
    description: "Help prepare and serve meals to underserved communities. This weekend drive aims to serve 5,000 meals. Volunteers needed for cooking, packaging, and distribution.",
    location: "Chennai, India",
    date: "Mar 29, 2026",
    category: "community",
    paid: false,
    image: "https://images.unsplash.com/photo-1593113598332-cd59a93f9724?w=800&h=600&fit=crop",
    slots: 60,
    applicants: 45,
  },
  {
    id: "6",
    title: "EDM Night - Stage & Lighting Crew",
    company: "Sunburn Events",
    description: "Join our production team for an electrifying EDM night. Help with stage setup, lighting operations, sound checks, and crowd management at this premium electronic music event.",
    location: "Pune, India",
    date: "Apr 12, 2026",
    category: "concerts",
    paid: true,
    amount: "$175/day",
    image: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800&h=600&fit=crop",
    slots: 20,
    applicants: 56,
  },
]

export const categories: Category[] = [
  { id: "concerts", name: "Concerts", icon: "music", count: 24, color: "#7C3AED" },
  { id: "festivals", name: "Festivals", icon: "sparkles", count: 18, color: "#EC4899" },
  { id: "ngos", name: "NGOs", icon: "heart", count: 42, color: "#06B6D4" },
  { id: "corporate", name: "Corporate Events", icon: "briefcase", count: 31, color: "#f59e0b" },
  { id: "community", name: "Community Work", icon: "users", count: 56, color: "#10b981" },
]
