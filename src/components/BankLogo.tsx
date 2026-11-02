'use client'

import React from 'react'
import './BankLogo.css'

interface BankLogoProps {
  bankName?: string | null
  size?: number
  className?: string
  showName?: boolean
  style?: React.CSSProperties
}

/**
 * Extracts normalized brand key from bank name
 */
function normalizeBankKey(name: string): string {
  const n = (name || '').toLowerCase().trim()
  if (n.includes('state bank') || n === 'sbi') return 'sbi'
  if (n.includes('bank of india') || n === 'boi') return 'boi'
  if (n.includes('hdfc')) return 'hdfc'
  if (n.includes('icici')) return 'icici'
  if (n.includes('axis')) return 'axis'
  if (n.includes('kotak')) return 'kotak'
  if (n.includes('indusind')) return 'indusind'
  if (n.includes('idfc')) return 'idfc'
  if (n.includes('baroda') || n === 'bob') return 'bob'
  if (n.includes('punjab') || n.includes('pnb')) return 'pnb'
  if (n.includes('canara') || n.includes('canfin')) return 'canara'
  if (n.includes('union bank')) return 'union'
  if (n.includes('maharashtra') || n.includes('bom')) return 'bom'
  if (n.includes('central bank')) return 'central'
  if (n.includes('bandhan')) return 'bandhan'
  if (n.includes('yes bank')) return 'yes'
  if (n.includes('chola')) return 'chola'
  if (n.includes('piramal')) return 'piramal'
  if (n.includes('lic')) return 'lic'
  if (n.includes('ujjivan')) return 'ujjivan'
  if (n.includes('jana')) return 'jana'
  if (n.includes('equitas')) return 'equitas'
  if (n.includes('au finance') || n.includes('au small')) return 'au'
  if (n.includes('hinduja')) return 'hinduja'
  if (n.includes('hero')) return 'hero'
  if (n.includes('godrej')) return 'godrej'
  if (n.includes('adani') || n.includes('tyger')) return 'adani'
  if (n.includes('muthoot')) return 'muthoot'
  if (n.includes('truhome')) return 'truhome'
  if (n.includes('indostar')) return 'indostar'
  if (n.includes('repco')) return 'repco'
  if (n.includes('idbi')) return 'idbi'
  if (n.includes('jm ')) return 'jm'
  if (n.includes('home first') || n.includes('homefirst')) return 'homefirst'
  if (n.includes('aditya birla') || n.includes('abfl')) return 'aditya'
  if (n.includes('l&t') || n.includes('l and t')) return 'lt'
  if (n.includes('mahindra')) return 'mahindra'
  if (n.includes('rbl')) return 'rbl'
  if (n.includes('easy home')) return 'easy'
  if (n.includes('hiranandani')) return 'hiranandani'
  if (n.includes('sicreva') || n.includes('kissht')) return 'sicreva'
  if (n.includes('fed bank') || n.includes('federal')) return 'fed'
  if (n.includes('utkarsh')) return 'utkarsh'
  if (n.includes('poonawalla')) return 'poonawalla'
  if (n.includes('aavas')) return 'aavas'
  if (n.includes('aadhar')) return 'aadhar'
  if (n.includes('private') || n.includes('individual') || n.includes('personal')) return 'private'
  return 'generic'
}

/**
 * Returns initials for fallback
 */
function getInitials(name: string): string {
  const words = (name || '').trim().split(/\s+/).filter(Boolean)
  if (words.length >= 2) {
    return (words[0][0] + words[1][0]).toUpperCase()
  }
  return (name || 'BK').slice(0, 2).toUpperCase()
}

/**
 * Deterministic color palette for generic fallback badges
 */
const FALLBACK_PALETTES = [
  ['#1E3A8A', '#3B82F6'], // Deep Blue
  ['#065F46', '#10B981'], // Emerald
  ['#7C2D12', '#F97316'], // Amber Orange
  ['#581C87', '#A855F7'], // Royal Purple
  ['#831843', '#EC4899'], // Rose
  ['#0F766E', '#14B8A6'], // Teal
  ['#374151', '#6B7280'], // Slate
]

function getFallbackColors(name: string): [string, string] {
  let hash = 0
  for (let i = 0; i < (name || '').length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash)
  }
  const idx = Math.abs(hash) % FALLBACK_PALETTES.length
  return FALLBACK_PALETTES[idx] as [string, string]
}

