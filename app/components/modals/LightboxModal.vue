<template>
  <Teleport to="body">
    <Transition name="lightbox-fade">
      <div v-if="isOpen" class="lightbox-backdrop" role="dialog" aria-modal="true" aria-label="Xem ảnh cưới" @click.self="close">
        <!-- Top bar: Title, Counter & Action Buttons -->
        <header class="lightbox-header">
          <div class="header-info">
            <span class="album-badge">Album Ảnh Cưới</span>
            <span class="counter-badge">{{ currentIndex + 1 }} / {{ photos.length }}</span>
          </div>

          <div class="header-actions">
            <!-- Download / Open Original in new tab -->
            <a 
              :href="currentPhoto?.url" 
              target="_blank" 
              rel="noopener noreferrer" 
              class="action-btn" 
              title="Mở ảnh gốc chất lượng cao"
              aria-label="Mở ảnh gốc"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                <polyline points="15 3 21 3 21 9"></polyline>
                <line x1="10" y1="14" x2="21" y2="3"></line>
              </svg>
            </a>

            <!-- Close button -->
            <button class="action-btn close-btn" @click="close" aria-label="Đóng ảnh" title="Đóng (Esc)">
              <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        </header>

        <!-- Main Image Stage -->
        <div 
          class="lightbox-stage" 
          @touchstart="handleTouchStart" 
          @touchmove="handleTouchMove"
          @touchend="handleTouchEnd"
        >
          <!-- Navigation Arrow: Prev -->
          <button 
            v-if="photos.length > 1" 
            class="nav-btn prev-btn" 
            @click.stop="prev" 
            aria-label="Ảnh trước (Phím mũi tên trái)"
            title="Ảnh trước"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>

          <!-- Main Image Wrapper -->
          <div class="image-wrapper" :class="{ 'is-loading': !isHighResLoaded }">
            <!-- High-Res Image -->
            <img 
              :src="currentDisplayUrl" 
              :alt="currentPhoto?.caption || 'Ảnh cưới Tùng Lâm & Quỳnh Trang'" 
              class="lightbox-img" 
              :class="{ 'loaded': isHighResLoaded }"
            />

            <!-- Loading Spinner Indicator (subtle) -->
            <div v-if="!isHighResLoaded" class="loading-badge" title="Đang tải ảnh chất lượng gốc HD...">
              <span class="spinner-icon"></span>
              <span class="loading-text">Đang tải Full HD...</span>
            </div>
          </div>

          <!-- Navigation Arrow: Next -->
          <button 
            v-if="photos.length > 1" 
            class="nav-btn next-btn" 
            @click.stop="next" 
            aria-label="Ảnh sau (Phím mũi tên phải)"
            title="Ảnh sau"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        </div>

        <!-- Caption -->
        <div v-if="currentPhoto?.caption" class="lightbox-caption font-serif">
          {{ currentPhoto.caption }}
        </div>

        <!-- Bottom Thumbnail Strip -->
        <div v-if="photos.length > 1" class="thumbnail-bar" ref="thumbnailBarRef">
          <div class="thumbnail-strip">
            <button
              v-for="(photo, idx) in photos"
              :key="photo.id || idx"
              type="button"
              class="thumb-item"
              :class="{ 'is-active': idx === currentIndex }"
              :data-index="idx"
              @click="goTo(idx)"
              :aria-label="`Xem ảnh ${idx + 1}`"
            >
              <img :src="photo.thumb || photo.url" :alt="`Thumbnail ${idx + 1}`" loading="lazy" />
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue'

export interface LightboxPhoto {
  id: number | string
  url: string
  thumb?: string
  caption?: string
}

const props = withDefaults(defineProps<{
  isOpen: boolean
  initialIndex?: number
  photos?: LightboxPhoto[]
}>(), {
  initialIndex: 0,
  photos: () => []
})

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'change', index: number): void
}>()

const currentIndex = ref(props.initialIndex)
const isHighResLoaded = ref(false)
const thumbnailBarRef = ref<HTMLElement | null>(null)

const currentPhoto = computed(() => {
  if (!props.photos || props.photos.length === 0) return null
  return props.photos[currentIndex.value] || props.photos[0]
})

// Display URL: starts with thumb if high-res isn't ready yet
const currentDisplayUrl = computed(() => {
  if (!currentPhoto.value) return ''
  return isHighResLoaded.value 
    ? currentPhoto.value.url 
    : (currentPhoto.value.thumb || currentPhoto.value.url)
})

// Load high-res image progressively
const loadActiveHighRes = () => {
  if (!currentPhoto.value) return
  isHighResLoaded.value = false
  const highResUrl = currentPhoto.value.url

  const img = new Image()
  img.src = highResUrl
  img.onload = () => {
    // Only update if current photo hasn't changed during load
    if (currentPhoto.value && currentPhoto.value.url === highResUrl) {
      isHighResLoaded.value = true
    }
  }
  img.onerror = () => {
    // Fallback to true so we don't spin forever
    isHighResLoaded.value = true
  }

  // Preload next and prev images in background for instantaneous transitions
  preloadAdjacent()
}

