import { z } from 'zod'

import { defineComponentSchema } from '../types'

export const NAME_COMPONENT_TYPE = 'name'

export const nameComponentSchema = defineComponentSchema({
  name: z.string().min(1),
})

export type NameComponent = z.infer<typeof nameComponentSchema>

export function createNameComponent(entityId: string, name: string): NameComponent {
  return nameComponentSchema.parse({
    entityId,
    name,
  })
}
