export type SupportedLang = 'en' | 'es' | 'it';

export interface GuideCheckpoint {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

interface LocalizedCheckpoint {
  id: string;
  correctIndex: number;
  en: { prompt: string; options: string[]; explanation: string };
  es: { prompt: string; options: string[]; explanation: string };
  it: { prompt: string; options: string[]; explanation: string };
}

const CHECKPOINTS_BY_MODULE: Record<string, LocalizedCheckpoint[]> = {
  doomsday: [
    {
      id: 'doomsday-1',
      correctIndex: 1,
      en: {
        prompt: 'What is the Doomsday anchor weekday for the 2000s (2000-2099)?',
        options: ['Sunday', 'Tuesday', 'Wednesday', 'Friday'],
        explanation: 'Remember "Y-Tue-K": the 2000s anchor is always Tuesday (day 2).',
      },
      es: {
        prompt: '¿Qué día de la semana es el ancla del siglo para los años 2000-2099?',
        options: ['Domingo', 'Martes', 'Miércoles', 'Viernes'],
        explanation: 'El siglo XXI (2000-2099) siempre tiene como ancla el martes (día 2).',
      },
      it: {
        prompt: 'Qual è il giorno ancora per il secolo 2000-2099?',
        options: ['Domenica', 'Martedì', 'Mercoledì', 'Venerdì'],
        explanation: 'Per gli anni 2000-2099 il giorno ancora del secolo è sempre martedì (giorno 2).',
      },
    },
    {
      id: 'doomsday-2',
      correctIndex: 2,
      en: {
        prompt: 'If March 14 (Pi Day) is a Friday this year, what day of the week is March 16?',
        options: ['Thursday', 'Saturday', 'Sunday', 'Monday'],
        explanation: 'March 16 is 2 days after March 14. Counting 2 days forward from Friday lands on Sunday.',
      },
      es: {
        prompt: 'Si el 14 de marzo cae en viernes este año, ¿qué día es el 16 de marzo?',
        options: ['Jueves', 'Sábado', 'Domingo', 'Lunes'],
        explanation: 'El 16 de marzo está 2 días después del 14. Sumar 2 días al viernes nos lleva al domingo.',
      },
      it: {
        prompt: "Se quest'anno il 14 marzo cade di venerdì, che giorno è il 16 marzo?",
        options: ['Giovedì', 'Sabato', 'Domenica', 'Lunedì'],
        explanation: 'Il 16 marzo è 2 giorni dopo il 14. Contando 2 giorni avanti da venerdì si arriva a domenica.',
      },
    },
  ],
  time_zones: [
    {
      id: 'tz-1',
      correctIndex: 2,
      en: {
        prompt: 'If it is 10:00 in London (UTC+0), what time is it in Tokyo (UTC+9)?',
        options: ['01:00', '18:00', '19:00', '21:00'],
        explanation: 'Tokyo is 9 hours ahead of UTC+0. Adding 9 hours to 10:00 gives 19:00.',
      },
      es: {
        prompt: 'Si son las 10:00 en Londres (UTC+0), ¿qué hora es en Tokio (UTC+9)?',
        options: ['01:00', '18:00', '19:00', '21:00'],
        explanation: 'Tokio va 9 horas por delante de UTC+0. Sumar 9 horas a las 10:00 da las 19:00.',
      },
      it: {
        prompt: 'Se a Londra (UTC+0) sono le 10:00, che ora è a Tokyo (UTC+9)?',
        options: ['01:00', '18:00', '19:00', '21:00'],
        explanation: 'Tokyo è 9 ore avanti rispetto a UTC+0. Aggiungendo 9 ore alle 10:00 si ottengono le 19:00.',
      },
    },
    {
      id: 'tz-2',
      correctIndex: 0,
      en: {
        prompt: 'Adding 6 hours to 21:00 reaches 27:00. What clock time is that?',
        options: ['03:00 (next day)', '05:00 (next day)', '15:00 (same day)', '23:00 (same day)'],
        explanation: 'Once you pass 24:00, subtract 24 hours: 27 - 24 = 03:00 on the next day.',
      },
      es: {
        prompt: 'Al sumar 6 horas a las 21:00 llegas a 27:00. ¿Qué hora es en el reloj?',
        options: ['03:00 (día siguiente)', '05:00 (día siguiente)', '15:00 (mismo día)', '23:00 (mismo día)'],
        explanation: 'Al pasar de las 24:00, resta 24 horas: 27 - 24 = 03:00 del día siguiente.',
      },
      it: {
        prompt: "Aggiungendo 6 ore alle 21:00 arrivi a 27:00. Che ora segna l'orologio?",
        options: ['03:00 (giorno dopo)', '05:00 (giorno dopo)', '15:00 (stesso giorno)', '23:00 (stesso giorno)'],
        explanation: 'Superate le 24:00 si sottraggono 24 ore: 27 - 24 = 03:00 del giorno successivo.',
      },
    },
  ],
  moon: [
    {
      id: 'moon-1',
      correctIndex: 1,
      en: {
        prompt: 'About how many days does one complete lunar cycle take?',
        options: ['14 days', '29.5 days', '31 days', '19 days'],
        explanation: 'A full cycle from New Moon back to New Moon takes roughly 29.5 days (halfway at day 14-15 is Full Moon).',
      },
      es: {
        prompt: '¿Cuántos días dura aproximadamente un ciclo lunar completo?',
        options: ['14 días', '29.5 días', '31 días', '19 días'],
        explanation: 'Un ciclo completo de luna nueva a luna nueva dura unos 29.5 días (la luna llena ocurre hacia el día 14-15).',
      },
      it: {
        prompt: 'Quanti giorni dura circa un ciclo lunare completo?',
        options: ['14 giorni', '29.5 giorni', '31 giorni', '19 giorni'],
        explanation: 'Un ciclo completo da Luna Nuova a Luna Nuova dura circa 29.5 giorni (la Luna Piena è intorno al giorno 14-15).',
      },
    },
    {
      id: 'moon-2',
      correctIndex: 2,
      en: {
        prompt: 'Which moon phase occurs right around day 14 to 15 of the lunar cycle?',
        options: ['New Moon', 'First Quarter', 'Full Moon', 'Last Quarter'],
        explanation: 'Day 14-15 is halfway through the 29.5-day cycle, when the moon is fully lit (Full Moon).',
      },
      es: {
        prompt: '¿Qué fase lunar ocurre alrededor del día 14 o 15 del ciclo?',
        options: ['Luna nueva', 'Cuarto creciente', 'Luna llena', 'Cuarto menguante'],
        explanation: 'El día 14-15 marca la mitad del ciclo de 29.5 días, momento en que vemos la luna llena.',
      },
      it: {
        prompt: 'Quale fase lunare si verifica intorno al giorno 14-15 del ciclo?',
        options: ['Luna Nuova', 'Primo Quarto', 'Luna Piena', 'Ultimo Quarto'],
        explanation: 'Il giorno 14-15 è a metà del ciclo di 29.5 giorni, quando la Luna è completamente illuminata.',
      },
    },
  ],
  ordinal: [
    {
      id: 'ordinal-1',
      correctIndex: 1,
      en: {
        prompt: 'What is the ordinal day of the year for February 5?',
        options: ['35', '36', '37', '33'],
        explanation: 'January has 31 days. Adding 5 days in February gives 31 + 5 = day 36.',
      },
      es: {
        prompt: '¿Qué día ordinal del año es el 5 de febrero?',
        options: ['35', '36', '37', '33'],
        explanation: 'Enero tiene 31 días. Sumar 5 días de febrero da 31 + 5 = día 36.',
      },
      it: {
        prompt: "Qual è il giorno ordinale dell'anno per il 5 febbraio?",
        options: ['35', '36', '37', '33'],
        explanation: 'Gennaio ha 31 giorni. Aggiungendo 5 giorni di febbraio si ottiene 31 + 5 = giorno 36.',
      },
    },
    {
      id: 'ordinal-2',
      correctIndex: 0,
      en: {
        prompt: 'In a leap year, how many total days are in the year?',
        options: ['366 days', '365 days', '364 days', '360 days'],
        explanation: 'Leap years add February 29, bringing the total from 365 to 366 days.',
      },
      es: {
        prompt: 'En un año bisiesto, ¿cuántos días tiene el año en total?',
        options: ['366 días', '365 días', '364 días', '360 días'],
        explanation: 'Los años bisiestos añaden el 29 de febrero, sumando 366 días en total.',
      },
      it: {
        prompt: 'In un anno bisestile, quanti giorni ci sono in totale?',
        options: ['366 giorni', '365 giorni', '364 giorni', '360 giorni'],
        explanation: 'Gli anni bisestili aggiungono il 29 febbraio, portando il totale a 366 giorni.',
      },
    },
  ],
  binary: [
    {
      id: 'binary-1',
      correctIndex: 2,
      en: {
        prompt: 'In binary column values from right to left (1, 2, 4, 8...), what is the 5th column worth?',
        options: ['10', '12', '16', '32'],
        explanation: 'Each column doubles the previous one: 1, 2, 4, 8, 16.',
      },
      es: {
        prompt: 'En las columnas binarias de derecha a izquierda (1, 2, 4, 8...), ¿cuánto vale la 5.ª columna?',
        options: ['10', '12', '16', '32'],
        explanation: 'Cada columna duplica la anterior: 1, 2, 4, 8, 16.',
      },
      it: {
        prompt: 'Nei valori binari da destra a sinistra (1, 2, 4, 8...), quanto vale la 5ª colonna?',
        options: ['10', '12', '16', '32'],
        explanation: 'Ogni colonna raddoppia la precedente: 1, 2, 4, 8, 16.',
      },
    },
    {
      id: 'binary-2',
      correctIndex: 1,
      en: {
        prompt: 'What decimal number does binary 1010 represent?',
        options: ['8', '10', '12', '14'],
        explanation: 'Only the 8 and 2 switches are ON (1): 8 + 2 = 10.',
      },
      es: {
        prompt: '¿Qué número decimal representa el binario 1010?',
        options: ['8', '10', '12', '14'],
        explanation: 'Solo están encendidas las casillas de 8 y 2: 8 + 2 = 10.',
      },
      it: {
        prompt: 'Quale numero decimale rappresenta il binario 1010?',
        options: ['8', '10', '12', '14'],
        explanation: 'Sono accesi solo gli interruttori 8 e 2: 8 + 2 = 10.',
      },
    },
  ],
  hexadecimal: [
    {
      id: 'hex-1',
      correctIndex: 3,
      en: {
        prompt: 'In hexadecimal (base 16), what decimal value does the letter C represent?',
        options: ['10', '11', '13', '12'],
        explanation: 'After 9 come A (10), B (11), C (12), D (13), E (14), and F (15).',
      },
      es: {
        prompt: 'En hexadecimal (base 16), ¿qué valor decimal representa la letra C?',
        options: ['10', '11', '13', '12'],
        explanation: 'Después del 9 siguen A (10), B (11), C (12), D (13), E (14) y F (15).',
      },
      it: {
        prompt: 'In esadecimale (base 16), quale valore decimale rappresenta la lettera C?',
        options: ['10', '11', '13', '12'],
        explanation: 'Dopo il 9 vengono A (10), B (11), C (12), D (13), E (14) e F (15).',
      },
    },
    {
      id: 'hex-2',
      correctIndex: 0,
      en: {
        prompt: 'What decimal number is 1A in hexadecimal?',
        options: ['26', '16', '20', '30'],
        explanation: '1 in the sixteens column is 16, plus A (10) in the ones column: 16 + 10 = 26.',
      },
      es: {
        prompt: '¿Qué número decimal es 1A en hexadecimal?',
        options: ['26', '16', '20', '30'],
        explanation: '1 en la columna de los 16 vale 16, más A (10) en las unidades: 16 + 10 = 26.',
      },
      it: {
        prompt: 'Quale numero decimale corrisponde a 1A in esadecimale?',
        options: ['26', '16', '20', '30'],
        explanation: '1 nella colonna delle sedicine vale 16, più A (10) nelle unità: 16 + 10 = 26.',
      },
    },
  ],
  roman_numerals: [
    {
      id: 'roman-1',
      correctIndex: 1,
      en: {
        prompt: 'What happens when a smaller Roman numeral sits before a larger one (like IV or IX)?',
        options: ['You multiply them', 'You subtract the smaller from the larger', 'You ignore the smaller one', 'You double the larger one'],
        explanation: 'A smaller symbol before a larger one subtracts: I before V is 5 - 1 = 4, and I before X is 10 - 1 = 9.',
      },
      es: {
        prompt: '¿Qué ocurre cuando un símbolo romano menor va antes de uno mayor (como IV o IX)?',
        options: ['Se multiplican', 'Se resta el menor al mayor', 'Se ignora el menor', 'Se duplica el mayor'],
        explanation: 'Un símbolo menor delante de uno mayor se resta: IV es 5 - 1 = 4, e IX es 10 - 1 = 9.',
      },
      it: {
        prompt: 'Cosa succede quando un simbolo romano minore precede uno maggiore (come IV o IX)?',
        options: ['Si moltiplicano', 'Si sottrae il minore dal maggiore', 'Si ignora il minore', 'Si raddoppia il maggiore'],
        explanation: 'Un simbolo minore prima di uno maggiore si sottrae: IV vale 5 - 1 = 4 e IX vale 10 - 1 = 9.',
      },
    },
    {
      id: 'roman-2',
      correctIndex: 2,
      en: {
        prompt: 'What number is XLII?',
        options: ['62', '52', '42', '32'],
        explanation: 'XL is 50 - 10 = 40, and II is 2, so 40 + 2 = 42.',
      },
      es: {
        prompt: '¿Qué número representa XLII?',
        options: ['62', '52', '42', '32'],
        explanation: 'XL es 50 - 10 = 40, y II es 2, así que 40 + 2 = 42.',
      },
      it: {
        prompt: 'Che numero rappresenta XLII?',
        options: ['62', '52', '42', '32'],
        explanation: 'XL è 50 - 10 = 40 e II è 2, quindi 40 + 2 = 42.',
      },
    },
  ],
  bitwise: [
    {
      id: 'bitwise-1',
      correctIndex: 0,
      en: {
        prompt: 'With bitwise AND, when is the output bit equal to 1?',
        options: ['Only when both input bits are 1', 'Whenever at least one input bit is 1', 'Only when the two bits are different', 'Always 1'],
        explanation: 'AND requires both switches to be ON (1 and 1 = 1); every other pair gives 0.',
      },
      es: {
        prompt: 'En la operación AND bit a bit, ¿cuándo el resultado es 1?',
        options: ['Solo cuando ambos bits son 1', 'Cuando al menos un bit es 1', 'Solo cuando los bits son distintos', 'Siempre es 1'],
        explanation: 'AND exige que ambos interruptores estén en 1 (1 y 1 = 1); cualquier otra combinación da 0.',
      },
      it: {
        prompt: "Nell'operazione AND bit a bit, quando il bit risultato è 1?",
        options: ['Solo quando entrambi i bit sono 1', 'Quando almeno un bit è 1', 'Solo quando i due bit sono diversi', 'Sempre 1'],
        explanation: 'AND restituisce 1 solo se entrambi i bit sono 1; tutte le altre coppie danno 0.',
      },
    },
    {
      id: 'bitwise-2',
      correctIndex: 2,
      en: {
        prompt: 'What does shifting a binary number 1 spot to the left do to its value?',
        options: ['Cuts it in half', 'Adds 1', 'Doubles it (multiplies by 2)', 'Flips all the bits'],
        explanation: 'Every column in binary is worth twice the column to its right, so sliding left by 1 doubles the number.',
      },
      es: {
        prompt: '¿Qué efecto tiene desplazar un número binario 1 posición a la izquierda?',
        options: ['Lo divide entre 2', 'Le suma 1', 'Lo duplica (multiplica por 2)', 'Invierte todos los bits'],
        explanation: 'Cada columna vale el doble que la de su derecha, así que mover los bits a la izquierda duplica el valor.',
      },
      it: {
        prompt: 'Che effetto ha spostare un numero binario di 1 posizione verso sinistra?',
        options: ['Lo dimezza', 'Aggiunge 1', 'Lo raddoppia (moltiplica per 2)', 'Inverte tutti i bit'],
        explanation: 'Ogni colonna vale il doppio della precedente, quindi spostare a sinistra di 1 raddoppia il numero.',
      },
    },
  ],
  rule_72: [
    {
      id: 'r72-1',
      correctIndex: 1,
      en: {
        prompt: 'Using the Rule of 72, about how many years does it take to double money at 8% annual interest?',
        options: ['7 years', '9 years', '12 years', '6 years'],
        explanation: 'Divide 72 by the interest rate: 72 ÷ 8 = 9 years.',
      },
      es: {
        prompt: 'Con la Regla del 72, ¿cuántos años tarda aproximadamente en duplicarse el dinero al 8% anual?',
        options: ['7 años', '9 años', '12 años', '6 años'],
        explanation: 'Divide 72 entre la tasa de interés: 72 ÷ 8 = 9 años.',
      },
      it: {
        prompt: 'Con la Regola del 72, quanti anni servono circa per raddoppiare un capitale all 8% annuo?',
        options: ['7 anni', '9 anni', '12 anni', '6 anni'],
        explanation: 'Dividi 72 per il tasso di interesse: 72 ÷ 8 = 9 anni.',
      },
    },
    {
      id: 'r72-2',
      correctIndex: 2,
      en: {
        prompt: 'If you want your investment to double in 6 years, roughly what annual return rate do you need?',
        options: ['6%', '9%', '12%', '18%'],
        explanation: 'The rule works both ways: 72 ÷ 6 years = 12% per year.',
      },
      es: {
        prompt: 'Si quieres duplicar una inversión en 6 años, ¿qué tasa anual necesitas aproximadamente?',
        options: ['6%', '9%', '12%', '18%'],
        explanation: 'La regla funciona al revés también: 72 ÷ 6 años = 12% anual.',
      },
      it: {
        prompt: 'Se vuoi raddoppiare un investimento in 6 anni, quale tasso annuo serve circa?',
        options: ['6%', '9%', '12%', '18%'],
        explanation: 'La regola vale anche al contrario: 72 ÷ 6 anni = 12% annuo.',
      },
    },
  ],
  luhn_algorithm: [
    {
      id: 'luhn-1',
      correctIndex: 1,
      en: {
        prompt: 'When you double a digit in the Luhn check and get 14, what value do you use instead?',
        options: ['14', '5', '4', '7'],
        explanation: 'Whenever doubling produces 10 or more, subtract 9 (or add its two digits): 14 - 9 = 5.',
      },
      es: {
        prompt: 'Al duplicar un dígito en el algoritmo de Luhn y obtener 14, ¿qué valor usas?',
        options: ['14', '5', '4', '7'],
        explanation: 'Cuando el doble es mayor que 9, resta 9 (o suma sus dos cifras): 14 - 9 = 5.',
      },
      it: {
        prompt: "Quando raddoppi una cifra nell'algoritmo di Luhn e ottieni 14, quale valore usi?",
        options: ['14', '5', '4', '7'],
        explanation: 'Se il doppio supera 9 si sottrae 9 (o si sommano le due cifre): 14 - 9 = 5.',
      },
    },
    {
      id: 'luhn-2',
      correctIndex: 0,
      en: {
        prompt: 'How do you know a card number passes the Luhn check at the end?',
        options: ['The final sum ends in 0 (divisible by 10)', 'The final sum is an even number', 'The final sum is less than 50', 'The final sum equals 16'],
        explanation: 'A valid Luhn number always has a total sum that divides evenly by 10 (ends in 0).',
      },
      es: {
        prompt: '¿Cómo sabes al final si un número pasa la validación de Luhn?',
        options: ['La suma total termina en 0 (es múltiplo de 10)', 'La suma total es par', 'La suma total es menor que 50', 'La suma total vale 16'],
        explanation: 'Un número válido según Luhn siempre tiene una suma total divisible exactamente entre 10.',
      },
      it: {
        prompt: 'Come capisci alla fine che un numero supera il controllo di Luhn?',
        options: ['La somma finale termina con 0 (divisibile per 10)', 'La somma finale è pari', 'La somma finale è minore di 50', 'La somma finale è 16'],
        explanation: 'Un numero valido per Luhn ha sempre una somma totale divisibile esattamente per 10.',
      },
    },
  ],
  ean_13: [
    {
      id: 'ean-1',
      correctIndex: 2,
      en: {
        prompt: 'In an EAN-13 barcode, what weight do the 2nd, 4th, 6th, 8th, 10th, and 12th digits get?',
        options: ['Multiply by 1', 'Multiply by 2', 'Multiply by 3', 'Multiply by 10'],
        explanation: 'EAN-13 alternates weights 1 and 3: odd positions multiply by 1, even positions multiply by 3.',
      },
      es: {
        prompt: 'En un código EAN-13, ¿por cuánto se multiplican las posiciones pares (2.ª, 4.ª, ..., 12.ª)?',
        options: ['Por 1', 'Por 2', 'Por 3', 'Por 10'],
        explanation: 'EAN-13 alterna pesos 1 y 3: las posiciones impares van por 1 y las pares por 3.',
      },
      it: {
        prompt: 'In un codice EAN-13, per quanto si moltiplicano le posizioni pari (2ª, 4ª, ..., 12ª)?',
        options: ['Per 1', 'Per 2', 'Per 3', 'Per 10'],
        explanation: 'EAN-13 alterna pesi 1 e 3: le posizioni dispari si moltiplicano per 1 e le pari per 3.',
      },
    },
    {
      id: 'ean-2',
      correctIndex: 1,
      en: {
        prompt: 'If the weighted sum of the first 12 digits is 83, what must the 13th check digit be?',
        options: ['3', '7', '0', '6'],
        explanation: 'Find how much is needed to reach the next multiple of 10: from 83 to 90 is 7.',
      },
      es: {
        prompt: 'Si la suma ponderada de los primeros 12 dígitos es 83, ¿cuál debe ser el dígito de control?',
        options: ['3', '7', '0', '6'],
        explanation: 'Calcula cuánto falta para llegar al siguiente múltiplo de 10: de 83 a 90 faltan 7.',
      },
      it: {
        prompt: 'Se la somma pesata delle prime 12 cifre è 83, quale deve essere la 13ª cifra di controllo?',
        options: ['3', '7', '0', '6'],
        explanation: 'Conta quanto manca al successivo multiplo di 10: da 83 a 90 mancano 7.',
      },
    },
  ],
  morse_code: [
    {
      id: 'morse-1',
      correctIndex: 2,
      en: {
        prompt: 'How long is a Dash (Dah) compared to a Dot (Dit)?',
        options: ['The same length', '2 times as long', '3 times as long', '5 times as long'],
        explanation: 'The golden timing rule of Morse code is simple: one Dash lasts 3 times as long as one Dot.',
      },
      es: {
        prompt: '¿Cuánto dura una raya (Dah) comparada con un punto (Dit)?',
        options: ['Lo mismo', 'El doble (2 veces)', 'El triple (3 veces)', '5 veces más'],
        explanation: 'La regla básica del ritmo en Morse es que cada raya dura exactamente 3 veces más que un punto.',
      },
      it: {
        prompt: 'Quanto dura una linea (Dah) rispetto a un punto (Dit)?',
        options: ['Uguale', 'Il doppio (2 volte)', 'Il triplo (3 volte)', '5 volte tanto'],
        explanation: "La regola d'oro del codice Morse è che ogni linea dura 3 volte un punto.",
      },
    },
    {
      id: 'morse-2',
      correctIndex: 0,
      en: {
        prompt: 'What does the famous pattern ... --- ... spell?',
        options: ['SOS', 'ESE', 'OSO', 'TNT'],
        explanation: 'Three dots is S (...), three dashes is O (---), and three dots is S (...): SOS.',
      },
      es: {
        prompt: '¿Qué deletrea el famoso patrón ... --- ...?',
        options: ['SOS', 'ESE', 'OSO', 'TNT'],
        explanation: 'Tres puntos son S (...), tres rayas son O (---) y tres puntos son S (...): SOS.',
      },
      it: {
        prompt: 'Che cosa significa il celebre segnale ... --- ...?',
        options: ['SOS', 'ESE', 'OSO', 'TNT'],
        explanation: 'Tre punti sono S (...), tre linee sono O (---) e tre punti sono S (...): SOS.',
      },
    },
  ],
  nato_alphabet: [
    {
      id: 'nato-1',
      correctIndex: 1,
      en: {
        prompt: 'Why do pilots and radio operators use NATO words instead of saying plain letters?',
        options: ['To keep messages secret', 'So similar-sounding letters (like B, D, P, T) are never confused', 'Because it is faster to spell', 'To save battery power'],
        explanation: 'NATO words are chosen to sound completely distinct even over noisy or static-filled connections.',
      },
      es: {
        prompt: '¿Por qué los pilotos usan el alfabeto OTAN en lugar de decir letras sueltas?',
        options: ['Para cifrar el mensaje', 'Para evitar confusiones entre letras parecidas (como B, D, P, T)', 'Porque es más corto', 'Para ahorrar batería'],
        explanation: 'Cada palabra OTAN suena distinta incluso con interferencias o ruido de radio.',
      },
      it: {
        prompt: "Perché i piloti usano l'alfabeto NATO invece di dire semplicemente le lettere?",
        options: ['Per tenere segreti i messaggi', 'Per non confondere lettere dal suono simile (come B, D, P, T)', 'Perché è più veloce', 'Per risparmiare batteria'],
        explanation: 'Le parole NATO sono scelte per restare inconfondibili anche con rumore o disturbi radio.',
      },
    },
    {
      id: 'nato-2',
      correctIndex: 3,
      en: {
        prompt: 'Which NATO code word stands for the letter M?',
        options: ['Metro', 'Mango', 'Master', 'Mike'],
        explanation: 'In the standard NATO phonetic alphabet, M is always "Mike".',
      },
      es: {
        prompt: '¿Qué palabra del alfabeto OTAN corresponde a la letra M?',
        options: ['Metro', 'Mango', 'Master', 'Mike'],
        explanation: 'En el alfabeto fonético estándar de la OTAN, la M siempre es "Mike".',
      },
      it: {
        prompt: "Quale parola dell'alfabeto NATO rappresenta la lettera M?",
        options: ['Metro', 'Mango', 'Master', 'Mike'],
        explanation: "Nell'alfabeto fonetico NATO standard, la lettera M corrisponde sempre a \"Mike\".",
      },
    },
  ],
  caesar_cipher: [
    {
      id: 'caesar-1',
      correctIndex: 1,
      en: {
        prompt: 'With a Caesar shift of +3, what letter does A become?',
        options: ['C', 'D', 'E', 'B'],
        explanation: 'Count 3 letters forward from A: B (1), C (2), D (3).',
      },
      es: {
        prompt: 'Con un desplazamiento César de +3, ¿en qué letra se convierte la A?',
        options: ['C', 'D', 'E', 'B'],
        explanation: 'Avanza 3 letras desde A: B (1), C (2), D (3).',
      },
      it: {
        prompt: 'Con uno spostamento di Cesare di +3, che lettera diventa la A?',
        options: ['C', 'D', 'E', 'B'],
        explanation: 'Conta 3 lettere avanti partendo da A: B (1), C (2), D (3).',
      },
    },
    {
      id: 'caesar-2',
      correctIndex: 0,
      en: {
        prompt: 'With a shift of +2, what happens to the letter Z?',
        options: ['It wraps around to B', 'It stays Z', 'It becomes a number', 'It disappears'],
        explanation: 'The alphabet loops like a circle: 1 step past Z is A, and 2 steps past Z is B.',
      },
      es: {
        prompt: 'Con un desplazamiento de +2, ¿en qué se convierte la letra Z?',
        options: ['Da la vuelta hasta la B', 'Se queda en Z', 'Pasa a ser un número', 'Desaparece'],
        explanation: 'El alfabeto gira en círculo: 1 paso tras Z es A, y 2 pasos tras Z es B.',
      },
      it: {
        prompt: 'Con uno spostamento di +2, che cosa diventa la lettera Z?',
        options: ['Ricomincia da capo fino a B', 'Resta Z', 'Diventa un numero', 'Scompare'],
        explanation: "L'alfabeto gira in cerchio: 1 passo dopo Z è A e 2 passi dopo Z è B.",
      },
    },
  ],
  braille: [
    {
      id: 'braille-1',
      correctIndex: 2,
      en: {
        prompt: 'How are the 6 dots arranged in a standard Braille cell?',
        options: ['1 row of 6 dots', '3 columns of 2 dots', '2 columns of 3 dots', 'A circle of 6 dots'],
        explanation: 'Every Braille cell has 2 vertical columns of 3 dots: dots 1-2-3 on the left and 4-5-6 on the right.',
      },
      es: {
        prompt: '¿Cómo se organizan los 6 puntos de una celda Braille?',
        options: ['1 fila de 6 puntos', '3 columnas de 2 puntos', '2 columnas de 3 puntos', 'Un círculo de 6 puntos'],
        explanation: 'Cada celda Braille tiene 2 columnas verticales de 3 puntos: 1-2-3 a la izquierda y 4-5-6 a la derecha.',
      },
      it: {
        prompt: 'Come sono disposti i 6 punti in una cella Braille standard?',
        options: ['1 riga di 6 punti', '3 colonne da 2 punti', '2 colonne da 3 punti', 'Un cerchio di 6 punti'],
        explanation: 'Ogni cella Braille ha 2 colonne verticali da 3 punti: 1-2-3 a sinistra e 4-5-6 a destra.',
      },
    },
    {
      id: 'braille-2',
      correctIndex: 1,
      en: {
        prompt: 'How are letters K through T formed from letters A through J?',
        options: ['By mirroring them left-to-right', 'By adding bottom-left dot 3', 'By removing dot 1', 'By shifting them down one row'],
        explanation: 'Braille reuses A-J (top 4 dots) and simply adds bottom-left dot 3 to create K-T.',
      },
      es: {
        prompt: '¿Cómo se forman las letras K a T a partir de las letras A a J?',
        options: ['Invirtiéndolas como un espejo', 'Añadiendo el punto inferior izquierdo (punto 3)', 'Quitando el punto 1', 'Bajándolas una fila'],
        explanation: 'El Braille reutiliza las formas de A-J (4 puntos superiores) y solo añade el punto 3 para formar K-T.',
      },
      it: {
        prompt: 'Come si formano le lettere da K a T partendo dalle lettere da A a J?',
        options: ['Specchiandole da sinistra a destra', 'Aggiungendo il punto 3 in basso a sinistra', 'Togliendo il punto 1', 'Spostandole giù di una riga'],
        explanation: 'Il Braille riutilizza le forme di A-J (4 punti superiori) aggiungendo il punto 3 per creare K-T.',
      },
    },
  ],
  semaphore: [
    {
      id: 'sem-1',
      correctIndex: 0,
      en: {
        prompt: 'In the first semaphore circle (letters A through G), where does one flag stay anchored?',
        options: ["Pointing straight down (6 o'clock)", "Pointing straight up (12 o'clock)", "Pointing straight right (3 o'clock)", 'Crossed over the chest'],
        explanation: "For A through G, one arm stays straight down at 6 o'clock while the other sweeps clockwise around the circle.",
      },
      es: {
        prompt: 'En el primer círculo del semáforo (letras A a G), ¿dónde permanece quieta una bandera?',
        options: ['Apuntando hacia abajo (las 6)', 'Apuntando hacia arriba (las 12)', 'Apuntando a la derecha (las 3)', 'Cruzada en el pecho'],
        explanation: 'En las letras A a G, un brazo permanece recto hacia abajo (6 en punto) mientras el otro gira.',
      },
      it: {
        prompt: 'Nel primo cerchio del semaforo (lettere A-G), dove resta ferma una bandiera?',
        options: ['Dritta verso il basso (ore 6)', "Dritta verso l'alto (ore 12)", 'A destra (ore 3)', 'Incrociata sul petto'],
        explanation: "Per le lettere da A a G un braccio resta fermo verso il basso (ore 6) mentre l'altro ruota.",
      },
    },
    {
      id: 'sem-2',
      correctIndex: 2,
      en: {
        prompt: 'How many distinct clock positions can each semaphore flag point to?',
        options: ['4 positions', '6 positions', '8 positions (every 45°)', '12 positions'],
        explanation: 'Flags use 8 crisp positions spaced 45° apart so they stay clear from a distance.',
      },
      es: {
        prompt: '¿A cuántas posiciones distintas puede apuntar cada bandera de semáforo?',
        options: ['4 posiciones', '6 posiciones', '8 posiciones (cada 45°)', '12 posiciones'],
        explanation: 'Las banderas usan 8 posiciones separadas 45° entre sí para distinguirse claramente a distancia.',
      },
      it: {
        prompt: 'Quante posizioni distinte può assumere ciascuna bandiera del semaforo?',
        options: ['4 posizioni', '6 posizioni', '8 posizioni (ogni 45°)', '12 posizioni'],
        explanation: 'Le bandiere usano 8 posizioni distanziate di 45° per restare ben leggibili anche da lontano.',
      },
    },
  ],
  subnetting: [
    {
      id: 'sub-1',
      correctIndex: 1,
      en: {
        prompt: 'In a /24 network (256 total addresses), why are only 254 addresses usable for devices?',
        options: ['2 are kept for Wi-Fi passwords', 'The first is the Network ID and the last is the Broadcast address', 'Routers cannot count past 254', 'Even numbers cannot be assigned'],
        explanation: 'Every standard subnet reserves its first address for the network name and its last for broadcast.',
      },
      es: {
        prompt: 'En una red /24 (256 direcciones), ¿por qué solo 254 son utilizables para dispositivos?',
        options: ['2 se reservan para contraseñas Wi-Fi', 'La primera es la dirección de red y la última la de broadcast', 'Los routers no pasan de 254', 'No se usan números pares'],
        explanation: 'Cada subred reserva siempre la primera dirección para identificar la red y la última para difusión (broadcast).',
      },
      it: {
        prompt: 'In una rete /24 (256 indirizzi), perché solo 254 sono utilizzabili dai dispositivi?',
        options: ['2 servono per le password Wi-Fi', 'Il primo è l indirizzo di rete e l ultimo è il broadcast', 'I router si fermano a 254', 'I numeri pari non si assegnano'],
        explanation: 'Ogni sottorete standard riserva il primo indirizzo come nome della rete e l ultimo per il broadcast.',
      },
    },
    {
      id: 'sub-2',
      correctIndex: 2,
      en: {
        prompt: 'With subnet mask 255.255.255.192 (/26), what is the block size ("magic number")?',
        options: ['16', '32', '64', '128'],
        explanation: 'Subtract the last mask number from 256: 256 - 192 = 64 addresses per block.',
      },
      es: {
        prompt: 'Con la máscara 255.255.255.192 (/26), ¿cuál es el tamaño del bloque ("número mágico")?',
        options: ['16', '32', '64', '128'],
        explanation: 'Resta a 256 el último valor de la máscara: 256 - 192 = 64 direcciones por bloque.',
      },
      it: {
        prompt: 'Con maschera 255.255.255.192 (/26), qual è la dimensione del blocco ("numero magico")?',
        options: ['16', '32', '64', '128'],
        explanation: 'Sottrai da 256 l ultimo numero della maschera: 256 - 192 = 64 indirizzi per blocco.',
      },
    },
  ],
  color_theory: [
    {
      id: 'color-1',
      correctIndex: 0,
      en: {
        prompt: 'In a hex color like #FF0000, what do the three pairs represent in order?',
        options: ['Red, Green, Blue', 'Hue, Saturation, Brightness', 'Cyan, Magenta, Yellow', 'Red, Yellow, Blue'],
        explanation: 'Hex codes always list Red (first pair), Green (middle pair), and Blue (last pair). #FF0000 is pure red.',
      },
      es: {
        prompt: 'En un color hexadecimal como #FF0000, ¿qué representan los tres pares en orden?',
        options: ['Rojo, Verde, Azul', 'Tono, Saturación, Brillo', 'Cian, Magenta, Amarillo', 'Rojo, Amarillo, Azul'],
        explanation: 'Los códigos hex siempre van en orden Rojo, Verde y Azul (RGB). #FF0000 es rojo puro.',
      },
      it: {
        prompt: 'In un colore esadecimale come #FF0000, cosa rappresentano in ordine le tre coppie?',
        options: ['Rosso, Verde, Blu', 'Tonalità, Saturazione, Luminosità', 'Ciano, Magenta, Giallo', 'Rosso, Giallo, Blu'],
        explanation: 'I codici hex seguono sempre l ordine Rosso, Verde e Blu (RGB). #FF0000 è rosso puro.',
      },
    },
    {
      id: 'color-2',
      correctIndex: 3,
      en: {
        prompt: 'On a screen, mixing full Red (#FF0000) and full Green (#00FF00) produces which color?',
        options: ['Brown', 'Purple', 'Cyan', 'Yellow (#FFFF00)'],
        explanation: 'Screens mix light (additive color): full Red + full Green = bright Yellow.',
      },
      es: {
        prompt: 'En una pantalla, mezclar Rojo al máximo (#FF0000) y Verde al máximo (#00FF00) produce:',
        options: ['Marrón', 'Morado', 'Cian', 'Amarillo (#FFFF00)'],
        explanation: 'Las pantallas mezclan luz (color aditivo): Rojo + Verde al máximo dan Amarillo brillante.',
      },
      it: {
        prompt: 'Su uno schermo, mescolare Rosso al massimo (#FF0000) e Verde al massimo (#00FF00) produce:',
        options: ['Marrone', 'Viola', 'Ciano', 'Giallo (#FFFF00)'],
        explanation: 'Gli schermi mescolano luce (sintesi additiva): Rosso + Verde al massimo danno Giallo acceso.',
      },
    },
  ],
  ascii: [
    {
      id: 'ascii-1',
      correctIndex: 1,
      en: {
        prompt: 'If uppercase "A" is ASCII 65, what code is uppercase "C"?',
        options: ['66', '67', '68', '99'],
        explanation: 'Letters follow in order: A = 65, B = 66, C = 67.',
      },
      es: {
        prompt: 'Si la "A" mayúscula es ASCII 65, ¿qué código tiene la "C" mayúscula?',
        options: ['66', '67', '68', '99'],
        explanation: 'Las letras van seguidas en orden: A = 65, B = 66, C = 67.',
      },
      it: {
        prompt: 'Se la "A" maiuscola è ASCII 65, qual è il codice della "C" maiuscola?',
        options: ['66', '67', '68', '99'],
        explanation: 'Le lettere seguono l ordine alfabetico: A = 65, B = 66, C = 67.',
      },
    },
    {
      id: 'ascii-2',
      correctIndex: 2,
      en: {
        prompt: 'How do you convert any uppercase ASCII letter (like A = 65) to its lowercase version (a = 97)?',
        options: ['Add 10', 'Add 26', 'Add 32', 'Double it'],
        explanation: 'Every lowercase letter sits exactly 32 above its uppercase partner (65 + 32 = 97).',
      },
      es: {
        prompt: '¿Cómo pasas cualquier letra mayúscula en ASCII (como A = 65) a minúscula (a = 97)?',
        options: ['Sumando 10', 'Sumando 26', 'Sumando 32', 'Multiplicando por 2'],
        explanation: 'Cada letra minúscula está exactamente 32 posiciones por encima de su mayúscula (65 + 32 = 97).',
      },
      it: {
        prompt: 'Come trasformi una lettera maiuscola ASCII (es. A = 65) nella sua minuscola (a = 97)?',
        options: ['Aggiungendo 10', 'Aggiungendo 26', 'Aggiungendo 32', 'Raddoppiandola'],
        explanation: 'Ogni lettera minuscola si trova esattamente 32 posizioni sopra la maiuscola (65 + 32 = 97).',
      },
    },
  ],
  storage_units: [
    {
      id: 'storage-1',
      correctIndex: 1,
      en: {
        prompt: 'In binary computer storage, how many megabytes (MB) make 1 gigabyte (GB)?',
        options: ['512 MB', '1,024 MB', '2,048 MB', '100 MB'],
        explanation: 'Binary storage steps up by powers of 2: each unit is 1,024 times larger than the one below it.',
      },
      es: {
        prompt: 'En almacenamiento binario, ¿cuántos megabytes (MB) hay en 1 gigabyte (GB)?',
        options: ['512 MB', '1,024 MB', '2,048 MB', '100 MB'],
        explanation: 'En base binaria cada nivel es 1,024 veces mayor que el anterior (2 elevado a 10).',
      },
      it: {
        prompt: 'Nella memoria binaria, quanti megabyte (MB) formano 1 gigabyte (GB)?',
        options: ['512 MB', '1.024 MB', '2.048 MB', '100 MB'],
        explanation: 'Ogni livello binario è 1.024 volte più grande di quello precedente.',
      },
    },
    {
      id: 'storage-2',
      correctIndex: 0,
      en: {
        prompt: 'Which order goes correctly from smallest unit to largest unit?',
        options: ['B -> KB -> MB -> GB -> TB', 'B -> MB -> KB -> GB -> TB', 'KB -> B -> MB -> TB -> GB', 'B -> KB -> GB -> MB -> TB'],
        explanation: 'Bytes grow in order: Byte, Kilobyte, Megabyte, Gigabyte, Terabyte, Petabyte.',
      },
      es: {
        prompt: '¿Qué orden va correctamente de menor a mayor unidad?',
        options: ['B -> KB -> MB -> GB -> TB', 'B -> MB -> KB -> GB -> TB', 'KB -> B -> MB -> TB -> GB', 'B -> KB -> GB -> MB -> TB'],
        explanation: 'Las unidades crecen así: Byte, Kilobyte, Megabyte, Gigabyte, Terabyte y Petabyte.',
      },
      it: {
        prompt: "Quale sequenza è ordinata correttamente dall'unità più piccola alla più grande?",
        options: ['B -> KB -> MB -> GB -> TB', 'B -> MB -> KB -> GB -> TB', 'KB -> B -> MB -> TB -> GB', 'B -> KB -> GB -> MB -> TB'],
        explanation: 'Le unità crescono in questo ordine: Byte, Kilobyte, Megabyte, Gigabyte, Terabyte, Petabyte.',
      },
    },
  ],
  periodic_table: [
    {
      id: 'pt-1',
      correctIndex: 0,
      en: {
        prompt: "What does an element's atomic number tell you?",
        options: ['The number of protons in its nucleus', 'Its melting temperature', 'The year it was discovered', 'Its color at room temperature'],
        explanation: 'Every element is uniquely defined by its atomic number: the number of protons in its nucleus.',
      },
      es: {
        prompt: '¿Qué indica el número atómico de un elemento?',
        options: ['La cantidad de protones en su núcleo', 'Su punto de fusión', 'El año en que se descubrió', 'Su color natural'],
        explanation: 'Cada elemento se identifica por su número atómico, que es exactamente su número de protones.',
      },
      it: {
        prompt: 'Cosa indica il numero atomico di un elemento?',
        options: ['Il numero di protoni nel suo nucleo', 'La temperatura di fusione', 'L anno della scoperta', 'Il colore a temperatura ambiente'],
        explanation: 'Ogni elemento è definito dal proprio numero atomico, cioè il numero di protoni nel nucleo.',
      },
    },
    {
      id: 'pt-2',
      correctIndex: 2,
      en: {
        prompt: 'Which element has the chemical symbol Fe?',
        options: ['Fluorine', 'Fermium', 'Iron', 'Gold'],
        explanation: 'Fe comes from the Latin name "Ferrum", which is why Iron uses Fe.',
      },
      es: {
        prompt: '¿Qué elemento tiene el símbolo químico Fe?',
        options: ['Flúor', 'Fermio', 'Hierro', 'Oro'],
        explanation: 'Fe proviene del latín "Ferrum", por eso el hierro se representa como Fe.',
      },
      it: {
        prompt: 'Quale elemento ha il simbolo chimico Fe?',
        options: ['Fluoro', 'Fermio', 'Ferro', 'Oro'],
        explanation: 'Fe deriva dal latino "Ferrum", da cui nasce il simbolo del ferro.',
      },
    },
  ],
  thermodynamics: [
    {
      id: 'thermo-1',
      correctIndex: 1,
      en: {
        prompt: 'Using the quick mental trick (double Celsius, then add 30), what is 20°C in Fahrenheit?',
        options: ['50°F', '70°F', '80°F', '62°F'],
        explanation: 'Double 20 to get 40, then add 30 for 70°F (very close to the exact 68°F).',
      },
      es: {
        prompt: 'Con el truco mental rápido (duplica Celsius y suma 30), ¿cuánto da 20°C en Fahrenheit?',
        options: ['50°F', '70°F', '80°F', '62°F'],
        explanation: 'El doble de 20 es 40, más 30 son 70°F (muy cerca del valor exacto de 68°F).',
      },
      it: {
        prompt: 'Con il trucco mentale veloce (raddoppia i Celsius e aggiungi 30), quanto fa 20°C in Fahrenheit?',
        options: ['50°F', '70°F', '80°F', '62°F'],
        explanation: 'Il doppio di 20 è 40, più 30 fa 70°F (vicinissimo al valore esatto di 68°F).',
      },
    },
    {
      id: 'thermo-2',
      correctIndex: 0,
      en: {
        prompt: 'At what temperature is the quick mental trick (C × 2 + 30) 100% exact?',
        options: ['10°C (50°F)', '0°C (32°F)', '25°C (77°F)', '100°C (212°F)'],
        explanation: 'At 10°C, both 10 × 2 + 30 and 10 × 1.8 + 32 equal exactly 50°F.',
      },
      es: {
        prompt: '¿A qué temperatura es 100% exacto el truco rápido (C × 2 + 30)?',
        options: ['10°C (50°F)', '0°C (32°F)', '25°C (77°F)', '100°C (212°F)'],
        explanation: 'A 10°C tanto 10 × 2 + 30 como 10 × 1.8 + 32 dan exactamente 50°F.',
      },
      it: {
        prompt: 'A quale temperatura il trucco veloce (C × 2 + 30) è esatto al 100%?',
        options: ['10°C (50°F)', '0°C (32°F)', '25°C (77°F)', '100°C (212°F)'],
        explanation: 'A 10°C sia 10 × 2 + 30 sia 10 × 1.8 + 32 danno esattamente 50°F.',
      },
    },
  ],
  resistor_codes: [
    {
      id: 'res-1',
      correctIndex: 2,
      en: {
        prompt: 'On a standard 4-band resistor, what does the 3rd band represent?',
        options: ['The 3rd digit', 'The tolerance', 'The multiplier (number of zeros to add)', 'The voltage rating'],
        explanation: 'Bands 1 and 2 give the first two digits, Band 3 is the multiplier, and Band 4 is the tolerance.',
      },
      es: {
        prompt: 'En una resistencia estándar de 4 bandas, ¿qué representa la 3.ª banda?',
        options: ['El tercer dígito', 'La tolerancia', 'El multiplicador (cantidad de ceros)', 'El voltaje máximo'],
        explanation: 'Las bandas 1 y 2 dan los dígitos, la 3.ª es el multiplicador y la 4.ª indica la tolerancia.',
      },
      it: {
        prompt: 'Su un resistore standard a 4 bande, cosa indica la 3ª banda?',
        options: ['La terza cifra', 'La tolleranza', 'Il moltiplicatore (numero di zeri)', 'La tensione massima'],
        explanation: 'Le bande 1 e 2 danno le prime due cifre, la 3ª è il moltiplicatore e la 4ª è la tolleranza.',
      },
    },
    {
      id: 'res-2',
      correctIndex: 1,
      en: {
        prompt: 'Brown (1), Black (0), Red (×100) gives what resistance?',
        options: ['100 Ω', '1 kΩ (1,000 Ω)', '10 kΩ', '120 Ω'],
        explanation: 'Put 1 and 0 together (10), then multiply by 100 (add two zeros) = 1,000 Ω = 1 kΩ.',
      },
      es: {
        prompt: 'Marrón (1), Negro (0) y Rojo (×100) dan qué resistencia?',
        options: ['100 Ω', '1 kΩ (1,000 Ω)', '10 kΩ', '120 Ω'],
        explanation: 'Junta 1 y 0 (10) y multiplica por 100 (dos ceros más) = 1,000 Ω = 1 kΩ.',
      },
      it: {
        prompt: 'Marrone (1), Nero (0) e Rosso (×100) danno quale resistenza?',
        options: ['100 Ω', '1 kΩ (1.000 Ω)', '10 kΩ', '120 Ω'],
        explanation: 'Affianca 1 e 0 (10) e moltiplica per 100 (due zeri) = 1.000 Ω = 1 kΩ.',
      },
    },
  ],
  card_counting: [
    {
      id: 'cards-1',
      correctIndex: 0,
      en: {
        prompt: 'In Hi-Lo card counting, what value do you add when you see a low card (2 through 6)?',
        options: ['+1', '0', '-1', '+2'],
        explanation: 'Low cards leaving the deck are good for the player, so every 2, 3, 4, 5, or 6 adds +1.',
      },
      es: {
        prompt: 'En el conteo Hi-Lo, ¿qué valor sumas cuando sale una carta baja (del 2 al 6)?',
        options: ['+1', '0', '-1', '+2'],
        explanation: 'Que salgan cartas bajas beneficia al jugador, así que cada 2, 3, 4, 5 o 6 suma +1.',
      },
      it: {
        prompt: 'Nel conteggio Hi-Lo, quanto aggiungi quando esce una carta bassa (dal 2 al 6)?',
        options: ['+1', '0', '-1', '+2'],
        explanation: 'Le carte basse uscite dal mazzo favoriscono il giocatore, quindi ogni carta 2-6 vale +1.',
      },
    },
    {
      id: 'cards-2',
      correctIndex: 2,
      en: {
        prompt: 'You see these four cards dealt: 3, 5, 8, King. What is the running count?',
        options: ['0', '+2', '+1', '-1'],
        explanation: '3 (+1) + 5 (+1) + 8 (0) + King (-1) = +1.',
      },
      es: {
        prompt: 'Salen estas cuatro cartas: 3, 5, 8 y Rey. ¿Cuál es la cuenta corriente?',
        options: ['0', '+2', '+1', '-1'],
        explanation: '3 (+1) + 5 (+1) + 8 (0) + Rey (-1) = +1.',
      },
      it: {
        prompt: 'Escono queste quattro carte: 3, 5, 8 e Re. Qual è il conteggio corrente?',
        options: ['0', '+2', '+1', '-1'],
        explanation: '3 (+1) + 5 (+1) + 8 (0) + Re (-1) = +1.',
      },
    },
  ],
};

export const getGuideCheckpoints = (moduleId: string, language: string): GuideCheckpoint[] => {
  const list = CHECKPOINTS_BY_MODULE[moduleId];
  if (!list) return [];
  const langKey: SupportedLang =
    language.startsWith('es') ? 'es' : language.startsWith('it') ? 'it' : 'en';

  return list.map((item) => ({
    id: item.id,
    correctIndex: item.correctIndex,
    ...item[langKey],
  }));
};