const preloadAdjacent = () => {
  if (!props.photos || props.photos.length <= 1) return
  const total = props.photos.length
  const nextIdx = (currentIndex.value + 1) % total
  const prevIdx = (currentIndex.value - 1 + total) % total

  const nextPhoto = props.photos[nextIdx]
  if (nextPhoto?.url) {
    const nextImg = new Image()
    nextImg.src = nextPhoto.url
  }
  const prevPhoto = props.photos[prevIdx]
  if (prevPhoto?.url) {
    const prevImg = new Image()
    prevImg.src = prevPhoto.url
  }
}

const scrollToActiveThumb = () => {
  nextTick(() => {
    if (!thumbnailBarRef.value) return
    const activeEl = thumbnailBarRef.value.querySelector('.thumb-item.is-active') as HTMLElement | null
    if (activeEl) {
      activeEl.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'center'
      })
    }
  })
}

// Watch initialIndex change when opening modal
watch(() => props.initialIndex, (val) => {
  currentIndex.value = val
  loadActiveHighRes()
  scrollToActiveThumb()
})

// Watch when modal opens
watch(() => props.isOpen, (open) => {
  if (typeof document !== 'undefined') {
    if (open) {
      document.body.style.overflow = 'hidden'
      currentIndex.value = props.initialIndex
      loadActiveHighRes()
      scrollToActiveThumb()
    } else {
      document.body.style.overflow = ''
    }
  }
})

// Watch index changes
watch(currentIndex, (newIdx) => {
  emit('change', newIdx)
  loadActiveHighRes()
  scrollToActiveThumb()
})

const close = () => {
  emit('close')
}

const goTo = (idx: number) => {
  if (idx >= 0 && idx < props.photos.length) {
    currentIndex.value = idx
  }
}

const prev = () => {
  if (props.photos.length === 0) return
  currentIndex.value = (currentIndex.value - 1 + props.photos.length) % props.photos.length
}

const next = () => {
  if (props.photos.length === 0) return
  currentIndex.value = (currentIndex.value + 1) % props.photos.length
}

// Touch swipe gestures for mobile
let touchStartX = 0
let touchStartY = 0
let touchDiffX = 0

const handleTouchStart = (e: TouchEvent) => {
  const touch = e.changedTouches[0]
  if (touch) {
    touchStartX = touch.clientX
    touchStartY = touch.clientY
    touchDiffX = 0
  }
}

const handleTouchMove = (e: TouchEvent) => {
  const touch = e.changedTouches[0]
  if (touch) {
    touchDiffX = touch.clientX - touchStartX
  }
}

const handleTouchEnd = (e: TouchEvent) => {
  const touch = e.changedTouches[0]
  if (touch) {
    const touchEndY = touch.clientY
    const diffY = Math.abs(touchEndY - touchStartY)
    // Only trigger if horizontal swipe is dominant and > 45px
    if (Math.abs(touchDiffX) > 45 && Math.abs(touchDiffX) > diffY) {
      if (touchDiffX > 0) {
        prev() // Swipe right -> show previous
      } else {
        next() // Swipe left -> show next
      }
    }
  }
}

const handleKeydown = (e: KeyboardEvent) => {
  if (!props.isOpen) return
  if (e.key === 'Escape') close()
  if (e.key === 'ArrowLeft') prev()
  if (e.key === 'ArrowRight') next()
}

onMounted(() => {
  if (typeof window !== 'undefined') {
    window.addEventListener('keydown', handleKeydown)
  }
})

onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('keydown', handleKeydown)
  }
  if (typeof document !== 'undefined') {
    document.body.style.overflow = ''
  }
})
</script>

<style scoped>
.lightbox-backdrop {
  position: fixed;
  inset: 0;
  z-index: 999999;
  background-color: rgba(12, 10, 8, 0.95);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  padding: 12px 14px 16px;
  user-select: none;
  box-sizing: border-box;
}

/* Header */
.lightbox-header {
  width: 100%;
  max-width: 1200px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 12px;
  z-index: 100;
}

.header-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.album-badge {
  font-family: 'Lora', Georgia, serif;
  font-size: 13px;
  color: #dfd5c6;
  letter-spacing: 0.5px;
  font-weight: 500;
}

.counter-badge {
  background: rgba(194, 157, 89, 0.22);
  color: #f3dfb5;
  border: 1px solid rgba(194, 157, 89, 0.4);
  padding: 3px 10px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.5px;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.action-btn {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.12);
  border: 1px solid rgba(255, 255, 255, 0.22);
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
  text-decoration: none;
}

