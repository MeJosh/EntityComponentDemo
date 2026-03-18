import type { EntityManager } from './EntityManager'
import { LocalEntityManager } from './LocalEntityManager'
import { ServerEntityManager } from './ServerEntityManager'

export type EntityManagerMode = 'local' | 'server'

export function createEntityManager(mode: EntityManagerMode): EntityManager {
  if (mode === 'server') {
    return new ServerEntityManager()
  }

  return new LocalEntityManager()
}
