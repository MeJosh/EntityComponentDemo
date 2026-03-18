import { z } from 'zod'

import { defineComponentSchema } from '../types'

export const DESCRIPTION_COMPONENT_TYPE = 'description'

export const descriptionComponentSchema = defineComponentSchema({
  description: z.string().min(1),
})

export type DescriptionComponent = z.infer<typeof descriptionComponentSchema>

export function createDescriptionComponent(
  entityId: string,
  description: string,
): DescriptionComponent {
  return descriptionComponentSchema.parse({
    entityId,
    description,
  })
}
