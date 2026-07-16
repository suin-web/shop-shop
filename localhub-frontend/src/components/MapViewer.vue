<script setup>
import L from 'leaflet'
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue'

const props = defineProps({
  locations: {
    type: Array,
    default: () => [],
  },
  selectedLocationId: {
    type: [Number, String],
    default: null,
  },
  loading: {
    type: Boolean,
    default: false,
  },
  errorMessage: {
    type: String,
    default: '',
  },
  fullscreen: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits([
  'select-location',
  'visible-locations-change',
  'retry',
])

const mapContainer = ref(null)

const DEFAULT_CENTER = [
  36.3504,
  127.3845,
]

const DEFAULT_ZOOM = 12
const SELECTED_ZOOM = 15

let map = null
let markerLayer = null
let resizeObserver = null
let visibleLocationsTimer = null

const markers = new Map()

const validLocations = computed(() => {
  return props.locations.filter((location) => {
    const lat = Number(location?.lat)
    const lng = Number(location?.lng)

    return (
      Number.isFinite(lat) &&
      Number.isFinite(lng)
    )
  })
})


function emitVisibleLocations() {
  if (!map) {
    return
  }

  const bounds = map.getBounds()

  const visibleLocationIds =
    validLocations.value
      .filter((location) => {
        return bounds.contains([
          Number(location.lat),
          Number(location.lng),
        ])
      })
      .map((location) => Number(location.id))

  emit(
    'visible-locations-change',
    visibleLocationIds,
  )
}

function scheduleVisibleLocationsEmit() {
  if (visibleLocationsTimer) {
    window.clearTimeout(
      visibleLocationsTimer,
    )
  }

  visibleLocationsTimer =
    window.setTimeout(() => {
      visibleLocationsTimer = null
      emitVisibleLocations()
    }, 80)
}

function isSelectedLocation(locationId) {
  if (
    props.selectedLocationId === null ||
    props.selectedLocationId === undefined ||
    props.selectedLocationId === ''
  ) {
    return false
  }

  return (
    Number(locationId) ===
    Number(props.selectedLocationId)
  )
}

function createMarkerIcon(selected = false) {
  return L.divIcon({
    className: 'localhub-div-icon',
    html: `
      <span
        class="localhub-marker ${
          selected
            ? 'localhub-marker--selected'
            : ''
        }"
        aria-hidden="true"
      >
        <span class="localhub-marker__dot"></span>
      </span>
    `,
    iconSize: selected
      ? [42, 42]
      : [36, 36],
    iconAnchor: selected
      ? [21, 42]
      : [18, 36],
    popupAnchor: selected
      ? [0, -38]
      : [0, -32],
  })
}

function appendTextElement({
  parent,
  tagName,
  className,
  text,
}) {
  const element =
    document.createElement(tagName)

  if (className) {
    element.className = className
  }

  element.textContent = text
  parent.appendChild(element)

  return element
}

function createPopupContent(location) {
  const wrapper =
    document.createElement('div')

  wrapper.className =
    'localhub-map-popup'

  if (location.category_name) {
    appendTextElement({
      parent: wrapper,
      tagName: 'span',
      className:
        'localhub-map-popup__category',
      text: location.category_name,
    })
  }

  appendTextElement({
    parent: wrapper,
    tagName: 'strong',
    className:
      'localhub-map-popup__title',
    text:
      location.title ||
      '이름 없는 장소',
  })

  if (location.address) {
    appendTextElement({
      parent: wrapper,
      tagName: 'p',
      className:
        'localhub-map-popup__address',
      text: location.address,
    })
  }

  if (location.tel) {
    const telephone =
      document.createElement('a')

    telephone.className =
      'localhub-map-popup__telephone'

    telephone.href =
      `tel:${location.tel}`

    telephone.textContent =
      location.tel

    wrapper.appendChild(telephone)
  }

  const selectButton =
    document.createElement('button')

  selectButton.type = 'button'
  selectButton.className =
    'localhub-map-popup__button'

  selectButton.textContent =
    '선택 장소로 지정'

  selectButton.addEventListener(
    'click',
    () => {
      map?.closePopup()

      emit(
        'select-location',
        location,
      )
    },
  )

  wrapper.appendChild(selectButton)

  return wrapper
}

function clearMarkers() {
  markerLayer?.clearLayers()
  markers.clear()
}

function findSelectedLocation() {
  if (
    props.selectedLocationId === null ||
    props.selectedLocationId === undefined ||
    props.selectedLocationId === ''
  ) {
    return null
  }

  return (
    validLocations.value.find(
      (location) =>
        Number(location.id) ===
        Number(
          props.selectedLocationId,
        ),
    ) ?? null
  )
}

function fitAllLocations() {
  if (
    !map ||
    validLocations.value.length === 0
  ) {
    return
  }

  const coordinates =
    validLocations.value.map(
      (location) => [
        Number(location.lat),
        Number(location.lng),
      ],
    )

  if (coordinates.length === 1) {
    map.setView(
      coordinates[0],
      SELECTED_ZOOM,
    )

    return
  }

  const bounds =
    L.latLngBounds(coordinates)

  map.fitBounds(bounds, {
    padding: [36, 36],
    maxZoom: 14,
  })
}

function focusSelectedLocation({
  animate = true,
  openPopup = false,
} = {}) {
  if (!map) {
    return
  }

  const location =
    findSelectedLocation()

  if (!location) {
    return
  }

  const marker = markers.get(
    Number(location.id),
  )

  if (!marker) {
    return
  }

  const coordinates = [
    Number(location.lat),
    Number(location.lng),
  ]

  if (animate) {
    map.flyTo(
      coordinates,
      Math.max(
        map.getZoom(),
        SELECTED_ZOOM,
      ),
      {
        duration: 0.65,
      },
    )
  } else {
    map.setView(
      coordinates,
      Math.max(
        map.getZoom(),
        SELECTED_ZOOM,
      ),
    )
  }

  if (openPopup) {
    marker.openPopup()
  }
}

function renderMarkers({
  fit = true,
} = {}) {
  if (!map || !markerLayer) {
    return
  }

  clearMarkers()

  validLocations.value.forEach(
    (location) => {
      const selected =
        isSelectedLocation(
          location.id,
        )

      const marker = L.marker(
        [
          Number(location.lat),
          Number(location.lng),
        ],
        {
          icon: createMarkerIcon(
            selected,
          ),
          title:
            location.title ||
            '쇼핑 장소',
          keyboard: true,
        },
      )

      marker.bindPopup(
        createPopupContent(location),
        {
          maxWidth: 280,
          minWidth: 210,
        },
      )

      marker.addTo(markerLayer)

      markers.set(
        Number(location.id),
        marker,
      )
    },
  )

  const selectedLocation =
    findSelectedLocation()

  if (selectedLocation) {
    focusSelectedLocation({
      animate: false,
      openPopup: false,
    })

    return
  }

  if (fit) {
    fitAllLocations()
  }
}

function initializeMap() {
  if (
    !mapContainer.value ||
    map
  ) {
    return
  }

  map = L.map(
    mapContainer.value,
    {
      center: DEFAULT_CENTER,
      zoom: DEFAULT_ZOOM,
      zoomControl: !props.fullscreen,
      scrollWheelZoom: true,
    },
  )

  L.tileLayer(
    'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    {
      maxZoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    },
  ).addTo(map)

  markerLayer =
    L.layerGroup().addTo(map)

  map.on(
    'moveend',
    scheduleVisibleLocationsEmit,
  )

  map.on(
    'zoomend',
    scheduleVisibleLocationsEmit,
  )

  renderMarkers()

  window.requestAnimationFrame(() => {
    map?.invalidateSize({
      pan: false,
    })

    emitVisibleLocations()
  })

  if (
    typeof ResizeObserver !==
    'undefined'
  ) {
    resizeObserver =
      new ResizeObserver(() => {
        map?.invalidateSize({
          pan: false,
          debounceMoveend: true,
        })
      })

    resizeObserver.observe(
      mapContainer.value,
    )
  }
}

watch(
  () => props.locations,
  () => {
    renderMarkers({
      fit:
        !props.selectedLocationId,
    })

    window.requestAnimationFrame(() => {
      scheduleVisibleLocationsEmit()
    })
  },
  {
    deep: true,
  },
)

watch(
  () => props.selectedLocationId,
  async (value) => {
    const hasSelection =
      value !== null &&
      value !== undefined &&
      value !== ''

    map?.closePopup()

    renderMarkers({
      fit: !hasSelection,
    })

    if (!hasSelection) {
      return
    }

    await nextTick()

    focusSelectedLocation({
      animate: true,
      openPopup: false,
    })
  },
)

onMounted(() => {
  initializeMap()
})

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
  resizeObserver = null

  clearMarkers()

  if (visibleLocationsTimer) {
    window.clearTimeout(
      visibleLocationsTimer,
    )
    visibleLocationsTimer = null
  }

  map?.off(
    'moveend',
    scheduleVisibleLocationsEmit,
  )

  map?.off(
    'zoomend',
    scheduleVisibleLocationsEmit,
  )

  map?.remove()
  map = null
  markerLayer = null
})
</script>

