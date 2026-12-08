const prompt = require('prompt-sync')({ sigint: true })

const SKINS = [
  { weapon: 'P250', name: 'Sand Dune', rarity: 'Niebieski', chance: 20 },
  { weapon: 'Glock-18', name: 'Sand Dune', rarity: 'Niebieski', chance: 15 },
  { weapon: 'MAC-10', name: 'Calf Skin', rarity: 'Niebieski', chance: 10 },
  { weapon: 'USP-S', name: 'Torque', rarity: 'Fioletowy', chance: 10 },
  { weapon: 'M4A1-S', name: 'Basilisk', rarity: 'Fioletowy', chance: 10 },
  { weapon: 'FAMAS', name: 'Djinn', rarity: 'Fioletowy', chance: 10 },
  { weapon: 'AWP', name: 'Atheris', rarity: 'Różowy', chance: 8 },
  { weapon: 'M4A4', name: 'Neo-Noir', rarity: 'Różowy', chance: 9 },
  { weapon: 'AK-47', name: 'Redline', rarity: 'Czerwony', chance: 4 },
  { weapon: 'Desert Eagle', name: 'Printstream', rarity: 'Czerwony', chance: 3 },
  { weapon: 'Karambit', name: 'Doppler', rarity: 'Złoty', chance: 1 }
]

function getTotalChance() {
  let total = 0

  for (const skin of SKINS) {
    total += skin.chance
  }

  return total
}

function drawSkin() {
  let roll = Math.random() * getTotalChance()

  for (const skin of SKINS) {
    if (roll < skin.chance) {
      return skin
    }

    roll -= skin.chance
  }

  return SKINS[SKINS.length - 1]
}

function showSkin(skin, index) {
  if (skin.rarity === 'Złoty') {
    console.log(`${index}. JACKPOT! ${skin.weapon} | ${skin.name} (${skin.rarity})`)
  } else if (skin.rarity === 'Czerwony') {
    console.log(`${index}. Świetnie! ${skin.weapon} | ${skin.name} (${skin.rarity})`)
  } else {
    console.log(`${index}. ${skin.weapon} | ${skin.name} (${skin.rarity})`)
  }
}

function readDrawCount() {
  let count = 0

  do {
    count = Number(prompt('Ile skinów chcesz wylosować? Wybierz liczbę od 1 do 5: '))
  } while (!Number.isInteger(count) || count < 1 || count > 5)

  return count
}

function playGame() {
  let playAgain = true

  while (playAgain) {
    const drawCount = readDrawCount()

    for (let i = 1; i <= drawCount; i += 1) {
      const skin = drawSkin()
      showSkin(skin, i)
    }

    const answer = prompt('Chcesz losować jeszcze raz? (t/n): ').toLowerCase()
    playAgain = answer === 't' || answer === 'tak'
  }

  console.log('Koniec gry. Dzięki za granie!')
}

console.log('=== LOSOWANIE SKINÓW ===')
playGame()
