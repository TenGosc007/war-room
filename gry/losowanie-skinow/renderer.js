const API_URL = 'https://raw.githubusercontent.com/ByMykel/CSGO-API/main/public/api/en/skins.json'
const CAROUSEL_LENGTH = 40
const TARGET_INDEX = 33
const CARD_WIDTH = 170
const CARD_GAP = 12

const drawButton = document.querySelector('#draw')
const resetButton = document.querySelector('#reset')
const carousel = document.querySelector('#carousel')
const carouselTrack = document.querySelector('#carousel-track')
const skinImage = document.querySelector('#skin-image')
const rarityElement = document.querySelector('#rarity')
const nameElement = document.querySelector('#skin-name')
const weaponElement = document.querySelector('#skin-weapon')
const statusElement = document.querySelector('#status')
const counterElement = document.querySelector('#counter')
const historyElement = document.querySelector('#history')

let skins = []
let drawCount = 0
let isSpinning = false
const history = []

function setStatus(text, state = 'info') {
  statusElement.textContent = text
  statusElement.className = `status ${state}`
}

function getRarityWeight(skin) {
  const rarity = skin.rarity.name

  if (rarity === 'Consumer Grade' || rarity === 'Industrial Grade') {
    return 40
  }

  if (rarity === 'Mil-Spec Grade') {
    return 30
  }

  if (rarity === 'Restricted') {
    return 18
  }

  if (rarity === 'Classified') {
    return 8
  }

  if (rarity === 'Covert') {
    return 3
  }

  return 1
}

function getRandomSkin() {
  const index = Math.floor(Math.random() * skins.length)
  return skins[index]
}

function drawSkin() {
  let totalWeight = 0

  for (const skin of skins) {
    totalWeight += getRarityWeight(skin)
  }

  let roll = Math.random() * totalWeight

  for (const skin of skins) {
    const weight = getRarityWeight(skin)

    if (roll < weight) {
      return skin
    }

    roll -= weight
  }

  return skins[skins.length - 1]
}

function createCard(skin) {
  const card = document.createElement('article')
  const image = document.createElement('img')
  const name = document.createElement('p')
  const rarity = document.createElement('span')

  card.className = 'skin-card'
  card.style.borderColor = skin.rarity.color
  image.src = skin.image
  image.alt = skin.name
  name.textContent = skin.name
  rarity.textContent = skin.rarity.name
  rarity.style.color = skin.rarity.color

  card.append(image, name, rarity)
  return card
}

function createLoadingCard() {
  const card = document.createElement('article')
  const image = document.createElement('div')
  const name = document.createElement('p')
  const rarity = document.createElement('span')

  card.className = 'skin-card loading'
  image.className = 'image-placeholder'
  name.textContent = 'Ładowanie…'
  rarity.textContent = 'API'

  card.append(image, name, rarity)
  return card
}

function buildLoadingCarousel() {
  carouselTrack.classList.add('preview')
  carouselTrack.textContent = ''
  carouselTrack.style.transition = 'none'
  carouselTrack.style.transform = 'translateX(0)'

  for (let i = 0; i < 10; i += 1) {
    carouselTrack.appendChild(createLoadingCard())
  }
}

function buildPreviewCarousel() {
  carouselTrack.classList.add('preview')
  carouselTrack.textContent = ''
  carouselTrack.style.transition = 'none'
  carouselTrack.style.transform = 'translateX(0)'

  for (let i = 0; i < CAROUSEL_LENGTH; i += 1) {
    carouselTrack.appendChild(createCard(getRandomSkin()))
  }
}

function buildCarousel(winner) {
  carouselTrack.classList.remove('preview')
  carouselTrack.textContent = ''
  carouselTrack.style.transition = 'none'
  carouselTrack.style.transform = 'translateX(0)'

  for (let i = 0; i < CAROUSEL_LENGTH; i += 1) {
    const skin = i === TARGET_INDEX ? winner : getRandomSkin()
    carouselTrack.appendChild(createCard(skin))
  }
}

function showSkin(skin) {
  skinImage.src = skin.image
  skinImage.alt = skin.name
  skinImage.hidden = false
  rarityElement.textContent = skin.rarity.name
  rarityElement.style.color = skin.rarity.color
  nameElement.textContent = skin.name
  weaponElement.textContent = skin.weapon.name
}

function renderHistory() {
  historyElement.textContent = ''

  for (const skin of history) {
    const item = document.createElement('li')
    item.textContent = `${skin.name} — ${skin.rarity.name}`
    item.style.color = skin.rarity.color
    historyElement.appendChild(item)
  }
}

function finishDraw(winner) {
  const cards = carouselTrack.querySelectorAll('.skin-card')
  cards[TARGET_INDEX].classList.add('winner')

  drawCount += 1
  history.unshift(winner)

  if (history.length > 5) {
    history.pop()
  }

  showSkin(winner)
  renderHistory()
  counterElement.textContent = `Liczba losowań: ${drawCount}`
  setStatus('Losowanie zakończone.', 'success')
  isSpinning = false
  drawButton.disabled = false
}

function spinCarousel() {
  if (isSpinning || skins.length === 0) {
    return
  }

  const winner = drawSkin()
  isSpinning = true
  drawButton.disabled = true
  setStatus('Karuzela się kręci…', 'info')
  buildCarousel(winner)

  requestAnimationFrame(() => {
    const itemWidth = CARD_WIDTH + CARD_GAP
    const targetCenter = TARGET_INDEX * itemWidth + CARD_WIDTH / 2
    const distance = targetCenter - carousel.clientWidth / 2

    carouselTrack.style.transition = 'transform 5s cubic-bezier(0.1, 0.8, 0.15, 1)'
    carouselTrack.style.transform = `translateX(${-distance}px)`
  })

  carouselTrack.addEventListener('transitionend', () => finishDraw(winner), { once: true })
}

async function loadSkins() {
  try {
    const response = await fetch(API_URL)

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }

    const data = await response.json()
    skins = data.filter((skin) => skin.image && skin.weapon && skin.rarity)
    buildPreviewCarousel()
    nameElement.textContent = 'Skrzynka gotowa'
    weaponElement.textContent = 'Naciśnij „Losuj skin”.'
    rarityElement.textContent = `${skins.length} skinów`
    setStatus('Dane pobrane. Możesz losować.', 'success')
    drawButton.disabled = false
  } catch (error) {
    nameElement.textContent = 'Nie udało się pobrać skinów'
    weaponElement.textContent = 'Sprawdź połączenie z internetem i uruchom aplikację ponownie.'
    rarityElement.textContent = 'Błąd API'
    setStatus('API nie odpowiada.', 'error')
  }
}

drawButton.addEventListener('click', spinCarousel)

resetButton.addEventListener('click', () => {
  if (isSpinning) {
    return
  }

  drawCount = 0
  history.length = 0
  if (skins.length > 0) {
    buildPreviewCarousel()
  } else {
    buildLoadingCarousel()
  }

  skinImage.hidden = true
  rarityElement.textContent = `${skins.length} skinów`
  rarityElement.style.color = ''
  nameElement.textContent = 'Skrzynka gotowa'
  weaponElement.textContent = 'Naciśnij „Losuj skin”.'
  counterElement.textContent = 'Liczba losowań: 0'
  setStatus('Gotowe do kolejnego losowania.', 'info')
  renderHistory()
})

buildLoadingCarousel()
loadSkins()
