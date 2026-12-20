const language = new URLSearchParams(location.search).get('lang')
const locale = ['ru','uk','en'].includes(language) ? language : 'ru'
document.documentElement.lang = locale
const touch = matchMedia('(pointer:coarse), (max-width:740px)')
const words = {
  'Режим':['Режим','Mode'], 'Выживание':['Виживання','Survival'], 'Творческий':['Творчий','Creative'],
  'Выйти':['Вийти','Exit'], 'Инвентарь':['Інвентар','Inventory'], 'Блоки':['Блоки','Blocks'],
  'Все блоки':['Усі блоки','All blocks'], 'Пусто':['Порожньо','Empty'],
  'Свиная отбивная':['Свиняча відбивна','Pork chop'], 'Здоровье: {{n}} из 20':['Здоров’я: {{n}} з 20','Health: {{n}} of 20'],
  'Вы погибли':['Ви загинули','You died'], 'Вещи остались там, где вы упали.':['Речі залишилися там, де ви впали.','Your items are where you fell.'],
  'Возродиться':['Відродитися','Respawn'], 'Влево':['Ліворуч','Left'], 'Вправо':['Праворуч','Right'], 'Прыжок':['Стрибок','Jump'],
  'Пауза':['Пауза','Pause'], 'Продолжить':['Продовжити','Resume'], 'Закрыть':['Закрити','Close'],
  'Подойди ближе':['Підійди ближче','Move closer'], 'Выбери блок на панели':['Вибери блок на панелі','Select a block first'],
  'Ставь рядом с другим блоком':['Став поруч з іншим блоком','Build next to an existing block'],
  'Удерживай блок, чтобы копать':['Утримуй блок, щоб копати','Hold a block to dig'],
  'Коснись блока, чтобы убрать его':['Торкнися блока, щоб прибрати його','Tap a block to remove it'],
  'Коснись пустого места рядом с землёй, чтобы строить':['Торкнися вільного місця біля землі, щоб будувати','Tap an empty space next to the ground to build'],
  'Управление':['Керування','Controls'],
  'Память браузера недоступна. Мир не сохранится.':['Сховище недоступне. Світ не збережеться.','Browser storage unavailable. Changes will not be saved.']
}
const help = touch.matches ? [
  'Стрелки для движения, кнопка справа для прыжка. Коснись блока, чтобы убрать его. В выживании удерживай палец. Выбери материал внизу и коснись пустого места рядом с блоком.',
  'Стрілки для руху, кнопка праворуч для стрибка. Торкнися блока, щоб прибрати його. У виживанні утримуй палець. Вибери матеріал унизу й торкнися вільного місця поруч із блоком.',
  'Use the arrows to move and the right button to jump. Tap a block to remove it, or hold in survival. Pick a material below and tap an empty space next to another block.'
] : [
  'A и D — движение, пробел — прыжок. В творческом режиме нажми пробел дважды для полёта. E — инвентарь. Левая кнопка мыши убирает блок, правая ставит.',
  'A і D — рух, пробіл — стрибок. Для польоту у творчому режимі натисни пробіл двічі. E — інвентар. Ліва кнопка миші прибирає блок, права ставить.',
  'A and D to move, Space to jump. Double-tap Space to fly in creative mode. E opens inventory. Left-click to dig, right-click to place.'
]
const idx = ['ru','uk','en'].indexOf(locale)
window.osyT = (key, vars) => {
  const value = key === 'Подсказка' ? help[idx] : words[key]?.[idx-1] || key
  return value.replace(/{{(\w+)}}/g, (_,name) => vars?.[name] ?? '')
}
for (const el of document.querySelectorAll('[data-text]')) el.textContent = osyT(el.dataset.text)
for (const el of document.querySelectorAll('[data-label]')) el.setAttribute('aria-label',osyT(el.dataset.label))
const pause = document.querySelector('#pause')
osyGame.open({
  host:document.querySelector('#host'), id:'browser', biome:'plains', skin:osySkin.starter('Osy'),
  onClose:()=> {
    if (parent === window) location.replace('../' + (locale === 'ru' ? '' : locale) + '#demo')
    else parent.postMessage('exit-demo',location.origin)
  }
})
const root = document.querySelector('.game')
root.focus()
const pauseButton = root.querySelector('.game-exit')
pauseButton.textContent = 'Ⅱ'
pauseButton.setAttribute('aria-label',osyT('Пауза'))
pauseButton.title = osyT('Пауза')
pauseButton.onclick = () => {
  osyGame.current()?.release()
  pause.showModal()
}
pause.onclose = () => root.focus()
document.querySelector('#resume').onclick = () => pause.close()
document.querySelector('#leave').onclick = () => osyGame.close()
document.addEventListener('visibilitychange', () => {
  if (document.hidden && root.isConnected && !pause.open && root.querySelector('.game-inv').hidden) pauseButton.click()
})
for (const button of document.querySelectorAll('[data-key]')) {
  const key = button.dataset.key
  button.onpointerdown = e => {
    e.preventDefault()
    if (button.hasAttribute('data-held')) return
    button.setPointerCapture(e.pointerId)
    button.dataset.held = e.pointerId
    osyGame.current()?.control(key,true)
  }
  button.onlostpointercapture = e => {
    if (button.dataset.held !== String(e.pointerId)) return
    delete button.dataset.held
    osyGame.current()?.control(key,false)
  }
}
const bagButton = root.querySelector('.game-bag')
bagButton.setAttribute('aria-label',osyT('Инвентарь'))
const bagIcon = new Image(24,24)
bagIcon.src = '../chest.svg'
bagIcon.alt = ''
bagButton.prepend(bagIcon)
const closeBag = document.createElement('button')
closeBag.className = 'close-bag'
closeBag.textContent = '×'
closeBag.setAttribute('aria-label',osyT('Закрыть'))
closeBag.onclick = () => bagButton.click()
root.querySelector('.game-inv-box h2').append(closeBag)
