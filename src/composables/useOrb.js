import { ref, onMounted, onUnmounted } from 'vue'

const ORB_STATES = [
  // 0: Hero
  { colors: [[244,114,182],[192,132,252],[129,140,248]], blur: 80, anchor: { x: 0.85, y: 0.15 }, size: 600, opacity: 0.45 },
  // 1: AI dark — null (no orb, clips neighbours)
  null,
  // 2: Process — dawn palette
  { colors: [[255,154,106],[255,205,164],[255,182,193]], blur: 90, anchor: { x: 0.5, y: 0 }, size: 520, opacity: 0.45 },
  // 3: CTA
  { colors: [[251,113,133],[167,139,250],[99,102,241]], blur: 90, anchor: { x: 0.75, y: 0.45 }, size: 650, opacity: 0.45 },
]

function orbGrad(colors, opacity) {
  const [c0, c1, c2] = colors
  return `radial-gradient(circle,rgba(${c0},${opacity}) 0%,rgba(${c1},${opacity * 0.5}) 40%,rgba(${c2},0) 100%)`
}

export function useOrb(orbEl, wrapperEl, navEl) {
  const mouseX = ref(typeof window !== 'undefined' ? window.innerWidth / 2 : 0)
  const mouseY = ref(typeof window !== 'undefined' ? window.innerHeight / 2 : 0)
  let activeOrbIdx = -1
  let rafId = null

  function onMouseMove(e) {
    mouseX.value = e.clientX
    mouseY.value = e.clientY
  }

  function tick() {
    const orb = orbEl.value
    const wrapper = wrapperEl.value
    const nav = navEl.value
    if (!orb || !wrapper || !nav) { rafId = requestAnimationFrame(tick); return }

    const vh = window.innerHeight
    const vw = window.innerWidth
    const sectionEls = document.querySelectorAll('[data-orb-section]')

    // Build visibility list — skip AI dark section (idx 1)
    const visible = []
    sectionEls.forEach(el => {
      const idx = parseInt(el.dataset.orbSection)
      if (idx === 1 || !ORB_STATES[idx]) return
      const rect = el.getBoundingClientRect()
      const vis = Math.max(0, Math.min(rect.bottom, vh) - Math.max(rect.top, 0))
      if (vis > 0) visible.push({ idx, rect, vis })
    })

    if (visible.length === 0) {
      orb.classList.remove('visible')
      rafId = requestAnimationFrame(tick)
      return
    }

    // Pick section whose orb anchor is in-viewport (large bonus)
    let bestIdx = visible[0].idx, bestPriority = -Infinity
    for (const { idx, rect, vis } of visible) {
      const s = ORB_STATES[idx]
      const anchorY = rect.top + s.anchor.y * rect.height
      const bonus = (anchorY >= 0 && anchorY <= vh) ? 100000 : 0
      const priority = vis + bonus
      if (priority > bestPriority) { bestPriority = priority; bestIdx = idx }
    }

    const s = ORB_STATES[bestIdx]
    const sz = vw < 768 ? Math.min(s.size, 300) : s.size

    if (bestIdx !== activeOrbIdx) {
      activeOrbIdx = bestIdx
      orb.style.width = sz + 'px'
      orb.style.height = sz + 'px'
      orb.style.filter = `blur(${s.blur}px)`
      orb.style.background = orbGrad(s.colors, s.opacity)
      orb.classList.add('visible')
    }

    // Orb center: section-anchored + subtle mouse parallax
    const entry = visible.find(v => v.idx === bestIdx)
    const rect = entry ? entry.rect : document.querySelector(`[data-orb-section="${bestIdx}"]`).getBoundingClientRect()
    const cx = rect.left + s.anchor.x * rect.width
    const cy = rect.top + s.anchor.y * rect.height
    const mx = (mouseX.value - vw / 2) * 0.04
    const my = (mouseY.value - vh / 2) * 0.04

    // Clip wrapper: full viewport below nav, narrow at AI section boundaries
    const navBottom = nav.offsetHeight
    let wTop = navBottom, wBottom = vh
    const aiEl = document.querySelector('[data-orb-section="1"]')
    if (aiEl) {
      const ai = aiEl.getBoundingClientRect()
      if (ai.bottom > navBottom && ai.bottom < vh && rect.top >= ai.top) wTop = Math.max(wTop, ai.bottom)
      if (ai.top > navBottom && ai.top < vh && rect.bottom <= ai.bottom) wBottom = Math.min(wBottom, ai.top)
    }

    wrapper.style.left = '0px'
    wrapper.style.top = wTop + 'px'
    wrapper.style.width = vw + 'px'
    wrapper.style.height = Math.max(0, wBottom - wTop) + 'px'
    orb.style.left = (cx - sz / 2 + mx) + 'px'
    orb.style.top = (cy - sz / 2 + my - wTop) + 'px'

    rafId = requestAnimationFrame(tick)
  }

  onMounted(() => {
    document.addEventListener('mousemove', onMouseMove)
    rafId = requestAnimationFrame(tick)
  })

  onUnmounted(() => {
    document.removeEventListener('mousemove', onMouseMove)
    if (rafId) cancelAnimationFrame(rafId)
  })
}
