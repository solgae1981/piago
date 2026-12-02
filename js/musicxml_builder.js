/**
 * 피아고 (Piago) - 시벨리우스 호환 표준 MusicXML 4.0 (.musicxml) 생성 모듈 (브라우저 실행형)
 * Python musicxml_builder.py와 동일한 악보 구조를 순수 자바스크립트로 생성합니다.
 */
(function (root) {
  'use strict';

  const MUSICXML_DIVISIONS = 48;

  const SHARP_ORDER = ['F', 'C', 'G', 'D', 'A', 'E', 'B'];
  const FLAT_ORDER = ['B', 'E', 'A', 'D', 'G', 'C', 'F'];

  const ALTER_TO_ACCIDENTAL = {
    '-1': 'flat',
    '0': 'natural',
    '1': 'sharp',
  };

  // divisions=48 기준 표준 단일 음표 표기표
  const STANDARD_DIV_DURATIONS = [
    [288, 'whole', true],
    [192, 'whole', false],
    [144, 'half', true],
    [96, 'half', false],
    [72, 'quarter', true],
    [48, 'quarter', false],
    [36, 'eighth', true],
    [24, 'eighth', false],
    [18, '16th', true],
    [12, '16th', false],
    [9, '32nd', true],
    [6, '32nd', false],
  ];

  const REST_DIV_DURATIONS = [
    [192, 'whole', false],
    [96, 'half', false],
    [72, 'quarter', true],
    [48, 'quarter', false],
    [36, 'eighth', true],
    [24, 'eighth', false],
    [18, '16th', true],
    [12, '16th', false],
    [9, '32nd', true],
    [6, '32nd', false],
  ];

  const HARMONY_VOICE_XML_SPEC = {
    soprano: { staff: '1', voice: '1', stem: 'up' },
    alto: { staff: '1', voice: '2', stem: 'down' },
    tenor: { staff: '2', voice: '5', stem: 'up' },
    bass: { staff: '2', voice: '6', stem: 'down' },
  };

  function escapeXml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function el(tag, attrs = null, text = null) {
    return {
      tag,
      attrs: attrs || {},
      text: text !== null && text !== undefined ? String(text) : null,
      children: [],
    };
  }

  function add(parent, tag, attrs = null, text = null) {
    const child = el(tag, attrs, text);
    parent.children.push(child);
    return child;
  }

  function serializeNode(node, level = 0) {
    const indent = '  '.repeat(level);
    const attrPairs = Object.entries(node.attrs)
      .map(([k, v]) => ` ${k}="${escapeXml(v)}"`)
      .join('');

    if (node.children.length === 0 && node.text === null) {
      return `${indent}<${node.tag}${attrPairs} />`;
    }
    if (node.children.length === 0) {
      return `${indent}<${node.tag}${attrPairs}>${escapeXml(node.text)}</${node.tag}>`;
    }
    const inner = node.children.map((c) => serializeNode(c, level + 1)).join('\n');
    return `${indent}<${node.tag}${attrPairs}>\n${inner}\n${indent}</${node.tag}>`;
  }

  function todayIsoLocal() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function keySignatureAlters(fifths) {
    const alters = { C: 0, D: 0, E: 0, F: 0, G: 0, A: 0, B: 0 };
    if (fifths > 0) {
      for (const step of SHARP_ORDER.slice(0, Math.min(7, fifths))) {
        alters[step] = 1;
      }
    } else if (fifths < 0) {
      for (const step of FLAT_ORDER.slice(0, Math.min(7, -fifths))) {
        alters[step] = -1;
      }
    }
    return alters;
  }

  function splitDivsToNotations(totalDivs) {
    let rem = Math.round(totalDivs);
    const parts = [];
    while (rem > 0) {
      let matched = false;
      for (const [d, ntype, dotted] of STANDARD_DIV_DURATIONS) {
        if (d <= rem) {
          parts.push([d, ntype, dotted]);
          rem -= d;
          matched = true;
          break;
        }
      }
      if (!matched) {
        parts.push([rem, '32nd', false]);
        break;
      }
    }
    return parts;
  }

  function splitRestDivsInBar(startOffsetInBar, totalDivs) {
    let rem = Math.round(totalDivs);
    if (startOffsetInBar === 0 && rem === 192) {
      return [[192, 'whole', false]];
    }
    if (startOffsetInBar === 48 && rem === 144) {
      return [[48, 'quarter', false], [96, 'half', false]];
    }

    const parts = [];
    while (rem > 0) {
      let matched = false;
      for (const [d, ntype, dotted] of REST_DIV_DURATIONS) {
        if (d <= rem) {
          parts.push([d, ntype, dotted]);
          rem -= d;
          matched = true;
          break;
        }
      }
      if (!matched) {
        parts.push([rem, '32nd', false]);
        break;
      }
    }
    return parts;
  }

  function appendHarmonySymbol(measureEl, chord, offsetDivs = 0) {
    const harm = add(measureEl, 'harmony', { placement: 'above' });
    const rootEl = add(harm, 'root');
    add(rootEl, 'root-step', null, chord.root_step);
    if (parseInt(chord.root_alter, 10) !== 0) {
      add(rootEl, 'root-alter', null, String(parseInt(chord.root_alter, 10)));
    }
    const kindTextMap = {
      major: '',
      minor: 'm',
      diminished: 'dim',
      dominant: '7',
    };
    const xmlKind = chord.xml_kind;
    add(harm, 'kind', { text: kindTextMap[xmlKind] || '' }, xmlKind);
    if (offsetDivs > 0) {
      add(harm, 'offset', null, String(offsetDivs));
    }
    add(harm, 'staff', null, '1');
  }

  function sliceVoiceItemsIntoMeasures(voiceItems, numMeasures, barDivs = 192) {
    const spans = [];
    for (const item of voiceItems) {
      const kind = item.kind;
      const divs = parseInt(item.duration_divs, 10);
      const last = spans[spans.length - 1];
      if (kind === 'tie' && last && last.kind === 'note') {
        if (last.tuplet) {
          last.tie_start = true;
          spans.push({
            kind: 'note',
            divs,
            step: last.step,
            alter: last.alter,
            octave: last.octave,
            tuplet: null,
            tie_start: false,
            tie_stop: true,
          });
        } else {
          last.divs += divs;
        }
      } else if (kind === 'note') {
        spans.push({
          kind: 'note',
          divs,
          step: item.step,
          alter: parseInt(item.alter, 10),
          octave: parseInt(item.octave, 10),
          base_type: item.base_type,
          dotted: Boolean(item.dotted),
          tuplet: item.tuplet || null,
          tie_start: false,
          tie_stop: false,
        });
      } else if (last && last.kind === 'rest') {
        last.divs += divs;
      } else {
        spans.push({ kind: 'rest', divs });
      }
    }

    const voiceTotalDivs = spans.reduce((acc, s) => acc + s.divs, 0);
    const targetTotalDivs = numMeasures * barDivs;
    if (voiceTotalDivs < targetTotalDivs) {
      const pad = targetTotalDivs - voiceTotalDivs;
      const last = spans[spans.length - 1];
      if (last && last.kind === 'rest') {
        last.divs += pad;
      } else {
        spans.push({ kind: 'rest', divs: pad });
      }
    }

    const measures = Array.from({ length: numMeasures }, () => []);
    let mIdx = 0;
    let mOff = 0;

    for (const span of spans) {
      let rem = span.divs;
      let isFirstSeg = true;
      while (rem > 0 && mIdx < numMeasures) {
        const space = barDivs - mOff;
        const take = Math.min(rem, space);
        const hasMore = rem > take;

        if (span.kind === 'rest') {
          for (const [pDivs, pType, pDotted] of splitRestDivsInBar(mOff, take)) {
            measures[mIdx].push({
              kind: 'rest',
              duration_divs: pDivs,
              base_type: pType,
              dotted: pDotted,
            });
          }
        } else if (span.tuplet && isFirstSeg && !hasMore) {
          measures[mIdx].push({
            kind: 'note',
            step: span.step,
            alter: span.alter,
            octave: span.octave,
            duration_divs: take,
            base_type: span.base_type,
            dotted: Boolean(span.dotted),
            tuplet: span.tuplet,
            tie_start: Boolean(span.tie_start),
            tie_stop: Boolean(span.tie_stop),
          });
        } else {
          const parts = splitDivsToNotations(take);
          for (let pIdx = 0; pIdx < parts.length; pIdx += 1) {
            const [pDivs, pType, pDotted] = parts[pIdx];
            const tieStop = (isFirstSeg && pIdx === 0 && Boolean(span.tie_stop))
              || (!isFirstSeg && pIdx === 0)
              || (pIdx > 0);
            const tieStart = (pIdx < parts.length - 1)
              || hasMore
              || (pIdx === parts.length - 1 && !hasMore && Boolean(span.tie_start));
            measures[mIdx].push({
              kind: 'note',
              step: span.step,
              alter: span.alter,
              octave: span.octave,
              duration_divs: pDivs,
              base_type: pType,
              dotted: pDotted,
              tuplet: null,
              tie_start: tieStart,
              tie_stop: tieStop,
            });
          }
        }

        isFirstSeg = false;
        rem -= take;
        mOff += take;
        if (mOff >= barDivs) {
          mIdx += 1;
          mOff = 0;
        }
      }
    }

    return measures;
  }

  function wrapDocument(rootNode) {
    const header =
      '<?xml version="1.0" encoding="UTF-8"?>\n' +
      '<!DOCTYPE score-partwise PUBLIC ' +
      '"-//Recordare//DTD MusicXML 4.0 Partwise//EN" ' +
      '"http://www.musicxml.org/dtds/partwise.dtd">\n';
    return `${header}${serializeNode(rootNode, 0)}\n`;
  }

  function buildHarmonyExerciseMusicXmlString(songData) {
    const title = songData.title;
    const keyInfo = songData.key;
    const tempoInfo = songData.tempo;
    const voices = songData.voices || [];

    const fifths = parseInt(keyInfo.midi_sf, 10);
    const mode = keyInfo.mode;
    const bpm = parseInt(tempoInfo.bpm, 10);
    const barDivs = 4 * MUSICXML_DIVISIONS;

    const maxDivs = voices.reduce((m, v) => Math.max(m, parseInt(v.total_divs || 0, 10)), barDivs);
    const numMeasures = Math.max(1, Math.floor((maxDivs + barDivs - 1) / barDivs));
    const defaultIds = ['soprano', 'alto', 'tenor', 'bass'];

    const slicedVoices = voices.map((v, idx) => {
      const vId = v.id || defaultIds[idx % 4];
      const spec = HARMONY_VOICE_XML_SPEC[vId] || { staff: '1', voice: String(idx + 1), stem: 'up' };
      return {
        spec,
        measures: sliceVoiceItemsIntoMeasures(v.items || [], numMeasures, barDivs),
      };
    });

    const rootNode = el('score-partwise', { version: '4.0' });

    const work = add(rootNode, 'work');
    add(work, 'work-title', null, title);

    const identification = add(rootNode, 'identification');
    const encoding = add(identification, 'encoding');
    add(encoding, 'software', null, 'Piago (피아고)');
    add(encoding, 'encoding-date', null, todayIsoLocal());

    const credit = add(rootNode, 'credit', { page: '1' });
    add(credit, 'credit-type', null, 'title');
    add(credit, 'credit-words', { justify: 'center', valign: 'top', 'font-size': '20' }, title);

    const partList = add(rootNode, 'part-list');
    const scorePart = add(partList, 'score-part', { id: 'P1' });
    add(scorePart, 'part-name', null, 'Piano');
    const scoreInst = add(scorePart, 'score-instrument', { id: 'P1-I1' });
    add(scoreInst, 'instrument-name', null, 'Piano');
    const midiInst = add(scorePart, 'midi-instrument', { id: 'P1-I1' });
    add(midiInst, 'midi-channel', null, '1');
    add(midiInst, 'midi-program', null, '1');

    const partEl = add(rootNode, 'part', { id: 'P1' });
    const baseKeyAlters = keySignatureAlters(fifths);

    for (let mIdx = 0; mIdx < numMeasures; mIdx += 1) {
      const measureEl = add(partEl, 'measure', { number: String(mIdx + 1) });

      if (mIdx === 0) {
        const attrs = add(measureEl, 'attributes');
        add(attrs, 'divisions', null, String(MUSICXML_DIVISIONS));

        const keyEl = add(attrs, 'key');
        add(keyEl, 'fifths', null, String(fifths));
        add(keyEl, 'mode', null, mode);

        const timeEl = add(attrs, 'time');
        add(timeEl, 'beats', null, '4');
        add(timeEl, 'beat-type', null, '4');

        add(attrs, 'staves', null, '2');
        const clef1 = add(attrs, 'clef', { number: '1' });
        add(clef1, 'sign', null, 'G');
        add(clef1, 'line', null, '2');
        const clef2 = add(attrs, 'clef', { number: '2' });
        add(clef2, 'sign', null, 'F');
        add(clef2, 'line', null, '4');

        const direction = add(measureEl, 'direction', { placement: 'above' });
        const dirType = add(direction, 'direction-type');
        const metronome = add(dirType, 'metronome');
        add(metronome, 'beat-unit', null, 'quarter');
        add(metronome, 'per-minute', null, String(bpm));
        add(direction, 'staff', null, '1');
        add(direction, 'sound', { tempo: String(bpm) });
      }

      const staffAccState = { '1': {}, '2': {} };

      for (let vIdx = 0; vIdx < slicedVoices.length; vIdx += 1) {
        const sv = slicedVoices[vIdx];
        if (vIdx > 0) {
          const backupEl = add(measureEl, 'backup');
          add(backupEl, 'duration', null, String(barDivs));
        }

        const { staff: staffNum, voice: voiceNum, stem: stemDir } = sv.spec;
        const voiceAccState = {};

        for (const item of sv.measures[mIdx]) {
          const noteEl = add(measureEl, 'note');
          const divs = parseInt(item.duration_divs, 10);
          const baseType = item.base_type;
          const dotted = Boolean(item.dotted);

          if (item.kind === 'rest') {
            add(noteEl, 'rest');
            add(noteEl, 'duration', null, String(divs));
            add(noteEl, 'voice', null, voiceNum);
            add(noteEl, 'type', null, baseType);
            if (dotted) add(noteEl, 'dot');
            add(noteEl, 'staff', null, staffNum);
            continue;
          }

          const step = item.step;
          const alter = parseInt(item.alter, 10);
          const octave = parseInt(item.octave, 10);
          const tieStop = Boolean(item.tie_stop);
          const tieStart = Boolean(item.tie_start);

          const pitchEl = add(noteEl, 'pitch');
          add(pitchEl, 'step', null, step);
          if (alter !== 0) add(pitchEl, 'alter', null, String(alter));
          add(pitchEl, 'octave', null, String(octave));

          add(noteEl, 'duration', null, String(divs));
          if (tieStop) add(noteEl, 'tie', { type: 'stop' });
          if (tieStart) add(noteEl, 'tie', { type: 'start' });

          add(noteEl, 'voice', null, voiceNum);
          add(noteEl, 'type', null, baseType);
          if (dotted) add(noteEl, 'dot');

          const stateKey = `${step},${octave}`;
          const expectedVoice = Object.prototype.hasOwnProperty.call(voiceAccState, stateKey)
            ? voiceAccState[stateKey]
            : baseKeyAlters[step];
          const expectedStaff = Object.prototype.hasOwnProperty.call(staffAccState[staffNum], stateKey)
            ? staffAccState[staffNum][stateKey]
            : baseKeyAlters[step];
          if (!tieStop && (alter !== expectedVoice || alter !== expectedStaff)) {
            const accName = ALTER_TO_ACCIDENTAL[String(alter)];
            if (accName) add(noteEl, 'accidental', null, accName);
          }
          voiceAccState[stateKey] = alter;
          staffAccState[staffNum][stateKey] = alter;

          const tupletRole = item.tuplet || null;
          if (tupletRole) {
            const tm = add(noteEl, 'time-modification');
            add(tm, 'actual-notes', null, '3');
            add(tm, 'normal-notes', null, '2');
          }

          if (baseType !== 'whole') {
            add(noteEl, 'stem', null, stemDir);
          }

          add(noteEl, 'staff', null, staffNum);

          const hasTupletBracket = tupletRole === 'start' || tupletRole === 'stop';
          if (tieStop || tieStart || hasTupletBracket) {
            const notations = add(noteEl, 'notations');
            if (tieStop) add(notations, 'tied', { type: 'stop' });
            if (tieStart) add(notations, 'tied', { type: 'start' });
            if (tupletRole === 'start') add(notations, 'tuplet', { type: 'start', bracket: 'yes' });
            if (tupletRole === 'stop') add(notations, 'tuplet', { type: 'stop' });
          }
        }
      }

      if (mIdx === numMeasures - 1) {
        const barline = add(measureEl, 'barline', { location: 'right' });
        add(barline, 'bar-style', null, 'light-heavy');
      }
    }

    return wrapDocument(rootNode);
  }

  function computeVoiceTieFlags(itemsByBar) {
    const flags = {};
    const numBars = itemsByBar.length;
    for (let bIdx = 0; bIdx < numBars; bIdx += 1) {
      const items = itemsByBar[bIdx] || [];
      for (let iIdx = 0; iIdx < items.length; iIdx += 1) {
        const item = items[iIdx];
        const isStop = item.kind === 'tie' || item.kind === 'chord_tie';
        let nextItem = null;
        if (iIdx + 1 < items.length) {
          nextItem = items[iIdx + 1];
        } else if (bIdx + 1 < numBars && itemsByBar[bIdx + 1] && itemsByBar[bIdx + 1].length > 0) {
          nextItem = itemsByBar[bIdx + 1][0];
        }
        const canTieOut = item.kind === 'note' || item.kind === 'tie' || item.kind === 'chord' || item.kind === 'chord_tie';
        const isStart = canTieOut && nextItem !== null && (nextItem.kind === 'tie' || nextItem.kind === 'chord_tie');
        flags[`${bIdx},${iIdx}`] = { start: isStart, stop: isStop };
      }
    }
    return flags;
  }

  function emitMelodyVoiceItems(measureEl, items, bIdx, tieFlags, opts) {
    const {
      voiceNum,
      stemDir,
      hasHarmony,
      baseKeyAlters,
      staffAccState,
      chordOffsetMap,
      sortedOffsets,
      emittedOffsets,
    } = opts;

    const voiceAccState = {};
    let curDivs = 0;

    for (let iIdx = 0; iIdx < items.length; iIdx += 1) {
      const item = items[iIdx];
      const divs = parseInt(item.duration_divs, 10);

      if (sortedOffsets && sortedOffsets.length > 0) {
        for (const off of sortedOffsets) {
          if (!emittedOffsets.has(off) && off < curDivs + divs) {
            const offsetDivs = Math.max(0, off - curDivs);
            for (const ch of chordOffsetMap[off]) {
              appendHarmonySymbol(measureEl, ch, offsetDivs);
            }
            emittedOffsets.add(off);
          }
        }
      }

      const kind = item.kind;
      const baseType = item.base_type;
      const dotted = Boolean(item.dotted);
      const flags = tieFlags[`${bIdx},${iIdx}`] || { start: false, stop: false };
      const tupletRole = item.tuplet || null;

      if (kind === 'rest') {
        const noteEl = add(measureEl, 'note');
        add(noteEl, 'rest');
        add(noteEl, 'duration', null, String(divs));
        add(noteEl, 'voice', null, voiceNum);
        add(noteEl, 'type', null, baseType);
        if (dotted) add(noteEl, 'dot');
        if (hasHarmony) add(noteEl, 'staff', null, '1');
        curDivs += divs;
        continue;
      }

      const pitchList = (kind === 'chord' || kind === 'chord_tie')
        ? (item.notes || [])
        : [{ step: item.step, alter: item.alter, octave: item.octave }];

      for (let nIdx = 0; nIdx < pitchList.length; nIdx += 1) {
        const p = pitchList[nIdx];
        const noteEl = add(measureEl, 'note');
        if (nIdx > 0) add(noteEl, 'chord');

        const step = p.step;
        const alter = parseInt(p.alter, 10);
        const octave = parseInt(p.octave, 10);

        const pitchEl = add(noteEl, 'pitch');
        add(pitchEl, 'step', null, step);
        if (alter !== 0) add(pitchEl, 'alter', null, String(alter));
        add(pitchEl, 'octave', null, String(octave));

        add(noteEl, 'duration', null, String(divs));
        if (flags.stop) add(noteEl, 'tie', { type: 'stop' });
        if (flags.start) add(noteEl, 'tie', { type: 'start' });

        add(noteEl, 'voice', null, voiceNum);
        add(noteEl, 'type', null, baseType);
        if (dotted) add(noteEl, 'dot');

        const stateKey = `${step},${octave}`;
        const expectedVoice = Object.prototype.hasOwnProperty.call(voiceAccState, stateKey)
          ? voiceAccState[stateKey]
          : baseKeyAlters[step];
        const expectedStaff = Object.prototype.hasOwnProperty.call(staffAccState, stateKey)
          ? staffAccState[stateKey]
          : baseKeyAlters[step];
        if (!flags.stop && (alter !== expectedVoice || alter !== expectedStaff)) {
          const accName = ALTER_TO_ACCIDENTAL[String(alter)];
          if (accName) add(noteEl, 'accidental', null, accName);
        }
        voiceAccState[stateKey] = alter;
        staffAccState[stateKey] = alter;

        if (tupletRole) {
          const tm = add(noteEl, 'time-modification');
          add(tm, 'actual-notes', null, '3');
          add(tm, 'normal-notes', null, '2');
        }

        if (stemDir && baseType !== 'whole') {
          add(noteEl, 'stem', null, stemDir);
        }

        if (hasHarmony) add(noteEl, 'staff', null, '1');

        const hasTupletBracket = nIdx === 0 && (tupletRole === 'start' || tupletRole === 'stop');
        if (flags.stop || flags.start || hasTupletBracket) {
          const notations = add(noteEl, 'notations');
          if (flags.stop) add(notations, 'tied', { type: 'stop' });
          if (flags.start) add(notations, 'tied', { type: 'start' });
          if (nIdx === 0 && tupletRole === 'start') add(notations, 'tuplet', { type: 'start', bracket: 'yes' });
          if (nIdx === 0 && tupletRole === 'stop') add(notations, 'tuplet', { type: 'stop' });
        }
      }

      curDivs += divs;
    }

    return curDivs;
  }

  function buildMusicXmlString(songData, harmonyOption = null) {
    if (songData.mode === 'harmony_exercise') {
      return buildHarmonyExerciseMusicXmlString(songData);
    }

    const title = songData.title;
    const keyInfo = songData.key;
    const tsInfo = songData.time_signature;
    const tempoInfo = songData.tempo;
    const bars = songData.bars;

    const hasHarmony = Boolean(harmonyOption && harmonyOption.chords && harmonyOption.chords.length > 0);
    const chordsByBar = {};
    if (hasHarmony) {
      for (const ch of harmonyOption.chords) {
        const bnum = parseInt(ch.bar_number, 10);
        if (!chordsByBar[bnum]) chordsByBar[bnum] = [];
        chordsByBar[bnum].push(ch);
      }
    }

    const fifths = parseInt(keyInfo.midi_sf, 10);
    const mode = keyInfo.mode;
    const beatsNum = parseInt(tsInfo.numerator, 10);
    const beatType = parseInt(tsInfo.denominator, 10);
    const bpm = parseInt(tempoInfo.bpm, 10);

    const mainTieFlags = computeVoiceTieFlags(bars.map((b) => b.items || []));
    let maxLayerIdx = 0;
    for (const bar of bars) {
      for (const l of bar.layers || []) {
        if (l.layer_index > maxLayerIdx) maxLayerIdx = l.layer_index;
      }
    }
    const layerTieFlagsMap = {};
    for (let lIdx = 1; lIdx <= maxLayerIdx; lIdx += 1) {
      const layerBars = bars.map((b) => {
        const found = (b.layers || []).find((l) => l.layer_index === lIdx);
        return found ? (found.items || []) : [];
      });
      layerTieFlagsMap[lIdx] = computeVoiceTieFlags(layerBars);
    }

    const rootNode = el('score-partwise', { version: '4.0' });

    const work = add(rootNode, 'work');
    add(work, 'work-title', null, title);

    const identification = add(rootNode, 'identification');
    const encoding = add(identification, 'encoding');
    add(encoding, 'software', null, 'Piago (피아고)');
    add(encoding, 'encoding-date', null, todayIsoLocal());

    const credit = add(rootNode, 'credit', { page: '1' });
    add(credit, 'credit-type', null, 'title');
    add(credit, 'credit-words', { justify: 'center', valign: 'top', 'font-size': '20' }, title);

    const partList = add(rootNode, 'part-list');
    const scorePart = add(partList, 'score-part', { id: 'P1' });
    add(scorePart, 'part-name', null, 'Piano');
    const scoreInst = add(scorePart, 'score-instrument', { id: 'P1-I1' });
    add(scoreInst, 'instrument-name', null, 'Piano');
    const midiInst = add(scorePart, 'midi-instrument', { id: 'P1-I1' });
    add(midiInst, 'midi-channel', null, '1');
    add(midiInst, 'midi-program', null, '1');

    const partEl = add(rootNode, 'part', { id: 'P1' });
    const baseKeyAlters = keySignatureAlters(fifths);
    const totalBars = bars.length;

    for (let bIdx = 0; bIdx < bars.length; bIdx += 1) {
      const bar = bars[bIdx];
      const barNum = parseInt(bar.bar_number, 10);
      const measureAttrs = { number: String(barNum) };
      if (bIdx === 0 && bar.is_pickup) {
        measureAttrs.implicit = 'yes';
      }
      const measureEl = add(partEl, 'measure', measureAttrs);

      if (bIdx === 0) {
        const attrs = add(measureEl, 'attributes');
        add(attrs, 'divisions', null, String(MUSICXML_DIVISIONS));

        const keyEl = add(attrs, 'key');
        add(keyEl, 'fifths', null, String(fifths));
        add(keyEl, 'mode', null, mode);

        const timeEl = add(attrs, 'time');
        add(timeEl, 'beats', null, String(beatsNum));
        add(timeEl, 'beat-type', null, String(beatType));

        if (hasHarmony) {
          add(attrs, 'staves', null, '2');
          const clef1 = add(attrs, 'clef', { number: '1' });
          add(clef1, 'sign', null, 'G');
          add(clef1, 'line', null, '2');
          const clef2 = add(attrs, 'clef', { number: '2' });
          add(clef2, 'sign', null, 'F');
          add(clef2, 'line', null, '4');
        } else {
          const clefEl = add(attrs, 'clef');
          add(clefEl, 'sign', null, 'G');
          add(clefEl, 'line', null, '2');
        }

        const direction = add(measureEl, 'direction', { placement: 'above' });
        const dirType = add(direction, 'direction-type');
        const metronome = add(dirType, 'metronome');
        add(metronome, 'beat-unit', null, 'quarter');
        add(metronome, 'per-minute', null, String(bpm));
        if (hasHarmony) add(direction, 'staff', null, '1');
        add(direction, 'sound', { tempo: String(bpm) });
      }

      const barChords = hasHarmony ? (chordsByBar[barNum] || []) : [];
      const barStartBeat = Number(bar.start_beat);
      const chordOffsetMap = {};
      if (barChords.length > 0) {
        for (const ch of barChords) {
          if (ch.tied_from_prev) continue;
          const relDivs = Math.round((Number(ch.start_beat) - barStartBeat) * MUSICXML_DIVISIONS);
          if (!chordOffsetMap[relDivs]) chordOffsetMap[relDivs] = [];
          chordOffsetMap[relDivs].push(ch);
        }
      }
      const emittedOffsets = new Set();
      const sortedOffsets = Object.keys(chordOffsetMap).map((k) => parseInt(k, 10)).sort((a, b) => a - b);

      const barLayers = bar.layers || [];
      const hasLayersInBar = barLayers.length > 0;
      const staff1AccState = {};

      const curDivs = emitMelodyVoiceItems(measureEl, bar.items || [], bIdx, mainTieFlags, {
        voiceNum: '1',
        stemDir: hasLayersInBar ? 'up' : null,
        hasHarmony,
        baseKeyAlters,
        staffAccState: staff1AccState,
        chordOffsetMap,
        sortedOffsets,
        emittedOffsets,
      });

      for (const layer of barLayers) {
        const backupEl = add(measureEl, 'backup');
        add(backupEl, 'duration', null, String(curDivs));
        const lIdx = layer.layer_index;
        const lVoiceNum = String(lIdx + 1);
        const lStemDir = lIdx === 1 ? 'down' : null;
        emitMelodyVoiceItems(measureEl, layer.items || [], bIdx, layerTieFlagsMap[lIdx] || {}, {
          voiceNum: lVoiceNum,
          stemDir: lStemDir,
          hasHarmony,
          baseKeyAlters,
          staffAccState: staff1AccState,
          chordOffsetMap: null,
          sortedOffsets: null,
          emittedOffsets: null,
        });
      }

      if (hasHarmony) {
        const backupEl = add(measureEl, 'backup');
        add(backupEl, 'duration', null, String(curDivs));

        const lhVoiceNum = '5';
        const lhAccidentalState = {};
        let lhDivsWritten = 0;

        for (const ch of barChords) {
          const chRelDivs = Math.round((Number(ch.start_beat) - barStartBeat) * MUSICXML_DIVISIONS);
          if (chRelDivs > lhDivsWritten) {
            const gapDivs = chRelDivs - lhDivsWritten;
            for (const [rDivs, rType, rDotted] of splitDivsToNotations(gapDivs)) {
              const rEl = add(measureEl, 'note');
              add(rEl, 'rest');
              add(rEl, 'duration', null, String(rDivs));
              add(rEl, 'voice', null, lhVoiceNum);
              add(rEl, 'type', null, rType);
              if (rDotted) add(rEl, 'dot');
              add(rEl, 'staff', null, '2');
            }
            lhDivsWritten = chRelDivs;
          }

          const chDivs = parseInt(ch.duration_divs, 10);
          const subParts = splitDivsToNotations(chDivs);

          for (let pIdx = 0; pIdx < subParts.length; pIdx += 1) {
            const [pDivs, pType, pDotted] = subParts[pIdx];
            const isTieStop = pIdx > 0 || (pIdx === 0 && Boolean(ch.tied_from_prev));
            const isTieStart = pIdx < subParts.length - 1
              || (pIdx === subParts.length - 1 && Boolean(ch.tied_to_next));

            const notes = ch.notes || [];
            for (let nIdx = 0; nIdx < notes.length; nIdx += 1) {
              const n = notes[nIdx];
              const nEl = add(measureEl, 'note');
              if (nIdx > 0) add(nEl, 'chord');

              const step = n.step;
              const alter = parseInt(n.alter, 10);
              const octave = parseInt(n.octave, 10);

              const pEl = add(nEl, 'pitch');
              add(pEl, 'step', null, step);
              if (alter !== 0) add(pEl, 'alter', null, String(alter));
              add(pEl, 'octave', null, String(octave));

              add(nEl, 'duration', null, String(pDivs));
              if (isTieStop) add(nEl, 'tie', { type: 'stop' });
              if (isTieStart) add(nEl, 'tie', { type: 'start' });

              add(nEl, 'voice', null, lhVoiceNum);
              add(nEl, 'type', null, pType);
              if (pDotted) add(nEl, 'dot');

              const stateKey = `${step},${octave}`;
              const expectedAlter = Object.prototype.hasOwnProperty.call(lhAccidentalState, stateKey)
                ? lhAccidentalState[stateKey]
                : baseKeyAlters[step];
              if (!isTieStop && alter !== expectedAlter) {
                const accName = ALTER_TO_ACCIDENTAL[String(alter)];
                if (accName) add(nEl, 'accidental', null, accName);
              }
              lhAccidentalState[stateKey] = alter;

              add(nEl, 'staff', null, '2');

              if (isTieStop || isTieStart) {
                const notations = add(nEl, 'notations');
                if (isTieStop) add(notations, 'tied', { type: 'stop' });
                if (isTieStart) add(notations, 'tied', { type: 'start' });
              }
            }

            lhDivsWritten += pDivs;
          }
        }

        if (lhDivsWritten < curDivs) {
          for (const [pDivs, pType, pDotted] of splitDivsToNotations(curDivs - lhDivsWritten)) {
            const rEl = add(measureEl, 'note');
            add(rEl, 'rest');
            add(rEl, 'duration', null, String(pDivs));
            add(rEl, 'voice', null, lhVoiceNum);
            add(rEl, 'type', null, pType);
            if (pDotted) add(rEl, 'dot');
            add(rEl, 'staff', null, '2');
          }
        }
      }

      if (bIdx === totalBars - 1) {
        const barline = add(measureEl, 'barline', { location: 'right' });
        add(barline, 'bar-style', null, 'light-heavy');
      }
    }

    return wrapDocument(rootNode);
  }

  function buildMusicXmlBytes(songData, harmonyOption = null) {
    return new TextEncoder().encode(buildMusicXmlString(songData, harmonyOption));
  }

  const exported = {
    buildMusicXmlString,
    buildMusicXmlBytes,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
  root.PiagoMusicXml = exported;
})(typeof globalThis !== 'undefined' ? globalThis : window);
