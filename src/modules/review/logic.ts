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
import { ALL_MODULE_IDS, type ModuleTelemetry } from '@/services/storage';

export type DifficultyLevel = 'easy' | 'normal' | 'hard';

export interface ReviewQuestion {
  moduleId: string;
  difficulty: DifficultyLevel;
  prompt: string;
  placeholder: string;
  expectedDisplay: string;
  explanation: string;
  check: (input: string) => boolean;
}

export interface RankedModule {
  moduleId: string;
  reason: 'low_accuracy' | 'stale' | 'unpracticed';
  accuracy: number;
  attempts: number;
}

export const SUPPORTED_REVIEW_MODULES = [
  'doomsday',
  'binary',
  'hexadecimal',
  'roman_numerals',
  'rule_72',
  'morse_code',
  'nato_alphabet',
  'caesar_cipher',
  'ascii',
  'subnetting',
  'periodic_table',
  'thermodynamics',
] as const;

export const rankWeakestModules = (
  allTelemetry: Record<string, ModuleTelemetry>,
  limit = 6,
): RankedModule[] => {
  const candidates: Array<RankedModule & { priority: number }> = [];

  for (const modId of ALL_MODULE_IDS) {
    if (!(SUPPORTED_REVIEW_MODULES as readonly string[]).includes(modId)) continue;
    const tel = allTelemetry[modId];
    const attempts = tel?.attempts ?? 0;
    const correct = tel?.correct ?? 0;

    if (attempts === 0) {
      candidates.push({
        moduleId: modId,
        reason: 'unpracticed',
        accuracy: 0,
        attempts: 0,
        priority: 50,
      });
      continue;
    }

    const accuracy = Math.round((correct / attempts) * 100);
    if (accuracy < 80) {
      candidates.push({
        moduleId: modId,
        reason: 'low_accuracy',
        accuracy,
        attempts,
        priority: 100 - accuracy,
      });
    } else {
      const lastMs = tel?.lastPracticed ? Date.parse(tel.lastPracticed) : 0;
      const daysOld = lastMs ? Math.max(0, (Date.now() - lastMs) / 86_400_000) : 30;
      candidates.push({
        moduleId: modId,
        reason: 'stale',
        accuracy,
        attempts,
        priority: Math.min(45, daysOld * 3),
      });
    }
  }

  return candidates
    .sort((a, b) => b.priority - a.priority)
    .slice(0, limit)
    .map(({ priority: _p, ...rest }) => rest);
};

const pick = <T,>(items: readonly T[]): T => items[Math.floor(Math.random() * items.length)];