export default function BankLogo({
  bankName,
  size = 20,
  className = '',
  showName = false,
  style,
}: BankLogoProps) {
  const safeName = (bankName || 'Partner Bank').trim()
  const key = normalizeBankKey(safeName)
  const initials = getInitials(safeName)
  const [bgStart, bgEnd] = getFallbackColors(safeName)

  const renderVectorLogo = () => {
    switch (key) {
      case 'sbi':
        return (
          <svg viewBox="0 0 40 40" className="bank-logo-svg">
            <circle cx="20" cy="20" r="20" fill="#0082CA" />
            <circle cx="20" cy="17" r="7" fill="#FFFFFF" />
            <rect x="18" y="17" width="4" height="15" fill="#FFFFFF" />
          </svg>
        )

      case 'hdfc':
        return (
          <svg viewBox="0 0 40 40" className="bank-logo-svg">
            <rect width="40" height="40" rx="8" fill="#004C8F" />
            <rect x="8" y="8" width="24" height="24" fill="#FFFFFF" />
            <rect x="14" y="8" width="12" height="24" fill="#ED232A" />
            <rect x="8" y="14" width="24" height="12" fill="#004C8F" />
            <rect x="14" y="14" width="12" height="12" fill="#FFFFFF" />
          </svg>
        )

      case 'icici':
        return (
          <svg viewBox="0 0 40 40" className="bank-logo-svg">
            <rect width="40" height="40" rx="8" fill="#F37021" />
            <circle cx="20" cy="12" r="3.5" fill="#FFFFFF" />
            <path d="M16 19 H24 V30 H16 Z" fill="#FFFFFF" />
            <path d="M12 19 H17 V22 H14 V27 H17 V30 H12 Z" fill="#B82A1E" />
          </svg>
        )

      case 'axis':
        return (
          <svg viewBox="0 0 40 40" className="bank-logo-svg">
            <rect width="40" height="40" rx="8" fill="#97144D" />
            <polygon points="20,8 32,32 23,32 20,24 17,32 8,32" fill="#FFFFFF" />
            <polygon points="20,13 27,29 22,29 20,24 18,29 13,29" fill="#97144D" />
          </svg>
        )

      case 'pnb':
        return (
          <svg viewBox="0 0 40 40" className="bank-logo-svg">
            <rect width="40" height="40" rx="8" fill="#A21D22" />
            <circle cx="20" cy="20" r="12" fill="#FFCC00" />
            <circle cx="20" cy="20" r="8" fill="#A21D22" />
            <circle cx="20" cy="20" r="4" fill="#FFFFFF" />
          </svg>
        )

      case 'bob':
        return (
          <svg viewBox="0 0 40 40" className="bank-logo-svg">
            <rect width="40" height="40" rx="8" fill="#F26522" />
            <circle cx="20" cy="20" r="11" fill="#FFFFFF" />
            <rect x="15" y="15" width="10" height="10" fill="#F26522" />
          </svg>
        )

      case 'canara':
        return (
          <svg viewBox="0 0 40 40" className="bank-logo-svg">
            <rect width="40" height="40" rx="8" fill="#003366" />
            <polygon points="12,10 28,10 20,24" fill="#00A0E3" />
            <polygon points="20,16 28,30 12,30" fill="#FDB813" />
          </svg>
        )

      case 'bom':
        return (
          <svg viewBox="0 0 40 40" className="bank-logo-svg">
            <rect width="40" height="40" rx="8" fill="#003E7E" />
            <circle cx="20" cy="20" r="12" fill="#FFFFFF" stroke="#003E7E" strokeWidth="2" />
            <circle cx="20" cy="15" r="3.5" fill="#003E7E" />
            <path d="M15 24 Q20 20 25 24" stroke="#003E7E" strokeWidth="3" fill="none" />
          </svg>
        )

      case 'central':
        return (
          <svg viewBox="0 0 40 40" className="bank-logo-svg">
            <rect width="40" height="40" rx="8" fill="#C8102E" />
            <circle cx="20" cy="20" r="12" fill="#FFFFFF" />
            <polygon points="20,11 25,26 12,17 28,17 15,26" fill="#C8102E" />
          </svg>
        )

      case 'chola':
        return (
          <svg viewBox="0 0 40 40" className="bank-logo-svg">
            <rect width="40" height="40" rx="8" fill="#004080" />
            <path d="M20 7 L31 13 V22 C31 29 20 34 20 34 C20 34 9 29 9 22 V13 Z" fill="#D4AF37" />
            <path d="M20 12 L27 16 V22 C27 26 20 29 20 29 C20 29 13 26 13 22 V16 Z" fill="#004080" />
            <text x="20" y="24" textAnchor="middle" fill="#D4AF37" fontSize="11" fontWeight="900" fontFamily="sans-serif">C</text>
          </svg>
        )

      case 'piramal':
        return (
          <svg viewBox="0 0 40 40" className="bank-logo-svg">
            <rect width="40" height="40" rx="8" fill="#D9531E" />
            <polygon points="20,7 32,20 20,33 8,20" fill="#F0A500" />
            <polygon points="20,12 27,20 20,28 13,20" fill="#FFFFFF" />
            <text x="20" y="24" textAnchor="middle" fill="#D9531E" fontSize="12" fontWeight="900" fontFamily="sans-serif">P</text>
          </svg>
        )

      case 'lic':
        return (
          <svg viewBox="0 0 40 40" className="bank-logo-svg">
            <rect width="40" height="40" rx="8" fill="#002D62" />
            <circle cx="20" cy="20" r="12" fill="#D4AF37" />
            <path d="M20 11 Q17 17 20 23 Q23 17 20 11 Z" fill="#002D62" />
            <path d="M14 26 Q20 22 26 26" stroke="#002D62" strokeWidth="2.5" fill="none" />
          </svg>
        )

      case 'ujjivan':
        return (
          <svg viewBox="0 0 40 40" className="bank-logo-svg">
            <rect width="40" height="40" rx="8" fill="#ED232A" />
            <circle cx="20" cy="20" r="12" fill="#FED100" />
            <circle cx="20" cy="20" r="8" fill="#ED232A" />
            <text x="20" y="24" textAnchor="middle" fill="#FED100" fontSize="11" fontWeight="900" fontFamily="sans-serif">U</text>
          </svg>
        )

      case 'jana':
        return (
          <svg viewBox="0 0 40 40" className="bank-logo-svg">
            <rect width="40" height="40" rx="8" fill="#4B286D" />
            <circle cx="20" cy="20" r="12" fill="#F26A36" />
            <text x="20" y="25" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="900" fontFamily="sans-serif">J</text>
          </svg>
        )

      case 'equitas':
        return (
          <svg viewBox="0 0 40 40" className="bank-logo-svg">
            <rect width="40" height="40" rx="8" fill="#00A3A6" />
            <circle cx="20" cy="20" r="12" fill="#FFFFFF" />
            <path d="M14 24 Q20 12 26 24" stroke="#00A3A6" strokeWidth="3" fill="none" />
            <circle cx="20" cy="15" r="3" fill="#F58220" />
          </svg>
        )

      case 'au':
        return (
          <svg viewBox="0 0 40 40" className="bank-logo-svg">
            <rect width="40" height="40" rx="8" fill="#E35205" />
            <rect x="7" y="7" width="26" height="26" rx="5" fill="#FFFFFF" />
            <text x="20" y="24" textAnchor="middle" fill="#E35205" fontSize="12" fontWeight="900" fontFamily="sans-serif">AU</text>
          </svg>
        )

      case 'hinduja':
        return (
          <svg viewBox="0 0 40 40" className="bank-logo-svg">
            <rect width="40" height="40" rx="8" fill="#0C2340" />
            <circle cx="20" cy="20" r="12" fill="#C59B27" />
            <text x="20" y="24" textAnchor="middle" fill="#0C2340" fontSize="12" fontWeight="900" fontFamily="sans-serif">H</text>
          </svg>
        )

      case 'hero':
        return (
          <svg viewBox="0 0 40 40" className="bank-logo-svg">
            <rect width="40" height="40" rx="8" fill="#1A1A1A" />
            <polygon points="20,8 30,17 24,17 20,13 16,17 10,17" fill="#EE3124" />
            <rect x="13" y="19" width="14" height="13" fill="#EE3124" />
            <text x="20" y="29" textAnchor="middle" fill="#FFFFFF" fontSize="9" fontWeight="900" fontFamily="sans-serif">H</text>
          </svg>
        )

      case 'adani':
        return (
          <svg viewBox="0 0 40 40" className="bank-logo-svg">
            <rect width="40" height="40" rx="8" fill="#005A9C" />
            <polygon points="12,12 28,12 20,28" fill="#107C41" />
            <circle cx="20" cy="18" r="4" fill="#FFFFFF" />
          </svg>
        )

      case 'muthoot':
        return (
          <svg viewBox="0 0 40 40" className="bank-logo-svg">
            <rect width="40" height="40" rx="8" fill="#003399" />
            <circle cx="20" cy="20" r="12" fill="#E60000" />
            <text x="20" y="24" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="900" fontFamily="sans-serif">M</text>
          </svg>
        )

      case 'truhome':
        return (
          <svg viewBox="0 0 40 40" className="bank-logo-svg">
            <rect width="40" height="40" rx="8" fill="#059669" />
            <polygon points="20,9 31,19 27,19 27,30 13,30 13,20 9,20" fill="#FFFFFF" />
            <rect x="17" y="22" width="6" height="8" fill="#059669" />
          </svg>
        )

      case 'indostar':
        return (
          <svg viewBox="0 0 40 40" className="bank-logo-svg">
            <rect width="40" height="40" rx="8" fill="#002855" />
            <polygon points="20,8 23,16 31,16 25,21 27,29 20,24 13,29 15,21 9,16 17,16" fill="#F2A900" />
          </svg>
        )

      case 'godrej':
        return (
          <svg viewBox="0 0 40 40" className="bank-logo-svg">
            <rect width="40" height="40" rx="8" fill="#7B1832" />
            <circle cx="20" cy="20" r="12" fill="#FFFFFF" />
            <text x="20" y="25" textAnchor="middle" fill="#7B1832" fontSize="14" fontWeight="800" fontStyle="italic" fontFamily="serif">G</text>
          </svg>
        )

      case 'idbi':
        return (
          <svg viewBox="0 0 40 40" className="bank-logo-svg">
            <rect width="40" height="40" rx="8" fill="#008752" />
            <rect x="20" y="8" width="12" height="12" fill="#E87722" />
            <rect x="8" y="20" width="12" height="12" fill="#E87722" />
            <rect x="20" y="20" width="12" height="12" fill="#008752" />
          </svg>
        )

      case 'jm':
        return (
          <svg viewBox="0 0 40 40" className="bank-logo-svg">
            <rect width="40" height="40" rx="8" fill="#004B87" />
            <circle cx="20" cy="20" r="12" fill="#FFFFFF" />
            <text x="20" y="24" textAnchor="middle" fill="#004B87" fontSize="10" fontWeight="900" fontFamily="sans-serif">JM</text>
          </svg>
        )

      case 'hiranandani':
        return (
          <svg viewBox="0 0 40 40" className="bank-logo-svg">
            <rect width="40" height="40" rx="8" fill="#8B6914" />
            <polygon points="20,7 32,20 20,33 8,20" fill="#DAA520" />
            <text x="20" y="24" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="900" fontFamily="sans-serif">H</text>
          </svg>
        )

      case 'easy':
        return (
          <svg viewBox="0 0 40 40" className="bank-logo-svg">
            <rect width="40" height="40" rx="8" fill="#0984E3" />
            <polygon points="20,9 31,19 26,19 26,30 14,30 14,19 9,19" fill="#FFFFFF" />
            <circle cx="20" cy="24" r="3" fill="#0984E3" />
          </svg>
        )

      case 'sicreva':
        return (
          <svg viewBox="0 0 40 40" className="bank-logo-svg">
            <rect width="40" height="40" rx="8" fill="#6C5CE7" />
            <circle cx="20" cy="20" r="12" fill="#A29BFE" />
            <text x="20" y="24" textAnchor="middle" fill="#2D3436" fontSize="12" fontWeight="900" fontFamily="sans-serif">S</text>
          </svg>
        )

      case 'repco':
        return (
          <svg viewBox="0 0 40 40" className="bank-logo-svg">
            <rect width="40" height="40" rx="8" fill="#006B3F" />
            <circle cx="20" cy="20" r="12" fill="#FFD700" />
            <text x="20" y="24" textAnchor="middle" fill="#006B3F" fontSize="11" fontWeight="900" fontFamily="sans-serif">R</text>
          </svg>
        )

      case 'fed':
        return (
          <svg viewBox="0 0 40 40" className="bank-logo-svg">
            <rect width="40" height="40" rx="8" fill="#00488F" />
            <polygon points="20,8 31,16 27,32 13,32 9,16" fill="#FED100" />
            <text x="20" y="25" textAnchor="middle" fill="#00488F" fontSize="11" fontWeight="900" fontFamily="sans-serif">F</text>
          </svg>
        )

      case 'utkarsh':
        return (
          <svg viewBox="0 0 40 40" className="bank-logo-svg">
            <rect width="40" height="40" rx="8" fill="#931A67" />
            <circle cx="20" cy="20" r="12" fill="#FFFFFF" />
            <text x="20" y="25" textAnchor="middle" fill="#931A67" fontSize="12" fontWeight="900" fontFamily="sans-serif">U</text>
          </svg>
        )

      case 'boi':
        return (
          <svg viewBox="0 0 40 40" className="bank-logo-svg">
            <rect width="40" height="40" rx="8" fill="#002B49" />
            <polygon points="20,8 23,16 31,16 25,21 27,29 20,24 13,29 15,21 9,16 17,16" fill="#F78F1E" />
            <circle cx="20" cy="20" r="3.5" fill="#D9222A" />
          </svg>
        )

      case 'kotak':
        return (
          <svg viewBox="0 0 40 40" className="bank-logo-svg">
            <rect width="40" height="40" rx="8" fill="#ED1C24" />
            <circle cx="20" cy="20" r="11" fill="#FFFFFF" />
            <path d="M16 13 V27 M16 20 L24 13 M18 18 L25 27" stroke="#ED1C24" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        )

      case 'indusind':
        return (
          <svg viewBox="0 0 40 40" className="bank-logo-svg">
            <rect width="40" height="40" rx="8" fill="#800000" />
            <circle cx="20" cy="20" r="12" fill="#EAA844" />
            <text x="20" y="25" textAnchor="middle" fill="#800000" fontSize="13" fontWeight="900" fontFamily="sans-serif">I</text>
          </svg>
        )

      case 'idfc':
        return (
          <svg viewBox="0 0 40 40" className="bank-logo-svg">
            <rect width="40" height="40" rx="8" fill="#9C182F" />
            <rect x="11" y="11" width="8" height="8" fill="#FFFFFF" rx="1.5" />
            <rect x="21" y="11" width="8" height="8" fill="#EAAA00" rx="1.5" />
            <rect x="11" y="21" width="8" height="8" fill="#EAAA00" rx="1.5" />
            <rect x="21" y="21" width="8" height="8" fill="#FFFFFF" rx="1.5" />
          </svg>
        )

      case 'union':
        return (
          <svg viewBox="0 0 40 40" className="bank-logo-svg">
            <rect width="40" height="40" rx="8" fill="#002D62" />
            <path d="M13 13 V21 C13 25 16 27 20 27 C24 27 27 25 27 21 V13" stroke="#D62027" strokeWidth="3.5" fill="none" strokeLinecap="round" />
            <circle cx="20" cy="20" r="2.5" fill="#FFFFFF" />
          </svg>
        )

      case 'bandhan':
        return (
          <svg viewBox="0 0 40 40" className="bank-logo-svg">
            <rect width="40" height="40" rx="8" fill="#E35205" />
            <path d="M20 9 C15 15 13 20 13 24 C13 28 16 31 20 31 C24 31 27 28 27 24 C27 20 25 15 20 9 Z" fill="#FFC20E" />
            <circle cx="20" cy="24" r="3" fill="#E35205" />
          </svg>
        )

      case 'yes':
        return (
          <svg viewBox="0 0 40 40" className="bank-logo-svg">
            <rect width="40" height="40" rx="8" fill="#003B70" />
            <circle cx="20" cy="20" r="12" fill="#FFFFFF" />
            <path d="M14 20 L18 24 L27 15" stroke="#ED1C24" strokeWidth="3" fill="none" strokeLinecap="round" />
          </svg>
        )

      case 'homefirst':
        return (
          <svg viewBox="0 0 40 40" className="bank-logo-svg">
            <rect width="40" height="40" rx="8" fill="#00A3AD" />
            <polygon points="20,9 31,18 27,18 27,30 13,30 13,18 9,18" fill="#FFFFFF" />
            <text x="20" y="27" textAnchor="middle" fill="#00A3AD" fontSize="9" fontWeight="900" fontFamily="sans-serif">1st</text>
          </svg>
        )

      case 'aditya':
        return (
          <svg viewBox="0 0 40 40" className="bank-logo-svg">
            <rect width="40" height="40" rx="8" fill="#8B1D24" />
            <polygon points="20,10 23,16 29,14 25,19 30,23 23,24 23,30 19,25 14,28 16,22 10,20 16,17" fill="#C98A2C" />
          </svg>
        )

      case 'lt':
        return (
          <svg viewBox="0 0 40 40" className="bank-logo-svg">
            <rect width="40" height="40" rx="8" fill="#003865" />
            <circle cx="20" cy="20" r="12" fill="#FFFFFF" />
            <text x="20" y="24" textAnchor="middle" fill="#003865" fontSize="10" fontWeight="900" fontFamily="sans-serif">L&amp;T</text>
          </svg>
        )

      case 'mahindra':
        return (
          <svg viewBox="0 0 40 40" className="bank-logo-svg">
            <rect width="40" height="40" rx="8" fill="#D71920" />
            <path d="M12 28 L17 14 L20 22 L23 14 L28 28" stroke="#FFFFFF" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )

      case 'rbl':
        return (
          <svg viewBox="0 0 40 40" className="bank-logo-svg">
            <rect width="40" height="40" rx="8" fill="#0C2340" />
            <polygon points="12,12 24,12 28,20 24,28 12,28 16,20" fill="#F37021" />
            <text x="19" y="24" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="900" fontFamily="sans-serif">R</text>
          </svg>
        )

      case 'poonawalla':
        return (
          <svg viewBox="0 0 40 40" className="bank-logo-svg">
            <rect width="40" height="40" rx="8" fill="#007A3D" />
            <circle cx="20" cy="20" r="12" fill="#F4B400" />
            <text x="20" y="25" textAnchor="middle" fill="#007A3D" fontSize="12" fontWeight="900" fontFamily="sans-serif">P</text>
          </svg>
        )

      case 'aavas':
        return (
          <svg viewBox="0 0 40 40" className="bank-logo-svg">
            <rect width="40" height="40" rx="8" fill="#0072CE" />
            <polygon points="20,10 30,19 26,19 26,29 14,29 14,19 10,19" fill="#FFC72C" />
            <rect x="18" y="22" width="4" height="7" fill="#0072CE" />
          </svg>
        )

      case 'aadhar':
        return (
          <svg viewBox="0 0 40 40" className="bank-logo-svg">
            <rect width="40" height="40" rx="8" fill="#005F73" />
            <circle cx="20" cy="20" r="11" fill="#EE9B00" />
            <path d="M14 26 C14 18 20 14 26 26" stroke="#005F73" strokeWidth="2.5" fill="none" />
          </svg>
        )

      case 'private':
        return (
          <svg viewBox="0 0 40 40" className="bank-logo-svg">
            <rect width="40" height="40" rx="8" fill="#64748B" />
            <circle cx="20" cy="16" r="6" fill="#FFFFFF" />
            <path d="M10 32 C10 24 15 24 20 24 C25 24 30 24 30 32 Z" fill="#FFFFFF" />
          </svg>
        )

      default:
        // Refined generic bank fallback with gradient and initials
        return (
          <svg viewBox="0 0 40 40" className="bank-logo-svg">
            <defs>
              <linearGradient id={`grad-${initials}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={bgStart} />
                <stop offset="100%" stopColor={bgEnd} />
              </linearGradient>
            </defs>
            <rect width="40" height="40" rx="8" fill={`url(#grad-${initials})`} />
            <text
              x="20"
              y="25"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize={initials.length > 2 ? '10' : '12'}
              fontWeight="800"
              fontFamily="sans-serif"
              letterSpacing="-0.03em"
            >
              {initials}
            </text>
          </svg>
        )
    }
  }

  const badge = (
    <span
      className={`bank-logo-badge ${className}`}
      style={{
        width: `${size}px`,
        height: `${size}px`,
        minWidth: `${size}px`,
        minHeight: `${size}px`,
        ...style,
      }}
      title={safeName}
      aria-label={`${safeName} logo`}
    >
      {renderVectorLogo()}
    </span>
  )

  if (!showName) {
    return badge
  }

  return (
    <span className="bank-with-logo">
      {badge}
      <span className="bank-text">{safeName}</span>
    </span>
  )
}
