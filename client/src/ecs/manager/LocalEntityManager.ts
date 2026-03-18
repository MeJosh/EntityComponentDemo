import type { EntityManager } from './EntityManager'
import { baseComponentSchema, type BaseComponent, type ComponentSchema } from '../types'

export class LocalEntityManager implements EntityManager {
  private readonly componentsByType = new Map<string, BaseComponent[]>()
  private readonly componentIndexByType = new Map<string, Map<string, number>>()
  private readonly schemasByType = new Map<string, ComponentSchema>()

  public registerComponentSchema<TComponent extends BaseComponent>(
    componentType: string,
    schema: ComponentSchema<TComponent>,
  ): void {
    this.schemasByType.set(componentType, schema)
  }

  public async addComponentToEntity<TComponent extends BaseComponent>(
    entityId: string,
    componentType: string,
    component: TComponent,
  ): Promise<void> {
    if (component.entityId !== entityId) {
      throw new Error('entityId argument must match component.entityId')
    }

    const schema = this.schemasByType.get(componentType)
    const validated = schema
      ? (schema.parse(component) as TComponent)
      : (baseComponentSchema.parse(component) as TComponent)

    const existingForType = this.componentsByType.get(componentType)
    const existingIndex = this.componentIndexByType.get(componentType)

    if (!existingForType || !existingIndex) {
      this.componentsByType.set(componentType, [validated])
      this.componentIndexByType.set(componentType, new Map([[entityId, 0]]))
      return
    }

    const priorIndex = existingIndex.get(entityId)
    if (priorIndex !== undefined) {
      existingForType[priorIndex] = validated
      return
    }

    existingForType.push(validated)
    existingIndex.set(entityId, existingForType.length - 1)
  }

  public async getAllComponentsOfType<TComponent extends BaseComponent>(
    componentType: string,
  ): Promise<TComponent[]> {
    const components = this.componentsByType.get(componentType)
    if (!components) {
      return []
    }

    return components as TComponent[]
  }
}
