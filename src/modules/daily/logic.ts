import { DAY_KEYS, getDayOfWeek } from '@/modules/chronometry/doomsday/logic';
import { encrypt as caesarEncrypt } from '@/modules/cryptography/caesar_cipher/logic';
import { MORSE_CODE } from '@/modules/cryptography/morse_code/logic';
import { NATO_DICTIONARY } from '@/modules/cryptography/nato_alphabet/logic';
import { decimalToBinary } from '@/modules/logic/binary/logic';
import { decimalToHex } from '@/modules/logic/hex/logic';
import { toRoman } from '@/modules/logic/roman_numerals/logic';
import { calculateDoublingTime } from '@/modules/logic/rule_72/logic';
import { calculateSubnet } from '@/modules/networks/subnetting/logic';
import { ELEMENTS } from '@/modules/science/periodic_table/logic';
import { celsiusToFahrenheit } from '@/modules/science/thermodynamics/logic';

export interface DailyQuestion {
  id: string;
  domain: 'chronometry' | 'logic' | 'cryptography' | 'networks' | 'science';
  moduleId: string;
  prompt: string;
  placeholder: string;
  expectedDisplay: string;
  explanation: string;
  check: (input: string) => boolean;
}

export interface DailyCompletionRecord {
  dateKey: string;
  results: boolean[];
  score: number;
  completedAt: string;
}

export interface DailyHistory {
  records: Record<string, DailyCompletionRecord>;
  currentStreak: number;
  bestStreak: number;
}

const EPOCH_MS = Date.UTC(2026, 0, 1);