<template>
  <section
    class="map-viewer"
    :class="{
      'map-viewer--fullscreen': fullscreen,
    }"
    aria-label="대전·충청 쇼핑 장소 지도"
  >
    <div
      ref="mapContainer"
      class="map-canvas"
    />

    <div
      v-if="loading"
      class="map-status"
      aria-live="polite"
    >
      <div class="map-status__spinner" />

      <p>
        쇼핑 장소를 불러오는 중입니다.
      </p>
    </div>

    <div
      v-else-if="errorMessage"
      class="map-status map-status--error"
      role="alert"
    >
      <p>
        {{ errorMessage }}
      </p>

      <button
        type="button"
        class="button button--primary"
        @click="emit('retry')"
      >
        다시 시도
      </button>
    </div>

    <div
      v-else-if="
        validLocations.length === 0
      "
      class="map-status"
    >
      <p>
        지도에 표시할 쇼핑 장소가 없습니다.
      </p>
    </div>

    <div class="map-legend">
      <span
        class="map-legend__marker"
        aria-hidden="true"
      />

      <span>
        쇼핑 장소
      </span>
    </div>
  </section>
</template>

<style scoped>
.map-viewer {
  position: relative;

  overflow: hidden;

  width: 100%;
  height: 650px;
  min-height: 520px;

  border: 1px solid
    var(--color-primary-border);
  border-radius:
    var(--radius-large);
  background-color:
    var(--color-surface);
  box-shadow:
    var(--shadow-small);
}

