import type { Place } from "../types.ts"

// One stop or place. Images are existing files in /public/images.
export const place = (name: string, lat: number, lng: number, description: string, activities: string[], images: string[], duration?: string): Place => ({
  id: name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
  name, lat, lng, description, activities, images, ...(duration ? { duration } : {}),
})
