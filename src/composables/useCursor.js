import { ref, onMounted, onUnmounted } from 'vue'

export function useCursor(cursorEl) {
  let cx = 0, cy = 0, tx = 0, ty = 0
  let rafId = null

  function onMove(e) { tx = e.clientX; ty = e.clientY }

  function tick() {
    const el = cursorEl.value
    if (el) {
      cx += (tx - cx) * 0.12
      cy += (ty - cy) * 0.12
      el.style.left = cx - 4 + 'px'
      el.style.top = cy - 4 + 'px'
    }
    rafId = requestAnimationFrame(tick)
  }

  function addHoverListeners() {
    document.querySelectorAll('a, button, .ai-stat, .process-step').forEach(el => {
      el.addEventListener('mouseenter', () => cursorEl.value?.classList.add('hover'))
      el.addEventListener('mouseleave', () => cursorEl.value?.classList.remove('hover'))
    })
  }

  onMounted(() => {
    document.addEventListener('mousemove', onMove)
    rafId = requestAnimationFrame(tick)
    // wait for DOM to settle
    setTimeout(addHoverListeners, 500)
  })

  onUnmounted(() => {
    document.removeEventListener('mousemove', onMove)
    if (rafId) cancelAnimationFrame(rafId)
  })
}
