import { ref } from 'vue'

// Solde du casino, partagé entre le guichet et les futures machines.
// Persistance légère en sessionStorage (choix produit, pas de BDD) :
// le solde et l'historique du guichet vivent le temps de la session d'onglet.
const BALANCE_KEY = 'casino:balance'
const GRANTED_KEY = 'casino:granted'

const GRANT_AMOUNT = 500

function readSessionNumber(key: string) {
  const raw = sessionStorage.getItem(key)
  const value = raw === null ? 0 : Number(raw)
  return Number.isFinite(value) ? value : 0
}

const balance = ref(readSessionNumber(BALANCE_KEY))
const granted = ref(sessionStorage.getItem(GRANTED_KEY) === '1')

function persist() {
  sessionStorage.setItem(BALANCE_KEY, String(balance.value))
  sessionStorage.setItem(GRANTED_KEY, granted.value ? '1' : '0')
}

// Le guichet remet 500 points, une seule fois par session.
function grant() {
  if (granted.value) return
  balance.value += GRANT_AMOUNT
  granted.value = true
  persist()
}

// Prêt pour les machines : dépenser / créditer du solde commun.
function spend(amount: number) {
  if (amount > balance.value) return false
  balance.value -= amount
  persist()
  return true
}

function credit(amount: number) {
  balance.value += amount
  persist()
}

export function useCasinoBalance() {
  return { balance, granted, grant, spend, credit }
}
