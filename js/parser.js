/**
 * 피아고 (Piago) - 멜로디 및 4성부 화성풀이 텍스트 파서 / 규칙 검증 엔진 (브라우저 실행형)
 * Python parser.py와 동일한 규칙·오류 메시지·정밀 분수 연산을 제공합니다.
 */
(function (root) {
  'use strict';

  function gcd(a, b) {
    a = Math.abs(a);
    b = Math.abs(b);
    while (b !== 0) {
      const t = a % b;
      a = b;
      b = t;
    }
    return a || 1;
  }

  function pyMod(a, n) {
    return ((a % n) + n) % n;
  }

  class Frac {
    constructor(num, den = 1) {
      if (den === 0) {
        throw new Error('Division by zero in Frac');
      }
      if (den < 0) {
        num = -num;
        den = -den;
      }
      const g = gcd(num, den);
      this.n = num / g;
      this.d = den / g;
    }

    add(other) {
      return new Frac(this.n * other.d + other.n * this.d, this.d * other.d);
    }

    sub(other) {
      return new Frac(this.n * other.d - other.n * this.d, this.d * other.d);
    }

    mul(other) {
      return new Frac(this.n * other.n, this.d * other.d);
    }

    div(other) {
      return new Frac(this.n * other.d, this.d * other.n);
    }

    eq(other) {
      return this.n === other.n && this.d === other.d;
    }

    gt(other) {
      return this.n * other.d > other.n * this.d;
    }

    lt(other) {
      return this.n * other.d < other.n * this.d;
    }

    gte(other) {
      return this.n * other.d >= other.n * this.d;
    }

    lte(other) {
      return this.n * other.d <= other.n * this.d;
    }

    isInteger() {
      return this.d === 1;
    }

    toNumber() {
      return this.n / this.d;
    }

    key() {
      return `${this.n}/${this.d}`;
    }

    static fromNumber(val, maxDen = 64) {
      const scaled = Math.round(val * maxDen);
      return new Frac(scaled, maxDen);
    }
  }

  const NOTE_BASE_PC = {
    '도': 0,
    '레': 2,
    '미': 4,
    '파': 5,
    '솔': 7,
    '라': 9,
    '시': 11,
  };

  const ALPHABET_NOTE_BASE_PC = {
    c: 0,
    d: 2,
    e: 4,
    f: 5,
    g: 7,
    a: 9,
    b: 11,
  };

  const NOTE_TO_STEP = {
    '도': 'C',
    '레': 'D',
    '미': 'E',
    '파': 'F',
    '솔': 'G',
    '라': 'A',
    '시': 'B',
    c: 'C',
    d: 'D',
    e: 'E',
    f: 'F',
    g: 'G',
    a: 'A',
    b: 'B',
  };

  const MUSICXML_DIVISIONS = 48;

  const PC_TO_KOREAN_SHARP = ['도', '도#', '레', '레#', '미', '파', '파#', '솔', '솔#', '라', '라#', '시'];
  const PC_TO_KOREAN_FLAT = ['도', '레b', '레', '미b', '미', '파', '솔b', '솔', '라b', '라', '시b', '시'];
  const PC_TO_ALPHABET_SHARP = ['c', 'c#', 'd', 'd#', 'e', 'f', 'f#', 'g', 'g#', 'a', 'a#', 'b'];
  const PC_TO_ALPHABET_FLAT = ['c', 'dt', 'd', 'et', 'e', 'f', 'gt', 'g', 'at', 'a', 'bt', 'b'];

  const SHARP_ACCIDENTALS = ['#', '샵', '샾'];
  const FLAT_ACCIDENTALS = ['b', '플랫', '플렛'];

  const MIN_PIANO_MIDI = 21;   // A0 (0라 / 0a)
  const MAX_PIANO_MIDI = 108;  // C8 (8도 / 8c)
  const DEFAULT_FIRST_OCTAVE = 4;
  const HARMONY_EXERCISE_KEYWORDS = ['화성풀이', '성부풀이'];
  const HARMONY_DEFAULT_TEMPO_KEY = '조금느리게';
  const HARMONY_VOICES = [
    ['soprano', '소프라노'],
    ['alto', '알토'],
    ['tenor', '테너'],
    ['bass', '베이스'],
  ];

  const TEMPO_LEVELS = {
    '느리게': ['느리게', 66, 'slow'],
    '조금느리게': ['조금느리게', 82, 'moderately_slow'],
    '보통': ['보통', 100, 'moderate'],
    '조금빠르게': ['조금빠르게', 120, 'moderately_fast'],
    '빠르게': ['빠르게', 144, 'fast'],
  };

  const ALPHABET_TEMPO_LEVELS = {
    s: ['slow', 66],
    ms: ['moderately_slow', 82],
    m: ['moderate', 100],
    mf: ['moderately_fast', 120],
    f: ['fast', 144],
  };

  function resolveParserContext(options = null) {
    const i18n = root.PiagoI18n || null;
    const opts = options || {};
    const lang = opts.lang
      ? (i18n ? i18n.normalizeLang(opts.lang) : opts.lang)
      : (i18n ? i18n.getLanguage() : 'ko');
    const parserMode = opts.parserMode || (lang === 'ko' ? 'korean' : 'alphabet');
    return {
      lang,
      parserMode,
      i18n,
      msg(key, params = null) {
        if (i18n && typeof i18n.t === 'function') {
          return i18n.t(key, params, lang);
        }
        return key;
      },
      voiceLabel(voiceId, fallbackKo) {
        if (i18n && typeof i18n.getVoiceLabel === 'function') {
          return i18n.getVoiceLabel(voiceId, lang);
        }
        return fallbackKo;
      },
      formatBeats(beatsFrac) {
        const val = beatsFrac.toNumber();
        if (i18n && typeof i18n.formatBeatsText === 'function') {
          return i18n.formatBeatsText(val, lang);
        }
        return formatBeatsText(beatsFrac);
      },
    };
  }

  const KOREAN_KEY_TONIC_PC = {
    '다': [0, 'C'],
    '라': [2, 'D'],
    '마': [4, 'E'],
    '바': [5, 'F'],
    '사': [7, 'G'],
    '가': [9, 'A'],
    '나': [11, 'B'],
  };

  const ENGLISH_KEY_TONIC_PC = {
    C: 0,
    D: 2,
    E: 4,
    F: 5,
    G: 7,
    A: 9,
    B: 11,
  };

  const MAJOR_KEY_INFO = {
    '0,false': ['다장조', 'C major', 0],
    '7,false': ['사장조', 'G major', 1],
    '2,false': ['라장조', 'D major', 2],
    '9,false': ['가장조', 'A major', 3],
    '4,false': ['마장조', 'E major', 4],
    '11,false': ['나장조', 'B major', 5],
    '6,false': ['올림바장조', 'F# major', 6],
    '1,false': ['올림다장조', 'C# major', 7],
    '5,true': ['바장조', 'F major', -1],
    '10,true': ['내림나장조', 'B flat major', -2],
    '3,true': ['내림마장조', 'E flat major', -3],
    '8,true': ['내림가장조', 'A flat major', -4],
    '1,true': ['내림라장조', 'D flat major', -5],
    '6,true': ['내림사장조', 'G flat major', -6],
    '11,true': ['내림다장조', 'C flat major', -7],
  };

  const MINOR_KEY_INFO = {
    '9,false': ['가단조', 'A minor', 0],
    '4,false': ['마단조', 'E minor', 1],
    '11,false': ['나단조', 'B minor', 2],
    '6,false': ['올림바단조', 'F# minor', 3],
    '1,false': ['올림다단조', 'C# minor', 4],
    '8,false': ['올림사단조', 'G# minor', 5],
    '3,false': ['올림라단조', 'D# minor', 6],
    '10,false': ['올림가단조', 'A# minor', 7],
    '2,true': ['라단조', 'D minor', -1],
    '7,true': ['사단조', 'G minor', -2],
    '0,true': ['다단조', 'C minor', -3],
    '5,true': ['바단조', 'F minor', -4],
    '10,true': ['내림나단조', 'B flat minor', -5],
    '3,true': ['내림마단조', 'E flat minor', -6],
    '8,true': ['내림가단조', 'A flat minor', -7],
  };

  const DEFAULT_FLAT_MAJOR_PCS = new Set([5, 10, 3, 8, 1]);
  const DEFAULT_FLAT_MINOR_PCS = new Set([2, 7, 0, 5, 10, 3]);

  class MelodyValidationError extends Error {
    constructor(message, errors = null) {
      super(message);
      this.name = 'MelodyValidationError';
      this.errors = errors !== null ? errors : [message];
    }
  }

  function decodeTextBytes(rawBytes, options = null) {
    const ctx = resolveParserContext(options);
    const bytes = rawBytes instanceof Uint8Array ? rawBytes : new Uint8Array(rawBytes || 0);
    if (bytes.length === 0) {
      return '';
    }
    // 1) UTF-8 (BOM 포함 자동 처리)
    try {
      let text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
      if (text.startsWith('\ufeff')) {
        text = text.slice(1);
      }
      return text.normalize('NFC');
    } catch (_err) {
      // UTF-8 실패 시 언어별 레거시 Windows 인코딩 폴백
    }
    const fallbacks = ctx.lang === 'ja' ? ['shift_jis', 'euc-kr'] : ['euc-kr', 'shift_jis'];
    for (const enc of fallbacks) {
      try {
        const text = new TextDecoder(enc, { fatal: true }).decode(bytes);
        return text.normalize('NFC');
      } catch (_err) {
        // 다음 인코딩 시도
      }
    }
    for (const enc of fallbacks) {
      try {
        const text = new TextDecoder(enc).decode(bytes);
        return text.normalize('NFC');
      } catch (_err) {
        // 무시
      }
    }
    throw new MelodyValidationError(ctx.msg('parser.encodingError'));
  }

  function escapeRegExp(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function stripOptionalPrefix(line, prefixes) {
    const text = (line || '').trim();
    for (const p of prefixes) {
      const re = new RegExp(`^${escapeRegExp(p)}\\s*[:：]\\s*(.*)$`, 'i');
      const m = text.match(re);
      if (m) {
        return m[1].trim();
      }
    }
    return text;
  }

  function resolveKeyDict(pc, mode, preferFlat) {
    const table = mode === 'major' ? MAJOR_KEY_INFO : MINOR_KEY_INFO;
    const k1 = `${pc},${preferFlat}`;
    const k2 = `${pc},${!preferFlat}`;
    let entry = null;
    let useFlats = preferFlat;
    if (Object.prototype.hasOwnProperty.call(table, k1)) {
      entry = table[k1];
      useFlats = preferFlat;
    } else if (Object.prototype.hasOwnProperty.call(table, k2)) {
      entry = table[k2];
      useFlats = !preferFlat;
    } else {
      return null;
    }
    const [korName, engName, midiSf] = entry;
    return {
      root_pc: pc,
      mode,
      korean_name: korName,
      english_name: engName,
      display_name: `${korName} (${engName})`,
      midi_sf: midiSf,
      midi_mi: mode === 'minor' ? 1 : 0,
      use_flats: useFlats,
    };
  }

  function parseKeyHeader(rawKey, options = null) {
    const ctx = resolveParserContext(options);

    if (ctx.parserMode === 'alphabet') {
      const norm = (rawKey || '').trim().replace(/\s+/g, ' ');
      if (!norm) return null;
      // 영문 값만 허용: c major, d # minor, f sharp major, g flat minor, a p major, b t minor 등
      // 반음 올림은 #, sharp, p만 허용 / 반음 내림은 flat, t만 허용(b 불허)
      const mAlpha = norm.match(/^([A-Ga-g])(?:\s*(#)\s*|\s*(sharp|p|flat|t)\s+|\s+)(major|minor)$/i);
      if (!mAlpha) return null;

      const [, letter, hashAcc, wordAcc, modeRaw] = mAlpha;
      const basePc = ENGLISH_KEY_TONIC_PC[letter.toUpperCase()];
      const accLow = (hashAcc || wordAcc || '').toLowerCase();
      let offset = 0;
      let explicitFlat = null;
      if (accLow === '#' || accLow === 'sharp' || accLow === 'p') {
        offset = 1;
        explicitFlat = false;
      } else if (accLow === 'flat' || accLow === 't') {
        offset = -1;
        explicitFlat = true;
      }

      const mode = modeRaw.toLowerCase() === 'minor' ? 'minor' : 'major';
      const pc = pyMod(basePc + offset, 12);
      const preferFlat = explicitFlat !== null
        ? explicitFlat
        : (mode === 'major' ? DEFAULT_FLAT_MAJOR_PCS.has(pc) : DEFAULT_FLAT_MINOR_PCS.has(pc));
      return resolveKeyDict(pc, mode, preferFlat);
    }

    const text = stripOptionalPrefix(rawKey, ['조성', '키', 'key']);
    if (!text) return null;

    const compact = text.replace(/\s+/g, '');

    // 1) 한국 전통 조성 표기
    const mKor = compact.match(/^(올림|내림)?([다라마바사가나])(장조|단조)$/);
    if (mKor) {
      const [, accWord, tonicKor, modeKor] = mKor;
      const basePc = KOREAN_KEY_TONIC_PC[tonicKor][0];
      const offset = accWord === '올림' ? 1 : (accWord === '내림' ? -1 : 0);
      const pc = pyMod(basePc + offset, 12);
      const mode = modeKor === '장조' ? 'major' : 'minor';
      let preferFlat;
      if (accWord === '올림') {
        preferFlat = false;
      } else if (accWord === '내림') {
        preferFlat = true;
      } else {
        preferFlat = mode === 'major' ? DEFAULT_FLAT_MAJOR_PCS.has(pc) : DEFAULT_FLAT_MINOR_PCS.has(pc);
      }
      return resolveKeyDict(pc, mode, preferFlat);
    }

    // 2) 영문 / 혼합 조성 표기
    const norm = text.replace(/\s+/g, ' ').trim();
    const mEng = norm.match(/^([A-Ga-g])\s*(#|샵|샾|sharp|b|플랫|플렛|flat)?\s*(major|maj|minor|min|m|장조|단조)?$/i);
    if (mEng) {
      const [, letter, accRaw, modeRaw] = mEng;
      const basePc = ENGLISH_KEY_TONIC_PC[letter.toUpperCase()];
      const accLow = (accRaw || '').toLowerCase();
      let offset = 0;
      let explicitFlat = null;
      if (['#', '샵', '샾', 'sharp'].includes(accLow)) {
        offset = 1;
        explicitFlat = false;
      } else if (['b', '플랫', '플렛', 'flat'].includes(accLow)) {
        offset = -1;
        explicitFlat = true;
      }

      const modeLow = (modeRaw || '').toLowerCase();
      const mode = ['minor', 'min', 'm', '단조'].includes(modeLow) ? 'minor' : 'major';
      const pc = pyMod(basePc + offset, 12);
      const preferFlat = explicitFlat !== null
        ? explicitFlat
        : (mode === 'major' ? DEFAULT_FLAT_MAJOR_PCS.has(pc) : DEFAULT_FLAT_MINOR_PCS.has(pc));
      return resolveKeyDict(pc, mode, preferFlat);
    }

    return null;
  }

  function parseTimeSignatureHeader(rawTs, options = null) {
    const ctx = resolveParserContext(options);

    let num;
    let den;
    if (ctx.parserMode === 'alphabet') {
      const compact = (rawTs || '').trim().replace(/\s+/g, '');
      if (!compact) return null;
      const mAlpha = compact.match(/^(\d{1,2})\/(\d{1,2})$/);
      if (!mAlpha) return null;
      num = parseInt(mAlpha[1], 10);
      den = parseInt(mAlpha[2], 10);
    } else {
      const text = stripOptionalPrefix(rawTs, ['박자', '박자표', 'time signature', 'time']);
      if (!text) return null;

      const compact = text.replace(/\s+/g, '');
      const mFrac = compact.match(/^(\d{1,2})\/(\d{1,2})(?:박자?)?$/);
      if (mFrac) {
        num = parseInt(mFrac[1], 10);
        den = parseInt(mFrac[2], 10);
      } else {
        const mKor = compact.match(/^(\d{1,2})분의(\d{1,2})(?:박자?)?$/);
        if (!mKor) return null;
        den = parseInt(mKor[1], 10);
        num = parseInt(mKor[2], 10);
      }
    }

    if (!(num >= 1 && num <= 16) || ![2, 4, 8, 16].includes(den)) {
      return null;
    }

    const barBeats = new Frac(num * 4, den);
    return {
      numerator: num,
      denominator: den,
      code: `${num}/${den}`,
      korean_label: `${den}분의 ${num}박자`,
      display_name: `${den}분의 ${num}박자 (${num}/${den})`,
      bar_beats: barBeats,
    };
  }

  function parseTempoHeader(rawTempo, options = null) {
    const ctx = resolveParserContext(options);

    if (ctx.parserMode === 'alphabet') {
      const compact = (rawTempo || '').trim().toLowerCase();
      if (!Object.prototype.hasOwnProperty.call(ALPHABET_TEMPO_LEVELS, compact)) {
        return null;
      }
      const [levelKey, bpm] = ALPHABET_TEMPO_LEVELS[compact];
      const label = ctx.i18n ? ctx.i18n.formatTempoShort({ level_key: levelKey, bpm }, ctx.lang) : compact;
      return {
        level_key: levelKey,
        code: compact,
        label,
        bpm,
        display_name: `${label} (BPM ${bpm})`,
      };
    }

    const text = stripOptionalPrefix(rawTempo, ['빠르기', '템포', 'tempo']);
    if (!text) return null;

    const compact = text.replace(/\s+/g, '');
    if (!Object.prototype.hasOwnProperty.call(TEMPO_LEVELS, compact)) {
      return null;
    }

    const [label, bpm, levelKey] = TEMPO_LEVELS[compact];
    return {
      level_key: levelKey,
      label,
      bpm,
      display_name: `${label} (BPM ${bpm})`,
    };
  }

  function midiToNoteLabel(midiNum, useFlats = false, parserMode = 'korean') {
    const octave = Math.floor(midiNum / 12) - 1;
    const pc = pyMod(midiNum, 12);
    if (parserMode === 'alphabet') {
      const name = useFlats ? PC_TO_ALPHABET_FLAT[pc] : PC_TO_ALPHABET_SHARP[pc];
      return `${octave}${name}`;
    }
    const name = useFlats ? PC_TO_KOREAN_FLAT[pc] : PC_TO_KOREAN_SHARP[pc];
    return `${octave}${name}`;
  }

  function isRestChar(ch, ctx) {
    if (ctx.parserMode === 'alphabet') {
      return ch === 'r' || ch === 'R';
    }
    return ch === '쉼';
  }

  function isAsciiDigit(ch) {
    return ch >= '0' && ch <= '9';
  }

  function getCommaBeatUnit(tsInfo) {
    if (!tsInfo) return new Frac(1, 1);
    const num = parseInt(tsInfo.numerator, 10);
    const den = parseInt(tsInfo.denominator, 10);
    if (den === 8 && num % 3 === 0 && num >= 6) {
      return new Frac(3, 2); // 6/8, 9/8, 12/8: 점4분음표(8분음표 3개 = 큰 1박)
    }
    return new Frac(4, den);
  }

  function parseSinglePitch(line, startIdx, n, ctx) {
    let i = startIdx;
    let ch = line[i];
    let octave = null;
    const isAlphabet = ctx && ctx.parserMode === 'alphabet';

    if (ch === '-' || isAsciiDigit(ch)) {
      const numStart = i;
      if (ch === '-') i += 1;
      while (i < n && isAsciiDigit(line[i])) {
        i += 1;
      }
      const numStr = line.slice(numStart, i);
      const nextCh = i < n ? line[i] : '';
      const validNoteStart = isAlphabet
        ? Object.prototype.hasOwnProperty.call(ALPHABET_NOTE_BASE_PC, nextCh.toLowerCase())
        : Object.prototype.hasOwnProperty.call(NOTE_BASE_PC, nextCh);
      if (numStr === '-' || i >= n || !validNoteStart) {
        return [null, i];
      }
      octave = parseInt(numStr, 10);
      ch = line[i];
    }

    if (isAlphabet) {
      const lowCh = i < n ? ch.toLowerCase() : '';
      if (i >= n || !Object.prototype.hasOwnProperty.call(ALPHABET_NOTE_BASE_PC, lowCh)) {
        return [null, i];
      }

      i += 1;
      let accidental = 0;
      let accText = '';
      if (i < n) {
        const nextCh = line[i];
        const nextLow = nextCh.toLowerCase();
        if (nextCh === '#' || nextLow === 'p') {
          accidental = 1;
          accText = nextCh;
          i += 1;
        } else if (nextLow === 't') {
          accidental = -1;
          accText = nextCh;
          i += 1;
        }
      }

      return [{
        octave,
        note_name: lowCh,
        base_pc: ALPHABET_NOTE_BASE_PC[lowCh],
        accidental,
        acc_text: accText,
      }, i];
    }

    if (i >= n || !Object.prototype.hasOwnProperty.call(NOTE_BASE_PC, ch)) {
      return [null, i];
    }

    const noteName = ch;
    i += 1;

    let accidental = 0;
    let accText = '';
    if (i < n) {
      const rem = line.slice(i);
      let matchedAcc = false;
      for (const sAcc of SHARP_ACCIDENTALS) {
        if (rem.startsWith(sAcc)) {
          accidental = 1;
          accText = sAcc;
          i += sAcc.length;
          matchedAcc = true;
          break;
        }
      }
      if (!matchedAcc) {
        for (const fAcc of FLAT_ACCIDENTALS) {
          if (rem.startsWith(fAcc)) {
            accidental = -1;
            accText = fAcc;
            i += fAcc.length;
            matchedAcc = true;
            break;
          }
        }
      }
    }

    return [{
      octave,
      note_name: noteName,
      base_pc: NOTE_BASE_PC[noteName],
      accidental,
      acc_text: accText,
    }, i];
  }

  function parseDurationSuffix(line, startIdx, n, loc, ctx) {
    let i = startIdx;
    let isDotted = false;
    if (i < n && line[i] === '.') {
      isDotted = true;
      i += 1;
      if (i < n && line[i] === '.') {
        return [null, i, ctx.msg('parser.errDuration', { loc })];
      }
    }

    const delimStart = i;
    while (i < n && (line[i] === ' ' || line[i] === '\t' || line[i] === '/')) {
      i += 1;
    }
    const delim = line.slice(delimStart, i);

    let baseDur;
    let baseType;
    if (delim === '') {
      baseDur = new Frac(1, 2);
      baseType = 'eighth';
    } else if (delim === ' ') {
      baseDur = new Frac(1, 1);
      baseType = 'quarter';
    } else if (delim === '\t') {
      baseDur = new Frac(2, 1);
      baseType = 'half';
    } else if (delim === '\t\t') {
      baseDur = new Frac(4, 1);
      baseType = 'whole';
    } else if (delim === '/') {
      baseDur = new Frac(1, 4);
      baseType = '16th';
    } else if (delim === '//') {
      baseDur = new Frac(1, 8);
      baseType = '32nd';
    } else {
      return [null, i, ctx.msg('parser.errDuration', { loc })];
    }

    const duration = isDotted ? baseDur.mul(new Frac(3, 2)) : baseDur;
    return [{
      dotted: isDotted,
      base_type: baseType,
      duration,
    }, i, null];
  }

  function parseTripletInner(inner, loc, ctx) {
    const n = inner.length;
    if (n === 0) {
      return [null, ctx.msg('parser.errTripletUnsupported', { loc })];
    }
    if (inner[0] === ' ' || inner[0] === '\t' || inner[0] === '/') {
      return [null, ctx.msg('parser.errDuration', { loc })];
    }

    const notes = [];
    let rawSum = new Frac(0, 1);
    let i = 0;

    while (i < n) {
      const ch = inner[i];
      if (isRestChar(ch, ctx) || ch === '~' || ch === '+' || ch === ',') {
        return [null, ctx.msg('parser.errTripletUnsupported', { loc })];
      }

      const [pitch, nextI] = parseSinglePitch(inner, i, n, ctx);
      if (!pitch) {
        return [null, ctx.msg('parser.errPitch', { loc })];
      }
      i = nextI;

      if (i < n && inner[i] === '+') {
        return [null, ctx.msg('parser.errTripletUnsupported', { loc })];
      }

      const [durInfo, afterDurI, durErr] = parseDurationSuffix(inner, i, n, loc, ctx);
      if (durErr) {
        return [null, durErr];
      }
      i = afterDurI;

      rawSum = rawSum.add(durInfo.duration);
      notes.push({
        pitch,
        dotted: durInfo.dotted,
        base_type: durInfo.base_type,
        raw_duration: durInfo.duration,
      });
    }

    // 4분음표 1박짜리 3연음(단일 3음, 원길이 합 1.5박)만 허용
    const targetRawSum = new Frac(3, 2);
    if (notes.length !== 3 || !rawSum.eq(targetRawSum)) {
      return [null, ctx.msg('parser.errTripletUnsupported', { loc })];
    }

    const scale = new Frac(2, 3);
    const tripletTokens = notes.map((item, idx) => {
      const actualDur = item.raw_duration.mul(scale);
      return {
        kind: 'note',
        octave: item.pitch.octave,
        note_name: item.pitch.note_name,
        base_pc: item.pitch.base_pc,
        accidental: item.pitch.accidental,
        acc_text: item.pitch.acc_text,
        dotted: item.dotted,
        base_type: item.base_type,
        duration: actualDur,
        duration_divs: Math.round(actualDur.toNumber() * MUSICXML_DIVISIONS),
        tuplet: idx === 0 ? 'start' : (idx === 2 ? 'stop' : 'mid'),
      };
    });

    return [tripletTokens, null];
  }

  function parseBarTokens(line, barNum, locationLabel = null, options = null) {
    const opts = options || {};
    const ctx = opts.ctx || resolveParserContext(opts);
    const loc = locationLabel || ctx.msg('parser.locBar', { bar: barNum });
    const allowChords = opts.allowChords !== undefined ? Boolean(opts.allowChords) : true;
    const commaBeatUnit = opts.commaBeatUnit || new Frac(1, 1);

    const tokens = [];
    const n = line.length;
    let i = 0;

    if (n === 0) {
      return [null, ctx.msg('parser.errPitch', { loc })];
    }
    if (line[0] === '(' || line[0] === ')') {
      if (!allowChords) {
        return [null, ctx.msg('parser.errHarmonyNoParen', { loc })];
      }
      return [null, ctx.msg('parser.errPitch', { loc })];
    }
    if (line[0] === ',') {
      return [null, ctx.msg('parser.errCommaPos', { loc })];
    }
    if (line[0] === ' ' || line[0] === '\t' || line[0] === '/') {
      return [null, ctx.msg('parser.errDuration', { loc })];
    }

    let cumBeat = new Frac(0, 1);
    let usedComma = false;
    const unitBoundaries = [];

    while (i < n) {
      const ch = line[i];
      let unitDur;

      if (ch === "'" || ch === '\u2018' || ch === '\u2019') {
        if (ch === '\u2019') {
          return [null, ctx.msg('parser.errTripletQuote', { loc })];
        }
        let closeIdx = -1;
        for (let j = i + 1; j < n; j += 1) {
          if (line[j] === '\u2018') {
            return [null, ctx.msg('parser.errTripletQuote', { loc })];
          }
          if (line[j] === "'" || line[j] === '\u2019') {
            closeIdx = j;
            break;
          }
        }
        if (closeIdx === -1) {
          return [null, ctx.msg('parser.errTripletUnclosed', { loc })];
        }
        const inner = line.slice(i + 1, closeIdx);
        const [tripletTokens, tripErr] = parseTripletInner(inner, loc, ctx);
        if (tripErr) {
          return [null, tripErr];
        }
        for (const tt of tripletTokens) {
          tokens.push(tt);
        }
        i = closeIdx + 1;

        if (i < n && (line[i] === ' ' || line[i] === '\t' || line[i] === '/' || line[i] === '.')) {
          return [null, ctx.msg('parser.errDuration', { loc })];
        }
        if (i < n && line[i] === '+') {
          return [null, ctx.msg('parser.errTripletUnsupported', { loc })];
        }
        unitDur = new Frac(1, 1);
      } else {
        let tok;
        if (isRestChar(ch, ctx)) {
          tok = { kind: 'rest' };
          i += 1;
          if (i < n && line[i] === '+') {
            return [null, ctx.msg('parser.errPitch', { loc })];
          }
        } else if (ch === '~') {
          tok = { kind: 'tie' };
          i += 1;
          if (i < n && line[i] === '+') {
            return [null, ctx.msg('parser.errPitch', { loc })];
          }
        } else {
          const [firstPitch, nextI] = parseSinglePitch(line, i, n, ctx);
          if (!firstPitch) {
            return [null, ctx.msg('parser.errPitch', { loc })];
          }
          i = nextI;

          if (i < n && line[i] === '+') {
            if (!allowChords) {
              return [null, ctx.msg('parser.errHarmonyNoPlus', { loc })];
            }
            const pitches = [firstPitch];
            while (i < n && line[i] === '+') {
              i += 1;
              if (i >= n) {
                return [null, ctx.msg('parser.errPitch', { loc })];
              }
              const [p, afterP] = parseSinglePitch(line, i, n, ctx);
              if (!p) {
                return [null, ctx.msg('parser.errPitch', { loc })];
              }
              pitches.push(p);
              i = afterP;
            }
            tok = {
              kind: 'chord',
              pitches,
            };
          } else {
            tok = {
              kind: 'note',
              octave: firstPitch.octave,
              note_name: firstPitch.note_name,
              base_pc: firstPitch.base_pc,
              accidental: firstPitch.accidental,
              acc_text: firstPitch.acc_text,
            };
          }
        }

        const [durInfo, afterDurI, durErr] = parseDurationSuffix(line, i, n, loc, ctx);
        if (durErr) {
          return [null, durErr];
        }
        i = afterDurI;

        tok.dotted = durInfo.dotted;
        tok.base_type = durInfo.base_type;
        tok.duration = durInfo.duration;
        tok.duration_divs = Math.round(durInfo.duration.toNumber() * MUSICXML_DIVISIONS);
        tokens.push(tok);
        unitDur = durInfo.duration;
      }

      cumBeat = cumBeat.add(unitDur);
      let hasComma = false;
      if (i < n && line[i] === ',') {
        usedComma = true;
        hasComma = true;
        i += 1;
        if (!cumBeat.div(commaBeatUnit).isInteger()) {
          return [null, ctx.msg('parser.errCommaPos', { loc })];
        }
        if (i < n && line[i] === ',') {
          return [null, ctx.msg('parser.errCommaSyntax', { loc })];
        }
        if (i < n && (line[i] === ' ' || line[i] === '\t' || line[i] === '/')) {
          return [null, ctx.msg('parser.errDuration', { loc })];
        }
      }
      unitBoundaries.push({ endBeat: cumBeat, hasComma });
    }

    if (usedComma) {
      for (let bIdx = 0; bIdx < unitBoundaries.length - 1; bIdx += 1) {
        const b = unitBoundaries[bIdx];
        if (b.endBeat.div(commaBeatUnit).isInteger() && !b.hasComma) {
          return [null, ctx.msg('parser.errCommaMissing', { loc })];
        }
      }
    }

    return [tokens, null];
  }

  const HEADER_PREFIX_MAP = {
    title: ['제목', '곡명', 'title'],
    key: ['조성', '키', 'key'],
    time_signature: ['박자', '박자표', 'time signature', 'time'],
    tempo: ['빠르기', '템포', 'tempo'],
  };

  const HEADER_FIELD_KEYS = {
    title: 'parser.fieldTitle',
    key: 'parser.fieldKey',
    time_signature: 'parser.fieldTime',
    tempo: 'parser.fieldTempo',
  };

  function detectExplicitHeaderField(line) {
    const text = (line || '').trim();
    for (const [field, prefixes] of Object.entries(HEADER_PREFIX_MAP)) {
      for (const p of prefixes) {
        const re = new RegExp(`^${escapeRegExp(p)}\\s*[:：]\\s*(.*)$`, 'i');
        const m = text.match(re);
        if (m) {
          return [field, m[1].trim()];
        }
      }
    }
    return [null, text];
  }

  function permute4() {
    const arr = [0, 1, 2, 3];
    const result = [];
    function helper(cur, rem) {
      if (rem.length === 0) {
        result.push(cur);
        return;
      }
      for (let i = 0; i < rem.length; i += 1) {
        helper([...cur, rem[i]], [...rem.slice(0, i), ...rem.slice(i + 1)]);
      }
    }
    helper([], arr);
    return result;
  }

  const PERMS_4 = permute4();

  function parseFourLineHeader(headerLines, ctx) {
    if (headerLines.length < 4 || headerLines.slice(0, 4).some((ln) => !ln.trim())) {
      throw new MelodyValidationError(ctx.msg('parser.headerMissingAll'));
    }

    const isAlphabet = ctx.parserMode === 'alphabet';
    const linesMeta = [];
    const seenExplicit = new Set();

    for (const ln of headerLines.slice(0, 4)) {
      // 비한국어(알파벳) 모드는 접두어 없이 값만 입력
      const [expField, value] = isAlphabet ? [null, (ln || '').trim()] : detectExplicitHeaderField(ln);
      if (expField) {
        const fieldLabel = ctx.msg(HEADER_FIELD_KEYS[expField]);
        if (seenExplicit.has(expField)) {
          throw new MelodyValidationError(ctx.msg('parser.headerDuplicate', { field: fieldLabel }));
        }
        seenExplicit.add(expField);
        if (!value) {
          throw new MelodyValidationError(ctx.msg('parser.headerEmpty', { field: fieldLabel }));
        }
        if (expField === 'key' && !parseKeyHeader(ln, ctx)) {
          throw new MelodyValidationError(ctx.msg('parser.headerBadKey'));
        }
        if (expField === 'time_signature' && !parseTimeSignatureHeader(ln, ctx)) {
          throw new MelodyValidationError(ctx.msg('parser.headerBadTime'));
        }
        if (expField === 'tempo' && !parseTempoHeader(ln, ctx)) {
          throw new MelodyValidationError(ctx.msg('parser.headerBadTempo'));
        }
      }

      const parsedKey = expField === null || expField === 'key' ? parseKeyHeader(ln, ctx) : null;
      const parsedTs = expField === null || expField === 'time_signature' ? parseTimeSignatureHeader(ln, ctx) : null;
      const parsedTempo = expField === null || expField === 'tempo' ? parseTempoHeader(ln, ctx) : null;
      const parsedTitle = (expField === null || expField === 'title') && value ? value : null;

      linesMeta.push({
        explicit: expField,
        title: parsedTitle,
        key: parsedKey,
        time_signature: parsedTs,
        tempo: parsedTempo,
      });
    }

    const fields = ['title', 'key', 'time_signature', 'tempo'];
    let bestMatch = null;
    let bestScore = -1;

    for (const perm of PERMS_4) {
      const assignment = {};
      let score = 0;
      let valid = true;

      for (let fieldIdx = 0; fieldIdx < 4; fieldIdx += 1) {
        const lineIdx = perm[fieldIdx];
        const field = fields[fieldIdx];
        const meta = linesMeta[lineIdx];

        if (meta.explicit !== null && meta.explicit !== field) {
          valid = false;
          break;
        }
        const val = meta[field];
        if (val === null) {
          valid = false;
          break;
        }
        assignment[field] = val;

        if (meta.explicit === field) {
          score += 10;
        } else if (field === 'title') {
          if (meta.key === null && meta.time_signature === null && meta.tempo === null) {
            score += 5;
          }
          if (lineIdx === 0) {
            score += 1;
          }
        } else {
          score += 4;
        }
      }

      if (valid && score > bestScore) {
        bestScore = score;
        bestMatch = assignment;
      }
    }

    if (bestMatch === null) {
      const missing = [];
      if (!linesMeta.some((m) => m.key !== null)) missing.push(ctx.msg('parser.fieldKey'));
      if (!linesMeta.some((m) => m.time_signature !== null)) missing.push(ctx.msg('parser.fieldTime'));
      if (!linesMeta.some((m) => m.tempo !== null)) missing.push(ctx.msg('parser.fieldTempo'));
      if (missing.length > 0) {
        throw new MelodyValidationError(ctx.msg('parser.headerMissingFields', { fields: missing.join(', ') }));
      }
      throw new MelodyValidationError(ctx.msg('parser.headerMissingAll'));
    }

    return [
      bestMatch.title,
      bestMatch.key,
      bestMatch.time_signature,
      bestMatch.tempo,
    ];
  }

  function containsHarmonyKeyword(line, ctx) {
    const text = (line || '').trim();
    if (ctx && ctx.parserMode === 'alphabet') {
      return /\bharmony\b/i.test(text);
    }
    return HARMONY_EXERCISE_KEYWORDS.some((kw) => text.includes(kw));
  }

  function looksLikeMelodyHeaderLine(line, ctx) {
    if (!ctx || ctx.parserMode !== 'alphabet') {
      const [expField] = detectExplicitHeaderField(line);
      if (expField !== null) return true;
    }
    if (parseKeyHeader(line, ctx) !== null) return true;
    if (parseTimeSignatureHeader(line, ctx) !== null) return true;
    if (parseTempoHeader(line, ctx) !== null) return true;
    return false;
  }

  function formatBeatsText(beatsFrac) {
    const val = beatsFrac.toNumber();
    if (Math.abs(val - Math.round(val)) < 1e-9) {
      return `${Math.round(val)}박`;
    }
    return `${val.toFixed(3).replace(/0+$/, '').replace(/\.$/, '')}박`;
  }

  function roundTo(val, digits) {
    const factor = Math.pow(10, digits);
    return Math.round(val * factor) / factor;
  }

  function parseHarmonyExercise(rawLines, ctx) {
    const firstLine = rawLines.length > 0 ? rawLines[0].trim() : '';
    const title = ctx.parserMode === 'alphabet'
      ? firstLine
      : (stripOptionalPrefix(firstLine, ['제목', '곡명', 'title']) || firstLine);

    const bodyLines = [];
    for (let i = 1; i < rawLines.length; i += 1) {
      const line = rawLines[i];
      if (line.trim() === '') continue;
      bodyLines.push([i + 1, line]);
    }

    if (bodyLines.length !== 4) {
      throw new MelodyValidationError(ctx.msg('parser.harmonyFormatError'));
    }

    for (const [, rawLine] of bodyLines) {
      if (looksLikeMelodyHeaderLine(rawLine, ctx) || containsHarmonyKeyword(rawLine, ctx)) {
        throw new MelodyValidationError(ctx.msg('parser.harmonyFormatError'));
      }
    }

    const [koTempoLabel, tempoBpm, tempoLevelKey] = TEMPO_LEVELS[HARMONY_DEFAULT_TEMPO_KEY];
    const tempoLabel = ctx.i18n ? ctx.i18n.formatTempoShort({ level_key: tempoLevelKey, bpm: tempoBpm }, ctx.lang) : koTempoLabel;
    const tempoInfo = {
      level_key: tempoLevelKey,
      label: tempoLabel,
      bpm: tempoBpm,
      display_name: `${tempoLabel} (BPM ${tempoBpm})`,
    };
    const keyInfo = resolveKeyDict(0, 'major', false);
    const secondsPerBeat = 60.0 / tempoBpm;

    const errors = [];
    const voicesData = [];
    const allEvents = [];
    const beatFracs = [];

    for (let idx = 0; idx < 4; idx += 1) {
      const voiceIdx = idx + 1;
      const [voiceId, fallbackVoiceLabel] = HARMONY_VOICES[idx];
      const voiceLabel = ctx.voiceLabel(voiceId, fallbackVoiceLabel);
      const [lineNo, rawLine] = bodyLines[idx];
      const locLabel = ctx.msg('parser.locVoice', { voice: voiceLabel, line: voiceIdx });
      const [tokens, tokErr] = parseBarTokens(rawLine, voiceIdx, locLabel, {
        allowChords: false,
        commaBeatUnit: new Frac(1, 1),
        ctx,
      });
      if (tokErr) {
        errors.push(tokErr);
        continue;
      }

      let prevMidi = null;
      let activeNoteEvent = null;
      let cursorBeat = new Frac(0, 1);
      let voiceErrorAdded = false;
      const voiceItems = [];
      const voiceEvents = [];

      for (const tok of tokens) {
        const dur = tok.duration;

        if (tok.kind === 'rest') {
          activeNoteEvent = null;
          voiceItems.push({
            kind: 'rest',
            duration_beats: dur.toNumber(),
            duration_divs: tok.duration_divs,
            base_type: tok.base_type,
            dotted: tok.dotted,
          });
          cursorBeat = cursorBeat.add(dur);
          continue;
        }

        if (tok.kind === 'tie') {
          if (activeNoteEvent === null) {
            if (!voiceErrorAdded) {
              errors.push(ctx.msg('parser.errTie', { loc: locLabel }));
              voiceErrorAdded = true;
            }
            cursorBeat = cursorBeat.add(dur);
            continue;
          }
          activeNoteEvent.duration_frac = activeNoteEvent.duration_frac.add(dur);
          activeNoteEvent.duration_beats = activeNoteEvent.duration_frac.toNumber();
          voiceItems.push({
            kind: 'tie',
            duration_beats: dur.toNumber(),
            duration_divs: tok.duration_divs,
            base_type: tok.base_type,
            dotted: tok.dotted,
            midi: activeNoteEvent.midi,
            step: activeNoteEvent.step,
            alter: activeNoteEvent.alter,
            octave: activeNoteEvent.octave,
          });
          cursorBeat = cursorBeat.add(dur);
          continue;
        }

        let midiNum;
        if (tok.octave !== null) {
          midiNum = (tok.octave + 1) * 12 + tok.base_pc + tok.accidental;
        } else if (prevMidi === null) {
          midiNum = (DEFAULT_FIRST_OCTAVE + 1) * 12 + tok.base_pc + tok.accidental;
        } else {
          const targetPc = pyMod(tok.base_pc + tok.accidental, 12);
          const upDist = pyMod(targetPc - prevMidi, 12);
          const downDist = pyMod(prevMidi - targetPc, 12);
          if (upDist === 0) {
            midiNum = prevMidi;
          } else if (upDist === 6) {
            if (!voiceErrorAdded) {
              errors.push(ctx.msg('parser.errOctaveTritone', { loc: locLabel }));
              voiceErrorAdded = true;
            }
            activeNoteEvent = null;
            cursorBeat = cursorBeat.add(dur);
            continue;
          } else if (upDist < downDist) {
            midiNum = prevMidi + upDist;
          } else {
            midiNum = prevMidi - downDist;
          }
        }

        if (midiNum < MIN_PIANO_MIDI || midiNum > MAX_PIANO_MIDI) {
          if (!voiceErrorAdded) {
            errors.push(ctx.msg('parser.errRange', { loc: locLabel }));
            voiceErrorAdded = true;
          }
          activeNoteEvent = null;
          cursorBeat = cursorBeat.add(dur);
          continue;
        }

        const resolvedStep = NOTE_TO_STEP[tok.note_name];
        const resolvedAlter = tok.accidental;
        const resolvedOctave = Math.floor((midiNum - tok.base_pc - resolvedAlter) / 12) - 1;

        prevMidi = midiNum;
        const noteEvent = {
          voice_id: voiceId,
          voice_label: voiceLabel,
          midi: midiNum,
          step: resolvedStep,
          alter: resolvedAlter,
          octave: resolvedOctave,
          label: midiToNoteLabel(midiNum, resolvedAlter < 0, ctx.parserMode),
          start_frac: cursorBeat,
          duration_frac: dur,
          start_beat: cursorBeat.toNumber(),
          duration_beats: dur.toNumber(),
        };
        voiceEvents.push(noteEvent);
        activeNoteEvent = noteEvent;
        const voiceItem = {
          kind: 'note',
          midi: midiNum,
          step: resolvedStep,
          alter: resolvedAlter,
          octave: resolvedOctave,
          label: noteEvent.label,
          duration_beats: dur.toNumber(),
          duration_divs: tok.duration_divs,
          base_type: tok.base_type,
          dotted: tok.dotted,
        };
        if (tok.tuplet) {
          voiceItem.tuplet = tok.tuplet;
        }
        voiceItems.push(voiceItem);
        cursorBeat = cursorBeat.add(dur);
      }

      const serializableVoiceEvents = voiceEvents.map((ev) => ({
        voice_id: ev.voice_id,
        voice_label: ev.voice_label,
        midi: ev.midi,
        label: ev.label,
        start_beat: ev.start_beat,
        duration_beats: ev.duration_beats,
        start_sec: roundTo(ev.start_beat * secondsPerBeat, 5),
        duration_sec: roundTo(ev.duration_beats * secondsPerBeat, 5),
      }));
      allEvents.push(...serializableVoiceEvents);

      beatFracs.push(cursorBeat);
      voicesData.push({
        id: voiceId,
        label: voiceLabel,
        line_number: lineNo,
        note_count: serializableVoiceEvents.length,
        total_beats: cursorBeat.toNumber(),
        total_beats_text: ctx.formatBeats(cursorBeat),
        total_divs: Math.round(cursorBeat.toNumber() * MUSICXML_DIVISIONS),
        items: voiceItems,
        events: serializableVoiceEvents,
      });
    }

    if (errors.length > 0) {
      const summary = `${errors.slice(0, 5).join(' ')}${ctx.msg('parser.errSummarySuffix')}`;
      throw new MelodyValidationError(summary, errors);
    }

    const totalNotes = voicesData.reduce((acc, v) => acc + v.note_count, 0);
    if (totalNotes === 0) {
      throw new MelodyValidationError(ctx.msg('parser.errNoHarmonyNotes'));
    }

    let maxBeatsFrac = new Frac(0, 1);
    for (const bf of beatFracs) {
      if (bf.gt(maxBeatsFrac)) {
        maxBeatsFrac = bf;
      }
    }
    const uniqueBeatKeys = new Set(beatFracs.map((bf) => bf.key()));
    const lengthMismatch = uniqueBeatKeys.size > 1;
    let lengthWarning = '';
    if (lengthMismatch) {
      const partsDesc = voicesData.map((v) => `${v.label} ${v.total_beats_text}`).join(', ');
      lengthWarning = ctx.msg('parser.harmonyLengthWarning', { parts: partsDesc });
    }

    allEvents.sort((a, b) => (a.start_beat - b.start_beat) || (b.midi - a.midi));
    const totalBeats = maxBeatsFrac.toNumber();
    const totalSeconds = totalBeats * secondsPerBeat;
    const barDivs = 4 * MUSICXML_DIVISIONS;
    const maxDivs = voicesData.reduce((m, v) => Math.max(m, v.total_divs), 0);
    const estimatedBars = Math.max(1, Math.floor((maxDivs + barDivs - 1) / barDivs));

    return {
      mode: 'harmony_exercise',
      parser_mode: ctx.parserMode,
      title,
      key: keyInfo,
      time_signature: {
        numerator: 4,
        denominator: 4,
        code: '4/4',
        korean_label: '4분의 4박자',
        display_name: ctx.msg('parser.harmonyTimeDisplay'),
        bar_beats: 4.0,
      },
      tempo: tempoInfo,
      total_bars: estimatedBars,
      total_notes: totalNotes,
      total_beats: totalBeats,
      total_beats_text: ctx.formatBeats(maxBeatsFrac),
      total_seconds: roundTo(totalSeconds, 2),
      length_mismatch: lengthMismatch,
      length_warning: lengthWarning,
      voices: voicesData,
      bars: [],
      events: allEvents,
    };
  }

  function splitLines(text) {
    if (!text) return [];
    const lines = text.split(/\r\n|\n|\r/);
    if (lines.length > 0 && lines[lines.length - 1] === '' && /(?:\r\n|\n|\r)$/.test(text)) {
      lines.pop();
    }
    return lines;
  }

  function resolveSinglePitchMidi(pitch, prevMidi, mustHaveOctave, locLabel, explicitOctaveMsg, ctx) {
    let midiNum;
    if (pitch.octave !== null) {
      midiNum = (pitch.octave + 1) * 12 + pitch.base_pc + pitch.accidental;
    } else if (mustHaveOctave) {
      return [null, explicitOctaveMsg];
    } else if (prevMidi === null) {
      midiNum = (DEFAULT_FIRST_OCTAVE + 1) * 12 + pitch.base_pc + pitch.accidental;
    } else {
      const targetPc = pyMod(pitch.base_pc + pitch.accidental, 12);
      const upDist = pyMod(targetPc - prevMidi, 12);
      const downDist = pyMod(prevMidi - targetPc, 12);
      if (upDist === 0) {
        midiNum = prevMidi;
      } else if (upDist === 6) {
        return [null, ctx.msg('parser.errOctaveTritone', { loc: locLabel })];
      } else if (upDist < downDist) {
        midiNum = prevMidi + upDist;
      } else {
        midiNum = prevMidi - downDist;
      }
    }

    if (midiNum < MIN_PIANO_MIDI || midiNum > MAX_PIANO_MIDI) {
      return [null, ctx.msg('parser.errRange', { loc: locLabel })];
    }

    const resolvedStep = NOTE_TO_STEP[pitch.note_name];
    const resolvedAlter = pitch.accidental;
    const resolvedOctave = Math.floor((midiNum - pitch.base_pc - resolvedAlter) / 12) - 1;
    return [{
      midi: midiNum,
      step: resolvedStep,
      alter: resolvedAlter,
      octave: resolvedOctave,
    }, null];
  }

  function processVoiceTokensInBar(tokens, barNum, layerIndex, barStartBeat, prevMidiInit, activeEventsInit, keyInfo, opts) {
    const {
      locLabel,
      requireAllOctaves,
      requireFirstNoteOctave,
      firstNoteOctaveMsg,
      ctx,
    } = opts;

    let prevMidi = prevMidiInit;
    let activeNoteEvents = activeEventsInit ? [...activeEventsInit] : [];
    let cursorBeat = barStartBeat;
    let totalBeats = new Frac(0, 1);
    let encounteredNote = false;
    let errorMsg = null;
    const items = [];
    const createdEvents = [];

    for (const tok of tokens) {
      const dur = tok.duration;
      totalBeats = totalBeats.add(dur);

      if (tok.kind === 'rest') {
        activeNoteEvents = [];
        items.push({
          kind: 'rest',
          duration_beats: dur.toNumber(),
          duration_divs: tok.duration_divs,
          base_type: tok.base_type,
          dotted: tok.dotted,
        });
        cursorBeat = cursorBeat.add(dur);
        continue;
      }

      if (tok.kind === 'tie') {
        if (activeNoteEvents.length === 0) {
          if (!errorMsg) {
            errorMsg = ctx.msg('parser.errTie', { loc: locLabel });
          }
          cursorBeat = cursorBeat.add(dur);
          continue;
        }
        for (const ev of activeNoteEvents) {
          ev.duration_frac = ev.duration_frac.add(dur);
          ev.duration_beats = ev.duration_frac.toNumber();
        }
        if (activeNoteEvents.length === 1) {
          const ev = activeNoteEvents[0];
          items.push({
            kind: 'tie',
            duration_beats: dur.toNumber(),
            duration_divs: tok.duration_divs,
            base_type: tok.base_type,
            dotted: tok.dotted,
            midi: ev.midi,
            step: ev.step,
            alter: ev.alter,
            octave: ev.octave,
          });
        } else {
          items.push({
            kind: 'chord_tie',
            duration_beats: dur.toNumber(),
            duration_divs: tok.duration_divs,
            base_type: tok.base_type,
            dotted: tok.dotted,
            notes: activeNoteEvents.map((ev) => ({
              midi: ev.midi,
              step: ev.step,
              alter: ev.alter,
              octave: ev.octave,
            })),
          });
        }
        cursorBeat = cursorBeat.add(dur);
        continue;
      }

      if (tok.kind === 'chord') {
        const chordEvents = [];
        let chordFailed = false;
        const explicitMsg = ctx.msg('parser.errPlusOctave', { loc: locLabel });
        for (const p of tok.pitches) {
          const [resolved, pErr] = resolveSinglePitchMidi(p, prevMidi, true, locLabel, explicitMsg, ctx);
          if (pErr) {
            if (!errorMsg) errorMsg = pErr;
            chordFailed = true;
            break;
          }
          prevMidi = resolved.midi;
          const noteEvent = {
            midi: resolved.midi,
            step: resolved.step,
            alter: resolved.alter,
            octave: resolved.octave,
            label: midiToNoteLabel(resolved.midi, keyInfo.use_flats, ctx.parserMode),
            start_frac: cursorBeat,
            duration_frac: dur,
            start_beat: cursorBeat.toNumber(),
            duration_beats: dur.toNumber(),
            bar_number: barNum,
            layer_index: layerIndex,
          };
          chordEvents.push(noteEvent);
        }
        encounteredNote = true;
        if (chordFailed) {
          activeNoteEvents = [];
          cursorBeat = cursorBeat.add(dur);
          continue;
        }
        for (const ev of chordEvents) {
          createdEvents.push(ev);
        }
        activeNoteEvents = chordEvents;
        items.push({
          kind: 'chord',
          duration_beats: dur.toNumber(),
          duration_divs: tok.duration_divs,
          base_type: tok.base_type,
          dotted: tok.dotted,
          notes: chordEvents.map((ev) => ({
            midi: ev.midi,
            step: ev.step,
            alter: ev.alter,
            octave: ev.octave,
            label: ev.label,
          })),
        });
        cursorBeat = cursorBeat.add(dur);
        continue;
      }

      // 단일 음표 (일반 음표 또는 3연음 음표)
      const mustHaveOctave = requireAllOctaves || (requireFirstNoteOctave && !encounteredNote);
      const explicitMsg = requireAllOctaves
        ? ctx.msg('parser.errPlusOctave', { loc: locLabel })
        : (firstNoteOctaveMsg || ctx.msg('parser.errAfterPlusOctave', { loc: locLabel }));
      const [resolved, pErr] = resolveSinglePitchMidi(tok, prevMidi, mustHaveOctave, locLabel, explicitMsg, ctx);
      encounteredNote = true;
      if (pErr) {
        if (!errorMsg) errorMsg = pErr;
        activeNoteEvents = [];
        cursorBeat = cursorBeat.add(dur);
        continue;
      }

      prevMidi = resolved.midi;
      const noteEvent = {
        midi: resolved.midi,
        step: resolved.step,
        alter: resolved.alter,
        octave: resolved.octave,
        label: midiToNoteLabel(resolved.midi, keyInfo.use_flats, ctx.parserMode),
        start_frac: cursorBeat,
        duration_frac: dur,
        start_beat: cursorBeat.toNumber(),
        duration_beats: dur.toNumber(),
        bar_number: barNum,
        layer_index: layerIndex,
      };
      createdEvents.push(noteEvent);
      activeNoteEvents = [noteEvent];
      const barItem = {
        kind: 'note',
        midi: resolved.midi,
        step: resolved.step,
        alter: resolved.alter,
        octave: resolved.octave,
        label: noteEvent.label,
        duration_beats: dur.toNumber(),
        duration_divs: tok.duration_divs,
        base_type: tok.base_type,
        dotted: tok.dotted,
      };
      if (tok.tuplet) {
        barItem.tuplet = tok.tuplet;
      }
      items.push(barItem);
      cursorBeat = cursorBeat.add(dur);
    }

    return {
      totalBeats,
      endBeat: cursorBeat,
      items,
      events: createdEvents,
      nextPrevMidi: prevMidi,
      nextActiveNoteEvents: activeNoteEvents,
      encounteredNote,
      error: errorMsg,
    };
  }

  function parseMelodyText(text, options = null) {
    const ctx = resolveParserContext(options);

    let normalized = (text || '').normalize('NFC');
    if (normalized.startsWith('\ufeff')) {
      normalized = normalized.slice(1);
    }

    const rawLines = splitLines(normalized);

    if (rawLines.length > 0 && containsHarmonyKeyword(rawLines[0], ctx)) {
      return parseHarmonyExercise(rawLines, ctx);
    }

    if (rawLines.slice(1, 4).some((ln) => containsHarmonyKeyword(ln, ctx))) {
      throw new MelodyValidationError(ctx.msg('parser.harmonyFormatError'));
    }

    const [titleLine, keyInfo, tsInfo, tempoInfo] = parseFourLineHeader(rawLines.slice(0, 4), ctx);

    const groupedBars = [];
    const structureErrors = [];
    for (let i = 4; i < rawLines.length; i += 1) {
      const line = rawLines[i];
      if (line.trim() === '') continue;
      const lineNo = i + 1;

      if (line.startsWith('(') || line.trim().startsWith('(')) {
        if (!line.startsWith('(')) {
          structureErrors.push(ctx.msg('parser.errLeadingSpaceParen', { line: lineNo }));
          continue;
        }
        if (groupedBars.length === 0) {
          structureErrors.push(ctx.msg('parser.errParenBeforeBar1'));
          continue;
        }
        if (!line.endsWith(')')) {
          const parentBarNum = groupedBars.length;
          structureErrors.push(ctx.msg('parser.errParenUnclosed', { bar: parentBarNum }));
          continue;
        }
        const innerLine = line.slice(1, -1);
        const parentBar = groupedBars[groupedBars.length - 1];
        parentBar.layers.push({
          layerIndex: parentBar.layers.length + 1,
          lineNumber: lineNo,
          rawLine: innerLine,
        });
      } else {
        groupedBars.push({
          barNumber: groupedBars.length + 1,
          lineNumber: lineNo,
          rawLine: line,
          layers: [],
        });
      }
    }

    if (structureErrors.length > 0) {
      const shown = structureErrors.slice(0, 5);
      throw new MelodyValidationError(`${shown.join(' ')}${ctx.msg('parser.errSummarySuffix')}`, structureErrors);
    }

    if (groupedBars.length === 0) {
      throw new MelodyValidationError(ctx.msg('parser.errNoMelody'));
    }

    const expectedBarBeats = tsInfo.bar_beats;
    const commaBeatUnit = getCommaBeatUnit(tsInfo);
    const errors = [];
    const barsData = [];
    const events = [];

    let prevMidi = null;
    let activeNoteEvents = [];
    let activeLayerStates = []; // [{ activeEvents, prevMidi, requireNextFirstOctave }, ...]
    let prevBarLayerCount = 0;
    let requireNextBarFirstOctave = false;
    let cursorBeat = new Frac(0, 1);
    let hasPickup = false;
    let pickupBeatsFrac = null;
    const totalMelodyBars = groupedBars.length;

    for (let idx = 0; idx < totalMelodyBars; idx += 1) {
      const barSpec = groupedBars[idx];
      const barNum = barSpec.barNumber;
      const lineNo = barSpec.lineNumber;
      const barStartBeat = cursorBeat;
      const barLoc = ctx.msg('parser.locBar', { bar: barNum });

      const [mainTokens, mainTokErr] = parseBarTokens(barSpec.rawLine, barNum, barLoc, {
        allowChords: true,
        commaBeatUnit,
        ctx,
      });

      const parsedLayers = [];
      let anyLayerTokErr = false;
      for (const layerSpec of barSpec.layers) {
        const layerLoc = ctx.msg('parser.locBarLayer', { bar: barNum, layer: layerSpec.layerIndex });
        const [lTokens, lErr] = parseBarTokens(layerSpec.rawLine, barNum, layerLoc, {
          allowChords: true,
          commaBeatUnit,
          ctx,
        });
        if (lErr) {
          errors.push(lErr);
          anyLayerTokErr = true;
        } else {
          parsedLayers.push({ spec: layerSpec, loc: layerLoc, tokens: lTokens });
        }
      }

      if (mainTokErr) {
        errors.push(mainTokErr);
        activeNoteEvents = [];
        activeLayerStates = [];
        prevBarLayerCount = barSpec.layers.length;
        requireNextBarFirstOctave = false;
        cursorBeat = cursorBeat.add(expectedBarBeats);
        continue;
      }

      // '+' 화음이 사용된 메인 행만 마디 전체 옥타브 필수 + 다음 마디 첫 음 옥타브 필수
      const mainHasPlusChord = mainTokens.some((t) => t.kind === 'chord');

      const mainRes = processVoiceTokensInBar(
        mainTokens,
        barNum,
        0,
        barStartBeat,
        prevMidi,
        activeNoteEvents,
        keyInfo,
        {
          locLabel: barLoc,
          requireAllOctaves: mainHasPlusChord,
          requireFirstNoteOctave: !mainHasPlusChord && requireNextBarFirstOctave,
          firstNoteOctaveMsg: ctx.msg('parser.errAfterPlusOctave', { loc: barLoc }),
          ctx,
        }
      );

      prevMidi = mainRes.nextPrevMidi;
      activeNoteEvents = mainRes.nextActiveNoteEvents;
      const barTotalBeats = mainRes.totalBeats;
      cursorBeat = mainRes.endBeat;
      let barErrorAdded = false;

      if (mainRes.error) {
        errors.push(mainRes.error);
        barErrorAdded = true;
      }

      for (const ev of mainRes.events) {
        events.push(ev);
      }

      let isPickupBar = false;
      let isPickupComplementBar = false;
      let barTargetBeats = expectedBarBeats;
      if (!barErrorAdded && !barTotalBeats.eq(expectedBarBeats)) {
        if (
          barNum === 1
          && totalMelodyBars >= 2
          && barTotalBeats.n > 0
          && barTotalBeats.lt(expectedBarBeats)
        ) {
          isPickupBar = true;
          hasPickup = true;
          pickupBeatsFrac = barTotalBeats;
          barTargetBeats = barTotalBeats;
        } else if (
          hasPickup
          && barNum === totalMelodyBars
          && pickupBeatsFrac !== null
          && barTotalBeats.eq(expectedBarBeats.sub(pickupBeatsFrac))
        ) {
          isPickupComplementBar = true;
          barTargetBeats = barTotalBeats;
        } else {
          errors.push(ctx.msg('parser.errBarBeatMismatch', { loc: barLoc }));
          barErrorAdded = true;
        }
      }

      // 괄호 성부(11번 규칙) 처리
      const nextLayerStates = [];
      const barLayersOut = [];
      const curBarLayerCount = barSpec.layers.length;
      for (const pl of parsedLayers) {
        const layerZeroIdx = pl.spec.layerIndex - 1;
        const prevState = (layerZeroIdx < activeLayerStates.length && activeLayerStates[layerZeroIdx])
          ? activeLayerStates[layerZeroIdx]
          : null;
        const startsWithTie = pl.tokens.length > 0 && pl.tokens[0].kind === 'tie';

        if (startsWithTie && prevBarLayerCount >= 2 && curBarLayerCount < prevBarLayerCount) {
          errors.push(
            ctx.msg('parser.errLayerTieAmbiguous', { loc: pl.loc, count: prevBarLayerCount })
          );
          nextLayerStates[layerZeroIdx] = null;
          continue;
        }

        const layerHasPlusChord = pl.tokens.some((t) => t.kind === 'chord');
        const prevLayerActive = prevState ? prevState.activeEvents : [];
        const prevLayerMidi = (startsWithTie && prevState) ? prevState.prevMidi : null;
        const prevLayerNeedFirstOct = prevState ? Boolean(prevState.requireNextFirstOctave) : false;

        let layerRequireFirstOct = false;
        let layerFirstOctMsg = ctx.msg('parser.errLayerFirstOctave', { loc: pl.loc });
        if (!layerHasPlusChord) {
          if (!startsWithTie) {
            layerRequireFirstOct = true;
          } else if (prevLayerNeedFirstOct) {
            layerRequireFirstOct = true;
            layerFirstOctMsg = ctx.msg('parser.errAfterPlusOctave', { loc: pl.loc });
          }
        }

        const lRes = processVoiceTokensInBar(
          pl.tokens,
          barNum,
          pl.spec.layerIndex,
          barStartBeat,
          prevLayerMidi,
          prevLayerActive,
          keyInfo,
          {
            locLabel: pl.loc,
            requireAllOctaves: layerHasPlusChord,
            requireFirstNoteOctave: layerRequireFirstOct,
            firstNoteOctaveMsg: layerFirstOctMsg,
            ctx,
          }
        );

        let nextLayerNeedFirstOct = false;
        if (layerHasPlusChord) {
          nextLayerNeedFirstOct = true;
        } else if (prevLayerNeedFirstOct && !lRes.encounteredNote) {
          nextLayerNeedFirstOct = true;
        }

        nextLayerStates[layerZeroIdx] = {
          activeEvents: lRes.nextActiveNoteEvents,
          prevMidi: lRes.nextPrevMidi,
          requireNextFirstOctave: nextLayerNeedFirstOct,
        };

        if (lRes.error) {
          errors.push(lRes.error);
        } else if (!lRes.totalBeats.eq(barTargetBeats)) {
          errors.push(ctx.msg('parser.errBarBeatMismatch', { loc: pl.loc }));
        }

        for (const ev of lRes.events) {
          events.push(ev);
        }

        barLayersOut.push({
          layer_index: pl.spec.layerIndex,
          line_number: pl.spec.lineNumber,
          items: lRes.items,
        });
      }
      activeLayerStates = anyLayerTokErr ? [] : nextLayerStates;
      prevBarLayerCount = curBarLayerCount;

      if (mainHasPlusChord) {
        requireNextBarFirstOctave = true;
      } else if (mainRes.encounteredNote) {
        requireNextBarFirstOctave = false;
      }

      barsData.push({
        bar_number: barNum,
        line_number: lineNo,
        start_beat: barStartBeat.toNumber(),
        duration_beats: barTotalBeats.toNumber(),
        is_pickup: isPickupBar,
        is_pickup_complement: isPickupComplementBar,
        items: mainRes.items,
        layers: barLayersOut,
      });
    }

    if (errors.length > 0) {
      const shown = errors.slice(0, 5);
      const extra = errors.length - shown.length;
      let summary = shown.join(' ');
      if (extra > 0) {
        summary += ctx.msg('parser.errSummaryExtra', { extra });
      }
      summary += ctx.msg('parser.errSummarySuffix');
      throw new MelodyValidationError(summary, errors);
    }

    events.sort((a, b) => (a.start_beat - b.start_beat) || (a.layer_index - b.layer_index) || (b.midi - a.midi));

    const totalBeats = cursorBeat.toNumber();
    const secondsPerBeat = 60.0 / tempoInfo.bpm;
    const totalSeconds = totalBeats * secondsPerBeat;

    const serializableEvents = events.map((ev) => ({
      midi: ev.midi,
      label: ev.label,
      start_beat: ev.start_beat,
      duration_beats: ev.duration_beats,
      start_sec: roundTo(ev.start_beat * secondsPerBeat, 5),
      duration_sec: roundTo(ev.duration_beats * secondsPerBeat, 5),
      bar_number: ev.bar_number,
      layer_index: ev.layer_index,
    }));

    return {
      mode: 'melody',
      parser_mode: ctx.parserMode,
      title: titleLine,
      key: keyInfo,
      time_signature: {
        numerator: tsInfo.numerator,
        denominator: tsInfo.denominator,
        code: tsInfo.code,
        korean_label: tsInfo.korean_label,
        display_name: tsInfo.display_name,
        bar_beats: expectedBarBeats.toNumber(),
      },
      tempo: tempoInfo,
      total_bars: barsData.length,
      total_notes: serializableEvents.length,
      total_beats: totalBeats,
      total_seconds: roundTo(totalSeconds, 2),
      has_pickup: hasPickup,
      pickup_beats: pickupBeatsFrac ? pickupBeatsFrac.toNumber() : 0,
      bars: barsData,
      events: serializableEvents,
    };
  }

  const exported = {
    MUSICXML_DIVISIONS,
    Frac,
    pyMod,
    MelodyValidationError,
    decodeTextBytes,
    parseMelodyText,
    parseKeyHeader,
    parseTimeSignatureHeader,
    parseTempoHeader,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
  root.PiagoParser = exported;
})(typeof globalThis !== 'undefined' ? globalThis : window);
