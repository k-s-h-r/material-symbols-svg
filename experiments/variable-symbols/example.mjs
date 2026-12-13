import favorite from './icons/outlined/favorite.mjs'

const d = favorite({ weight: 350, fillAmount: 0.5, grade: 25, opticalSize: 24 })
console.log(`<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 -960 960 960">
  <path fill="currentColor" d="${d}"/>
</svg>`)
