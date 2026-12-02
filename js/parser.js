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

  const NOTE_TO_STEP = {
    '도': 'C',
    '레': 'D',
    '미': 'E',
    '파': 'F',
    '솔': 'G',
    '라': 'A',
    '시': 'B',
  };

  const MUSICXML_DIVISIONS = 48;

  const PC_TO_KOREAN_SHARP = ['도', '도#', '레', '레#', '미', '파', '파#', '솔', '솔#', '라', '라#', '시'];
  const PC_TO_KOREAN_FLAT = ['도', '레b', '레', '미b', '미', '파', '솔b', '솔', '라b', '라', '시b', '시'];

  const SHARP_ACCIDENTALS = ['#', '샵', '샾'];
  const FLAT_ACCIDENTALS = ['b', '플랫', '플렛'];

  const MIN_PIANO_MIDI = 21;   // A0 (0라)
  const MAX_PIANO_MIDI = 108;  // C8 (8도)
  const DEFAULT_FIRST_OCTAVE = 4;
  const HARMONY_EXERCISE_KEYWORDS = ['화성풀이', '성부풀이'];
  const HARMONY_FORMAT_ERROR_MSG = '텍스트 파일의 내용 형식을 확인해 주십시오.';
  const HARMONY_DEFAULT_TEMPO_KEY = '조금느리게';
  const HARMONY_VOICES = [
    ['soprano', '소프라노'],
    ['alto', '알토'],
    ['tenor', '테너'],
    ['bass', '베이스'],
  ];

  const TEMPO_LEVELS = {
    '느리게': ['느리게', 66],
    '조금느리게': ['조금느리게', 82],
    '보통': ['보통', 100],
    '조금빠르게': ['조금빠르게', 120],
    '빠르게': ['빠르게', 144],
  };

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

  function decodeTextBytes(rawBytes) {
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
      // UTF-8 실패 시 Windows 메모장 한글(CP949 / EUC-KR) 폴백
    }
    try {
      const text = new TextDecoder('euc-kr', { fatal: true }).decode(bytes);
      return text.normalize('NFC');
    } catch (_err) {
      try {
        const text = new TextDecoder('euc-kr').decode(bytes);
        return text.normalize('NFC');
      } catch (_err2) {
        throw new MelodyValidationError('텍스트 파일의 문자 인코딩을 읽을 수 없습니다. UTF-8 텍스트 파일로 저장해 주세요.');
      }
    }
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

  function parseKeyHeader(rawKey) {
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

  function parseTimeSignatureHeader(rawTs) {
    const text = stripOptionalPrefix(rawTs, ['박자', '박자표', 'time signature', 'time']);
    if (!text) return null;

    const compact = text.replace(/\s+/g, '');
    let num;
    let den;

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

  function parseTempoHeader(rawTempo) {
    const text = stripOptionalPrefix(rawTempo, ['빠르기', '템포', 'tempo']);
    if (!text) return null;

    const compact = text.replace(/\s+/g, '');
    if (!Object.prototype.hasOwnProperty.call(TEMPO_LEVELS, compact)) {
      return null;
    }

    const [label, bpm] = TEMPO_LEVELS[compact];
    return {
      label,
      bpm,
      display_name: `${label} (BPM ${bpm})`,
    };
  }

  function midiToKoreanLabel(midiNum, useFlats = false) {
    const octave = Math.floor(midiNum / 12) - 1;
    const pc = pyMod(midiNum, 12);
    const name = useFlats ? PC_TO_KOREAN_FLAT[pc] : PC_TO_KOREAN_SHARP[pc];
    return `${octave}${name}`;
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

  function parseSinglePitch(line, startIdx, n) {
    let i = startIdx;
    let ch = line[i];
    let octave = null;

    if (ch === '-' || isAsciiDigit(ch)) {
      const numStart = i;
      if (ch === '-') i += 1;
      while (i < n && isAsciiDigit(line[i])) {
        i += 1;
      }
      const numStr = line.slice(numStart, i);
      if (numStr === '-' || i >= n || !Object.prototype.hasOwnProperty.call(NOTE_BASE_PC, line[i])) {
        return [null, i];
      }
      octave = parseInt(numStr, 10);
      ch = line[i];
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

  function parseDurationSuffix(line, startIdx, n, loc) {
    let i = startIdx;
    let isDotted = false;
    if (i < n && line[i] === '.') {
      isDotted = true;
      i += 1;
      if (i < n && line[i] === '.') {
        return [null, i, `${loc}에서 박자 표기 규칙에 오류가 있습니다.`];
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
      return [null, i, `${loc}에서 박자 표기 규칙에 오류가 있습니다.`];
    }

    const duration = isDotted ? baseDur.mul(new Frac(3, 2)) : baseDur;
    return [{
      dotted: isDotted,
      base_type: baseType,
      duration,
    }, i, null];
  }

  function parseTripletInner(inner, loc) {
    const n = inner.length;
    if (n === 0) {
      return [null, `${loc}에서 지원할 수 없는 3연음 형태입니다.`];
    }
    if (inner[0] === ' ' || inner[0] === '\t' || inner[0] === '/') {
      return [null, `${loc}에서 박자 표기 규칙에 오류가 있습니다.`];
    }

    const notes = [];
    let rawSum = new Frac(0, 1);
    let i = 0;

    while (i < n) {
      const ch = inner[i];
      if (ch === '쉼' || ch === '~' || ch === '+' || ch === ',') {
        return [null, `${loc}에서 지원할 수 없는 3연음 형태입니다.`];
      }

      const [pitch, nextI] = parseSinglePitch(inner, i, n);
      if (!pitch) {
        return [null, `${loc}에서 음 표기에 오류가 있습니다.`];
      }
      i = nextI;

      if (i < n && inner[i] === '+') {
        return [null, `${loc}에서 지원할 수 없는 3연음 형태입니다.`];
      }

      const [durInfo, afterDurI, durErr] = parseDurationSuffix(inner, i, n, loc);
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
      return [null, `${loc}에서 지원할 수 없는 3연음 형태입니다.`];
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
    const loc = locationLabel || `${barNum}마디`;
    const opts = options || {};
    const allowChords = opts.allowChords !== undefined ? Boolean(opts.allowChords) : true;
    const commaBeatUnit = opts.commaBeatUnit || new Frac(1, 1);

    const tokens = [];
    const n = line.length;
    let i = 0;

    if (n === 0) {
      return [null, `${loc}에서 음 표기에 오류가 있습니다.`];
    }
    if (line[0] === '(' || line[0] === ')') {
      if (!allowChords) {
        return [null, `${loc}에서 화성풀이 모드에서는 괄호 화음 표기를 사용할 수 없습니다.`];
      }
      return [null, `${loc}에서 음 표기에 오류가 있습니다.`];
    }
    if (line[0] === ',') {
      return [null, `${loc}에서 박 구분(콤마) 위치가 맞지 않습니다.`];
    }
    if (line[0] === ' ' || line[0] === '\t' || line[0] === '/') {
      return [null, `${loc}에서 박자 표기 규칙에 오류가 있습니다.`];
    }

    let cumBeat = new Frac(0, 1);
    let usedComma = false;
    const unitBoundaries = [];

    while (i < n) {
      const ch = line[i];
      let unitDur;

      if (ch === "'" || ch === '\u2018' || ch === '\u2019') {
        if (ch === '\u2019') {
          return [null, `${loc}에서 3연음 작은따옴표 표기가 올바르지 않습니다.`];
        }
        let closeIdx = -1;
        for (let j = i + 1; j < n; j += 1) {
          if (line[j] === '\u2018') {
            return [null, `${loc}에서 3연음 작은따옴표 표기가 올바르지 않습니다.`];
          }
          if (line[j] === "'" || line[j] === '\u2019') {
            closeIdx = j;
            break;
          }
        }
        if (closeIdx === -1) {
          return [null, `${loc}에서 3연음의 닫는 작은따옴표가 누락되었습니다.`];
        }
        const inner = line.slice(i + 1, closeIdx);
        const [tripletTokens, tripErr] = parseTripletInner(inner, loc);
        if (tripErr) {
          return [null, tripErr];
        }
        for (const tt of tripletTokens) {
          tokens.push(tt);
        }
        i = closeIdx + 1;

        if (i < n && (line[i] === ' ' || line[i] === '\t' || line[i] === '/' || line[i] === '.')) {
          return [null, `${loc}에서 박자 표기 규칙에 오류가 있습니다.`];
        }
        if (i < n && line[i] === '+') {
          return [null, `${loc}에서 지원할 수 없는 3연음 형태입니다.`];
        }
        unitDur = new Frac(1, 1);
      } else {
        let tok;
        if (ch === '쉼') {
          tok = { kind: 'rest' };
          i += 1;
          if (i < n && line[i] === '+') {
            return [null, `${loc}에서 음 표기에 오류가 있습니다.`];
          }
        } else if (ch === '~') {
          tok = { kind: 'tie' };
          i += 1;
          if (i < n && line[i] === '+') {
            return [null, `${loc}에서 음 표기에 오류가 있습니다.`];
          }
        } else {
          const [firstPitch, nextI] = parseSinglePitch(line, i, n);
          if (!firstPitch) {
            return [null, `${loc}에서 음 표기에 오류가 있습니다.`];
          }
          i = nextI;

          if (i < n && line[i] === '+') {
            if (!allowChords) {
              return [null, `${loc}에서 화성풀이 모드에서는 화음(+) 표기를 사용할 수 없습니다.`];
            }
            const pitches = [firstPitch];
            while (i < n && line[i] === '+') {
              i += 1;
              if (i >= n) {
                return [null, `${loc}에서 음 표기에 오류가 있습니다.`];
              }
              const [p, afterP] = parseSinglePitch(line, i, n);
              if (!p) {
                return [null, `${loc}에서 음 표기에 오류가 있습니다.`];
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

        const [durInfo, afterDurI, durErr] = parseDurationSuffix(line, i, n, loc);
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
          return [null, `${loc}에서 박 구분(콤마) 위치가 맞지 않습니다.`];
        }
        if (i < n && line[i] === ',') {
          return [null, `${loc}에서 박 구분(콤마) 표기에 오류가 있습니다.`];
        }
        if (i < n && (line[i] === ' ' || line[i] === '\t' || line[i] === '/')) {
          return [null, `${loc}에서 박자 표기 규칙에 오류가 있습니다.`];
        }
      }
      unitBoundaries.push({ endBeat: cumBeat, hasComma });
    }

    if (usedComma) {
      for (let bIdx = 0; bIdx < unitBoundaries.length - 1; bIdx += 1) {
        const b = unitBoundaries[bIdx];
        if (b.endBeat.div(commaBeatUnit).isInteger() && !b.hasComma) {
          return [null, `${loc}에서 콤마(,)로 구분되지 않은 박자가 있습니다.`];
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

  const HEADER_FIELD_LABELS = {
    title: '제목',
    key: '조성',
    time_signature: '박자',
    tempo: '빠르기',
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

  function parseFourLineHeader(headerLines) {
    if (headerLines.length < 4 || headerLines.slice(0, 4).some((ln) => !ln.trim())) {
      throw new MelodyValidationError(
        '기본 곡 정보를 입력해 주세요. (문서의 처음 4행에 제목, 조성, 박자, 빠르기가 모두 입력되어 있어야 합니다.)'
      );
    }

    const linesMeta = [];
    const seenExplicit = new Set();

    for (const ln of headerLines.slice(0, 4)) {
      const [expField, value] = detectExplicitHeaderField(ln);
      if (expField) {
        if (seenExplicit.has(expField)) {
          throw new MelodyValidationError(
            `기본 곡 정보를 입력해 주세요. (${HEADER_FIELD_LABELS[expField]} 항목이 중복 입력되었습니다.)`
          );
        }
        seenExplicit.add(expField);
        if (!value) {
          throw new MelodyValidationError(
            `기본 곡 정보를 입력해 주세요. (${HEADER_FIELD_LABELS[expField]} 내용이 비어 있습니다.)`
          );
        }
        if (expField === 'key' && !parseKeyHeader(ln)) {
          throw new MelodyValidationError(
            '기본 곡 정보를 입력해 주세요. (조성 표기를 확인할 수 없습니다. 예: 다장조, 가단조, 내림마장조)'
          );
        }
        if (expField === 'time_signature' && !parseTimeSignatureHeader(ln)) {
          throw new MelodyValidationError(
            '기본 곡 정보를 입력해 주세요. (박자 표기를 확인할 수 없습니다. 예: 4/4, 3/4, 8분의 6박자)'
          );
        }
        if (expField === 'tempo' && !parseTempoHeader(ln)) {
          throw new MelodyValidationError(
            "기본 곡 정보를 입력해 주세요. (빠르기는 '느리게, 조금느리게, 보통, 조금빠르게, 빠르게' 중 하나로 입력해 주세요.)"
          );
        }
      }

      const parsedKey = expField === null || expField === 'key' ? parseKeyHeader(ln) : null;
      const parsedTs = expField === null || expField === 'time_signature' ? parseTimeSignatureHeader(ln) : null;
      const parsedTempo = expField === null || expField === 'tempo' ? parseTempoHeader(ln) : null;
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
      if (!linesMeta.some((m) => m.key !== null)) missing.push('조성');
      if (!linesMeta.some((m) => m.time_signature !== null)) missing.push('박자');
      if (!linesMeta.some((m) => m.tempo !== null)) missing.push('빠르기');
      if (missing.length > 0) {
        throw new MelodyValidationError(
          `기본 곡 정보를 입력해 주세요. (처음 4행에서 ${missing.join(', ')} 정보를 확인할 수 없습니다.)`
        );
      }
      throw new MelodyValidationError(
        '기본 곡 정보를 입력해 주세요. (문서의 처음 4행에 제목, 조성, 박자, 빠르기가 모두 입력되어 있어야 합니다.)'
      );
    }

    return [
      bestMatch.title,
      bestMatch.key,
      bestMatch.time_signature,
      bestMatch.tempo,
    ];
  }

  function containsHarmonyKeyword(line) {
    const text = (line || '').trim();
    return HARMONY_EXERCISE_KEYWORDS.some((kw) => text.includes(kw));
  }

  function looksLikeMelodyHeaderLine(line) {
    const [expField] = detectExplicitHeaderField(line);
    if (expField !== null) return true;
    if (parseKeyHeader(line) !== null) return true;
    if (parseTimeSignatureHeader(line) !== null) return true;
    if (parseTempoHeader(line) !== null) return true;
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

  function parseHarmonyExercise(rawLines) {
    const firstLine = rawLines.length > 0 ? rawLines[0].trim() : '';
    const title = stripOptionalPrefix(firstLine, ['제목', '곡명', 'title']) || firstLine;

    const bodyLines = [];
    for (let i = 1; i < rawLines.length; i += 1) {
      const line = rawLines[i];
      if (line.trim() === '') continue;
      bodyLines.push([i + 1, line]);
    }

    if (bodyLines.length !== 4) {
      throw new MelodyValidationError(HARMONY_FORMAT_ERROR_MSG);
    }

    for (const [, rawLine] of bodyLines) {
      if (looksLikeMelodyHeaderLine(rawLine) || containsHarmonyKeyword(rawLine)) {
        throw new MelodyValidationError(HARMONY_FORMAT_ERROR_MSG);
      }
    }

    const [tempoLabel, tempoBpm] = TEMPO_LEVELS[HARMONY_DEFAULT_TEMPO_KEY];
    const tempoInfo = {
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
      const [voiceId, voiceLabel] = HARMONY_VOICES[idx];
      const [lineNo, rawLine] = bodyLines[idx];
      const locLabel = `${voiceLabel}(${voiceIdx}행)`;
      const [tokens, tokErr] = parseBarTokens(rawLine, voiceIdx, locLabel, {
        allowChords: false,
        commaBeatUnit: new Frac(1, 1),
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
              errors.push(`${locLabel}에서 음 표기(붙임줄)에 오류가 있습니다.`);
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
              errors.push(`${locLabel}에서 옥타브 지정이 부족합니다.`);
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
            errors.push(`${locLabel}에서 음역(피아노 88건반 범위)을 벗어난 음정이 있습니다.`);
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
          label: midiToKoreanLabel(midiNum, resolvedAlter < 0),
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
        total_beats_text: formatBeatsText(cursorBeat),
        total_divs: Math.round(cursorBeat.toNumber() * MUSICXML_DIVISIONS),
        items: voiceItems,
        events: serializableVoiceEvents,
      });
    }

    if (errors.length > 0) {
      const summary = `${errors.slice(0, 5).join(' ')} 검토해 주십시오.`;
      throw new MelodyValidationError(summary, errors);
    }

    const totalNotes = voicesData.reduce((acc, v) => acc + v.note_count, 0);
    if (totalNotes === 0) {
      throw new MelodyValidationError('화성풀이에 연주할 음표가 없습니다. 각 성부에 음표를 입력해 주세요.');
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
      lengthWarning =
        `성부별 전체 길이가 다릅니다 (${partsDesc}). ` +
        '재생은 그대로 진행되며, 시벨리우스 악보 저장 시 짧은 성부의 남은 부분은 쉼표로 채워집니다.';
    }

    allEvents.sort((a, b) => (a.start_beat - b.start_beat) || (b.midi - a.midi));
    const totalBeats = maxBeatsFrac.toNumber();
    const totalSeconds = totalBeats * secondsPerBeat;
    const barDivs = 4 * MUSICXML_DIVISIONS;
    const maxDivs = voicesData.reduce((m, v) => Math.max(m, v.total_divs), 0);
    const estimatedBars = Math.max(1, Math.floor((maxDivs + barDivs - 1) / barDivs));

    return {
      mode: 'harmony_exercise',
      title,
      key: keyInfo,
      time_signature: {
        numerator: 4,
        denominator: 4,
        code: '4/4',
        korean_label: '4분의 4박자',
        display_name: '마디 제한 없음 (악보 저장 시 4/4 기준)',
        bar_beats: 4.0,
      },
      tempo: tempoInfo,
      total_bars: estimatedBars,
      total_notes: totalNotes,
      total_beats: totalBeats,
      total_beats_text: formatBeatsText(maxBeatsFrac),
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

  function resolveSinglePitchMidi(pitch, prevMidi, mustHaveOctave, locLabel, explicitOctaveMsg) {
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
        return [null, `${locLabel}에서 옥타브 지정이 부족합니다.`];
      } else if (upDist < downDist) {
        midiNum = prevMidi + upDist;
      } else {
        midiNum = prevMidi - downDist;
      }
    }

    if (midiNum < MIN_PIANO_MIDI || midiNum > MAX_PIANO_MIDI) {
      return [null, `${locLabel}에서 음역(피아노 88건반 범위)을 벗어난 음정이 있습니다.`];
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
            errorMsg = `${locLabel}에서 음 표기(붙임줄)에 오류가 있습니다.`;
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
        const explicitMsg = `${locLabel}에서 화음(+)이 포함된 행의 모든 음에는 옥타브를 표기해야 합니다.`;
        for (const p of tok.pitches) {
          const [resolved, pErr] = resolveSinglePitchMidi(p, prevMidi, true, locLabel, explicitMsg);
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
            label: midiToKoreanLabel(resolved.midi, keyInfo.use_flats),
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
        ? `${locLabel}에서 화음(+)이 포함된 행의 모든 음에는 옥타브를 표기해야 합니다.`
        : (firstNoteOctaveMsg || `${locLabel}에서 화음(+) 행 다음 마디의 첫 음에는 옥타브를 표기해야 합니다.`);
      const [resolved, pErr] = resolveSinglePitchMidi(tok, prevMidi, mustHaveOctave, locLabel, explicitMsg);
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
        label: midiToKoreanLabel(resolved.midi, keyInfo.use_flats),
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

  function parseMelodyText(text) {
    let normalized = (text || '').normalize('NFC');
    if (normalized.startsWith('\ufeff')) {
      normalized = normalized.slice(1);
    }

    const rawLines = splitLines(normalized);

    if (rawLines.length > 0 && containsHarmonyKeyword(rawLines[0])) {
      return parseHarmonyExercise(rawLines);
    }

    if (rawLines.slice(1, 4).some((ln) => containsHarmonyKeyword(ln))) {
      throw new MelodyValidationError(HARMONY_FORMAT_ERROR_MSG);
    }

    const [titleLine, keyInfo, tsInfo, tempoInfo] = parseFourLineHeader(rawLines.slice(0, 4));

    const groupedBars = [];
    const structureErrors = [];
    for (let i = 4; i < rawLines.length; i += 1) {
      const line = rawLines[i];
      if (line.trim() === '') continue;
      const lineNo = i + 1;

      if (line.startsWith('(') || line.trim().startsWith('(')) {
        if (!line.startsWith('(')) {
          structureErrors.push(`${lineNo}행 괄호 화음 표기 앞에 불필요한 공백이 있습니다.`);
          continue;
        }
        if (groupedBars.length === 0) {
          structureErrors.push('1마디보다 앞에 괄호 화음 행이 올 수 없습니다.');
          continue;
        }
        if (!line.endsWith(')')) {
          const parentBarNum = groupedBars.length;
          structureErrors.push(`${parentBarNum}마디 괄호 성부의 닫는 괄호 ')' 표기가 올바르지 않습니다.`);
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
      throw new MelodyValidationError(`${shown.join(' ')} 검토해 주십시오.`, structureErrors);
    }

    if (groupedBars.length === 0) {
      throw new MelodyValidationError('멜로디 내용이 입력되지 않았습니다. 5행 이후에 마디별 멜로디를 입력해 주세요.');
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

      const [mainTokens, mainTokErr] = parseBarTokens(barSpec.rawLine, barNum, `${barNum}마디`, {
        allowChords: true,
        commaBeatUnit,
      });

      const parsedLayers = [];
      let anyLayerTokErr = false;
      for (const layerSpec of barSpec.layers) {
        const layerLoc = `${barNum}마디 (괄호 성부 ${layerSpec.layerIndex})`;
        const [lTokens, lErr] = parseBarTokens(layerSpec.rawLine, barNum, layerLoc, {
          allowChords: true,
          commaBeatUnit,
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
          locLabel: `${barNum}마디`,
          requireAllOctaves: mainHasPlusChord,
          requireFirstNoteOctave: !mainHasPlusChord && requireNextBarFirstOctave,
          firstNoteOctaveMsg: `${barNum}마디에서 화음(+) 행 다음 마디의 첫 음에는 옥타브를 표기해야 합니다.`,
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
          errors.push(`${barNum}마디에서 박자 합산이 맞지 않습니다.`);
          barErrorAdded = true;
        }
      }

      // 괄호 성부(11번 규칙) 처리:
      // - '+' 포함 시 해당 괄호 행 전체 옥타브 필수 + 다음 마디 동일 성부 첫 음 옥타브 필수
      // - '+' 없는 경우 '~' 시작이 아니면 첫 실제 음에 옥타브 필수, 이후 단선율 규칙 적용
      // - 앞 마디 괄호 성부가 2개 이상이고 이번 마디가 그보다 적은 상태에서 '~'로 시작하면 오인 방지를 위해 반려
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
            `${pl.loc}에서 이전 마디에 괄호 성부가 ${prevBarLayerCount}개 있어 어느 성부를 붙임줄로 잇는지 알 수 없습니다. 빈 성부 자리에 쉼표 행을 넣어 줄 수를 맞춰 주세요.`
          );
          nextLayerStates[layerZeroIdx] = null;
          continue;
        }

        const layerHasPlusChord = pl.tokens.some((t) => t.kind === 'chord');
        const prevLayerActive = prevState ? prevState.activeEvents : [];
        const prevLayerMidi = (startsWithTie && prevState) ? prevState.prevMidi : null;
        const prevLayerNeedFirstOct = prevState ? Boolean(prevState.requireNextFirstOctave) : false;

        let layerRequireFirstOct = false;
        let layerFirstOctMsg = `${pl.loc}에서 괄호 성부의 첫 음에는 옥타브를 표기해야 합니다.`;
        if (!layerHasPlusChord) {
          if (!startsWithTie) {
            layerRequireFirstOct = true;
          } else if (prevLayerNeedFirstOct) {
            layerRequireFirstOct = true;
            layerFirstOctMsg = `${pl.loc}에서 화음(+) 행 다음 마디의 첫 음에는 옥타브를 표기해야 합니다.`;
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
          errors.push(`${pl.loc}에서 박자 합산이 맞지 않습니다.`);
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
        summary += ` 외 ${extra}개 마디에 추가 오류가 있습니다.`;
      }
      summary += ' 검토해 주십시오.';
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