.map-canvas {
  width: 100%;
  height: 100%;
}

.map-viewer--fullscreen {
  height: 100%;
  min-height: 0;

  border: 0;
  border-radius: 0;
  box-shadow: none;
}

.map-viewer--fullscreen .map-legend {
  display: none;
}

.map-status {
  position: absolute;
  z-index: 600;
  inset: 0;

  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 14px;

  padding: 30px;

  color: var(--color-muted);
  background-color:
    rgb(255 255 255 / 86%);

  text-align: center;
}

.map-status p {
  margin: 0;
  line-height: 1.6;
}

.map-status--error {
  color:
    var(--color-danger);
}

.map-status__spinner {
  width: 34px;
  height: 34px;

  border: 4px solid
    var(--color-primary-border);
  border-top-color:
    var(--color-primary);
  border-radius: 50%;

  animation:
    map-spinner
    0.8s
    linear
    infinite;
}

@keyframes map-spinner {
  to {
    transform: rotate(360deg);
  }
}

.map-legend {
  position: absolute;
  z-index: 500;
  right: 12px;
  bottom: 24px;

  display: flex;
  align-items: center;
  gap: 7px;

  padding: 8px 10px;

  border: 1px solid
    var(--color-border);
  border-radius:
    var(--radius-small);
  background-color:
    rgb(255 255 255 / 94%);
  box-shadow:
    var(--shadow-small);

  color: var(--color-muted);
  font-size: 12px;
}

