<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'

import {
  createDescriptionComponent,
  createGeoPositionComponent,
  createNameComponent,
  createEntityManager,
  DESCRIPTION_COMPONENT_TYPE,
  GEO_POSITION_COMPONENT_TYPE,
  NAME_COMPONENT_TYPE,
  registerBuiltInComponentSchemas,
  type DescriptionComponent,
  type GeoPositionComponent,
  type NameComponent,
} from '../ecs'

interface EntityRow {
  entityId: string
  name: string
  description: string
  lat: number | null
  lon: number | null
}

const entityManager = createEntityManager('local')
registerBuiltInComponentSchemas(entityManager)

const hasSeeded = ref(false)

const seedComponents = async () => {
  if (hasSeeded.value) {
    return
  }

  await entityManager.addComponentToEntity(
    'entity-001',
    NAME_COMPONENT_TYPE,
    createNameComponent('entity-001', 'Museum of Innovation'),
  )
  await entityManager.addComponentToEntity(
    'entity-001',
    DESCRIPTION_COMPONENT_TYPE,
    createDescriptionComponent('entity-001', 'Interactive science museum in downtown.'),
  )
  await entityManager.addComponentToEntity(
    'entity-001',
    GEO_POSITION_COMPONENT_TYPE,
    createGeoPositionComponent('entity-001', 37.7833, -122.4167),
  )

  await entityManager.addComponentToEntity(
    'entity-002',
    NAME_COMPONENT_TYPE,
    createNameComponent('entity-002', 'Harbor Park'),
  )
  await entityManager.addComponentToEntity(
    'entity-002',
    DESCRIPTION_COMPONENT_TYPE,
    createDescriptionComponent('entity-002', 'Public waterfront green space.'),
  )

  await entityManager.addComponentToEntity(
    'entity-003',
    NAME_COMPONENT_TYPE,
    createNameComponent('entity-003', 'Waypoint Alpha'),
  )
  await entityManager.addComponentToEntity(
    'entity-003',
    GEO_POSITION_COMPONENT_TYPE,
    createGeoPositionComponent('entity-003', 40.7128, -74.006),
  )

  hasSeeded.value = true
}

const rows = ref<EntityRow[]>([])

const hydrateRows = async () => {
  const names = await entityManager.getAllComponentsOfType<NameComponent>(NAME_COMPONENT_TYPE)
  const descriptions = await entityManager.getAllComponentsOfType<DescriptionComponent>(
    DESCRIPTION_COMPONENT_TYPE,
  )
  const geoPositions = await entityManager.getAllComponentsOfType<GeoPositionComponent>(
    GEO_POSITION_COMPONENT_TYPE,
  )

  const map = new Map<string, EntityRow>()

  for (const component of names) {
    map.set(component.entityId, {
      entityId: component.entityId,
      name: component.name,
      description: '—',
      lat: null,
      lon: null,
    })
  }

  for (const component of descriptions) {
    const row = map.get(component.entityId)
    if (row) {
      row.description = component.description
      continue
    }

    map.set(component.entityId, {
      entityId: component.entityId,
      name: '—',
      description: component.description,
      lat: null,
      lon: null,
    })
  }

  for (const component of geoPositions) {
    const row = map.get(component.entityId)
    if (row) {
      row.lat = component.lat
      row.lon = component.lon
      continue
    }

    map.set(component.entityId, {
      entityId: component.entityId,
      name: '—',
      description: '—',
      lat: component.lat,
      lon: component.lon,
    })
  }

  rows.value = Array.from(map.values()).sort((a, b) => a.entityId.localeCompare(b.entityId))
}

const selectedEntityId = ref<string | null>(rows.value[0]?.entityId ?? null)

const selectedEntity = computed(() => {
  if (!selectedEntityId.value) {
    return null
  }

  return rows.value.find((row) => row.entityId === selectedEntityId.value) ?? null
})

const isAddEntityFormOpen = ref(false)
const isCreatingEntity = ref(false)
const addEntityError = ref('')

const draftName = ref('')
const draftDescription = ref('')
const draftLat = ref('')
const draftLon = ref('')

const resetAddEntityForm = () => {
  draftName.value = ''
  draftDescription.value = ''
  draftLat.value = ''
  draftLon.value = ''
  addEntityError.value = ''
}

const getNextEntityId = () => {
  const next = rows.value
    .map((row) => Number.parseInt(row.entityId.replace(/^entity-/, ''), 10))
    .filter((value) => Number.isFinite(value))
    .reduce((maxValue, value) => Math.max(maxValue, value), 0)

  return `entity-${String(next + 1).padStart(3, '0')}`
}

const onAddEntity = () => {
  isAddEntityFormOpen.value = true
  addEntityError.value = ''
}

const cancelAddEntity = () => {
  resetAddEntityForm()
  isAddEntityFormOpen.value = false
}

