import { z } from 'zod'

export const baseComponentSchema = z.object({
  entityId: z.string().min(1),
})

export type BaseComponent = z.infer<typeof baseComponentSchema>

export type ComponentSchema<TComponent extends BaseComponent = BaseComponent> = z.ZodType<TComponent>

export function defineComponentSchema<TShape extends z.ZodRawShape>(shape: TShape) {
  return baseComponentSchema.extend({
    ...shape,
  })
}
