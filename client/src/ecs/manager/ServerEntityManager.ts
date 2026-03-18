import type { EntityManager } from './EntityManager'
import type { BaseComponent, ComponentSchema } from '../types'

export class ServerEntityManager implements EntityManager {
  private readonly schemasByType = new Map<string, ComponentSchema>()

  public registerComponentSchema<TComponent extends BaseComponent>(
    componentType: string,
    schema: ComponentSchema<TComponent>,
  ): void {
    this.schemasByType.set(componentType, schema)
  }

  public async addComponentToEntity<TComponent extends BaseComponent>(
    _entityId: string,
    _componentType: string,
    _component: TComponent,
  ): Promise<void> {
    throw new Error('ServerEntityManager is not implemented yet')
  }

  public async getAllComponentsOfType<TComponent extends BaseComponent>(
    _componentType: string,
  ): Promise<TComponent[]> {
    throw new Error('ServerEntityManager is not implemented yet')
  }
}