const hashDateKey = (dateKey: string): number => {
  let hash = 2166136261;
  for (let i = 0; i < dateKey.length; i++) {
    hash ^= dateKey.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
};

const createPrng = (seed: number): (() => number) => {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

export const getChallengeNumber = (dateKey: string): number => {
  const [y, m, d] = dateKey.split('-').map((part) => parseInt(part, 10));
  if (!Number.isFinite(y) || !Number.isFinite(m) || !Number.isFinite(d)) return 1;
  const targetMs = Date.UTC(y, m - 1, d);
  return Math.max(1, Math.floor((targetMs - EPOCH_MS) / 86_400_000) + 1);
};

const pick = <T,>(rng: () => number, items: readonly T[]): T => {
  return items[Math.floor(rng() * items.length)];
};

const buildChronometryQuestion = (rng: () => number): DailyQuestion => {
  const year = 1950 + Math.floor(rng() * 100);
  const month = 1 + Math.floor(rng() * 12);
  const day = 1 + Math.floor(rng() * 28);
  const weekdayIdx = getDayOfWeek(year, month, day);
  const expectedKey = DAY_KEYS[weekdayIdx];
  const expectedCap = expectedKey.charAt(0).toUpperCase() + expectedKey.slice(1);
  const iso = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

  return {
    id: 'daily-chronometry',
    domain: 'chronometry',
    moduleId: 'doomsday',
    prompt: `Day of the week for ${iso}?`,
    placeholder: 'e.g. Wednesday',
    expectedDisplay: expectedCap,
    explanation: `Using Conway's Doomsday algorithm, ${iso} falls on a ${expectedCap}.`,
    check: (input) => {
      const normalized = input.trim().toLowerCase();
      return normalized === expectedKey || normalized === expectedKey.slice(0, 3);
    },
  };
};

const buildLogicQuestion = (rng: () => number): DailyQuestion => {
  const variant = Math.floor(rng() * 4);
  if (variant === 0) {
    const val = 10 + Math.floor(rng() * 240);
    const bin = decimalToBinary(val);
    return {
      id: 'daily-logic',
      domain: 'logic',
      moduleId: 'binary',
      prompt: `Convert binary ${bin} to decimal:`,
      placeholder: '0-255',
      expectedDisplay: String(val),
      explanation: `${bin} in base 2 equals ${val} in base 10.`,
      check: (input) => /^\d+$/.test(input.trim()) && parseInt(input.trim(), 10) === val,
    };
  }
  if (variant === 1) {
    const val = 16 + Math.floor(rng() * 240);
    const hex = decimalToHex(val);
    return {
      id: 'daily-logic',
      domain: 'logic',
      moduleId: 'hexadecimal',
      prompt: `Convert decimal ${val} to hexadecimal:`,
      placeholder: 'e.g. 2A',
      expectedDisplay: hex,
      explanation: `${val} = ${Math.floor(val / 16)} * 16 + ${val % 16} = 0x${hex}.`,
      check: (input) => input.trim().replace(/^0x/i, '').toUpperCase() === hex,
    };
  }
  if (variant === 2) {
    const val = 15 + Math.floor(rng() * 485);
    const roman = toRoman(val);
    return {
      id: 'daily-logic',
      domain: 'logic',
      moduleId: 'roman_numerals',
      prompt: `Convert Roman numeral ${roman} to decimal:`,
      placeholder: 'e.g. 42',
      expectedDisplay: String(val),
      explanation: `${roman} evaluates to ${val}.`,
      check: (input) => /^\d+$/.test(input.trim()) && parseInt(input.trim(), 10) === val,
    };
  }
  const rate = pick(rng, [2, 3, 4, 6, 8, 9, 12, 18, 24] as const);
  const years = calculateDoublingTime(rate);
  return {
    id: 'daily-logic',
    domain: 'logic',
    moduleId: 'rule_72',
    prompt: `Rule of 72: years to double at ${rate}% annual return?`,
    placeholder: 'e.g. 9',
    expectedDisplay: String(years),
    explanation: `72 / ${rate} = ${years} years.`,
    check: (input) => {
      const n = Number(input.trim());
      return Number.isFinite(n) && Math.abs(n - years) < 0.1;
    },
  };
};

const buildCryptographyQuestion = (rng: () => number): DailyQuestion => {
  const variant = Math.floor(rng() * 3);
  if (variant === 0) {
    const letters = Object.keys(MORSE_CODE).filter((k) => /^[A-Z]$/.test(k));
    const char = pick(rng, letters);
    const morse = MORSE_CODE[char];
    return {
      id: 'daily-cryptography',
      domain: 'cryptography',
      moduleId: 'morse_code',
      prompt: `Decode Morse letter: ${morse}`,
      placeholder: 'A-Z',
      expectedDisplay: char,
      explanation: `${morse} is the International Morse code for "${char}".`,
      check: (input) => input.trim().toUpperCase() === char,
    };
  }
  if (variant === 1) {
    const letters = Object.keys(NATO_DICTIONARY).filter((k) => /^[A-Z]$/.test(k));
    const char = pick(rng, letters);
    const word = NATO_DICTIONARY[char];
    return {
      id: 'daily-cryptography',
      domain: 'cryptography',
      moduleId: 'nato_alphabet',
      prompt: `NATO phonetic word for letter "${char}"?`,
      placeholder: 'e.g. Bravo',
      expectedDisplay: word,
      explanation: `"${char}" is spoken as "${word}" in the NATO phonetic alphabet.`,
      check: (input) => {
        const clean = input.trim().toLowerCase();
        if (char === 'A' && clean === 'alfa') return true;
        if (char === 'J' && clean === 'juliett') return true;
        return clean === word.toLowerCase();
      },
    };
  }
  const words = ['CIPHER', 'SIGNAL', 'VECTOR', 'MATRIX', 'BINARY', 'ORBIT', 'QUARTZ', 'PRISM'];
  const word = pick(rng, words);
  const shift = 1 + Math.floor(rng() * 12);
  const encoded = caesarEncrypt(word, shift);
  return {
    id: 'daily-cryptography',
    domain: 'cryptography',
    moduleId: 'caesar_cipher',
    prompt: `Decrypt Caesar "${encoded}" (shifted +${shift}):`,
    placeholder: 'Plaintext word',
    expectedDisplay: word,
    explanation: `Shifting each letter back by ${shift} recovers "${word}".`,
    check: (input) => input.trim().toUpperCase() === word,
  };
};

const buildNetworksQuestion = (rng: () => number): DailyQuestion => {
  const variant = Math.floor(rng() * 2);
  if (variant === 0) {
    const code = 65 + Math.floor(rng() * 26);
    const char = String.fromCharCode(code);
    return {
      id: 'daily-networks',
      domain: 'networks',
      moduleId: 'ascii',
      prompt: `ASCII decimal code for uppercase "${char}"?`,
      placeholder: '65-90',
      expectedDisplay: String(code),
      explanation: `'A' starts at 65, so '${char}' is 65 + ${code - 65} = ${code}.`,
      check: (input) => /^\d+$/.test(input.trim()) && parseInt(input.trim(), 10) === code,
    };
  }
  const cidr = pick(rng, [24, 25, 26, 27, 28, 29, 30] as const);
  const info = calculateSubnet('192.168.1.0', cidr);
  const hosts = info ? info.hosts : 254;
  return {
    id: 'daily-networks',
    domain: 'networks',
    moduleId: 'subnetting',
    prompt: `Usable IPv4 hosts in a /${cidr} subnet?`,
    placeholder: 'e.g. 62',
    expectedDisplay: String(hosts),
    explanation: `2^(32 - ${cidr}) - 2 = 2^${32 - cidr} - 2 = ${hosts} usable hosts.`,
    check: (input) => {
      const clean = input.trim().replace(/,/g, '');
      return /^\d+$/.test(clean) && parseInt(clean, 10) === hosts;
    },
  };
};

const buildScienceQuestion = (rng: () => number): DailyQuestion => {
  const variant = Math.floor(rng() * 2);
  if (variant === 0) {
    const commonElements = ELEMENTS.slice(0, 36);
    const el = pick(rng, commonElements);
    return {
      id: 'daily-science',
      domain: 'science',
      moduleId: 'periodic_table',
      prompt: `Chemical symbol for atomic number ${el.number}?`,
      placeholder: 'e.g. Fe',
      expectedDisplay: el.symbol,
      explanation: `Atomic number ${el.number} is ${el.symbol} (period ${el.period}, group ${el.group}).`,
      check: (input) => input.trim().toLowerCase() === el.symbol.toLowerCase(),
    };
  }
  const c = pick(rng, [0, 5, 10, 15, 20, 25, 30, 35, 40, 100] as const);
  const exactF = Math.round(celsiusToFahrenheit(c));
  return {
    id: 'daily-science',
    domain: 'science',
    moduleId: 'thermodynamics',
    prompt: `Convert ${c}°C to Fahrenheit (°F):`,
    placeholder: 'e.g. 68',
    expectedDisplay: `${exactF}°F`,
    explanation: `(${c} * 9/5) + 32 = ${exactF}°F.`,
    check: (input) => {
      const clean = input.trim().replace(/°?f$/i, '');
      return /^-?\d+$/.test(clean) && Math.abs(parseInt(clean, 10) - exactF) <= 1;
    },
  };
};

export const generateDailyGauntlet = (dateKey: string): DailyQuestion[] => {
  const rng = createPrng(hashDateKey(dateKey));
  return [
    buildChronometryQuestion(rng),
    buildLogicQuestion(rng),
    buildCryptographyQuestion(rng),
    buildNetworksQuestion(rng),
    buildScienceQuestion(rng),
  ];
};

export const formatShareGrid = (dateKey: string, results: boolean[]): string => {
  const num = getChallengeNumber(dateKey);
  const score = results.filter(Boolean).length;
  const squares = results.map((ok) => (ok ? '🟩' : '🟥')).join('');
  return `Useless Polymath #${num} - ${score}/${results.length}\n${squares}\nhttps://useless-polymath.carlosblog.com/#/daily`;
};
