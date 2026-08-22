const slides = [...document.querySelectorAll('.slide')]
const chapterLabel = document.querySelector('#chapter-label')
const previousButton = document.querySelector('#previous-button')
const nextButton = document.querySelector('#next-button')
const progress = document.querySelector('#progress')
const soundButton = document.querySelector('#sound-toggle')

let activeSlide = 0
let soundEnabled = false

slides.forEach((slide, index) => {
  const button = document.createElement('button')
  button.type = 'button'
  button.ariaLabel = `Ir para a cena ${index + 1}`
  button.addEventListener('click', () => setSlide(index))
  progress.append(button)
})

function setSlide(index) {
  const nextIndex = Math.max(0, Math.min(index, slides.length - 1))
  slides[activeSlide].classList.remove('active')
  activeSlide = nextIndex
  slides[activeSlide].classList.add('active')
  chapterLabel.textContent = slides[activeSlide].dataset.chapter
  ;[...progress.children].forEach((button, buttonIndex) => {
    button.classList.toggle('active', buttonIndex === activeSlide)
    button.setAttribute('aria-current', buttonIndex === activeSlide ? 'step' : 'false')
  })
  previousButton.disabled = activeSlide === 0
  nextButton.disabled = activeSlide === slides.length - 1
}

previousButton.addEventListener('click', () => setSlide(activeSlide - 1))
nextButton.addEventListener('click', () => setSlide(activeSlide + 1))

document.addEventListener('keydown', event => {
  if (['INPUT', 'SELECT'].includes(document.activeElement.tagName)) return
  if (event.key === 'ArrowRight' || event.key === ' ') {
    event.preventDefault()
    setSlide(activeSlide + 1)
  }
  if (event.key === 'ArrowLeft') {
    event.preventDefault()
    setSlide(activeSlide - 1)
  }
})

let audioContext
function blip(frequency = 280, duration = .05, volume = .025) {
  if (!soundEnabled) return
  audioContext ||= new AudioContext()
  const oscillator = audioContext.createOscillator()
  const gain = audioContext.createGain()
  oscillator.frequency.value = frequency
  gain.gain.setValueAtTime(volume, audioContext.currentTime)
  gain.gain.exponentialRampToValueAtTime(.001, audioContext.currentTime + duration)
  oscillator.connect(gain).connect(audioContext.destination)
  oscillator.start()
  oscillator.stop(audioContext.currentTime + duration)
}

soundButton.addEventListener('click', () => {
  soundEnabled = !soundEnabled
  soundButton.setAttribute('aria-pressed', soundEnabled)
  soundButton.innerHTML = `<span class="sound-mark" aria-hidden="true">${soundEnabled ? '●' : '◌'}</span> Som: ${soundEnabled ? 'ativado' : 'desativado'}`
  blip(420, .07)
})


const hashTarget = location.hash ? document.querySelector(location.hash) : null
const initialSlide = hashTarget ? slides.indexOf(hashTarget) : 0
setSlide(initialSlide >= 0 ? initialSlide : 0)
