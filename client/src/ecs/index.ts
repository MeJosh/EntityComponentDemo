export { baseComponentSchema, defineComponentSchema } from './types'
export type { BaseComponent, ComponentSchema } from './types'

export type { EntityManager } from './manager/EntityManager'
export { LocalEntityManager } from './manager/LocalEntityManager'
export { ServerEntityManager } from './manager/ServerEntityManager'
export { createEntityManager } from './manager/createEntityManager'
export type { EntityManagerMode } from './manager/createEntityManager'

export {
  NAME_COMPONENT_TYPE,
  nameComponentSchema,
  createNameComponent,
} from './components/NameComponent'
export type { NameComponent } from './components/NameComponent'

export {
  DESCRIPTION_COMPONENT_TYPE,
  descriptionComponentSchema,
  createDescriptionComponent,
} from './components/DescriptionComponent'
export type { DescriptionComponent } from './components/DescriptionComponent'

export {
  GEO_POSITION_COMPONENT_TYPE,
  geoPositionComponentSchema,
  createGeoPositionComponent,
} from './components/GeoPositionComponent'
export type { GeoPositionComponent } from './components/GeoPositionComponent'

export { registerBuiltInComponentSchemas } from './components/registerBuiltInComponentSchemas'
