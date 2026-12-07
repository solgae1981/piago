/**
 * 피아고 (Piago) - 텍스트 악보 샘플 데이터 (한국어 / English / 日本語)
 * 공개 배포에 안전한 퍼블릭 도메인 동요·클래식·화성풀이 샘플을 제공합니다.
 * 한국어 모드는 한글 표기 규칙, 영어·일본어 모드는 통일된 알파벳 표기 규칙을 적용합니다.
 * 열람, .txt 다운로드, '피아고에게 첨부해보기' 원클릭 체험에 동일한 원문을 사용합니다.
 */
(function (global) {
  'use strict';

  // 비한국어(영어·일본어) 공용 알파벳 표기 선율 본문 (한국어 샘플 5종과 동일한 음높이·리듬)
  const ALPHA_BODY_TWINKLE = [
    '4c c 4g g ',
    'a a g\t',
    'f f e e ',
    'd d c\t',
    '',
    '4g g f f ',
    'e e d\t',
    '4g g f f ',
    'e e d\t',
    '',
    'c c 4g g ',
    'a a g\t',
    'f f e e ',
    'd d c\t',
  ].join('\n');

  const ALPHA_BODY_WILD_ROSE = [
    '4e eg.f/e',
    'd dd. ',
    'e efga',
    'a. g. ',
    '',
    'g fe e',
    'e dc. ',
    'c ccde',
    'f ed. ',
    '',
    'e eg.f/e',
    'e. d. ',
    'e ga a',
    'gabc. ',
    '',
    'c ag e',
    'd.e/dc. ',
  ].join('\n');

  const ALPHA_BODY_TWINKLE_ADV = [
    '4c c 4g g ',
    '(3c\t3e\t)',
    'a a g\t',
    '(3f\t3e\t)',
    'f f e e ',
    '(3d\t3c\t)',
    'd d c\t',
    '(2g\t3c\t)',
    '',
    '4g+4e 4g+4e 4f+4d 4f+4d ',
    '4e+4c 4e+4c 4d+3b\t',
    "4g ,'gag',4f ,'fgf'",
    "4e ,'efe',4d\t",
    '',
    "4c c '4gag'g ",
    '(3c\t3e\t)',
    'a a g\t',
    '(3f\t3e\t)',
    '4f+4d 4f+4d 4e+4c 4e+4c ',
    '4d+3b 4d+3b 4c+4e+4g\t',
  ].join('\n');

  const ALPHA_BODY_BRAHMS = [
    '4ee',
    'g. ee ',
    '(3c.\t)',
    'g\teg',
    '(3c.\t)',
    '5c 4b. a',
    '(3f.\t)',
    'a g de',
    '(3e\tr )',
    '',
    'f d de',
    '(2g.\t)',
    'f\tdf',
    '(2g.\t)',
    '4bag b ',
    '(2g.\t)',
    '5c\t',
    '(3c\t)',
  ].join('\n');

  const ALPHA_BODY_HARMONY = [
    '5c\t5c\t4b\t5c\t5c\t5d\t4b\t5c\t',
    '4e\t4f\t4d\t4e\t4e\t4f\t4f\t4e\t',
    '3g\t3a\t3g\t3g\t3a\t3a\t3g\t3g\t',
    '3c\t2f\t2g\t3c\t2a\t3d\t2g\t3c\t',
  ].join('\n');

  const SAMPLE_GROUPS_KO = [
    {
      id: 'basic',
      title: '기본규칙 샘플 (단선율 멜로디)',
      description: '기본규칙만으로 작성한 친숙한 단선율 멜로디입니다. 피아고에 바로 첨부해 피아노 소리와 코드 반주 3가지 스타일을 체험해 보실 수 있습니다.',
      samples: [
        {
          id: 'basic-twinkle',
          parserMode: 'korean',
          title: '작은 별 (반짝반짝 작은 별)',
          filename: '샘플_기본_작은별.txt',
          summary: '다장조 · 4/4박자 · 12마디 — 4분음표(스페이스바)와 2분음표(탭)만으로 작성한 입문용 기본 샘플',
          rulesUsed: '기본 곡 정보 4행, 4분음표, 2분음표, 4마디 동기 빈 줄 구분',
          text: [
            '제목: 작은 별',
            '조성: 다장조',
            '박자: 4/4',
            '빠르기: 보통',
            '',
            '4도 도 4솔 솔 ',
            '라 라 솔\t',
            '파 파 미 미 ',
            '레 레 도\t',
            '',
            '4솔 솔 파 파 ',
            '미 미 레\t',
            '4솔 솔 파 파 ',
            '미 미 레\t',
            '',
            '도 도 4솔 솔 ',
            '라 라 솔\t',
            '파 파 미 미 ',
            '레 레 도\t',
          ].join('\n'),
        },
        {
          id: 'basic-wild-rose',
          parserMode: 'korean',
          title: '들장미 (베르너)',
          filename: '샘플_기본_들장미.txt',
          summary: '다장조 · 6/8박자 · 14마디 — 복합 2박자(6/8)와 8분음표·점음표·16분음표 리듬을 익히는 기본 샘플',
          rulesUsed: '6/8박자, 8분음표, 점4분음표, 점8분음표, 16분음표(/)',
          text: [
            '제목: 들장미',
            '박자: 8분의 6박자',
            '조성: 다장조',
            '빠르기: 조금느리게',
            '',
            '4미 미솔.파/미',
            '레 레레. ',
            '미 미파솔라',
            '라. 솔. ',
            '',
            '솔 파미 미',
            '미 레도. ',
            '도 도도레미',
            '파 미레. ',
            '',
            '미 미솔.파/미',
            '미. 레. ',
            '미 솔라 라',
            '솔라시도. ',
            '',
            '도 라솔 미',
            '레.미/레도. ',
          ].join('\n'),
        },
      ],
    },
    {
      id: 'advanced',
      title: '심화규칙 샘플 (화음 · 괄호 성부 · 3연음 · 콤마 · 못갖춘마디)',
      description: '피아고의 심화 표기 규칙을 적용해 단선율을 넘어 화음, 다성부, 3연음, 못갖춘마디까지 포함하여 피아고가 어디까지 표현할 수 있는지 직접 체감해 볼 수 있는 샘플입니다.',
      samples: [
        {
          id: 'adv-twinkle-arrangement',
          parserMode: 'korean',
          title: '작은 별 (화음 · 괄호 성부 · 3연음 · 콤마 편곡)',
          filename: '샘플_심화_작은별_편곡.txt',
          summary: '다장조 · 4/4박자 · 12마디 — 기본 샘플과 같은 선율에 화음(+), 괄호 성부((...)), 1박 3연음, 콤마(,)를 모두 적용한 비교 체험 샘플',
          rulesUsed: '같은 길이 화음(+), 괄호 성부((...)), 1박 3연음(\'...\'), 한 박 구분 콤마(,)',
          text: [
            '제목: 작은 별 (화음·3연음 편곡)',
            '조성: 다장조',
            '박자: 4/4',
            '빠르기: 조금느리게',
            '',
            '4도 도 4솔 솔 ',
            '(3도\t3미\t)',
            '라 라 솔\t',
            '(3파\t3미\t)',
            '파 파 미 미 ',
            '(3레\t3도\t)',
            '레 레 도\t',
            '(2솔\t3도\t)',
            '',
            '4솔+4미 4솔+4미 4파+4레 4파+4레 ',
            '4미+4도 4미+4도 4레+3시\t',
            '4솔 ,\'솔라솔\',4파 ,\'파솔파\'',
            '4미 ,\'미파미\',4레\t',
            '',
            '4도 도 \'4솔라솔\'솔 ',
            '(3도\t3미\t)',
            '라 라 솔\t',
            '(3파\t3미\t)',
            '4파+4레 4파+4레 4미+4도 4미+4도 ',
            '4레+3시 4레+3시 4도+4미+4솔\t',
          ].join('\n'),
        },
        {
          id: 'adv-brahms-lullaby',
          parserMode: 'korean',
          title: '자장가 (브람스, 3/4박자 못갖춘마디 · 괄호 성부)',
          filename: '샘플_심화_브람스_자장가.txt',
          summary: '다장조 · 3/4박자 · 9마디(못갖춘마디 포함) — 약박 시작 못갖춘마디와 보완 마지막 마디, 괄호 성부 화음을 보여주는 클래식 샘플',
          rulesUsed: '3/4박자, 못갖춘마디(1마디 1박 시작 + 마지막 마디 2박 보완), 괄호 성부((...))',
          text: [
            '제목: 브람스 자장가',
            '조성: 다장조',
            '박자: 3/4',
            '빠르기: 조금느리게',
            '',
            '4미미',
            '솔. 미미 ',
            '(3도.\t)',
            '솔\t미솔',
            '(3도.\t)',
            '5도 4시. 라',
            '(3파.\t)',
            '라 솔 레미',
            '(3미\t쉼 )',
            '',
            '파 레 레미',
            '(2솔.\t)',
            '파\t레파',
            '(2솔.\t)',
            '4시라솔 시 ',
            '(2솔.\t)',
            '5도\t',
            '(3도\t)',
          ].join('\n'),
        },
      ],
    },
    {
      id: 'harmony',
      title: '4성부 화성풀이 샘플',
      description: '소프라노·알토·테너·베이스 4성부 화음 진행을 동시에 재생하고, 원하는 성부만 골라 듣거나 피아노 대보표 악보로 저장하는 기능을 체험하는 샘플입니다.',
      samples: [
        {
          id: 'harmony-basic-cadence',
          parserMode: 'korean',
          title: '4성부 화성풀이 — 다장조 기본 종지 진행',
          filename: '샘플_화성풀이_기본종지.txt',
          summary: '4성부 화성풀이 · 8화음(2분음표 진행) — I-IV-V-I / vi-ii-V7-I 정통 화성 진행 샘플',
          rulesUsed: '1행 화성풀이 키워드, 소프라노·알토·테너·베이스 4행 고정 구성',
          text: [
            '화성풀이 - 다장조 기본 종지 진행',
            '',
            '5도\t5도\t4시\t5도\t5도\t5레\t4시\t5도\t',
            '4미\t4파\t4레\t4미\t4미\t4파\t4파\t4미\t',
            '3솔\t3라\t3솔\t3솔\t3라\t3라\t3솔\t3솔\t',
            '3도\t2파\t2솔\t3도\t2라\t3레\t2솔\t3도\t',
          ].join('\n'),
        },
      ],
    },
  ];

  const SAMPLE_GROUPS_EN = [
    {
      id: 'basic',
      title: 'Basic Rules Samples (Single-Line Melody)',
      description: 'Familiar melodies written using only the Basic Rules in alphabet notation. Attach any sample to hear it on piano and try generating 3 chord accompaniment styles.',
      samples: [
        {
          id: 'basic-twinkle',
          parserMode: 'alphabet',
          title: 'Twinkle, Twinkle, Little Star',
          filename: 'sample_basic_twinkle.txt',
          summary: 'C major · 4/4 · 12 measures — Starter sample using only quarter notes (Space) and half notes (Tab)',
          rulesUsed: '4-line song info (values only), quarter notes, half notes, blank-line phrase grouping',
          text: [
            'Twinkle, Twinkle, Little Star',
            'c major',
            '4/4',
            'm',
            '',
            ALPHA_BODY_TWINKLE,
          ].join('\n'),
        },
        {
          id: 'basic-wild-rose',
          parserMode: 'alphabet',
          title: 'Wild Rose (Werner)',
          filename: 'sample_basic_wild_rose.txt',
          summary: 'C major · 6/8 · 14 measures — Basic sample featuring compound duple meter (6/8), eighth notes, dotted notes, and 16th notes',
          rulesUsed: '6/8 meter, eighth notes, dotted quarter/eighth notes, 16th notes (/)',
          text: [
            'Wild Rose',
            '6/8',
            'c major',
            'ms',
            '',
            ALPHA_BODY_WILD_ROSE,
          ].join('\n'),
        },
      ],
    },
    {
      id: 'advanced',
      title: 'Advanced Rules Samples (Chords · Parenthesized Voices · Triplets · Commas · Pickup Bar)',
      description: 'Explore Piago\'s extended alphabet notation capabilities—simultaneous chords, independent voices, one-beat triplets, beat commas, and pickup measures.',
      samples: [
        {
          id: 'adv-twinkle-arrangement',
          parserMode: 'alphabet',
          title: 'Twinkle, Twinkle, Little Star (Chords · Voices · Triplets · Commas)',
          filename: 'sample_advanced_twinkle_arrangement.txt',
          summary: 'C major · 4/4 · 12 measures — Same melody arranged with chords (+), parenthesized voices ((...)), 1-beat triplets, and beat commas (,)',
          rulesUsed: 'Equal-length chords (+), parenthesized voices ((...)), 1-beat triplets (\'...\'), beat commas (,)',
          text: [
            'Twinkle (Chords & Triplets Arrangement)',
            'c major',
            '4/4',
            'ms',
            '',
            ALPHA_BODY_TWINKLE_ADV,
          ].join('\n'),
        },
        {
          id: 'adv-brahms-lullaby',
          parserMode: 'alphabet',
          title: "Brahms' Lullaby (3/4 Pickup Bar · Parenthesized Voice)",
          filename: 'sample_advanced_brahms_lullaby.txt',
          summary: 'C major · 3/4 · 9 measures (with pickup bar) — Classical sample demonstrating an anacrusis, complementary final bar, rest (r), and lower voice',
          rulesUsed: '3/4 meter, pickup bar (1-beat opening + 2-beat closing), parenthesized voice ((...)), rest (r)',
          text: [
            "Brahms' Lullaby",
            'c major',
            '3/4',
            'ms',
            '',
            ALPHA_BODY_BRAHMS,
          ].join('\n'),
        },
      ],
    },
    {
      id: 'harmony',
      title: '4-Part Harmony Sample',
      description: 'Listen to a 4-part SATB harmony progression all together or isolate individual voices, and export as a piano grand-staff MusicXML score.',
      samples: [
        {
          id: 'harmony-basic-cadence',
          parserMode: 'alphabet',
          title: '4-Part Harmony — C Major Basic Cadence',
          filename: 'sample_harmony_basic_cadence.txt',
          summary: '4-part harmony · 8 chords (half-note progression) — Classic I-IV-V-I / vi-ii-V7-I progression',
          rulesUsed: "Line 1 'harmony' keyword, 4 fixed lines for Soprano, Alto, Tenor, Bass",
          text: [
            'Harmony - C Major Basic Cadence',
            '',
            ALPHA_BODY_HARMONY,
          ].join('\n'),
        },
      ],
    },
  ];

  const SAMPLE_GROUPS_JA = [
    {
      id: 'basic',
      title: '基本ルールサンプル（単旋律メロディ）',
      description: 'アルファベット記法の基本ルールだけで作成した親しみやすい単旋律メロディです。そのままピアゴに添付してピアノ音色と3スタイルのコード伴奏を体験できます。',
      samples: [
        {
          id: 'basic-twinkle',
          parserMode: 'alphabet',
          title: 'きらきら星',
          filename: 'sample_basic_twinkle_ja.txt',
          summary: 'ハ長調 (C major) · 4/4拍子 · 12小節 — 4分音符(スペース)と2分音符(Tab)だけで書かれた入門サンプル',
          rulesUsed: '最初の4行の基本情報（値のみ）、4分音符、2分音符、4小節フレーズの空行区切り',
          text: [
            'きらきら星',
            'c major',
            '4/4',
            'm',
            '',
            ALPHA_BODY_TWINKLE,
          ].join('\n'),
        },
        {
          id: 'basic-wild-rose',
          parserMode: 'alphabet',
          title: '野ばら（ウェルナー）',
          filename: 'sample_basic_wild_rose_ja.txt',
          summary: 'ハ長調 (C major) · 6/8拍子 · 14小節 — 複合2拍子(6/8)と8分音符・付点音符・16分音符のリズムを学ぶ基本サンプル',
          rulesUsed: '6/8拍子、8分音符、付点4分音符、付点8分音符、16分音符(/)',
          text: [
            '野ばら',
            '6/8',
            'c major',
            'ms',
            '',
            ALPHA_BODY_WILD_ROSE,
          ].join('\n'),
        },
      ],
    },
    {
      id: 'advanced',
      title: '応用ルールサンプル（和音・かっこ声部・3連符・カンマ・アウフタクト）',
      description: 'ピアゴの応用アルファベット記法を使い、和音・独立声部・3連符・拍区切りカンマ・アウフタクトまでどこまで表現できるかを体験できるサンプルです。',
      samples: [
        {
          id: 'adv-twinkle-arrangement',
          parserMode: 'alphabet',
          title: 'きらきら星（和音・かっこ声部・3連符・カンマ編曲）',
          filename: 'sample_advanced_twinkle_arrangement_ja.txt',
          summary: 'ハ長調 (C major) · 4/4拍子 · 12小節 — 基本サンプルと同じ旋律に和音(+)、かっこ声部((...))、1拍3連符、カンマ(,)を適用した比較サンプル',
          rulesUsed: '同じ長さの和音(+)、かっこ声部((...))、1拍3連符(\'...\')、拍区切りカンマ(,)',
          text: [
            'きらきら星（和音・3連符編曲）',
            'c major',
            '4/4',
            'ms',
            '',
            ALPHA_BODY_TWINKLE_ADV,
          ].join('\n'),
        },
        {
          id: 'adv-brahms-lullaby',
          parserMode: 'alphabet',
          title: 'ブラームスの子守歌（3/4拍子アウフタクト・かっこ声部）',
          filename: 'sample_advanced_brahms_lullaby_ja.txt',
          summary: 'ハ長調 (C major) · 3/4拍子 · 9小節（アウフタクト含む） — 弱起開始・補完最終小節・休符(r)・かっこ声部を示すクラシックサンプル',
          rulesUsed: '3/4拍子、アウフタクト（1小節1拍開始＋最終小節2拍補完）、かっこ声部((...))、休符(r)',
          text: [
            'ブラームスの子守歌',
            'c major',
            '3/4',
            'ms',
            '',
            ALPHA_BODY_BRAHMS,
          ].join('\n'),
        },
      ],
    },
    {
      id: 'harmony',
      title: '4声和声課題サンプル',
      description: 'ソプラノ・アルト・テナー・バスの4声進行を同時に再生したり、選んだ声部だけを聴き比べたり、大譜表MusicXMLで保存する機能を体験できるサンプルです。',
      samples: [
        {
          id: 'harmony-basic-cadence',
          parserMode: 'alphabet',
          title: '4声和声課題 — ハ長調基本終止進行',
          filename: 'sample_harmony_basic_cadence_ja.txt',
          summary: '4声和声課題 · 8和音（2分音符進行） — I-IV-V-I / vi-ii-V7-I の基本和声進行サンプル',
          rulesUsed: "1行目 'harmony' キーワード、ソプラノ・アルト・テナー・バスの4行固定構成",
          text: [
            'Harmony - ハ長調基本終止進行',
            '',
            ALPHA_BODY_HARMONY,
          ].join('\n'),
        },
      ],
    },
  ];

  const SAMPLES_BY_LANG = {
    ko: SAMPLE_GROUPS_KO,
    en: SAMPLE_GROUPS_EN,
    ja: SAMPLE_GROUPS_JA,
  };

  function resolveLang(lang) {
    if (lang && Object.prototype.hasOwnProperty.call(SAMPLES_BY_LANG, lang)) {
      return lang;
    }
    if (global.PiagoI18n && typeof global.PiagoI18n.getLanguage === 'function') {
      const active = global.PiagoI18n.getLanguage();
      if (Object.prototype.hasOwnProperty.call(SAMPLES_BY_LANG, active)) {
        return active;
      }
    }
    return 'ko';
  }

  function getGroups(lang) {
    return SAMPLES_BY_LANG[resolveLang(lang)] || SAMPLE_GROUPS_KO;
  }

  function findSampleById(sampleId, lang) {
    const groups = getGroups(lang);
    for (let i = 0; i < groups.length; i += 1) {
      const group = groups[i];
      for (let j = 0; j < group.samples.length; j += 1) {
        if (group.samples[j].id === sampleId) {
          return group.samples[j];
        }
      }
    }
    return null;
  }

  global.PiagoSamplesData = {
    groups: SAMPLE_GROUPS_KO,
    getGroups,
    findSampleById,
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
