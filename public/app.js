const shot = document.querySelector('#shot')
const modal = document.querySelector('dialog')
const buttons = document.querySelectorAll('figcaption button')
buttons.forEach((button, i) => button.onclick = () => {
  buttons.forEach(item => item.setAttribute('aria-pressed', item === button))
  shot.src = ['home','game','friends','skin'][i] + '.png'
  shot.alt = button.textContent
})
document.querySelector('#zoom').onclick = () => {
  modal.querySelector('img').src = shot.src
  modal.showModal()
}
modal.onclick = () => modal.close()

async function latest() {
  const repo = 'serhiiosypov-dev/OsyLauncher'
  const response = await fetch('https://api.github.com/repos/' + repo + '/releases/latest')
  if (!response.ok) return
  const release = await response.json()
  const file = release.assets.find(asset => /^OsyLauncher-Setup-.*\.exe$/i.test(asset.name))
  if (!file || !file.browser_download_url.startsWith('https://github.com/' + repo + '/releases/download/')) return
  document.querySelector('#download').href = file.browser_download_url
  document.querySelector('#version').textContent = 'Бесплатно · ' + release.tag_name + ' · ' + Math.round(file.size / 1048576) + ' МБ'
}
latest().catch(() => {}) // Keep the GitHub Releases link when offline or rate limited.