export const generateReviewQuestion = (
  moduleId: string,
  difficulty: DifficultyLevel,
): ReviewQuestion => {
  switch (moduleId) {
    case 'binary': {
      const max = difficulty === 'easy' ? 31 : difficulty === 'normal' ? 127 : 255;
      const val = 1 + Math.floor(Math.random() * max);
      const bin = decimalToBinary(val);
      return {
        moduleId,
        difficulty,
        prompt: `Binary ${bin} -> Decimal?`,
        placeholder: `1-${max}`,
        expectedDisplay: String(val),
        explanation: `Sum the powers of 2 for active 1-bits in ${bin} to get ${val}.`,
        check: (input) => /^\d+$/.test(input.trim()) && parseInt(input.trim(), 10) === val,
      };
    }
    case 'hexadecimal': {
      const max = difficulty === 'easy' ? 63 : difficulty === 'normal' ? 255 : 4095;
      const val = 10 + Math.floor(Math.random() * (max - 9));
      const hex = decimalToHex(val);
      return {
        moduleId,
        difficulty,
        prompt: `Decimal ${val} -> Hexadecimal?`,
        placeholder: 'e.g. FF',
        expectedDisplay: hex,
        explanation: `Divide ${val} repeatedly by 16 to get 0x${hex}.`,
        check: (input) => input.trim().replace(/^0x/i, '').toUpperCase() === hex,
      };
    }
    case 'roman_numerals': {
      const max = difficulty === 'easy' ? 50 : difficulty === 'normal' ? 500 : 3999;
      const val = 4 + Math.floor(Math.random() * (max - 3));
      const roman = toRoman(val);
      return {
        moduleId,
        difficulty,
        prompt: `Roman ${roman} -> Decimal?`,
        placeholder: 'e.g. 42',
        expectedDisplay: String(val),
        explanation: `Add values left-to-right (subtracting smaller values before larger ones): ${roman} = ${val}.`,
        check: (input) => /^\d+$/.test(input.trim()) && parseInt(input.trim(), 10) === val,
      };
    }
    case 'rule_72': {
      const rates =
        difficulty === 'easy'
          ? [2, 3, 4, 6, 8, 9, 12]
          : difficulty === 'normal'
            ? [3, 4, 6, 8, 9, 12, 18, 24]
            : [5, 7, 10, 15, 16, 20];
      const rate = pick(rates);
      const expected = Number(calculateDoublingTime(rate).toFixed(1));
      return {
        moduleId,
        difficulty,
        prompt: `Rule of 72: years to double at ${rate}%?`,
        placeholder: 'e.g. 9',
        expectedDisplay: String(expected),
        explanation: `72 / ${rate} = ${expected} years.`,
        check: (input) => {
          const n = Number(input.trim());
          return Number.isFinite(n) && Math.abs(n - expected) <= 0.2;
        },
      };
    }
    case 'morse_code': {
      const pool =
        difficulty === 'easy'
          ? ['E', 'T', 'A', 'I', 'M', 'N', 'O', 'S']
          : difficulty === 'normal'
            ? Object.keys(MORSE_CODE).filter((k) => /^[A-Z]$/.test(k))
            : Object.keys(MORSE_CODE).filter((k) => k !== ' ');
      const char = pick(pool);
      const morse = MORSE_CODE[char];
      return {
        moduleId,
        difficulty,
        prompt: `Morse "${morse}" -> Character?`,
        placeholder: 'A-Z / 0-9',
        expectedDisplay: char,
        explanation: `${morse} encodes "${char}" in International Morse Code.`,
        check: (input) => input.trim().toUpperCase() === char,
      };
    }
    case 'nato_alphabet': {
      const keys = Object.keys(NATO_DICTIONARY).filter((k) => /^[A-Z]$/.test(k));
      const char = pick(keys);
      const word = NATO_DICTIONARY[char];
      return {
        moduleId,
        difficulty,
        prompt: `NATO phonetic word for "${char}"?`,
        placeholder: 'e.g. Charlie',
        expectedDisplay: word,
        explanation: `"${char}" corresponds to "${word}".`,
        check: (input) => {
          const clean = input.trim().toLowerCase();
          if (char === 'A' && clean === 'alfa') return true;
          if (char === 'J' && clean === 'juliett') return true;
          return clean === word.toLowerCase();
        },
      };
    }
    case 'caesar_cipher': {
      const words =
        difficulty === 'easy'
          ? ['CAT', 'DOG', 'SUN', 'KEY', 'BIT']
          : difficulty === 'normal'
            ? ['CIPHER', 'SIGNAL', 'VECTOR', 'MATRIX']
            : ['POLYMATH', 'ALGORITHM', 'SPECTRUM'];
      const maxShift = difficulty === 'easy' ? 3 : difficulty === 'normal' ? 10 : 23;
      const word = pick(words);
      const shift = 1 + Math.floor(Math.random() * maxShift);
      const cipher = caesarEncrypt(word, shift);
      return {
        moduleId,
        difficulty,
        prompt: `Decrypt Caesar "${cipher}" (shift +${shift}):`,
        placeholder: 'Plaintext',
        expectedDisplay: word,
        explanation: `Shift every letter back by ${shift} positions in A-Z to recover "${word}".`,
        check: (input) => input.trim().toUpperCase() === word,
      };
    }
    case 'ascii': {
      const code =
        difficulty === 'easy'
          ? 65 + Math.floor(Math.random() * 10)
          : difficulty === 'normal'
            ? 65 + Math.floor(Math.random() * 26)
            : 97 + Math.floor(Math.random() * 26);
      const char = String.fromCharCode(code);
      return {
        moduleId,
        difficulty,
        prompt: `ASCII decimal code for "${char}"?`,
        placeholder: '65-122',
        expectedDisplay: String(code),
        explanation: `${code >= 97 ? `'a' = 97, so '${char}' = 97 + ${code - 97}` : `'A' = 65, so '${char}' = 65 + ${code - 65}`} = ${code}.`,
        check: (input) => /^\d+$/.test(input.trim()) && parseInt(input.trim(), 10) === code,
      };
    }
    case 'subnetting': {
      const cidrs =
        difficulty === 'easy'
          ? [24, 25, 26]
          : difficulty === 'normal'
            ? [24, 25, 26, 27, 28, 29, 30]
            : [20, 21, 22, 23, 27, 28, 29];
      const cidr = pick(cidrs);
      const info = calculateSubnet('10.0.0.0', cidr);
      const hosts = info ? info.hosts : 254;
      return {
        moduleId,
        difficulty,
        prompt: `Usable IPv4 hosts in a /${cidr} subnet?`,
        placeholder: 'e.g. 254',
        expectedDisplay: String(hosts),
        explanation: `2^(32 - ${cidr}) - 2 = ${hosts} usable host addresses.`,
        check: (input) => {
          const clean = input.trim().replace(/,/g, '');
          return /^\d+$/.test(clean) && parseInt(clean, 10) === hosts;
        },
      };
    }
    case 'periodic_table': {
      const maxEl = difficulty === 'easy' ? 18 : difficulty === 'normal' ? 54 : 118;
      const el = pick(ELEMENTS.slice(0, maxEl));
      return {
        moduleId,
        difficulty,
        prompt: `Element symbol for atomic number ${el.number}?`,
        placeholder: 'e.g. Au',
        expectedDisplay: el.symbol,
        explanation: `Atomic number ${el.number} is ${el.symbol} (period ${el.period}, group ${el.group}).`,
        check: (input) => input.trim().toLowerCase() === el.symbol.toLowerCase(),
      };
    }
    case 'thermodynamics': {
      const temps =
        difficulty === 'easy'
          ? [0, 10, 20, 30, 100]
          : difficulty === 'normal'
            ? [5, 15, 25, 35, 40, -10]
            : [-40, -15, 12, 22, 37, 65];
      const c = pick(temps);
      const exactF = Math.round(celsiusToFahrenheit(c));
      return {
        moduleId,
        difficulty,
        prompt: `Convert ${c}°C to °F:`,
        placeholder: 'e.g. 68',
        expectedDisplay: `${exactF}°F`,
        explanation: `(${c} * 9/5) + 32 = ${exactF}°F.`,
        check: (input) => {
          const clean = input.trim().replace(/°?f$/i, '');
          return /^-?\d+$/.test(clean) && Math.abs(parseInt(clean, 10) - exactF) <= 1;
        },
      };
    }
    default: {
      const year =
        difficulty === 'easy'
          ? 2024 + Math.floor(Math.random() * 3)
          : difficulty === 'normal'
            ? 2000 + Math.floor(Math.random() * 30)
            : 1900 + Math.floor(Math.random() * 200);
      const month = 1 + Math.floor(Math.random() * 12);
      const day = 1 + Math.floor(Math.random() * 28);
      const weekday = DAY_KEYS[getDayOfWeek(year, month, day)];
      const cap = weekday.charAt(0).toUpperCase() + weekday.slice(1);
      const iso = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      return {
        moduleId: 'doomsday',
        difficulty,
        prompt: `Weekday for ${iso}?`,
        placeholder: 'e.g. Monday',
        expectedDisplay: cap,
        explanation: `By Conway's Doomsday rule, ${iso} is a ${cap}.`,
        check: (input) => {
          const clean = input.trim().toLowerCase();
          return clean === weekday || clean === weekday.slice(0, 3);
        },
      };
    }
  }
};