.action-btn:hover {
  background: rgba(255, 255, 255, 0.25);
  transform: scale(1.06);
}

.action-btn:active {
  transform: scale(0.95);
}

.close-btn:hover {
  background: rgba(217, 83, 79, 0.35);
  border-color: rgba(217, 83, 79, 0.6);
}

/* Stage */
.lightbox-stage {
  flex: 1;
  width: 100%;
  max-width: 1200px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  min-height: 0;
  padding: 8px 0;
}

.image-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  max-width: 95vw;
  max-height: calc(100vh - 190px);
}

.lightbox-img {
  max-width: 100%;
  max-height: calc(100vh - 190px);
  object-fit: contain;
  border-radius: 6px;
  box-shadow: 0 16px 48px rgba(0, 0, 0, 0.7);
  transition: opacity 0.3s ease, filter 0.3s ease;
}

.image-wrapper.is-loading .lightbox-img {
  filter: blur(1.5px);
  opacity: 0.88;
}

.lightbox-img.loaded {
  filter: blur(0px);
  opacity: 1;
}

/* Loading badge */
.loading-badge {
  position: absolute;
  bottom: 16px;
  right: 16px;
  background: rgba(0, 0, 0, 0.75);
  backdrop-filter: blur(6px);
  border: 1px solid rgba(194, 157, 89, 0.45);
  border-radius: 20px;
  padding: 4px 12px;
  display: flex;
  align-items: center;
  gap: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4);
}

.spinner-icon {
  width: 14px;
  height: 14px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: #c29d59;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

.loading-text {
  font-size: 11px;
  color: #f0e6d6;
  font-family: 'Lora', Georgia, serif;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* Nav arrows */
.nav-btn {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 46px;
  height: 46px;
  border-radius: 50%;
  background: rgba(30, 24, 18, 0.65);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  border: 1px solid rgba(255, 255, 255, 0.22);
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
  z-index: 50;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.4);
}

.nav-btn:hover {
  background: rgba(194, 157, 89, 0.5);
  border-color: #f3dfb5;
  transform: translateY(-50%) scale(1.08);
}

.nav-btn:active {
  transform: translateY(-50%) scale(0.95);
}

.prev-btn {
  left: 12px;
}

.next-btn {
  right: 12px;
}

/* Caption */
.lightbox-caption {
  color: #f5ede0;
  font-size: 13px;
  text-align: center;
  margin-top: 4px;
  margin-bottom: 8px;
  padding: 0 16px;
  font-style: italic;
  letter-spacing: 0.3px;
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.9);
  max-width: 600px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* Bottom Thumbnail Strip */
.thumbnail-bar {
  width: 100%;
  max-width: 680px;
  overflow-x: auto;
  overflow-y: hidden;
  padding: 4px 6px 6px;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: thin;
  scrollbar-color: rgba(194, 157, 89, 0.4) transparent;
}

.thumbnail-bar::-webkit-scrollbar {
  height: 4px;
}

.thumbnail-bar::-webkit-scrollbar-thumb {
  background: rgba(194, 157, 89, 0.4);
  border-radius: 4px;
}

.thumbnail-strip {
  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: flex-start;
  min-width: max-content;
  padding: 2px;
}

.thumb-item {
  width: 52px;
  height: 52px;
  border-radius: 6px;
  overflow: hidden;
  padding: 0;
  border: 1.5px solid rgba(255, 255, 255, 0.2);
  background: #1a1612;
  cursor: pointer;
  opacity: 0.55;
  transition: all 0.2s ease;
  flex-shrink: 0;
}

.thumb-item:hover {
  opacity: 0.85;
  border-color: rgba(255, 255, 255, 0.5);
}

.thumb-item.is-active {
  opacity: 1;
  border: 2px solid #c29d59;
  box-shadow: 0 0 10px rgba(194, 157, 89, 0.7);
  transform: scale(1.08);
}

.thumb-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

/* Mobile responsive adjustments */
@media (max-width: 600px) {
  .lightbox-backdrop {
    padding: 10px 8px 12px;
  }

  .lightbox-header {
    padding: 4px 6px;
  }

  .image-wrapper {
    max-height: calc(100vh - 180px);
  }

  .lightbox-img {
    max-height: calc(100vh - 180px);
  }

  .nav-btn {
    width: 38px;
    height: 38px;
  }

  .prev-btn {
    left: 4px;
  }

  .next-btn {
    right: 4px;
  }

  .thumb-item {
    width: 44px;
    height: 44px;
  }

  .lightbox-caption {
    font-size: 12px;
  }
}

/* Transition */
.lightbox-fade-enter-active,
.lightbox-fade-leave-active {
  transition: opacity 0.26s cubic-bezier(0.16, 1, 0.3, 1);
}

.lightbox-fade-enter-from,
.lightbox-fade-leave-to {
  opacity: 0;
}
</style>
