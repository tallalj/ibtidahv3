import { onMounted, onUnmounted } from 'vue'

export function useScrollProgress(progressEl, navEl) {
  function onScroll() {
    const el = progressEl.value
    if (el) {
      const p = window.scrollY / (document.body.scrollHeight - window.innerHeight)
      el.style.transform = `scaleX(${p})`
    }
    const nav = navEl.value
    if (nav) {
      nav.classList.toggle('scrolled', window.scrollY > 40)
    }
  }

  onMounted(() => window.addEventListener('scroll', onScroll, { passive: true }))
  onUnmounted(() => window.removeEventListener('scroll', onScroll))
}
