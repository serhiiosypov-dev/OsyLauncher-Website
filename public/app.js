const lang = document.documentElement.lang
const select = document.querySelector('#lang')
select.value = lang
select.onchange = () => {
  location.href = (select.value === 'ru' ? './' : select.value + '.html') + location.hash
}
const suffix = lang === 'ru' ? '' : '-' + lang
const world = document.querySelector('#world')
document.querySelector('#start').onclick = () => {
  document.querySelector('video').pause()
  const frame = document.createElement('iframe')
  frame.title = document.querySelector('#demo h2').textContent
  frame.src = 'demo/?lang=' + lang
  world.replaceChildren(frame)
  world.showModal()
  frame.focus()
}
window.addEventListener('message', e => {
  if (e.origin === location.origin && e.source === world.firstChild?.contentWindow && e.data === 'exit-demo') world.close()
})
world.onclose = () => world.replaceChildren()
const shot = document.querySelector('#shot')
const modal = document.querySelector('dialog')
const buttons = document.querySelectorAll('figcaption button')
buttons.forEach((button, i) => button.onclick = () => {
  buttons.forEach(item => item.setAttribute('aria-pressed', item === button))
  shot.src = ['home','game','friends','skin'][i] + suffix + '.png'
  shot.alt = button.textContent
})
document.querySelector('#zoom').onclick = () => {
  modal.querySelector('img').src = shot.src
  modal.showModal()
}
modal.onclick = () => modal.close()

const known = '906fd667a1d394aaf7442ee2b1782bf7594f934e1bfb793be3be1f4e4738f0bc'
function showFile(name, hash) {
  document.querySelector('#filename').textContent = name
  document.querySelector('#unsigned').hidden = hash !== known
  document.querySelector('#verify code').textContent = hash || '—'
  document.querySelector('#vt').href = hash ? 'https://www.virustotal.com/gui/file/' + hash : 'https://www.virustotal.com/gui/home/search'
}
showFile('OsyLauncher-Setup-1.25.0.exe', known)
async function latest() {
  const repo = 'serhiiosypov-dev/OsyLauncher'
  const response = await fetch('https://api.github.com/repos/' + repo + '/releases/latest')
  if (!response.ok) return
  const release = await response.json()
  const file = release.assets.find(asset => /^OsyLauncher-Setup-.*\.exe$/i.test(asset.name))
  if (!file || !file.browser_download_url.startsWith('https://github.com/' + repo + '/releases/download/')) return
  showFile(file.name, /^sha256:[a-f0-9]{64}$/.test(file.digest) ? file.digest.slice(7) : '')
  document.querySelector('#download').href = file.browser_download_url
  document.querySelector('#version').textContent = {ru:'Бесплатно',uk:'Безкоштовно',en:'Free'}[lang] + ' · ' + release.tag_name + ' · ' + Math.round(file.size / 1048576) + (lang === 'en' ? ' MB' : ' МБ')
}
latest().catch(() => {}) // Keep the GitHub Releases link when offline or rate limited.
const play = document.querySelector('#play')
const video = document.querySelector('video')
play.onclick = () => {
  play.hidden = true
  video.hidden = false
  video.src = 'overview.mp4'
  video.play().catch(() => video.focus())
}

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      entry.target.classList.add('appear')
      observer.unobserve(entry.target)
    }
  })
  document.querySelectorAll('.grid div, article, aside, figure').forEach(el => observer.observe(el))
}
