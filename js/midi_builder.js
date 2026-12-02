/**
 * 피아고 (Piago) - 표준 MIDI(.mid) 생성 모듈 (브라우저 실행형)
 * Python midi_builder.py와 동일한 Standard MIDI File(480 PPQ)을 순수 자바스크립트로 생성합니다.
 */
(function (root) {
  'use strict';

  const TICKS_PER_QUARTER = 480;
  const textEncoder = new TextEncoder();

  function encodeVlq(value) {
    let v = Math.max(0, Math.floor(value));
    const out = [v & 0x7F];
    v >>= 7;
    while (v > 0) {
      out.push((v & 0x7F) | 0x80);
      v >>= 7;
    }
    out.reverse();
    return out;
  }

  function metaEvent(metaType, payloadBytes) {
    const arr = [0xFF, metaType, ...encodeVlq(payloadBytes.length)];
    for (let i = 0; i < payloadBytes.length; i += 1) {
      arr.push(payloadBytes[i]);
    }
    return arr;
  }

  function uint32BE(val) {
    return [(val >>> 24) & 0xFF, (val >>> 16) & 0xFF, (val >>> 8) & 0xFF, val & 0xFF];
  }

  function uint16BE(val) {
    return [(val >>> 8) & 0xFF, val & 0xFF];
  }

  function uint24BE(val) {
    return [(val >>> 16) & 0xFF, (val >>> 8) & 0xFF, val & 0xFF];
  }

  function packTrack(rawEvents) {
    rawEvents.sort((a, b) => (a[0] - b[0]) || (a[1] - b[1]));
    const body = [];
    let lastTick = 0;

    for (const [tick, , msg] of rawEvents) {
      const delta = Math.max(0, tick - lastTick);
      const vlq = encodeVlq(delta);
      for (let i = 0; i < vlq.length; i += 1) body.push(vlq[i]);
      for (let i = 0; i < msg.length; i += 1) body.push(msg[i]);
      lastTick = tick;
    }

    body.push(0, ...metaEvent(0x2F, []));
    // 'MTrk' = 0x4D, 0x54, 0x72, 0x6B
    return [0x4D, 0x54, 0x72, 0x6B, ...uint32BE(body.length), ...body];
  }

  function concatChunks(headerBytes, trackArrays) {
    let totalLen = headerBytes.length;
    for (const tr of trackArrays) totalLen += tr.length;
    const out = new Uint8Array(totalLen);
    let offset = 0;
    out.set(headerBytes, offset);
    offset += headerBytes.length;
    for (const tr of trackArrays) {
      out.set(tr, offset);
      offset += tr.length;
    }
    return out;
  }

  function makeHeader(format, trackCount) {
    // 'MThd' = 0x4D, 0x54, 0x68, 0x64
    return [
      0x4D, 0x54, 0x68, 0x64,
      ...uint32BE(6),
      ...uint16BE(format),
      ...uint16BE(trackCount),
      ...uint16BE(TICKS_PER_QUARTER),
    ];
  }

  function buildHarmonyExerciseMidi(songData) {
    const bpm = parseInt(songData.tempo.bpm, 10);
    const tempoUs = Math.max(1, Math.round(60_000_000 / bpm));
    const ts = songData.time_signature;
    const num = parseInt(ts.numerator, 10);
    const den = parseInt(ts.denominator, 10);
    const denPow = den > 0 ? Math.round(Math.log2(den)) : 2;

    const keyInfo = songData.key;
    const sf = parseInt(keyInfo.midi_sf, 10) & 0xFF;
    const mi = parseInt(keyInfo.midi_mi, 10) & 0xFF;

    const voiceTrackNames = {
      soprano: 'Soprano',
      alto: 'Alto',
      tenor: 'Tenor',
      bass: 'Bass',
    };
    // 외성(소프라노·베이스) 100%, 내성(알토·테너) 90% 비율
    const voiceVelocities = {
      soprano: 90,
      alto: 81,
      tenor: 81,
      bass: 90,
    };

    const voices = songData.voices || [];
    const tracks = [];

    for (let idx = 0; idx < voices.length; idx += 1) {
      const voice = voices[idx];
      const ch = idx % 16;
      const vId = voice.id || `voice_${idx + 1}`;
      const vName = voiceTrackNames[vId] || voice.label || `Voice ${idx + 1}`;
      const vel = voiceVelocities[vId] !== undefined ? voiceVelocities[vId] : 84;

      const rawEvents = [];
      const trackLabel = idx === 0 ? `${songData.title} - ${vName}` : vName;
      rawEvents.push([0, 0, metaEvent(0x03, textEncoder.encode(trackLabel))]);
      if (idx === 0) {
        rawEvents.push([0, 1, metaEvent(0x58, [num, denPow, 24, 8])]);
        rawEvents.push([0, 2, metaEvent(0x59, [sf, mi])]);
        rawEvents.push([0, 3, metaEvent(0x51, uint24BE(tempoUs))]);
      }
      rawEvents.push([0, 4, [0xC0 | ch, 0x00]]);

      for (const ev of voice.events || []) {
        const midiNote = Math.max(0, Math.min(127, parseInt(ev.midi, 10)));
        const startTick = Math.round(ev.start_beat * TICKS_PER_QUARTER);
        const durTicks = Math.max(1, Math.round(ev.duration_beats * TICKS_PER_QUARTER));
        const endTick = startTick + durTicks;
        rawEvents.push([startTick, 20, [0x90 | ch, midiNote, vel]]);
        rawEvents.push([endTick, 10, [0x80 | ch, midiNote, 0]]);
      }

      tracks.push(packTrack(rawEvents));
    }

    return concatChunks(makeHeader(1, tracks.length), tracks);
  }

  function buildMidiBytes(songData, harmonyOption = null, melodyVelocity = 94, chordVelocity = 85) {
    if (songData.mode === 'harmony_exercise') {
      return buildHarmonyExerciseMidi(songData);
    }

    const bpm = parseInt(songData.tempo.bpm, 10);
    const tempoUs = Math.max(1, Math.round(60_000_000 / bpm));
    const ts = songData.time_signature;
    const num = parseInt(ts.numerator, 10);
    const den = parseInt(ts.denominator, 10);
    const denPow = den > 0 ? Math.round(Math.log2(den)) : 2;

    const keyInfo = songData.key;
    const sf = parseInt(keyInfo.midi_sf, 10) & 0xFF;
    const mi = parseInt(keyInfo.midi_mi, 10) & 0xFF;

    // layer_index 0 -> Ch 0, layer_index >= 1 -> Ch 2,3,...(Ch 1 반주·Ch 9 드럼 제외)
    const LAYER_CHANNELS = [0, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15];
    const extraChannels = new Set();
    for (const ev of songData.events || []) {
      const lIdx = Math.max(0, parseInt(ev.layer_index || 0, 10));
      const ch = LAYER_CHANNELS[lIdx % LAYER_CHANNELS.length];
      if (ch !== 0) extraChannels.add(ch);
    }

    const melodyEvents = [];
    melodyEvents.push([0, 0, metaEvent(0x03, textEncoder.encode(songData.title || ''))]);
    melodyEvents.push([0, 1, metaEvent(0x58, [num, denPow, 24, 8])]);
    melodyEvents.push([0, 2, metaEvent(0x59, [sf, mi])]);
    melodyEvents.push([0, 3, metaEvent(0x51, uint24BE(tempoUs))]);
    melodyEvents.push([0, 4, [0xC0, 0x00]]);
    for (const ch of Array.from(extraChannels).sort((a, b) => a - b)) {
      melodyEvents.push([0, 4, [0xC0 | ch, 0x00]]);
    }

    for (const ev of songData.events || []) {
      const lIdx = Math.max(0, parseInt(ev.layer_index || 0, 10));
      const ch = LAYER_CHANNELS[lIdx % LAYER_CHANNELS.length];
      const midiNote = Math.max(0, Math.min(127, parseInt(ev.midi, 10)));
      const startTick = Math.round(ev.start_beat * TICKS_PER_QUARTER);
      const durTicks = Math.max(1, Math.round(ev.duration_beats * TICKS_PER_QUARTER));
      const endTick = startTick + durTicks;
      melodyEvents.push([startTick, 20, [0x90 | ch, midiNote, melodyVelocity]]);
      melodyEvents.push([endTick, 10, [0x80 | ch, midiNote, 0]]);
    }

    const melodyTrack = packTrack(melodyEvents);

    if (!harmonyOption || !harmonyOption.chords || harmonyOption.chords.length === 0) {
      return concatChunks(makeHeader(0, 1), [melodyTrack]);
    }

    const chordEvents = [];
    chordEvents.push([0, 0, metaEvent(0x03, textEncoder.encode('Accompaniment'))]);
    chordEvents.push([0, 1, [0xC1, 0x00]]);

    const coalescedChords = [];
    for (const ch of harmonyOption.chords) {
      const prev = coalescedChords[coalescedChords.length - 1];
      if (prev && prev.tied_to_next && ch.tied_from_prev) {
        prev.duration_beats += Number(ch.duration_beats);
        prev.tied_to_next = Boolean(ch.tied_to_next);
      } else {
        coalescedChords.push({
          start_beat: Number(ch.start_beat),
          duration_beats: Number(ch.duration_beats),
          tied_to_next: Boolean(ch.tied_to_next),
          notes: ch.notes || [],
        });
      }
    }

    for (const ch of coalescedChords) {
      const startTick = Math.round(ch.start_beat * TICKS_PER_QUARTER);
      const durTicks = Math.max(1, Math.round(ch.duration_beats * TICKS_PER_QUARTER));
      const endTick = startTick + Math.max(1, durTicks - 12);
      for (const n of ch.notes) {
        const midiNote = Math.max(0, Math.min(127, parseInt(n.midi, 10)));
        chordEvents.push([startTick, 20, [0x91, midiNote, chordVelocity]]);
        chordEvents.push([endTick, 10, [0x81, midiNote, 0]]);
      }
    }

    const chordTrack = packTrack(chordEvents);
    return concatChunks(makeHeader(1, 2), [melodyTrack, chordTrack]);
  }

  const exported = {
    TICKS_PER_QUARTER,
    buildMidiBytes,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
  root.PiagoMidi = exported;
})(typeof globalThis !== 'undefined' ? globalThis : window);
