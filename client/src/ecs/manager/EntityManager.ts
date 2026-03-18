import type { BaseComponent, ComponentSchema } from '../types'

export interface EntityManager {
  addComponentToEntity<TComponent extends BaseComponent>(
    entityId: string,
    componentType: string,
    component: TComponent,
  ): Promise<void>

  getAllComponentsOfType<TComponent extends BaseComponent>(
    componentType: string,
  ): Promise<TComponent[]>

  registerComponentSchema<TComponent extends BaseComponent>(
    componentType: string,
    schema: ComponentSchema<TComponent>,
  ): void
}
