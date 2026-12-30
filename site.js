// The page remains usable with scripts disabled.
const motion = document.querySelector('#motion')
if (motion) {
  const preference = matchMedia('(prefers-reduced-motion: reduce)')
  function showSweep(on) {
    document.body.classList.toggle('scanning', on)
    motion.hidden = preference.matches
    motion.textContent = on ? 'Pause sweep' : 'Play sweep'
  }
  preference.addEventListener('change', () => showSweep(!preference.matches))
  motion.addEventListener('click', () => showSweep(!document.body.classList.contains('scanning')))
  showSweep(!preference.matches)
}

// Only display public default-branch commit dates. Do not import commit messages.
document.querySelectorAll('[data-repo]').forEach(async link => {
  try {
    const response = await fetch('https://api.github.com/repos/Molhm01/' + link.dataset.repo + '/commits?per_page=1', {
      credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(4500)
    })
    if (!response.ok) return
    const [entry] = await response.json()
    const stamp = new Date(entry.commit.committer.date)
    if (!Number.isFinite(stamp.getTime()) || stamp > new Date()) return
    link.querySelector('small').textContent = 'Latest commit · ' + stamp.toLocaleDateString('en-US', {dateStyle:'medium'})
  } catch { /* Keep the plain GitHub link offline or when rate limited. */ }
})
