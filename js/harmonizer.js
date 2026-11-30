/**
 * 피아고 (Piago) - 멜로디 기반 코드 반주 생성 엔진 (브라우저 실행형)
 * Python harmonizer.py와 동일한 화성학·Viterbi 동적계획법·보이스 리딩 로직을 제공합니다.
 */
(function (root) {
  'use strict';

  function getParser() {
    if (root.PiagoParser) return root.PiagoParser;
    if (typeof require === 'function') return require('./parser.js');
    throw new Error('PiagoParser가 먼저 로드되어야 합니다.');
  }

  const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
  const LETTER_TO_PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

  const ROOT_SPELLING_SHARP = [
    ['C', 0], ['C', 1], ['D', 0], ['D', 1], ['E', 0], ['F', 0],
    ['F', 1], ['G', 0], ['G', 1], ['A', 0], ['A', 1], ['B', 0],
  ];
  const ROOT_SPELLING_FLAT = [
    ['C', 0], ['D', -1], ['D', 0], ['E', -1], ['E', 0], ['F', 0],
    ['G', -1], ['G', 0], ['A', -1], ['A', 0], ['B', -1], ['B', 0],
  ];

  const CHORD_QUALITY_SPECS = {
    maj: [[0, 2, 4], [0, 4, 7], '', 'major'],
    min: [[0, 2, 4], [0, 3, 7], 'm', 'minor'],
    dim: [[0, 2, 4], [0, 3, 6], 'dim', 'diminished'],
    dom7: [[0, 2, 4, 6], [0, 4, 7, 10], '7', 'dominant'],
  };

  function spellRoot(pc, useFlats, pyMod) {
    const idx = pyMod(pc, 12);
    return useFlats ? ROOT_SPELLING_FLAT[idx] : ROOT_SPELLING_SHARP[idx];
  }

  function spellScaleDegree(keyStep, _keyAlter, degreeIdx, targetPc, pyMod) {
    const baseIdx = LETTERS.indexOf(keyStep);
    const step = LETTERS[pyMod(baseIdx + degreeIdx, 7)];
    const natPc = LETTER_TO_PC[step];
    let diff = pyMod(targetPc - natPc, 12);
    if (diff > 6) diff -= 12;
    if (diff < -1 || diff > 1) {
      return spellRoot(targetPc, diff < 0, pyMod);
    }
    return [step, diff];
  }

  function spellChordTones(rootStep, rootAlter, quality, pyMod) {
    const [stepOffsets, intervals] = CHORD_QUALITY_SPECS[quality];
    const rootLetterIdx = LETTERS.indexOf(rootStep);
    const rootPc = pyMod(LETTER_TO_PC[rootStep] + rootAlter, 12);

    const tones = [];
    for (let i = 0; i < stepOffsets.length; i += 1) {
      const sOff = stepOffsets[i];
      const iv = intervals[i];
      let step = LETTERS[pyMod(rootLetterIdx + sOff, 7)];
      const targetPc = pyMod(rootPc + iv, 12);
      const natPc = LETTER_TO_PC[step];
      let diff = pyMod(targetPc - natPc, 12);
      if (diff > 6) diff -= 12;
      if (diff < -1 || diff > 1) {
        [step, diff] = spellRoot(targetPc, rootAlter < 0, pyMod);
      }
      tones.push([step, diff, targetPc]);
    }
    return tones;
  }

  function formatChordSymbol(rootStep, rootAlter, quality) {
    const acc = rootAlter === 1 ? '#' : (rootAlter === -1 ? 'b' : '');
    const suffix = CHORD_QUALITY_SPECS[quality][2];
    return `${rootStep}${acc}${suffix}`;
  }

  function buildChordCatalog(keyInfo, useSecondary, useNondiatonic, pyMod) {
    if (useNondiatonic) useSecondary = true;

    const rootPc = pyMod(parseInt(keyInfo.root_pc, 10), 12);
    const mode = keyInfo.mode;
    const useFlats = Boolean(keyInfo.use_flats);
    const [keyStep, keyAlter] = spellRoot(rootPc, useFlats, pyMod);

    const specs = [];

    if (mode === 'major') {
      specs.push(
        ['I', 'I', 0, 0, 'maj', 'primary', 'T', []],
        ['IV', 'IV', 3, 5, 'maj', 'primary', 'SD', []],
        ['V', 'V', 4, 7, 'maj', 'primary', 'D', []],
      );
      if (useSecondary) {
        specs.push(
          ['V7', 'V7', 4, 7, 'dom7', 'secondary_dom', 'D', ['I', 'vi']],
          ['ii', 'ii', 1, 2, 'min', 'secondary', 'SD', []],
          ['iii', 'iii', 2, 4, 'min', 'secondary', 'T', []],
          ['vi', 'vi', 5, 9, 'min', 'secondary', 'T', []],
        );
      }
      if (useNondiatonic) {
        specs.push(
          ['V7/V', 'V7/V', 1, 2, 'dom7', 'nondiatonic', 'SEC_D', ['V', 'V7']],
          ['V7/ii', 'V7/ii', 5, 9, 'dom7', 'nondiatonic', 'SEC_D', ['ii']],
          ['V7/vi', 'V7/vi', 2, 4, 'dom7', 'nondiatonic', 'SEC_D', ['vi']],
          ['V7/IV', 'V7/IV', 0, 0, 'dom7', 'nondiatonic', 'SEC_D', ['IV']],
          ['V7/iii', 'V7/iii', 6, 11, 'dom7', 'nondiatonic', 'SEC_D', ['iii']],
          ['iv', 'iv', 3, 5, 'min', 'nondiatonic', 'SD', ['I', 'V', 'V7']],
          ['bVI', 'bVI', 5, 8, 'maj', 'nondiatonic', 'SD', ['V', 'V7', 'bVII', 'I']],
          ['bVII', 'bVII', 6, 10, 'maj', 'nondiatonic', 'SD', ['I', 'IV']],
        );
      }
    } else {
      specs.push(
        ['i', 'i', 0, 0, 'min', 'primary', 'T', []],
        ['iv', 'iv', 3, 5, 'min', 'primary', 'SD', []],
        ['V', 'V', 4, 7, 'maj', 'primary', 'D', []],
        ['v', 'v', 4, 7, 'min', 'primary_nat', 'D_NAT', []],
      );
      if (useSecondary) {
        specs.push(
          ['V7', 'V7', 4, 7, 'dom7', 'secondary_dom', 'D', ['i', 'VI']],
          ['III', 'III', 2, 3, 'maj', 'secondary', 'T', []],
          ['VI', 'VI', 5, 8, 'maj', 'secondary', 'T', []],
          ['VII', 'VII', 6, 10, 'maj', 'secondary', 'D_NAT', []],
          ['iio', 'ii°', 1, 2, 'dim', 'secondary', 'SD', []],
        );
      }
      if (useNondiatonic) {
        specs.push(
          ['V7/iv', 'V7/iv', 0, 0, 'dom7', 'nondiatonic', 'SEC_D', ['iv']],
          ['V7/V', 'V7/V', 1, 2, 'dom7', 'nondiatonic', 'SEC_D', ['V', 'V7']],
          ['V7/III', 'V7/III', 6, 10, 'dom7', 'nondiatonic', 'SEC_D', ['III']],
          ['V7/VI', 'V7/VI', 2, 3, 'dom7', 'nondiatonic', 'SEC_D', ['VI']],
          ['IV', 'IV', 3, 5, 'maj', 'nondiatonic', 'SD', ['V', 'V7', 'i', 'VII']],
          ['bII', 'bII', 1, 1, 'maj', 'nondiatonic', 'SD', ['V', 'V7']],
        );
      }
    }

    return specs.map(([cid, roman, degIdx, semiOff, qual, tier, func, targets]) => {
      const cPc = pyMod(rootPc + semiOff, 12);
      const [cStep, cAlter] = spellScaleDegree(keyStep, keyAlter, degIdx, cPc, pyMod);
      const tones = spellChordTones(cStep, cAlter, qual, pyMod);
      const pcs = tones.map((t) => t[2]);
      const symbol = formatChordSymbol(cStep, cAlter, qual);
      return {
        id: cid,
        roman,
        symbol,
        root_step: cStep,
        root_alter: cAlter,
        root_pc: cPc,
        quality: qual,
        xml_kind: CHORD_QUALITY_SPECS[qual][3],
        tones,
        pcs,
        pc_set: new Set(pcs),
        tier,
        func,
        targets: new Set(targets),
      };
    });
  }

  function buildBarSlots(tsInfo, maxChordsPerBar, Frac) {
    const num = parseInt(tsInfo.numerator, 10);
    const den = parseInt(tsInfo.denominator, 10);
    const barBeats = new Frac(num * 4, den);
    const m = Math.max(1, Math.min(4, parseInt(maxChordsPerBar, 10)));

    if (m === 1) return [barBeats];

    if (num === 4 && den === 4) {
      if (m === 2) return [new Frac(2, 1), new Frac(2, 1)];
      if (m === 3) return [new Frac(2, 1), new Frac(1, 1), new Frac(1, 1)];
      return [new Frac(1, 1), new Frac(1, 1), new Frac(1, 1), new Frac(1, 1)];
    }

    if (num === 3 && den === 4) {
      if (m === 2) return [new Frac(2, 1), new Frac(1, 1)];
      return [new Frac(1, 1), new Frac(1, 1), new Frac(1, 1)];
    }

    if (num === 2 && den === 4) {
      if (m === 2) return [new Frac(1, 1), new Frac(1, 1)];
      if (m === 3) return [new Frac(1, 1), new Frac(1, 2), new Frac(1, 2)];
      return [new Frac(1, 2), new Frac(1, 2), new Frac(1, 2), new Frac(1, 2)];
    }

    if (num === 6 && den === 8) {
      if (m === 2) return [new Frac(3, 2), new Frac(3, 2)];
      if (m === 3) return [new Frac(3, 2), new Frac(1, 1), new Frac(1, 2)];
      return [new Frac(1, 1), new Frac(1, 2), new Frac(1, 1), new Frac(1, 2)];
    }

    if (num === 12 && den === 8) {
      if (m === 2) return [new Frac(3, 1), new Frac(3, 1)];
      if (m === 3) return [new Frac(3, 1), new Frac(3, 2), new Frac(3, 2)];
      return [new Frac(3, 2), new Frac(3, 2), new Frac(3, 2), new Frac(3, 2)];
    }

    if (num === 9 && den === 8) {
      if (m === 2) return [new Frac(3, 1), new Frac(3, 2)];
      return [new Frac(3, 2), new Frac(3, 2), new Frac(3, 2)];
    }

    const unit = (den === 8 && num % 3 === 0 && num >= 6) ? new Frac(3, 2) : new Frac(4, den);
    const ratio = barBeats.div(unit);
    const totalUnits = ratio.isInteger() ? ratio.n : 1;
    if (totalUnits <= 1) return [barBeats];

    const parts = Math.min(m, totalUnits);
    const baseU = Math.floor(totalUnits / parts);
    const rem = totalUnits % parts;
    const slots = [];
    for (let idx = 0; idx < parts; idx += 1) {
      const uCnt = baseU + (idx < rem ? 1 : 0);
      slots.push(unit.mul(new Frac(uCnt, 1)));
    }
    return slots;
  }

  function collectSlotMelodyNotes(songData, slotStart, slotEnd, barStart, pyMod) {
    const matched = [];
    const s0 = slotStart.toNumber();
    const s1 = slotEnd.toNumber();
    const b0 = barStart.toNumber();

    for (const ev of songData.events) {
      const e0 = Number(ev.start_beat);
      const e1 = e0 + Number(ev.duration_beats);
      const overlap = Math.min(s1, e1) - Math.max(s0, e0);
      if (overlap <= 1e-6) continue;

      const isOnsetInSlot = e0 >= s0 - 1e-6;
      const relBarPos = Math.max(0.0, e0 - b0);
      let accent;
      if (Math.abs(relBarPos) < 1e-4) {
        accent = 1.80;
      } else if (Math.abs(relBarPos - 2.0) < 1e-4 || Math.abs(relBarPos - 1.5) < 1e-4) {
        accent = 1.35;
      } else if (Math.abs(relBarPos - Math.round(relBarPos)) < 1e-4) {
        accent = 1.05;
      } else {
        accent = 0.72;
      }

      if (!isOnsetInSlot) {
        accent *= 0.85;
      }

      const midi = parseInt(ev.midi, 10);
      matched.push({
        midi,
        pc: pyMod(midi, 12),
        overlap,
        accent,
        is_strong: accent >= 1.3,
      });
    }
    return matched;
  }

  function diatonicPcSet(keyInfo, pyMod) {
    const rootPc = pyMod(parseInt(keyInfo.root_pc, 10), 12);
    const intervals = keyInfo.mode === 'major'
      ? [0, 2, 4, 5, 7, 9, 11]
      : [0, 2, 3, 5, 7, 8, 10];
    return new Set(intervals.map((iv) => pyMod(rootPc + iv, 12)));
  }

  function scoreEmission(chord, slotNotes, keyDiatonicPcs, styleCfg, isFirstSlot, isLastSlot, isPenultimateSlot, useCadence, mode, pyMod) {
    let score = 0.0;

    if (slotNotes.length > 0) {
      let totalW = 0.0;
      const chordPcs = chord.pcs;
      const chordPcSet = chord.pc_set;

      for (const mn of slotNotes) {
        const w = mn.overlap * mn.accent;
        totalW += w;
        const mpc = mn.pc;

        if (chordPcSet.has(mpc)) {
          let toneScore;
          if (mpc === chordPcs[0]) {
            toneScore = 3.2;
          } else if (chordPcs.length > 1 && mpc === chordPcs[1]) {
            toneScore = 3.0;
          } else if (chordPcs.length > 2 && mpc === chordPcs[2]) {
            toneScore = 2.6;
          } else {
            toneScore = 2.3;
          }
          if (!keyDiatonicPcs.has(mpc)) {
            toneScore += 2.8;
          }
          score += w * toneScore;
        } else {
          let minDist = 12;
          for (const cpc of chordPcs) {
            const d = Math.min(pyMod(mpc - cpc, 12), pyMod(cpc - mpc, 12));
            if (d < minDist) minDist = d;
          }
          let penalty;
          if (minDist === 1) {
            penalty = mn.is_strong ? -6.2 : -2.2;
          } else {
            penalty = mn.is_strong ? -3.0 : -0.9;
          }
          score += w * penalty;
        }
      }

      if (totalW > 0) {
        score /= Math.max(1.0, totalW * 0.45);
      }
    }

    score += styleCfg.tier_bias[chord.tier] || 0.0;

    const tonicId = mode === 'major' ? 'I' : 'i';
    if (isFirstSlot) {
      if (chord.id === tonicId) {
        score += 4.5;
      } else if (chord.func === 'T') {
        score += 0.8;
      } else if (chord.func === 'SEC_D') {
        score -= 3.5;
      }
    }

    if (useCadence) {
      if (isLastSlot) {
        if (chord.id === tonicId) {
          score += 9.0;
        } else {
          score -= 5.0;
        }
      } else if (isPenultimateSlot) {
        if (chord.func === 'D') {
          score += 3.2;
          if (chord.id === 'V7') {
            score += styleCfg.v7_cadence_bonus !== undefined ? styleCfg.v7_cadence_bonus : 0.6;
          }
        } else if (chord.func === 'SD') {
          score += 1.0;
        }
      }
    } else if (isLastSlot && chord.func === 'SEC_D') {
      score -= 3.5;
    }

    return score;
  }

  function scoreTransition(prevC, curC, isNewBar, styleCfg, mode, pyMod) {
    const pId = prevC.id;
    const cId = curC.id;

    if (pId === cId) {
      return isNewBar ? styleCfg.same_across_bar : styleCfg.same_within_bar;
    }

    let score = 0.0;
    if (!isNewBar) {
      score += styleCfg.change_within_bar;
    }

    if (prevC.func === 'SEC_D') {
      if (prevC.targets.has(cId)) {
        score += 4.8;
      } else {
        score -= 6.5;
      }
    }

    const pf = prevC.func;
    const cf = curC.func;
    const rootInterval = pyMod(curC.root_pc - prevC.root_pc, 12);

    if (rootInterval === 5) {
      score += 2.2;
    } else if (rootInterval === 7) {
      score += 1.0;
    } else if (rootInterval === 2 || rootInterval === 10) {
      score += 1.4;
    } else if (rootInterval === 3 || rootInterval === 4 || rootInterval === 8 || rootInterval === 9) {
      score += 1.1;
    }

    if (pf === 'D' && cf === 'T') {
      score += (cId === 'I' || cId === 'i') ? 2.6 : 1.5;
    } else if (pf === 'SD' && cf === 'D') {
      score += 2.2;
    } else if (pf === 'T' && cf === 'SD') {
      score += 1.6;
    } else if (pf === 'T' && cf === 'D') {
      score += 1.2;
    } else if (pf === 'SD' && cf === 'T') {
      score += 1.3;
    } else if (pf === 'D' && cf === 'SD') {
      score -= 3.2;
    } else if (pf === 'D_NAT' && cf === 'T') {
      score += 1.6;
    } else if (pf === 'D_NAT' && cf === 'D') {
      score += 1.1;
    } else if (pf === 'D' && cf === 'D_NAT') {
      score -= 2.0;
    }

    if (pId === 'V7' && !['I', 'i', 'vi', 'VI'].includes(cId)) {
      score -= 3.0;
    }

    if ((pId === 'V7' && cId === 'V') || (pId === 'V' && cId === 'V7' && isNewBar)) {
      score -= 1.8;
    }

    if (mode === 'minor') {
      if ((pId === 'VI' && ['VII', 'iv', 'V', 'V7'].includes(cId)) || (pId === 'VII' && ['III', 'i'].includes(cId))) {
        score += 1.2;
      }
    }

    return score;
  }

  function viterbiHarmonize(slotsMeta, catalog, keyDiatonicPcs, styleCfg, useCadence, mode, prevPaths, pyMod) {
    const nSlots = slotsMeta.length;
    const nChords = catalog.length;
    const dp = Array.from({ length: nSlots }, () => new Array(nChords).fill(-1e18));
    const back = Array.from({ length: nSlots }, () => new Array(nChords).fill(-1));

    for (let t = 0; t < nSlots; t += 1) {
      const sm = slotsMeta[t];
      const isFirst = t === 0;
      const isLast = t === nSlots - 1;
      const isPenult = t === nSlots - 2;
      const isNewBar = t > 0 && sm.bar_number !== slotsMeta[t - 1].bar_number;

      for (let j = 0; j < nChords; j += 1) {
        const chord = catalog[j];
        const em = scoreEmission(
          chord,
          sm.notes,
          keyDiatonicPcs,
          styleCfg,
          isFirst,
          isLast,
          isPenult,
          useCadence,
          mode,
          pyMod
        );

        let divPen = 0.0;
        if (prevPaths.length > 0 && !(useCadence && isLast)) {
          let matches = 0;
          for (const pPath of prevPaths) {
            if (pPath[t] === chord.id) matches += 1;
          }
          divPen = -(styleCfg.diversity_penalty || 0.0) * matches;
        }

        if (t === 0) {
          dp[0][j] = em + divPen;
        } else {
          let bestVal = -1e18;
          let bestPrev = 0;
          for (let i = 0; i < nChords; i += 1) {
            const tr = scoreTransition(catalog[i], chord, isNewBar, styleCfg, mode, pyMod);
            const val = dp[t - 1][i] + tr + em + divPen;
            if (val > bestVal) {
              bestVal = val;
              bestPrev = i;
            }
          }
          dp[t][j] = bestVal;
          back[t][j] = bestPrev;
        }
      }
    }

    let lastBest = 0;
    for (let j = 1; j < nChords; j += 1) {
      if (dp[nSlots - 1][j] > dp[nSlots - 1][lastBest]) {
        lastBest = j;
      }
    }

    const indices = new Array(nSlots).fill(0);
    indices[nSlots - 1] = lastBest;
    for (let t = nSlots - 1; t > 0; t -= 1) {
      indices[t - 1] = back[t][indices[t]];
    }

    return indices.map((idx) => catalog[idx]);
  }

  function voiceLeftHandChords(mergedChords, MUSICXML_DIVISIONS) {
    const voiced = [];
    let prevMidis = null;

    for (const seg of mergedChords) {
      const chord = seg.chord;
      const tones = chord.tones;
      const melodyMin = seg.melody_min_midi;

      let upperLimit = 60;
      if (melodyMin !== null) {
        upperLimit = Math.max(52, Math.min(62, melodyMin - 2));
      }
      const lowerLimit = 40;

      const candidates = [];
      const nT = tones.length;
      for (let inv = 0; inv < nT; inv += 1) {
        const rotated = [...tones.slice(inv), ...tones.slice(0, inv)];
        for (const baseOct of [2, 3, 4]) {
          const notes = [];
          let prevM = -1;
          for (const [step, alter] of rotated) {
            let m = (baseOct + 1) * 12 + LETTER_TO_PC[step] + alter;
            while (m <= prevM) m += 12;
            const octVal = Math.floor((m - LETTER_TO_PC[step] - alter) / 12) - 1;
            notes.push({ midi: m, step, alter, octave: octVal });
            prevM = m;
          }
          if (notes.length === 0) continue;
          if (notes[0].midi < lowerLimit || notes[notes.length - 1].midi > upperLimit) continue;
          candidates.push([inv, notes]);
        }
      }

      if (candidates.length === 0) {
        for (let inv = 0; inv < nT; inv += 1) {
          const rotated = [...tones.slice(inv), ...tones.slice(0, inv)];
          for (const baseOct of [2, 3]) {
            const notes = [];
            let prevM = -1;
            for (const [step, alter] of rotated) {
              let m = (baseOct + 1) * 12 + LETTER_TO_PC[step] + alter;
              while (m <= prevM) m += 12;
              const octVal = Math.floor((m - LETTER_TO_PC[step] - alter) / 12) - 1;
              notes.push({ midi: m, step, alter, octave: octVal });
              prevM = m;
            }
            if (notes[0].midi >= 36 && notes[notes.length - 1].midi <= 64) {
              candidates.push([inv, notes]);
            }
          }
        }
      }

      const targetCenter = Math.min(53.0, upperLimit - 5.0);
      let bestNotes = null;
      let bestCost = 1e18;

      for (const [inv, notes] of candidates) {
        const midis = notes.map((x) => x.midi);
        const center = midis.reduce((a, b) => a + b, 0) / midis.length;
        let cost = Math.abs(center - targetCenter) * 0.7;

        if (prevMidis === null) {
          cost += inv * 1.2;
        } else {
          let move = 0.0;
          for (const m of midis) {
            let minD = 999;
            for (const pm of prevMidis) {
              const d = Math.abs(m - pm);
              if (d < minD) minD = d;
            }
            move += minD;
          }
          cost += move * 1.35;
          cost += Math.abs(midis[midis.length - 1] - prevMidis[prevMidis.length - 1]) * 0.45;
          cost += Math.abs(midis[0] - prevMidis[0]) * 0.35;
        }

        if (cost < bestCost) {
          bestCost = cost;
          bestNotes = notes;
        }
      }

      if (bestNotes === null) {
        bestNotes = [];
        let prevM = -1;
        for (const [step, alter] of tones) {
          let m = 4 * 12 + LETTER_TO_PC[step] + alter;
          while (m <= prevM) m += 12;
          const octVal = Math.floor((m - LETTER_TO_PC[step] - alter) / 12) - 1;
          bestNotes.push({ midi: m, step, alter, octave: octVal });
          prevM = m;
        }
      }

      prevMidis = bestNotes.map((x) => x.midi);
      voiced.push({
        bar_number: seg.bar_number,
        start_beat: seg.start_beat.toNumber(),
        duration_beats: seg.duration_beats.toNumber(),
        duration_divs: Math.round(seg.duration_beats.toNumber() * MUSICXML_DIVISIONS),
        symbol: chord.symbol,
        roman: chord.roman,
        root_step: chord.root_step,
        root_alter: chord.root_alter,
        xml_kind: chord.xml_kind,
        notes: bestNotes,
      });
    }

    return voiced;
  }

  function mergeBarChords(slotsMeta, chosenChords) {
    const merged = [];
    for (let idx = 0; idx < slotsMeta.length; idx += 1) {
      const sm = slotsMeta[idx];
      const chord = chosenChords[idx];
      const minM = sm.notes.length > 0
        ? sm.notes.reduce((m, n) => Math.min(m, n.midi), 999)
        : null;

      const last = merged[merged.length - 1];
      if (last && last.bar_number === sm.bar_number && last.chord.id === chord.id) {
        last.duration_beats = last.duration_beats.add(sm.duration_beats);
        if (minM !== null) {
          last.melody_min_midi = last.melody_min_midi === null ? minM : Math.min(last.melody_min_midi, minM);
        }
      } else {
        merged.push({
          bar_number: sm.bar_number,
          start_beat: sm.start_beat,
          duration_beats: sm.duration_beats,
          chord,
          melody_min_midi: minM,
        });
      }
    }
    return merged;
  }

  function buildBarSummaryLines(voicedChords, totalBars) {
    const byBar = {};
    for (let b = 1; b <= totalBars; b += 1) {
      byBar[b] = [];
    }
    for (const ch of voicedChords) {
      if (byBar[ch.bar_number]) {
        byBar[ch.bar_number].push(ch.symbol);
      }
    }

    const lines = [];
    for (let b = 1; b <= totalBars; b += 1) {
      const syms = byBar[b];
      const chordStr = syms.length > 0 ? syms.join(' → ') : '-';
      lines.push(`${b}마디: ${chordStr}`);
    }
    return lines.join('\n');
  }

  function roundTo(val, digits) {
    const factor = Math.pow(10, digits);
    return Math.round(val * factor) / factor;
  }

  function generateHarmonyOptions(songData, {
    use_secondary = false,
    use_nondiatonic = false,
    max_chords_per_bar = 2,
    use_cadence = true,
  } = {}) {
    const { MUSICXML_DIVISIONS, Frac, pyMod } = getParser();

    let useSecondary = Boolean(use_secondary);
    const useNondiatonic = Boolean(use_nondiatonic);
    if (useNondiatonic) useSecondary = true;

    const maxChords = Math.max(1, Math.min(4, parseInt(max_chords_per_bar, 10) || 2));
    const useCadence = Boolean(use_cadence);

    const keyInfo = songData.key;
    const tsInfo = songData.time_signature;
    const mode = keyInfo.mode;
    const keyDiatonicPcs = diatonicPcSet(keyInfo, pyMod);

    const catalog = buildChordCatalog(keyInfo, useSecondary, useNondiatonic, pyMod);
    const barSlotLens = buildBarSlots(tsInfo, maxChords, Frac);

    const slotsMeta = [];
    for (const bar of songData.bars) {
      const barNum = parseInt(bar.bar_number, 10);
      const barStart = Frac.fromNumber(Number(bar.start_beat), 64);
      let cursor = barStart;
      for (const slen of barSlotLens) {
        const sEnd = cursor.add(slen);
        const notesInSlot = collectSlotMelodyNotes(songData, cursor, sEnd, barStart, pyMod);
        slotsMeta.push({
          bar_number: barNum,
          start_beat: cursor,
          duration_beats: slen,
          notes: notesInSlot,
        });
        cursor = sEnd;
      }
    }

    const profiles = [
      {
        id: 1,
        name: '1번 스타일',
        description: '',
        tier_bias: {
          primary: 1.25,
          primary_nat: 0.45,
          secondary: 0.15,
          secondary_dom: 0.25,
          nondiatonic: -1.80,
        },
        same_within_bar: 2.40,
        same_across_bar: -0.9,
        change_within_bar: -2.40,
        v7_cadence_bonus: 0.5,
        diversity_penalty: 0.0,
      },
      {
        id: 2,
        name: '2번 스타일',
        description: '',
        tier_bias: {
          primary: 0.35,
          primary_nat: 0.55,
          secondary: 1.35,
          secondary_dom: 0.55,
          nondiatonic: -0.35,
        },
        same_within_bar: 1.80,
        same_across_bar: -1.35,
        change_within_bar: -1.65,
        v7_cadence_bonus: 0.9,
        diversity_penalty: 1.60,
      },
      {
        id: 3,
        name: '3번 스타일',
        description: '',
        tier_bias: {
          primary: 0.05,
          primary_nat: 0.35,
          secondary: 0.85,
          secondary_dom: 0.95,
          nondiatonic: 0.85,
        },
        same_within_bar: 1.00,
        same_across_bar: -1.75,
        change_within_bar: -0.95,
        v7_cadence_bonus: 1.2,
        diversity_penalty: 1.65,
      },
    ];

    const options = [];
    const prevPaths = [];
    const secondsPerBeat = 60.0 / Number(songData.tempo.bpm);

    for (const prof of profiles) {
      const chosen = viterbiHarmonize(
        slotsMeta,
        catalog,
        keyDiatonicPcs,
        prof,
        useCadence,
        mode,
        prevPaths,
        pyMod
      );
      prevPaths.push(chosen.map((c) => c.id));

      const merged = mergeBarChords(slotsMeta, chosen);
      const voiced = voiceLeftHandChords(merged, MUSICXML_DIVISIONS);

      for (const ch of voiced) {
        ch.start_sec = roundTo(ch.start_beat * secondsPerBeat, 5);
        ch.duration_sec = roundTo(ch.duration_beats * secondsPerBeat, 5);
      }

      const summaryText = buildBarSummaryLines(voiced, parseInt(songData.total_bars, 10));

      options.push({
        option_id: prof.id,
        name: prof.name,
        description: prof.description,
        summary_text: summaryText,
        chords: voiced,
      });
    }

    return {
      settings: {
        use_secondary: useSecondary,
        use_nondiatonic: useNondiatonic,
        max_chords_per_bar: maxChords,
        use_cadence: useCadence,
      },
      options,
    };
  }

  const exported = {
    generateHarmonyOptions,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
  root.PiagoHarmonizer = exported;
})(typeof globalThis !== 'undefined' ? globalThis : window);
