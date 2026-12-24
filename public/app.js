const lang = document.documentElement.lang
const select = document.querySelector('#lang')
const suffix = lang === 'ru' ? '' : '-' + lang
const text = (ru, uk, en) => ({ru,uk,en})[lang]
const el = selector => document.querySelector(selector)
select.value = lang
select.onchange = () => {
  location.href = (select.value === 'ru' ? './' : select.value + '.html') + location.hash
}

const themes = [...document.querySelectorAll('[data-theme]')]
function landscape(name) {
  if (!themes.some(b => b.dataset.theme === name)) return
  document.documentElement.dataset.theme = name
  for (const button of themes) button.setAttribute('aria-pressed',button.dataset.theme === name)
}
try { landscape(localStorage.getItem('landscape')) } catch {}
for (const button of themes) button.onclick = () => {
  landscape(button.dataset.theme)
  try { localStorage.setItem('landscape',button.dataset.theme) } catch {}
}

const world = el('#world')
function launch() {
  if (world.open) return
  el('.movie iframe')?.remove()
  play.hidden = false
  const frame = document.createElement('iframe')
  frame.title = el('#demo h2').textContent
  frame.src = 'demo/?v=3&lang=' + lang
  world.replaceChildren(frame)
  world.showModal()
  frame.focus()
}
el('#start').onclick = el('.demo-shot').onclick = launch
window.addEventListener('message', e => {
  if (e.origin === location.origin && e.source === world.firstChild?.contentWindow && e.data === 'exit-demo') world.close()
})
world.onclose = () => world.replaceChildren()

const shot = el('#shot')
const modal = el('#gallery')
const buttons = [...document.querySelectorAll('figcaption button')]
function showShot(i) {
  buttons.forEach((item,index) => item.setAttribute('aria-pressed', index === i))
  shot.src = ['home','game','friends','skin','dragon'][i] + suffix + '.png?v=3'
  shot.alt = buttons[i].querySelector('span').firstChild.textContent
  el('#description').textContent = buttons[i].querySelector('i').textContent
  if (modal.open) preview()
}
function preview(){
  const image = modal.querySelector('img')
  image.alt = shot.alt
  image.src = shot.src
}
buttons.forEach((button,i) => button.onclick = () => showShot(i))
showShot(0)
el('#zoom').onclick = () => { preview(); modal.showModal() }
modal.onclick = () => modal.close()
modal.onkeydown = e => {
  if(!['ArrowLeft','ArrowRight'].includes(e.key)) return
  const i = buttons.findIndex(item => item.getAttribute('aria-pressed') === 'true')
  showShot((i + (e.key === 'ArrowLeft' ? -1 : 1) + buttons.length) % buttons.length)
}

// Only the exact file scanned on 20 December 2026 has a recorded local result.
const known = '906fd667a1d394aaf7442ee2b1782bf7594f934e1bfb793be3be1f4e4738f0bc'
const repo = 'serhiiosypov-dev/OsyLauncher'
const github = 'https://github.com/' + repo
const binary = el('#binary'), result = el('#result'), compare = el('#compare')
let current, worker
function report(message, match=false) {
  result.dataset.match = match
  result.textContent = message
}
function showFile(file) {
  if (current?.hash === file.hash && current?.tag === file.tag) return
  worker?.terminate()
  report('')
  current = file
  el('#filename').textContent = file.name
  for (const selector of ['#unsigned','#detections']) {
    el(selector).hidden = file.hash !== known
  }
  el('#verify code').textContent = file.hash || text('GitHub не указал хеш','GitHub не надав хеш','No digest on GitHub')
  el('#vt').href = file.hash ? 'https://www.virustotal.com/gui/file/' + file.hash : 'https://www.virustotal.com/gui/home/search'
  el('#release').href = github + '/releases/tag/' + encodeURIComponent(file.tag)
  el('#source').href = github + '/tree/' + encodeURIComponent(file.tag)
  el('#download').href = file.url
  el('#version').textContent = text('Бесплатно','Безкоштовно','Free') + ' · ' + file.tag + ' · ' +
    Math.round(file.size / 1048576) + (lang === 'en' ? ' MB' : ' МБ')
  compare.disabled = !file.hash
}
showFile({name:'OsyLauncher-Setup-1.25.0.exe',tag:'v1.25.0',hash:known,size:128931159,url:el('#download').href})
async function latest() {
  const response = await fetch('https://api.github.com/repos/' + repo + '/releases/latest')
  if (!response.ok) return
  const release = await response.json()
  const asset = release.assets.find(item => /^OsyLauncher-Setup-.*\.exe$/i.test(item.name))
  if (!asset || !asset.browser_download_url.startsWith(github + '/releases/download/')) return
  showFile({
    tag:release.tag_name, name:asset.name, size:asset.size, url:asset.browser_download_url,
    hash:/^sha256:[a-f0-9]{64}$/.test(asset.digest) ? asset.digest.slice(7) : ''
  })
}
latest().catch(() => {}) // Keep the pinned installer, checksum and report together.
compare.onclick = () => binary.click()
binary.onchange = () => {
  const file = binary.files[0]
  binary.value = ''
  if (!file || !current.hash) return
  const mismatch = text('Файл отличается от релиза. Проверь версию и не запускай его.',
    'Файл відрізняється від релізу. Перевір версію та не запускай його.',
    'File differs from the release. Check the version and do not run it.')
  if (file.size !== current.size) return report(mismatch)
  const finish = hash => {
    worker?.terminate()
    compare.disabled = false
    if (!hash) return report(text('Не удалось прочитать файл.','Не вдалося прочитати файл.','Unable to read the file.'))
    if (hash !== current.hash) return report(mismatch)
    report(text('SHA-256 совпадает с релизом ', 'SHA-256 збігається з релізом ', 'SHA-256 matches release ') + current.tag + '.',true)
  }
  compare.disabled = true
  report(text('Сверяю SHA-256…','Зіставляю SHA-256…','Checking SHA-256…'))
  try {
    worker = new Worker('check.js')
    worker.onmessage = event => finish(event.data)
    worker.onerror = () => finish(null)
    worker.postMessage(file)
  } catch { finish(null) }
}

const play = document.querySelector('#play')
const youtube = el('.youtube')
play.onclick = () => {
  const frame = document.createElement('iframe')
  const id = new URL(youtube.href).searchParams.get('v')
  frame.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&playsinline=1&rel=0'
  frame.title = play.textContent + ' — OsyLauncher 3.0'
  frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'
  frame.allowFullscreen = true
  frame.referrerPolicy = 'strict-origin-when-cross-origin'
  play.hidden = true
  play.parentElement.append(frame)
  frame.focus()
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