.map-legend__marker {
  display: block;

  width: 12px;
  height: 12px;

  border: 2px solid #ffffff;
  border-radius: 50%;
  background-color:
    var(--color-primary);
  box-shadow:
    0 1px 4px
    rgb(0 0 0 / 30%);
}

/*
 * Leaflet이 동적으로 생성한 요소이므로
 * :deep()을 사용한다.
 */

:deep(.localhub-div-icon) {
  border: 0;
  background: transparent;
}

:deep(.localhub-marker) {
  position: absolute;
  inset: 0;

  display: flex;
  align-items: center;
  justify-content: center;

  border: 3px solid #ffffff;
  border-radius:
    50% 50% 50% 0;
  background-color:
    var(--color-primary);
  box-shadow:
    0 4px 12px
    rgb(0 0 0 / 28%);

  transform: rotate(-45deg);
  transition:
    filter 0.15s ease,
    scale 0.15s ease;
}

:deep(.localhub-marker:hover) {
  filter: brightness(0.92);
  scale: 1.08;
}

:deep(.localhub-marker--selected) {
  background-color:
    var(--color-primary-strong);

  scale: 1.12;
}

:deep(.localhub-marker__dot) {
  width: 10px;
  height: 10px;

  border-radius: 50%;
  background-color: #ffffff;
}

:deep(.leaflet-popup-content-wrapper) {
  border-radius:
    var(--radius-medium);
  box-shadow:
    var(--shadow-medium);
}

:deep(.leaflet-popup-content) {
  margin: 16px;
}

:deep(.localhub-map-popup) {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

:deep(.localhub-map-popup__category) {
  display: inline-flex;
  align-items: center;

  min-height: 23px;
  padding: 0 8px;
  margin-bottom: 8px;

  border: 1px solid
    var(--color-primary-border);
  border-radius: 999px;

  color:
    var(--color-primary-strong);
  background-color:
    var(--color-primary-soft);

  font-size: 11px;
  font-weight: 750;
}

:deep(.localhub-map-popup__title) {
  color: var(--color-text);
  font-size: 15px;
  line-height: 1.4;
}

:deep(.localhub-map-popup__address) {
  margin: 8px 0 0;

  color: var(--color-muted);
  font-size: 12px;
  line-height: 1.5;
}

:deep(.localhub-map-popup__telephone) {
  margin-top: 7px;

  color:
    var(--color-primary-strong);
  font-size: 12px;
}

:deep(.localhub-map-popup__telephone:hover) {
  text-decoration: underline;
}

:deep(.localhub-map-popup__button) {
  width: 100%;
  min-height: 34px;
  padding: 0 12px;
  margin-top: 12px;

  border: 0;
  border-radius:
    var(--radius-small);

  color: #ffffff;
  background-color:
    var(--color-primary-strong);

  font-size: 12px;
  font-weight: 700;
}

:deep(.localhub-map-popup__button:hover) {
  filter: brightness(0.94);
}

@media (max-width: 768px) {
  .map-viewer:not(.map-viewer--fullscreen) {
    height: 520px;
    min-height: 480px;
  }

  .map-viewer--fullscreen {
    width: 100%;
    height: 100%;
    min-height: 100%;
  }

  .map-viewer--fullscreen .map-canvas {
    min-height: 100%;
  }
}
</style>