import categoryNgo from "@/assets/category-ngo.jpg"
import categoryCommunity from "@/assets/category-community.jpg"
import categoryFestival from "@/assets/category-festival.jpg"
import categoryConcert from "@/assets/category-concert.jpg"

// Default banner images per category
export const categoryDefaultImages: Record<string, string> = {
  concerts: categoryConcert,
  festivals: categoryFestival,
  ngos: categoryNgo,
  corporate: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&h=600&fit=crop",
  community: categoryCommunity,
}

export function getDefaultImage(category: string): string {
  return categoryDefaultImages[category] || categoryDefaultImages.community
}