const createEntity = async () => {
  addEntityError.value = ''

  const name = draftName.value.trim()
  if (!name) {
    addEntityError.value = 'Name is required.'
    return
  }

  const latRaw = draftLat.value.trim()
  const lonRaw = draftLon.value.trim()
  const hasAnyCoordinate = latRaw.length > 0 || lonRaw.length > 0
  const hasBothCoordinates = latRaw.length > 0 && lonRaw.length > 0

  if (hasAnyCoordinate && !hasBothCoordinates) {
    addEntityError.value = 'Both lat and lon are required when setting a position.'
    return
  }

  const parsedLat = hasBothCoordinates ? Number.parseFloat(latRaw) : null
  const parsedLon = hasBothCoordinates ? Number.parseFloat(lonRaw) : null

  if (
    hasBothCoordinates &&
    (parsedLat === null || parsedLon === null || Number.isNaN(parsedLat) || Number.isNaN(parsedLon))
  ) {
    addEntityError.value = 'Latitude and longitude must be valid numbers.'
    return
  }

  const entityId = getNextEntityId()
  isCreatingEntity.value = true

  try {
    await entityManager.addComponentToEntity(
      entityId,
      NAME_COMPONENT_TYPE,
      createNameComponent(entityId, name),
    )

    const description = draftDescription.value.trim()
    if (description) {
      await entityManager.addComponentToEntity(
        entityId,
        DESCRIPTION_COMPONENT_TYPE,
        createDescriptionComponent(entityId, description),
      )
    }

    if (parsedLat !== null && parsedLon !== null) {
      await entityManager.addComponentToEntity(
        entityId,
        GEO_POSITION_COMPONENT_TYPE,
        createGeoPositionComponent(entityId, parsedLat, parsedLon),
      )
    }

    await hydrateRows()
    selectedEntityId.value = entityId
    resetAddEntityForm()
    isAddEntityFormOpen.value = false
  } catch (error) {
    addEntityError.value = error instanceof Error ? error.message : 'Failed to create entity.'
  } finally {
    isCreatingEntity.value = false
  }
}

onMounted(async () => {
  await seedComponents()
  await hydrateRows()

  if (!selectedEntityId.value && rows.value.length > 0) {
    selectedEntityId.value = rows.value[0].entityId
  }
})
</script>

<template>
  <main class="editor-page">
    <section class="entity-list-panel">
      <header class="panel-header">
        <h1>Editor</h1>
        <button type="button" class="add-entity-button" @click="onAddEntity">Add Entity</button>
      </header>

      <form v-if="isAddEntityFormOpen" class="add-entity-form" @submit.prevent="createEntity">
        <div class="add-entity-grid">
          <label>
            Name
            <input v-model="draftName" type="text" placeholder="Entity name" required />
          </label>
          <label>
            Description
            <input v-model="draftDescription" type="text" placeholder="Optional" />
          </label>
          <label>
            Latitude
            <input v-model="draftLat" type="text" placeholder="Optional" />
          </label>
          <label>
            Longitude
            <input v-model="draftLon" type="text" placeholder="Optional" />
          </label>
        </div>
        <p v-if="addEntityError" class="add-entity-error">{{ addEntityError }}</p>
        <div class="add-entity-actions">
          <button type="submit" class="add-entity-button" :disabled="isCreatingEntity">
            {{ isCreatingEntity ? 'Creating...' : 'Create Entity' }}
          </button>
          <button type="button" class="cancel-entity-button" @click="cancelAddEntity">
            Cancel
          </button>
        </div>
      </form>

      <div class="entity-table-wrap">
        <table class="entity-table">
          <thead>
            <tr>
              <th>Entity ID</th>
              <th>Name</th>
              <th>Description</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="row in rows"
              :key="row.entityId"
              :class="{ selected: row.entityId === selectedEntityId }"
              @click="selectedEntityId = row.entityId"
            >
              <td>{{ row.entityId }}</td>
              <td>{{ row.name }}</td>
              <td>{{ row.description }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <aside class="entity-detail-panel">
      <h2>Entity Details</h2>
      <div v-if="selectedEntity" class="detail-grid">
        <div class="detail-row">
          <span class="label">Entity ID</span>
          <span class="value">{{ selectedEntity.entityId }}</span>
        </div>
        <div class="detail-row">
          <span class="label">Name</span>
          <span class="value">{{ selectedEntity.name }}</span>
        </div>
        <div class="detail-row">
          <span class="label">Description</span>
          <span class="value">{{ selectedEntity.description }}</span>
        </div>
        <div class="detail-row">
          <span class="label">Latitude</span>
          <span class="value">{{ selectedEntity.lat ?? '—' }}</span>
        </div>
        <div class="detail-row">
          <span class="label">Longitude</span>
          <span class="value">{{ selectedEntity.lon ?? '—' }}</span>
        </div>
      </div>
      <p v-else class="empty-state">Select an entity from the table to inspect its details.</p>
    </aside>
  </main>
</template>
