import type { EntityManager } from '../manager/EntityManager'
import { DESCRIPTION_COMPONENT_TYPE, descriptionComponentSchema } from './DescriptionComponent'
import { GEO_POSITION_COMPONENT_TYPE, geoPositionComponentSchema } from './GeoPositionComponent'
import { NAME_COMPONENT_TYPE, nameComponentSchema } from './NameComponent'

export function registerBuiltInComponentSchemas(entityManager: EntityManager): void {
  entityManager.registerComponentSchema(NAME_COMPONENT_TYPE, nameComponentSchema)
  entityManager.registerComponentSchema(DESCRIPTION_COMPONENT_TYPE, descriptionComponentSchema)
  entityManager.registerComponentSchema(GEO_POSITION_COMPONENT_TYPE, geoPositionComponentSchema)
}
