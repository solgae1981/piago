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

  function buildMeterProfile(tsInfo, Frac) {
    const num = parseInt(tsInfo.numerator, 10);
    const den = parseInt(tsInfo.denominator, 10);
    const barBeats = new Frac(num * 4, den);
    const isCompoundTriple = den === 8 && num % 3 === 0 && num >= 6;

    const primaryStrongPositions = [new Frac(0, 1)];
    const secondaryStrongPositions = [];

    if (num === 4 && den === 4) {
      secondaryStrongPositions.push(new Frac(2, 1));
    } else if (num === 3 && den === 4) {
      // 3/4박자는 첫째 박만 강박, 둘째·셋째 박은 약박
    } else if (num === 6 && den === 8) {
      // 6/8박자는 첫째(0)와 넷째 8분음표(3/2) 위치가 강박 뼈대
      secondaryStrongPositions.push(new Frac(3, 2));
    } else if (num === 2 && den === 4) {
      // 2/4박자는 첫째 박만 강박
    } else if (isCompoundTriple) {
      const step = new Frac(3, 2);
      let pos = step;
      while (pos.lt(barBeats)) {
        secondaryStrongPositions.push(pos);
        pos = pos.add(step);
      }
    } else if (num >= 4 && num % 2 === 0) {
      secondaryStrongPositions.push(barBeats.div(new Frac(2, 1)));
    }

    const beatUnit = isCompoundTriple ? new Frac(1, 2) : new Frac(4, den);
    let longNoteThreshold;
    if (den === 4) {
      longNoteThreshold = new Frac(2, 1);
    } else if (isCompoundTriple) {
      longNoteThreshold = new Frac(3, 2);
    } else {
      const twoUnits = new Frac(8, den);
      const halfBar = barBeats.div(new Frac(2, 1));
      longNoteThreshold = twoUnits.gt(halfBar) ? halfBar : twoUnits;
    }

    return {
      numerator: num,
      denominator: den,
      barBeats,
      isCompoundTriple,
      isTripleSimple: num === 3 && den === 4,
      primaryStrongPositions,
      secondaryStrongPositions,
      beatUnit,
      longNoteThreshold,
      shortNoteThreshold: new Frac(1, 2),
    };
  }

  function classifyBarPosition(relPosFrac, meterProfile) {
    for (const p of meterProfile.primaryStrongPositions) {
      if (relPosFrac.eq(p)) return 'primary_strong';
    }
    for (const p of meterProfile.secondaryStrongPositions) {
      if (relPosFrac.eq(p)) return 'secondary_strong';
    }
    if (relPosFrac.div(meterProfile.beatUnit).isInteger()) {
      return 'weak_beat';
    }
    return 'off_beat';
  }

  function buildBarSlotsForDuration(tsInfo, barDurFrac, maxChordsPerBar, meterProfile, Frac) {
    const fullSlots = buildBarSlots(tsInfo, maxChordsPerBar, Frac);
    if (barDurFrac.eq(meterProfile.barBeats)) {
      return fullSlots;
    }
    const clipped = [];
    let acc = new Frac(0, 1);
    for (const slen of fullSlots) {
      const rem = barDurFrac.sub(acc);
      if (rem.n <= 0) break;
      const take = slen.gt(rem) ? rem : slen;
      clipped.push(take);
      acc = acc.add(take);
    }
    if (clipped.length === 0) {
      return [barDurFrac];
    }
    return clipped;
  }

  function buildBarTimeline(songData, meterProfile, Frac) {
    const barsMeta = [];
    const strongBeats = [];
    const totalBars = (songData.bars || []).length;

    for (const bar of songData.bars || []) {
      const barNum = parseInt(bar.bar_number, 10);
      const startFrac = Frac.fromNumber(Number(bar.start_beat), 192);
      const durFrac = Frac.fromNumber(Number(bar.duration_beats), 192);
      const endFrac = startFrac.add(durFrac);
      const isPickup = Boolean(bar.is_pickup)
        || (barNum === 1 && totalBars >= 2 && durFrac.n > 0 && durFrac.lt(meterProfile.barBeats));

      barsMeta.push({
        bar_number: barNum,
        startFrac,
        durFrac,
        endFrac,
        isPickup,
      });

      if (!isPickup) {
        for (const p of meterProfile.primaryStrongPositions) {
          if (p.lt(durFrac)) {
            strongBeats.push({
              pos: startFrac.add(p),
              tier: 'primary_strong',
              bar_number: barNum,
            });
          }
        }
        for (const p of meterProfile.secondaryStrongPositions) {
          if (p.lt(durFrac)) {
            strongBeats.push({
              pos: startFrac.add(p),
              tier: 'secondary_strong',
              bar_number: barNum,
            });
          }
        }
      }
    }

    strongBeats.sort((a, b) => a.pos.toNumber() - b.pos.toNumber());
    return { barsMeta, strongBeats };
  }

  function analyzeMelodyEvents(songData, barsMeta, strongBeats, meterProfile, Frac, pyMod) {
    const analyzed = [];
    const rawEvents = songData.events || [];

    for (let idx = 0; idx < rawEvents.length; idx += 1) {
      const ev = rawEvents[idx];
      const startFrac = Frac.fromNumber(Number(ev.start_beat), 192);
      const durFrac = Frac.fromNumber(Number(ev.duration_beats), 192);
      const endFrac = startFrac.add(durFrac);
      const midi = parseInt(ev.midi, 10);
      const pc = pyMod(midi, 12);
      const layerIndex = parseInt(ev.layer_index || 0, 10);

      let ownerBar = null;
      for (const bm of barsMeta) {
        if (startFrac.gte(bm.startFrac) && startFrac.lt(bm.endFrac)) {
          ownerBar = bm;
          break;
        }
      }

      let onsetTier = 'off_beat';
      if (ownerBar) {
        let relPos = startFrac.sub(ownerBar.startFrac);
        if (ownerBar.isPickup) {
          const virtualOffset = meterProfile.barBeats.sub(ownerBar.durFrac);
          relPos = virtualOffset.add(relPos);
          const rawTier = classifyBarPosition(relPos, meterProfile);
          onsetTier = (rawTier === 'primary_strong' || rawTier === 'secondary_strong')
            ? 'weak_beat'
            : rawTier;
        } else {
          onsetTier = classifyBarPosition(relPos, meterProfile);
        }
      }

      const startsOnStrong = onsetTier === 'primary_strong' || onsetTier === 'secondary_strong';
      const crossedStrongBeats = [];
      for (const sb of strongBeats) {
        if (startFrac.lt(sb.pos) && sb.pos.lt(endFrac)) {
          crossedStrongBeats.push(sb);
        }
      }

      const isSyncopated = !startsOnStrong && crossedStrongBeats.length > 0;
      const isLong = durFrac.gte(meterProfile.longNoteThreshold);
      const isShort = durFrac.lte(meterProfile.shortNoteThreshold);

      analyzed.push({
        idx,
        midi,
        pc,
        startFrac,
        durFrac,
        endFrac,
        onsetTier,
        startsOnStrong,
        crossedStrongBeats,
        isSyncopated,
        isLong,
        isShort,
        layerIndex,
        isPassingOrNeighbor: false,
      });
    }

    const maxGap = new Frac(1, 4);
    const zeroFrac = new Frac(0, 1);
    for (let i = 0; i < analyzed.length; i += 1) {
      const cur = analyzed[i];
      if (!cur.isShort || cur.startsOnStrong || cur.isSyncopated) {
        continue;
      }
      // 같은 성부에서 동시 발음되는 화음(+) 구성음이면 경과음 판별 제외
      const isSimultaneousChordTone = analyzed.some(
        (other, j) => j !== i && other.layerIndex === cur.layerIndex && other.startFrac.eq(cur.startFrac)
      );
      if (isSimultaneousChordTone) {
        continue;
      }
      let prev = null;
      for (let j = i - 1; j >= 0; j -= 1) {
        const cand = analyzed[j];
        if (cand.layerIndex !== cur.layerIndex) continue;
        if (cand.endFrac.lte(cur.startFrac)) {
          prev = cand;
          break;
        }
      }
      let next = null;
      for (let j = i + 1; j < analyzed.length; j += 1) {
        const cand = analyzed[j];
        if (cand.layerIndex !== cur.layerIndex) continue;
        if (cand.startFrac.gte(cur.endFrac)) {
          next = cand;
          break;
        }
      }
      const prevGap = prev !== null ? cur.startFrac.sub(prev.endFrac) : null;
      const nextGap = next !== null ? next.startFrac.sub(cur.endFrac) : null;
      const prevConnected = prevGap !== null && prevGap.gte(zeroFrac) && prevGap.lte(maxGap);
      const nextConnected = nextGap !== null && nextGap.gte(zeroFrac) && nextGap.lte(maxGap);

      if (prevConnected && nextConnected) {
        const dPrev = cur.midi - prev.midi;
        const dNext = next.midi - cur.midi;
        const isPassing = ((dPrev > 0 && dNext > 0) || (dPrev < 0 && dNext < 0))
          && Math.abs(dPrev) <= 2 && Math.abs(dNext) <= 2;
        const isNeighbor = prev.midi === next.midi && Math.abs(dPrev) >= 1 && Math.abs(dPrev) <= 2;
        if (isPassing || isNeighbor) {
          cur.isPassingOrNeighbor = true;
          continue;
        }
      }

      if (
        cur.onsetTier === 'off_beat'
        && nextConnected
        && next.startsOnStrong
        && Math.abs(next.midi - cur.midi) >= 1
        && Math.abs(next.midi - cur.midi) <= 2
      ) {
        cur.isPassingOrNeighbor = true;
      }
    }

    return analyzed;
  }

  function collectSlotMelodyNotes(analyzedEvents, slotStart, slotEnd, slotStrongBeats, Frac) {
    const overlapping = [];
    for (const ev of analyzedEvents) {
      const ovStart = ev.startFrac.gt(slotStart) ? ev.startFrac : slotStart;
      const ovEnd = ev.endFrac.lt(slotEnd) ? ev.endFrac : slotEnd;
      const ovFrac = ovEnd.sub(ovStart);
      if (ovFrac.n <= 0) continue;
      overlapping.push({ ev, ovFrac });
    }

    const halfBeat = new Frac(1, 2);
    const hasMultipleNotes = overlapping.length > 1;
    const matched = [];

    for (const { ev, ovFrac } of overlapping) {
      let coveredStrong = null;
      for (const sb of slotStrongBeats) {
        if (ev.startFrac.lte(sb.pos) && sb.pos.lt(ev.endFrac)) {
          if (coveredStrong === null || sb.tier === 'primary_strong') {
            coveredStrong = sb;
          }
        }
      }

      let role;
      let accent;
      let isStrong = false;
      let effectiveOverlap = ovFrac.toNumber();

      if (coveredStrong !== null) {
        const startsExactlyAtStrong = ev.startFrac.eq(coveredStrong.pos);
        if (coveredStrong.tier === 'primary_strong') {
          if (startsExactlyAtStrong) {
            role = 'primary_strong';
            accent = 2.25;
          } else if (ev.isSyncopated) {
            role = 'sync_primary';
            accent = 2.10;
            effectiveOverlap = Math.max(effectiveOverlap, 0.75);
          } else {
            role = 'sustained_primary';
            accent = 1.90;
          }
        } else {
          if (startsExactlyAtStrong) {
            role = 'secondary_strong';
            accent = 1.65;
          } else if (ev.isSyncopated) {
            role = 'sync_secondary';
            accent = 1.55;
            effectiveOverlap = Math.max(effectiveOverlap, 0.75);
          } else {
            role = 'sustained_secondary';
            accent = 1.45;
          }
        }
        isStrong = true;
        if (ev.isLong) {
          accent *= 1.12;
        }
      } else {
        const leadsNextStrong = ev.isSyncopated
          && ev.startFrac.lt(slotEnd)
          && slotEnd.lt(ev.endFrac)
          && ev.crossedStrongBeats.some((sb) => sb.pos.eq(slotEnd));
        const leadDur = slotEnd.sub(ev.startFrac);

        if (leadsNextStrong && hasMultipleNotes && leadDur.lte(halfBeat)) {
          role = 'sync_anticipation_lead';
          accent = 0.35;
          isStrong = false;
        } else if (ev.isLong) {
          role = 'long_note';
          accent = 1.55;
          isStrong = true;
        } else if (ev.isPassingOrNeighbor) {
          role = 'passing_neighbor';
          accent = 0.40;
          isStrong = false;
        } else if (ev.onsetTier === 'weak_beat') {
          role = ev.isShort ? 'short_weak' : 'weak_beat';
          accent = ev.isShort ? 0.78 : 1.00;
          isStrong = false;
        } else {
          role = ev.isShort ? 'short_offbeat' : 'off_beat';
          accent = ev.isShort ? 0.50 : 0.68;
          isStrong = false;
        }
      }

      matched.push({
        midi: ev.midi,
        pc: ev.pc,
        overlap: effectiveOverlap,
        accent,
        role,
        is_strong: isStrong,
        is_long: ev.isLong,
        is_syncopated: ev.isSyncopated,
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

  const NON_CHORD_PENALTIES = {
    primary_strong: [-8.0, -4.2],
    sync_primary: [-7.5, -3.8],
    sustained_primary: [-7.2, -3.6],
    secondary_strong: [-6.4, -3.2],
    sync_secondary: [-6.0, -2.9],
    sustained_secondary: [-5.6, -2.7],
    long_note: [-6.0, -2.8],
    weak_beat: [-2.4, -1.1],
    short_weak: [-1.7, -0.85],
    off_beat: [-1.8, -0.95],
    short_offbeat: [-1.5, -0.90],
    passing_neighbor: [-0.55, -0.20],
    sync_anticipation_lead: [-0.60, -0.25],
  };

  function scoreEmission(
    chord,
    slotNotes,
    keyDiatonicPcs,
    styleCfg,
    isFirstSlot,
    isLastSlot,
    isPenultimateSlot,
    useCadence,
    mode,
    pyMod,
    slotCtx
  ) {
    let score = 0.0;
    const ctx = slotCtx || {};
    const isPhraseEnd = Boolean(ctx.is_phrase_end);
    const isPhrasePenult = Boolean(ctx.is_phrase_penult);
    const cadenceWeight = styleCfg.cadence_weight !== undefined ? styleCfg.cadence_weight : 1.0;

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
            toneScore = 3.1;
          } else if (chordPcs.length > 2 && mpc === chordPcs[2]) {
            toneScore = 2.95;
          } else {
            toneScore = 2.65;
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
          const penPair = NON_CHORD_PENALTIES[mn.role] || (mn.is_strong ? [-6.2, -3.0] : [-2.0, -0.8]);
          const penalty = minDist === 1 ? penPair[0] : penPair[1];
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
        score -= 4.5;
      } else if (chord.tier === 'nondiatonic') {
        score -= 3.5;
      }
    }

    // 1) 곡 종지 문법 강화 (정격·변격 종지 및 단조 이끔음 딸림화음 V/V7 우선)
    if (useCadence) {
      if (isLastSlot) {
        if (chord.id === tonicId) {
          score += 9.5;
        } else {
          score -= 5.5;
        }
        if (chord.func === 'SEC_D') {
          score -= 4.5;
        } else if (chord.tier === 'nondiatonic') {
          score -= 3.5;
        }
      } else if (isPenultimateSlot) {
        if (chord.func === 'D') {
          score += 3.8 * cadenceWeight;
          if (chord.id === 'V7') {
            score += styleCfg.v7_cadence_bonus !== undefined ? styleCfg.v7_cadence_bonus : 0.6;
          }
          if (mode === 'minor') {
            score += 1.2 * cadenceWeight;
          }
        } else if (chord.func === 'D_NAT' && mode === 'minor') {
          score -= 2.8 * cadenceWeight;
        } else if (chord.func === 'SD') {
          score += (chord.id === 'IV' || chord.id === 'iv') ? 0.9 : 0.3;
        } else if (chord.func === 'SEC_D') {
          score -= 3.5;
        }
      }
    } else if (isLastSlot) {
      if (chord.func === 'SEC_D') {
        score -= 4.5;
      } else if (chord.tier === 'nondiatonic') {
        score -= 3.0;
      }
    }

    // 2) 곡 중간 악구 끝 종지 문법 (반종지 V/V7 또는 정격종지 I/i 우선, 미해결 논다이아토닉 억제)
    if (!isLastSlot && isPhraseEnd) {
      if (chord.id === tonicId) {
        score += 1.8 * cadenceWeight;
      } else if (chord.func === 'D') {
        score += 1.6 * cadenceWeight;
        if (mode === 'minor') {
          score += 0.9 * cadenceWeight;
        }
      } else if (chord.func === 'D_NAT' && mode === 'minor') {
        score -= 1.6 * cadenceWeight;
      } else if (chord.func === 'SEC_D') {
        score -= 4.8;
      } else if (chord.tier === 'nondiatonic') {
        score -= 4.2;
      }
    } else if (!isPenultimateSlot && isPhrasePenult) {
      if (chord.func === 'D') {
        score += 0.8 * cadenceWeight;
        if (mode === 'minor') {
          score += 0.5 * cadenceWeight;
        }
      } else if (chord.func === 'SD') {
        score += 0.5 * cadenceWeight;
      } else if (chord.func === 'D_NAT' && mode === 'minor') {
        score -= 0.9 * cadenceWeight;
      }
    }

    return score;
  }

  function scoreTransition(prevC, curC, isNewBar, styleCfg, mode, meterProfile, pyMod, transCtx) {
    const pId = prevC.id;
    const cId = curC.id;
    const ctx = transCtx || {};
    const isLastSlot = Boolean(ctx.is_last);
    const isPenultimateSlot = Boolean(ctx.is_penult);
    const isPhraseEnd = Boolean(ctx.is_phrase_end);
    const useCadence = Boolean(ctx.use_cadence);
    const curSlot = ctx.cur_slot || null;
    const cadenceWeight = styleCfg.cadence_weight !== undefined ? styleCfg.cadence_weight : 1.0;
    const retroWeight = styleCfg.retrogression_weight !== undefined ? styleCfg.retrogression_weight : 1.0;
    const subBonus = styleCfg.substitute_bonus !== undefined ? styleCfg.substitute_bonus : 0.0;
    const secDomResolve = styleCfg.sec_dom_resolve_bonus !== undefined ? styleCfg.sec_dom_resolve_bonus : 3.2;
    const borrowedResolve = styleCfg.borrowed_resolve_bonus !== undefined ? styleCfg.borrowed_resolve_bonus : 1.6;

    if (pId === cId) {
      if (isNewBar) {
        let stayAcross = styleCfg.same_across_bar;
        if (prevC.func === 'SEC_D') {
          stayAcross -= 2.0;
        } else if (prevC.tier === 'nondiatonic') {
          stayAcross -= 1.2;
        }
        return stayAcross;
      }
      let stayWithin = styleCfg.same_within_bar;
      if (curSlot) {
        if (curSlot.is_rest_slot) {
          stayWithin += 1.8;
        } else if (curSlot.is_sustained_from_prev) {
          stayWithin += 1.6;
        } else if (curSlot.is_weak_only) {
          stayWithin += 1.2;
        }
      }
      return stayWithin;
    }

    let score = 0.0;
    if (!isNewBar) {
      score += styleCfg.change_within_bar;
      if (meterProfile && meterProfile.isTripleSimple) {
        score -= 0.45;
      }
      // 한 마디 내 코드 전환 절제: 지속음·쉼표·약박 짧은 음 슬롯에서는 불필요한 전환 억제
      if (curSlot) {
        if (curSlot.is_rest_slot) {
          score -= 2.2;
        } else if (curSlot.is_sustained_from_prev) {
          score -= 2.2;
        } else if (curSlot.is_weak_only) {
          const cadentialSlot = useCadence && (isLastSlot || isPenultimateSlot);
          score -= cadentialSlot ? 0.65 : 1.35;
        }
      }
    }

    let progScore = 0.0;

    // 3) 세컨더리 도미넌트 및 차용화음(논다이아토닉) 해결 규칙
    if (prevC.func === 'SEC_D') {
      if (prevC.targets.has(cId)) {
        progScore += secDomResolve;
      } else {
        progScore -= 8.5;
      }
    } else if (prevC.tier === 'nondiatonic') {
      if (prevC.targets.has(cId)) {
        progScore += borrowedResolve;
      } else {
        progScore -= 5.5;
      }
    }

    // 논다이아토닉 연속 남발 억제 (bVI -> bVII 등 합법 목표 연쇄 제외)
    if (prevC.tier === 'nondiatonic' && curC.tier === 'nondiatonic' && !prevC.targets.has(cId)) {
      progScore -= 3.5;
    }

    const pf = prevC.func;
    const cf = curC.func;
    const rootInterval = pyMod(curC.root_pc - prevC.root_pc, 12);

    if (rootInterval === 5) {
      progScore += 2.2;
    } else if (rootInterval === 7) {
      progScore += 0.9;
    } else if (rootInterval === 2 || rootInterval === 10) {
      progScore += 1.2;
    } else if (rootInterval === 3 || rootInterval === 4 || rootInterval === 8 || rootInterval === 9) {
      progScore += 1.0;
    }

    // 2) 기능화성 진행 및 역진행 제한
    if (pf === 'D' && cf === 'T') {
      progScore += (cId === 'I' || cId === 'i') ? 3.0 : 1.5;
    } else if (pf === 'SD' && cf === 'D') {
      progScore += 2.6;
    } else if (pf === 'T' && cf === 'SD') {
      progScore += 1.8;
    } else if (pf === 'T' && cf === 'D') {
      progScore += 1.2;
    } else if (pf === 'SD' && cf === 'T') {
      progScore += (pId === 'IV' || pId === 'iv') ? 1.4 : 0.4;
    } else if (pf === 'D' && cf === 'SD') {
      progScore -= 4.8 * retroWeight;
    } else if (pf === 'D_NAT' && cf === 'T') {
      progScore += 1.2;
    } else if (pf === 'D_NAT' && cf === 'D') {
      progScore += 1.2;
    } else if (pf === 'D' && cf === 'D_NAT') {
      progScore -= 3.0 * retroWeight;
    } else if (pf === 'D' && cf === 'SEC_D') {
      progScore -= 2.4 * retroWeight;
    }

    if (pId === 'V7' && !['I', 'i', 'vi', 'VI'].includes(cId)) {
      progScore -= 3.8 * retroWeight;
    }

    if ((pId === 'V7' && cId === 'V') || (pId === 'V' && cId === 'V7' && isNewBar)) {
      progScore -= 2.0;
    }

    // 클래식 화성학 세부 역진행 패널티 및 정석/대리 진행 가점
    if (mode === 'major') {
      if (
        (pId === 'V' && cId === 'iii')
        || (pId === 'ii' && (cId === 'IV' || cId === 'iii'))
        || (pId === 'iii' && cId === 'ii')
        || (pId === 'IV' && cId === 'iii')
        || (pId === 'ii' && cId === 'I')
      ) {
        progScore -= 2.2 * retroWeight;
      }
      if ((pId === 'ii' && (cId === 'V' || cId === 'V7')) || (pId === 'IV' && (cId === 'V' || cId === 'V7'))) {
        progScore += 0.7;
      }
      // 2번 스타일 등 서정적 대리 진행 (I-vi, vi-ii, vi-IV, IV-ii, I-iii, iii-vi, iii-IV, V-vi)
      if (
        subBonus > 0
        && (
          (pId === 'I' && (cId === 'vi' || cId === 'iii'))
          || (pId === 'vi' && (cId === 'ii' || cId === 'IV'))
          || (pId === 'IV' && cId === 'ii')
          || (pId === 'iii' && (cId === 'vi' || cId === 'IV'))
          || ((pId === 'V' || pId === 'V7') && cId === 'vi')
        )
      ) {
        progScore += subBonus;
      }
    } else {
      if (
        (pId === 'V' && cId === 'III')
        || (pId === 'iio' && (cId === 'iv' || cId === 'i' || cId === 'III'))
        || (pId === 'iv' && cId === 'III')
        || (pId === 'v' && cId === 'iv')
      ) {
        progScore -= 2.2 * retroWeight;
      }
      if ((pId === 'iio' || pId === 'iv') && (cId === 'V' || cId === 'V7')) {
        progScore += 0.9;
      }
      if ((pId === 'VI' && ['VII', 'iv', 'iio', 'V', 'V7'].includes(cId)) || (pId === 'VII' && ['III', 'i'].includes(cId))) {
        progScore += 1.1;
      }
      if (
        subBonus > 0
        && (
          (pId === 'i' && (cId === 'VI' || cId === 'III'))
          || (pId === 'VI' && (cId === 'iio' || cId === 'iv' || cId === 'III'))
          || (pId === 'III' && (cId === 'VI' || cId === 'iv'))
          || (pId === 'iv' && cId === 'iio')
          || ((pId === 'V' || pId === 'V7') && cId === 'VI')
        )
      ) {
        progScore += subBonus;
      }
    }

    // 1) 종지 및 악구 끝 연결 강화
    const tonicId = mode === 'major' ? 'I' : 'i';
    if (useCadence && isLastSlot) {
      if (pf === 'D' && cId === tonicId) {
        progScore += (mode === 'minor' ? 3.6 : 2.6) * cadenceWeight;
      } else if ((pId === 'IV' || pId === 'iv') && cId === tonicId) {
        progScore += 0.8 * cadenceWeight;
      } else if ((pId === 'ii' || pId === 'iio') && cId === tonicId) {
        progScore -= 2.0 * cadenceWeight;
      } else if (pf === 'D_NAT' && cId === tonicId && mode === 'minor') {
        progScore -= 2.4 * cadenceWeight;
      }
    } else if (useCadence && isPenultimateSlot && cf === 'D') {
      if (pf === 'SD' || pId === 'V7/V') {
        progScore += 1.4 * cadenceWeight;
      }
    } else if (isPhraseEnd) {
      if (pf === 'D' && cId === tonicId) {
        progScore += (mode === 'minor' ? 2.0 : 1.4) * cadenceWeight;
      } else if ((pf === 'SD' || pf === 'T') && cf === 'D') {
        progScore += (mode === 'minor' ? 1.6 : 1.1) * cadenceWeight;
      } else if (pf === 'D_NAT' && cId === tonicId && mode === 'minor') {
        progScore -= 1.4 * cadenceWeight;
      }
    }

    // 마디 내부 전환은 불필요한 진행 점수 사냥을 줄이고 선율 적합도 중심으로 전환되도록 양의 진행 가점만 완만하게 반영
    if (!isNewBar && progScore > 0) {
      progScore *= 0.55;
    }

    return score + progScore;
  }

  function viterbiHarmonize(slotsMeta, catalog, keyDiatonicPcs, styleCfg, useCadence, mode, prevPaths, meterProfile, pyMod) {
    const nSlots = slotsMeta.length;
    if (nSlots === 0) return [];
    const nChords = catalog.length;
    const dp = Array.from({ length: nSlots }, () => new Array(nChords).fill(-1e18));
    const back = Array.from({ length: nSlots }, () => new Array(nChords).fill(-1));

    // 마지막 마디가 긴 지속음·쉼표로 이어질 경우, 실제 종지 으뜸화음이 시작되는 슬롯을 찾아 직전 슬롯을 종지 준비점으로 정렬
    let cadenceStartIdx = nSlots - 1;
    const lastBarNum = slotsMeta[nSlots - 1].bar_number;
    while (
      cadenceStartIdx > 0
      && slotsMeta[cadenceStartIdx].bar_number === lastBarNum
      && (slotsMeta[cadenceStartIdx].is_sustained_from_prev || slotsMeta[cadenceStartIdx].is_rest_slot)
    ) {
      cadenceStartIdx -= 1;
    }
    const cadencePenultIdx = cadenceStartIdx - 1;

    for (let t = 0; t < nSlots; t += 1) {
      const sm = slotsMeta[t];
      const isFirst = t === 0;
      const isLast = t >= cadenceStartIdx;
      const isLastEntry = t === cadenceStartIdx;
      const isPenult = t === cadencePenultIdx;
      const isNewBar = t > 0 && sm.bar_number !== slotsMeta[t - 1].bar_number;
      const slotCtx = {
        is_phrase_end: Boolean(sm.is_phrase_end),
        is_phrase_penult: Boolean(sm.is_phrase_penult),
      };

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
          pyMod,
          slotCtx
        );

        let divPen = 0.0;
        if (prevPaths.length > 0 && !(useCadence && isLast)) {
          let matches = 0;
          for (const pPath of prevPaths) {
            if (pPath[t] === chord.id) matches += 1;
          }
          // 종지 직전 딸림화음은 스타일 다양성 감점을 완화해 2·3번 스타일도 정격종지(V/V7->I)를 자연스럽게 유지
          let divScale = 1.0;
          if (useCadence && isPenult && chord.func === 'D') {
            divScale = 0.25;
          }
          divPen = -(styleCfg.diversity_penalty || 0.0) * matches * divScale;
        }

        if (t === 0) {
          dp[0][j] = em + divPen;
        } else {
          let bestVal = -1e18;
          let bestPrev = 0;
          const transCtx = {
            is_last: isLastEntry,
            is_penult: isPenult,
            is_phrase_end: Boolean(sm.is_phrase_end),
            use_cadence: useCadence,
            cur_slot: sm,
          };
          for (let i = 0; i < nChords; i += 1) {
            const tr = scoreTransition(catalog[i], chord, isNewBar, styleCfg, mode, meterProfile, pyMod, transCtx);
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

      let bestNotes = null;
      if (seg.tied_from_prev && voiced.length > 0 && voiced[voiced.length - 1].tied_to_next) {
        bestNotes = voiced[voiced.length - 1].notes.map((n) => ({ ...n }));
      }

      if (bestNotes === null) {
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
        tied_to_next: Boolean(seg.tied_to_next),
        tied_from_prev: Boolean(seg.tied_from_prev),
        notes: bestNotes,
      });
    }

    return voiced;
  }

  function minMelodyMidiInRange(analyzedEvents, startFrac, endFrac) {
    let minM = null;
    for (const ev of analyzedEvents) {
      if (ev.endFrac.gt(startFrac) && ev.startFrac.lt(endFrac)) {
        minM = minM === null ? ev.midi : Math.min(minM, ev.midi);
      }
    }
    return minM;
  }

  function applySyncopationAnticipation(mergedChords, analyzedEvents, strongBeats, maxChords, Frac, pyMod) {
    if (mergedChords.length < 2) return mergedChords;

    const strongPosKeys = new Set(strongBeats.map((sb) => sb.pos.key()));
    const oneBeat = new Frac(1, 1);
    const barChordCounts = {};
    for (const seg of mergedChords) {
      barChordCounts[seg.bar_number] = (barChordCounts[seg.bar_number] || 0) + 1;
    }

    const result = [];
    for (let idx = 0; idx < mergedChords.length; idx += 1) {
      const cur = {
        ...mergedChords[idx],
        tied_to_next: false,
        tied_from_prev: false,
      };

      if (result.length === 0) {
        result.push(cur);
        continue;
      }

      const prev = result[result.length - 1];
      const boundary = cur.start_beat;
      const prevEnd = prev.start_beat.add(prev.duration_beats);

      if (
        prev.chord.id === cur.chord.id
        || !prevEnd.eq(boundary)
        || !strongPosKeys.has(boundary.key())
      ) {
        result.push(cur);
        continue;
      }

      // boundary(강박)를 가로질러 울리는 싱커페이션 음 탐색
      let syncEv = null;
      for (const ev of analyzedEvents) {
        if (ev.isSyncopated && ev.startFrac.lt(boundary) && boundary.lt(ev.endFrac)) {
          syncEv = ev;
          break;
        }
      }

      if (!syncEv) {
        result.push(cur);
        continue;
      }

      const leadDur = boundary.sub(syncEv.startFrac);
      if (
        leadDur.n <= 0
        || leadDur.gt(oneBeat)
        || !prev.start_beat.lt(syncEv.startFrac)
        || !cur.chord.pc_set.has(syncEv.pc)
        || prev.chord.pc_set.has(syncEv.pc)
      ) {
        // 기존 코드와 충돌하지 않거나 다음 코드 구성음이 아니면 정박 강박 전환 유지
        result.push(cur);
        continue;
      }

      let minDistPrev = 12;
      for (const cpc of prev.chord.pcs) {
        const d = Math.min(pyMod(syncEv.pc - cpc, 12), pyMod(cpc - syncEv.pc, 12));
        if (d < minDistPrev) minDistPrev = d;
      }

      const isHarshClash = minDistPrev === 1 || leadDur.gte(oneBeat);
      if (!isHarshClash) {
        // 반 박 앞선 비충돌 당김음은 정박 강박에서 깔끔하게 전환
        result.push(cur);
        continue;
      }

      if (prev.bar_number === cur.bar_number) {
        // 같은 마디 내부 당김음: 코드 전환 지점을 당김음 시작 약박으로 앞당김
        prev.duration_beats = syncEv.startFrac.sub(prev.start_beat);
        prev.melody_min_midi = minMelodyMidiInRange(analyzedEvents, prev.start_beat, syncEv.startFrac);

        cur.start_beat = syncEv.startFrac;
        cur.duration_beats = cur.duration_beats.add(leadDur);
        cur.melody_min_midi = minMelodyMidiInRange(
          analyzedEvents,
          cur.start_beat,
          cur.start_beat.add(cur.duration_beats)
        );
        result.push(cur);
      } else if (
        prev.bar_number + 1 === cur.bar_number
        && maxChords >= 2
        && (barChordCounts[prev.bar_number] || 0) < maxChords
      ) {
        // 마디선 넘김 당김음: 이전 마디 끝 약박부터 미리 코드를 당겨 붙이고 다음 마디 첫 박으로 이음
        prev.duration_beats = syncEv.startFrac.sub(prev.start_beat);
        prev.melody_min_midi = minMelodyMidiInRange(analyzedEvents, prev.start_beat, syncEv.startFrac);

        const anticipatedSeg = {
          bar_number: prev.bar_number,
          start_beat: syncEv.startFrac,
          duration_beats: leadDur,
          chord: cur.chord,
          melody_min_midi: minMelodyMidiInRange(analyzedEvents, syncEv.startFrac, boundary),
          tied_to_next: true,
          tied_from_prev: false,
        };
        cur.tied_from_prev = true;
        barChordCounts[prev.bar_number] = (barChordCounts[prev.bar_number] || 0) + 1;
        result.push(anticipatedSeg);
        result.push(cur);
      } else {
        result.push(cur);
      }
    }

    return result;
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

  function buildBarSummaryLines(voicedChords, totalBars, pickupBarNumbers = null, lang = null) {
    const i18n = root.PiagoI18n || null;
    const targetLang = lang || (i18n ? i18n.getLanguage() : 'ko');
    const pickupSet = pickupBarNumbers || new Set();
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
      let chordStr;
      if (syms.length > 0) {
        chordStr = syms.join(' → ');
      } else if (pickupSet.has(b)) {
        chordStr = i18n ? i18n.t('harmonizer.pickupDash', null, targetLang) : '- (못갖춘마디)';
      } else {
        chordStr = '-';
      }
      const line = i18n
        ? i18n.t('harmonizer.barLine', { bar: b, chords: chordStr }, targetLang)
        : `${b}마디: ${chordStr}`;
      lines.push(line);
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
    lang = null,
  } = {}) {
    const { MUSICXML_DIVISIONS, Frac, pyMod } = getParser();
    const i18n = root.PiagoI18n || null;
    const targetLang = lang || (i18n ? i18n.getLanguage() : 'ko');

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
    const meterProfile = buildMeterProfile(tsInfo, Frac);
    const { barsMeta, strongBeats } = buildBarTimeline(songData, meterProfile, Frac);
    const analyzedEvents = analyzeMelodyEvents(songData, barsMeta, strongBeats, meterProfile, Frac, pyMod);

    const pickupBarNumbers = new Set();
    const nonPickupBars = barsMeta.filter((bm) => !bm.isPickup);
    const totalNonPickupBars = nonPickupBars.length;
    const phraseEndBarNumbers = new Set();

    if (totalNonPickupBars >= 6) {
      for (let bIdx = 0; bIdx < totalNonPickupBars; bIdx += 1) {
        const phraseNum = bIdx + 1;
        if (phraseNum > totalNonPickupBars - 2) continue;
        const bm = nonPickupBars[bIdx];
        if (phraseNum % 4 === 0) {
          phraseEndBarNumbers.add(bm.bar_number);
          continue;
        }
        if (phraseNum >= 4 && phraseNum % 2 === 0) {
          const halfPoint = bm.startFrac.add(bm.durFrac.div(new Frac(2, 1)));
          const secondHalfEvents = analyzedEvents.filter(
            (ev) => ev.endFrac.gt(halfPoint) && ev.startFrac.lt(bm.endFrac)
          );
          const endsWithRest = secondHalfEvents.length === 0;
          const endsWithSingleLong = secondHalfEvents.length === 1
            && secondHalfEvents[0].isLong
            && secondHalfEvents[0].endFrac.gte(bm.endFrac);
          if (endsWithRest || endsWithSingleLong) {
            phraseEndBarNumbers.add(bm.bar_number);
          }
        }
      }
    }

    const slotsMeta = [];
    for (const bm of barsMeta) {
      if (bm.isPickup) {
        pickupBarNumbers.add(bm.bar_number);
        continue;
      }
      const slotLens = buildBarSlotsForDuration(tsInfo, bm.durFrac, maxChords, meterProfile, Frac);
      let cursor = bm.startFrac;
      const isBarPhraseEnd = phraseEndBarNumbers.has(bm.bar_number);
      for (let sIdx = 0; sIdx < slotLens.length; sIdx += 1) {
        const slen = slotLens[sIdx];
        const sEnd = cursor.add(slen);
        const slotStrongBeats = strongBeats.filter((sb) => sb.pos.gte(cursor) && sb.pos.lt(sEnd));
        const notesInSlot = collectSlotMelodyNotes(analyzedEvents, cursor, sEnd, slotStrongBeats, Frac);
        const hasNewOnset = analyzedEvents.some((ev) => ev.startFrac.gte(cursor) && ev.startFrac.lt(sEnd));
        const isRestSlot = notesInSlot.length === 0;
        const isSustainedFromPrev = sIdx > 0 && !isRestSlot && !hasNewOnset;
        const isWeakOnly = sIdx > 0 && !isRestSlot && notesInSlot.every((n) => !n.is_strong && !n.is_long);
        const isLastSlotInBar = sIdx === slotLens.length - 1;
        slotsMeta.push({
          bar_number: bm.bar_number,
          start_beat: cursor,
          duration_beats: slen,
          notes: notesInSlot,
          is_rest_slot: isRestSlot,
          is_sustained_from_prev: isSustainedFromPrev,
          is_weak_only: isWeakOnly,
          is_phrase_end: isBarPhraseEnd && isLastSlotInBar,
          is_phrase_penult: false,
        });
        cursor = sEnd;
      }
    }

    for (let t = 1; t < slotsMeta.length; t += 1) {
      if (slotsMeta[t].is_phrase_end) {
        slotsMeta[t - 1].is_phrase_penult = true;
      }
    }

    const profiles = [
      {
        id: 1,
        name: '1번 스타일',
        description: '',
        tier_bias: {
          primary: 1.65,
          primary_nat: 0.20,
          secondary: -0.10,
          secondary_dom: 0.30,
          nondiatonic: -3.60,
        },
        same_within_bar: 2.65,
        same_across_bar: -0.85,
        change_within_bar: -2.65,
        cadence_weight: 1.30,
        retrogression_weight: 1.30,
        substitute_bonus: 0.0,
        sec_dom_resolve_bonus: 1.2,
        borrowed_resolve_bonus: 0.8,
        v7_cadence_bonus: 0.6,
        diversity_penalty: 0.0,
      },
      {
        id: 2,
        name: '2번 스타일',
        description: '',
        tier_bias: {
          primary: 0.25,
          primary_nat: 0.45,
          secondary: 1.65,
          secondary_dom: 0.65,
          nondiatonic: -2.80,
        },
        same_within_bar: 2.00,
        same_across_bar: -1.30,
        change_within_bar: -1.85,
        cadence_weight: 1.05,
        retrogression_weight: 1.10,
        substitute_bonus: 1.15,
        sec_dom_resolve_bonus: 1.6,
        borrowed_resolve_bonus: 1.2,
        v7_cadence_bonus: 1.0,
        diversity_penalty: 1.45,
      },
      {
        id: 3,
        name: '3번 스타일',
        description: '',
        tier_bias: {
          primary: 0.0,
          primary_nat: 0.25,
          secondary: 0.80,
          secondary_dom: 1.00,
          nondiatonic: 0.55,
        },
        same_within_bar: 1.25,
        same_across_bar: -1.60,
        change_within_bar: -1.15,
        cadence_weight: 1.05,
        retrogression_weight: 1.00,
        substitute_bonus: 0.55,
        sec_dom_resolve_bonus: 3.0,
        borrowed_resolve_bonus: 2.2,
        v7_cadence_bonus: 1.3,
        diversity_penalty: 1.45,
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
        meterProfile,
        pyMod
      );
      prevPaths.push(chosen.map((c) => c.id));

      const merged = mergeBarChords(slotsMeta, chosen);
      const aligned = applySyncopationAnticipation(
        merged,
        analyzedEvents,
        strongBeats,
        maxChords,
        Frac,
        pyMod
      );
      const voiced = voiceLeftHandChords(aligned, MUSICXML_DIVISIONS);

      for (const ch of voiced) {
        ch.start_sec = roundTo(ch.start_beat * secondsPerBeat, 5);
        ch.duration_sec = roundTo(ch.duration_beats * secondsPerBeat, 5);
      }

      const summaryText = buildBarSummaryLines(
        voiced,
        parseInt(songData.total_bars, 10),
        pickupBarNumbers,
        targetLang
      );

      options.push({
        option_id: prof.id,
        name: i18n ? i18n.getStyleName(prof.id, targetLang) : prof.name,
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
    buildBarSummaryLines,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
  root.PiagoHarmonizer = exported;
})(typeof globalThis !== 'undefined' ? globalThis : window);
