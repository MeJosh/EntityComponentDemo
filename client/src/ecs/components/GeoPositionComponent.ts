import { z } from 'zod'

import { defineComponentSchema } from '../types'

export const GEO_POSITION_COMPONENT_TYPE = 'geoPosition'

export const geoPositionComponentSchema = defineComponentSchema({
  lat: z.number().min(-90).max(90),
  lon: z.number().min(-180).max(180),
})

export type GeoPositionComponent = z.infer<typeof geoPositionComponentSchema>

export function createGeoPositionComponent(
  entityId: string,
  lat: number,
  lon: number,
): GeoPositionComponent {
  return geoPositionComponentSchema.parse({
    entityId,
    lat,
    lon,
  })
}
