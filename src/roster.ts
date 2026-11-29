import apocalypse from './art/apocalypse.png?w=600&format=webp'
import cap from './art/cap.png?w=600&format=webp'
import doom from './art/doom.png?w=500&format=webp'
import dp from './art/dp.png?w=600&format=webp'
import ghostrider from './art/ghostrider.png?w=600&format=webp'
import hulk from './art/hulk.png?w=600&format=webp'
import reed from './art/reed.png?w=900&format=webp'
import sue from './art/sue.png?w=450&format=webp'
import surfer from './art/surfer.png?w=400&format=webp'

export interface Fighter {
  name: string
  src: string
  head: [x: number, y: number] // top of the skull as x, y fractions of the image
  zoom: number // image height in banner heights
}

export const ROSTER: Fighter[] = [
  { name: 'Apocalypse', src: apocalypse, head: [0.83, 0.005], zoom: 1 },
  { name: 'Captain America', src: cap, head: [0.36, 0.024], zoom: 1.7 },
  { name: 'Doctor Doom', src: doom, head: [0.55, 0.009], zoom: 2.2 },
  { name: 'Deadpool', src: dp, head: [0.5, 0.334], zoom: 2.4 },
  { name: 'Ghost Rider', src: ghostrider, head: [0.48, 0.165], zoom: 2 },
  { name: 'Hulk', src: hulk, head: [0.83, 0.009], zoom: 1.6 },
  { name: 'Mister Fantastic', src: reed, head: [0.36, 0.019], zoom: 1.15 },
  { name: 'Invisible Woman', src: sue, head: [0.66, 0.002], zoom: 2.4 },
  { name: 'Silver Surfer', src: surfer, head: [0.66, 0.033], zoom: 1.3 },
]