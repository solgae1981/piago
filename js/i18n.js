/**
 * 피아고 (Piago) - 다국어 상태 관리 및 전체 인터페이스 문구 사전 모듈 (한국어 / English / 日本語)
 * 1단계: 언어 메타데이터, localStorage 저장·복원, html[lang] 동기화, 파서 모드 판별, 변경 이벤트 구독
 * 2단계: 3개 언어 화면 UI 문구, 동적 상태·오류 메시지, 파서 오류 메시지 및 음악 메타데이터 포맷터 통합
 */
(function (root) {
  'use strict';

  const STORAGE_KEY = 'piago_language';
  const DEFAULT_LANG = 'ko';
  const SUPPORTED_LANGS = ['ko', 'en', 'ja'];

  const LANGUAGES = {
    ko: {
      code: 'ko',
      htmlLang: 'ko',
      nativeName: '한국어',
      parserMode: 'korean',
      changedMessage: '언어가 한국어로 설정되었습니다.',
    },
    en: {
      code: 'en',
      htmlLang: 'en',
      nativeName: 'English',
      parserMode: 'alphabet',
      changedMessage: 'Language set to English.',
    },
    ja: {
      code: 'ja',
      htmlLang: 'ja',
      nativeName: '日本語',
      parserMode: 'alphabet',
      changedMessage: '言語を日本語に設定しました。',
    },
  };

  const JA_KEY_NAMES = {
    'C major': 'ハ長調',
    'G major': 'ト長調',
    'D major': 'ニ長調',
    'A major': 'イ長調',
    'E major': 'ホ長調',
    'B major': 'ロ長調',
    'F# major': '嬰ヘ長調',
    'C# major': '嬰ハ長調',
    'F major': 'ヘ長調',
    'B flat major': '変ロ長調',
    'E flat major': '変ホ長調',
    'A flat major': '変イ長調',
    'D flat major': '変ニ長調',
    'G flat major': '変ト長調',
    'C flat major': '変ハ長調',
    'A minor': 'イ短調',
    'E minor': 'ホ短調',
    'B minor': 'ロ短調',
    'F# minor': '嬰ヘ短調',
    'C# minor': '嬰ハ短調',
    'G# minor': '嬰ト短調',
    'D# minor': '嬰ニ短調',
    'A# minor': '嬰イ短調',
    'D minor': 'ニ短調',
    'G minor': 'ト短調',
    'C minor': 'ハ短調',
    'F minor': 'ヘ短調',
    'B flat minor': '変ロ短調',
    'E flat minor': '変ホ短調',
    'A flat minor': '変イ短調',
  };

  const TEMPO_LABELS = {
    ko: {
      slow: '느리게',
      moderately_slow: '조금느리게',
      moderate: '보통',
      moderately_fast: '조금빠르게',
      fast: '빠르게',
    },
    en: {
      slow: 'Slow (s)',
      moderately_slow: 'Moderately slow (ms)',
      moderate: 'Moderate (m)',
      moderately_fast: 'Moderately fast (mf)',
      fast: 'Fast (f)',
    },
    ja: {
      slow: '遅く (s)',
      moderately_slow: 'やや遅く (ms)',
      moderate: '普通 (m)',
      moderately_fast: 'やや速く (mf)',
      fast: '速く (f)',
    },
  };

  const VOICE_LABELS = {
    ko: { soprano: '소프라노', alto: '알토', tenor: '테너', bass: '베이스' },
    en: { soprano: 'Soprano', alto: 'Alto', tenor: 'Tenor', bass: 'Bass' },
    ja: { soprano: 'ソプラノ', alto: 'アルト', tenor: 'テナー', bass: 'バス' },
  };

  const MESSAGES = {
    ko: {
      // 문서 메타·상단 헤더·주메뉴
      'meta.title': '피아고 (Piago) - 멜로디·화성풀이 스케치',
      'meta.description': '텍스트로 작성한 멜로디와 4성부 화성풀이를 피아노로 들어보고, 코드 반주와 시벨리우스 악보(.musicxml)·미디(.mid)로 저장하는 웹앱 피아고(Piago)',
      'header.badge': '피아고 (Piago)',
      'header.title': '텍스트 멜로디·화성풀이 스케치',
      'nav.aria': '주메뉴',
      'nav.main': '피아고 사용하기',
      'nav.intro': '피아고를 소개합니다',
      'nav.apps': '다른 프로그램들',
      'nav.rules': '텍스트 악보의 작성 규칙',
      'nav.samples': '텍스트 악보 샘플',

      // 1. 피아고 사용하기 (메인 화면)
      'main.heading': '피아고 사용하기',
      'main.lead': '멜로디 또는 4성부 화성풀이 텍스트 파일(.txt)을 첨부해 규칙을 검토하고 피아노로 들어본 뒤, 멜로디의 코드 반주 3가지 스타일을 만들거나 시벨리우스 악보(.musicxml)와 미디(.mid)로 저장합니다.',
      'main.fileLabel': '첨부된 텍스트 파일',
      'main.noFile': "첨부된 파일 없음 ('텍스트 파일 첨부하기' 버튼을 눌러주세요)",
      'main.attachBtn': '텍스트 파일 첨부하기',
      'main.statusTitle': '상태메시지',
      'main.statusIdle': '대기 중 (멜로디 또는 화성풀이 텍스트 파일을 첨부해 주세요)',
      'main.songInfoDefault': '곡 정보',
      'main.metaKeyLabel': '조성:',
      'main.metaTimeLabel': '박자:',
      'main.metaTempoLabel': '빠르기:',
      'main.metaBarsLabel': '마디 수:',
      'main.metaFormatLabel': '형식:',
      'main.metaHarmonyFormat': '4성부 화성풀이',
      'main.metaLengthLabel': '전체 길이:',
      'main.metaNotesLabel': '총 음표 수:',
      'main.startBarLabel': '재생 시작 마디',
      'main.metronomeLabel': '메트로놈',
      'main.playMelodyBtn': '멜로디만 듣기',
      'main.stopBtn': '정지',
      'main.harmonyPanelTitle': '코드 반주 만들기 (기본: 주3화음)',
      'main.useSecondaryLabel': '부3화음 포함',
      'main.useNondiatonicLabel': '논다이아토닉 코드 포함 (부3화음 자동 포함)',
      'main.useCadenceLabel': '마지막 마디를 종지로 마무리',
      'main.maxChordsLabel': '한 마디 최대 코드 수',
      'main.maxChords1': '마디당 최대 1개',
      'main.maxChords2': '마디당 최대 2개',
      'main.maxChords3': '마디당 최대 3개',
      'main.maxChords4': '마디당 최대 4개',
      'main.harmonizeBtn': '코드 반주 3가지 스타일 만들기',
      'main.harmonyResultsTitle': '코드 반주 스타일 선택',
      'main.harmonyNoneLabel': '반주 없이 멜로디만 사용',
      'main.playWithHarmonyBtn': '선택한 반주와 함께 듣기',
      'main.voicePanelTitle': '재생할 성부 선택',
      'main.playHarmonyExBtn': '화음 듣기',
      'main.saveTargetMelodyOnly': '현재 저장 대상: 멜로디 단독',
      'main.downloadMusicXmlBtn': '시벨리우스 악보(.musicxml) 저장',
      'main.downloadMidiBtn': '미디(.mid) 저장',
      'main.downloadChordTextBtn': '코드 진행 풀이 텍스트 저장',
      'main.shutdownBtn': '피아고 프로그램 종료',

      // 동적 표시 텍스트
      'dyn.barsCount': '총 {bars}마디 ({notes}음)',
      'dyn.barsCountPickup': '총 {bars}마디 (못갖춘마디 포함 · {notes}음)',
      'dyn.harmonyLength': '{beatsText} (약 {seconds}초)',
      'dyn.totalNotes': '총 {notes}음',
      'dyn.voiceOption': '{label} ({notes}음 · {beatsText})',
      'dyn.startBarFirst': '1마디 (처음부터)',
      'dyn.startBarFirstPickup': '1마디 (처음부터 · 못갖춘마디)',
      'dyn.startBarN': '{bar}마디부터',
      'dyn.harmonyNoneDesc': '반주를 포함하지 않고 멜로디 단독으로 듣거나 저장합니다.',
      'dyn.defaultFilenameStem': '피아고_멜로디',
      'dyn.harmonyFileSuffix': '_코드반주_{id}번스타일',
      'dyn.allFourVoices': '4성부 전체',
      'dyn.scopePrimary': '주3화음',
      'dyn.scopeSecondary': '주3화음·부3화음',
      'dyn.scopeNondiatonic': '주3화음·부3화음·논다이아토닉',
      'dyn.cadenceOn': '종지 적용',
      'dyn.cadenceOff': '종지 미적용',
      'dyn.formatChordText': '코드 진행 풀이 텍스트(.txt)',
      'dyn.formatMusicXml': '시벨리우스 악보(.musicxml)',
      'dyn.formatMidi': '미디(.mid)',

      // 동적 상태·안내·오류 메시지
      'status.stopped': '재생을 정지했습니다. ({title})',
      'status.selectHarmonyFirst': '먼저 코드 반주 스타일을 선택해 주세요.',
      'status.noAudioSupport': '이 브라우저에서는 오디오 재생 기능을 사용할 수 없습니다.',
      'status.noNotesAfterBar': '{bar}마디 이후에 연주할 음표가 없습니다.',
      'status.playingMelody': '{title}을(를) {startPart}{modePart}{metroPart}재생 중입니다...',
      'status.playStartPart': '{bar}마디부터 ',
      'status.playModeMelody': '멜로디만 ',
      'status.playModeHarmony': '{styleName} 코드 반주와 함께 ',
      'status.playMetroPart': '(메트로놈 켜짐) ',
      'status.playDone': '재생이 완료되었습니다. ({title})',
      'status.selectVoiceFirst': '재생할 성부를 하나 이상 선택해 주세요.',
      'status.noNotesInVoices': '선택한 성부에 연주할 음표가 없습니다.',
      'status.playingHarmonyEx': '{title} ({voices})을(를) 재생 중입니다...',
      'status.playHarmonyExDone': '재생이 완료되었습니다. ({title} · {voices})',
      'status.nondiatonicLinked': '논다이아토닉 코드 포함을 선택하여 부3화음도 함께 선택되었습니다.',
      'status.secondaryUnlinked': '부3화음 포함을 해제하여 논다이아토닉 코드도 함께 해제되었습니다.',
      'status.harmonyStyleSelected': "{styleName}을 선택했습니다. '선택한 반주와 함께 듣기'로 확인해 보세요.",
      'status.harmonyStyleNone': '반주 없이 멜로디만 사용하도록 전환했습니다.',
      'status.harmonyExLoaded': '{prefix} ({title} · 4성부 · {tempo} · {beatsText}) - 재생할 성부를 선택해 화음을 들어보세요.',
      'status.melodyLoaded': '{prefix} ({title} · {key} · {timeSig} · {tempo} · 총 {bars}마디) - 멜로디를 들어보거나 아래에서 코드 반주를 만들어 보세요.',
      'status.prefixSample': '샘플 첨부 완료',
      'status.prefixHarmonyDone': '화성풀이 검토 완료',
      'status.prefixMelodyDone': '검토 완료',
      'status.onlyTxtAllowed': '텍스트 파일(.txt)만 첨부할 수 있습니다. .txt 파일을 선택해 주세요.',
      'status.emptyFile': '파일 내용이 비어 있습니다. 기본 곡 정보와 멜로디를 입력해 주세요.',
      'status.fileTooLarge': '텍스트 파일 용량이 너무 큽니다. 2MB 이하의 텍스트 파일을 첨부해 주세요.',
      'status.validatingFile': '멜로디 표기 규칙을 검토하는 중입니다... ({filename})',
      'status.unexpectedError': '오류가 발생했습니다: {error}',
      'status.harmonizing': '멜로디에 어울리는 코드 반주 3가지 스타일을 생성하는 중입니다...',
      'status.harmonizedDone': '코드 반주 3가지 스타일 생성 완료 ({scope} · 마디당 최대 {maxChords}개 · {cadence}) - 아래에서 1번~3번 스타일을 선택해 들어보세요.',
      'status.harmonizeError': '코드 반주 생성 오류: {error}',
      'status.voicesSelected': '재생 성부 선택: {names}',
      'status.startBarChanged': '재생 시작 마디 선택: {label}',
      'status.maxChordsChanged': '한 마디 최대 코드 수 선택: {label}',
      'status.preparingFile': '{format} 파일을 준비하는 중입니다...',
      'status.saveFailed': '파일 저장 중 오류가 발생했습니다.',
      'status.savedLocal': "{format} 저장 완료 ('save files' 폴더 / {filename})",
      'status.downloadStarted': '{format} 다운로드 시작 ({filename})',
      'status.saveError': '저장 오류: {error}',
      'status.serverStopped': '피아고 서버가 종료되었습니다. 이제 브라우저 창을 닫으셔도 됩니다.',
      'status.emailCopied': '문의 이메일 주소가 복사되었습니다.',
      'status.emailCopyFailed': '자동 복사에 실패했습니다. 네이버 메일 아이디(pluskym)를 직접 입력해 주세요.',
      'status.rulesDownloaded': '{label} 텍스트 파일({filename}) 다운로드를 시작했습니다.',
      'status.sampleDownloaded': '샘플 텍스트 파일({filename}) 다운로드를 시작했습니다.',
      'status.sampleLoadError': '샘플을 불러오는 중 오류가 발생했습니다: {error}',

      // 2. 피아고를 소개합니다
      'intro.heading': '피아고를 소개합니다',
      'intro.lead': '피아고(Piago)는 시각장애인 작곡 입문자를 비롯해 복잡한 악보 사보 프로그램이 부담스러운 누구나, 익숙한 일반 텍스트 파일(.txt)만으로 멜로디와 화성을 스케치하고 피아노 소리로 바로 확인해 볼 수 있도록 만든 웹 프로그램입니다.',
      'intro.cardFeaturesTitle': '피아고로 할 수 있는 일',
      'intro.feat1Title': '텍스트 멜로디 검토 및 피아노 청취',
      'intro.feat1Body': '간단한 텍스트 표기 규칙으로 작성한 멜로디(.txt)의 박자·음정 오류를 자동 검토하고, 별도 악기 설치 없이 어쿠스틱 그랜드 피아노 음색으로 들어볼 수 있습니다. 원하는 마디부터 메트로놈과 함께 재생할 수도 있습니다.',
      'intro.feat2Title': '코드 반주 3가지 스타일 자동 생성',
      'intro.feat2Body': '작성한 멜로디에 어울리는 주3화음·부3화음·논다이아토닉 코드 반주를 3가지 스타일로 자동 제안합니다. 선택한 반주와 함께 들어보고, 마디별 코드 진행을 텍스트 파일로 저장해 차분히 확인할 수 있습니다.',
      'intro.feat3Title': '4성부 화성풀이(성부풀이) 청취',
      'intro.feat3Body': '소프라노·알토·테너·베이스 4성부로 작성한 화성풀이 텍스트 파일을 불러와, 전체 화음이나 원하는 성부만 골라 들으며 진행을 점검할 수 있습니다.',
      'intro.feat4Title': '사보 프로그램 파일 및 미디 파일 저장',
      'intro.feat4Body': '검토를 마친 멜로디, 코드 반주, 4성부 화성풀이를 MusicXML(.musicxml)과 표준 미디 파일(.mid)로 저장할 수 있습니다. MusicXML은 시벨리우스(Sibelius), 뮤즈스코어(MuseScore), 도리코(Dorico), 피날레(Finale) 등 주요 사보 프로그램들 사이에서 폭넓게 호환되는 표준 악보 파일 형식입니다.',
      'intro.cardStartTitle': '처음이신 분을 위한 시작 안내',
      'intro.cardStartBody': "텍스트 악보 작성 규칙을 처음부터 모두 외우지 않아도 괜찮습니다. 먼저 '텍스트 악보 샘플'에서 완성된 샘플을 피아고에 바로 첨부해 소리와 코드 반주를 체험해 보신 뒤, '텍스트 악보의 작성 규칙'에서 기본규칙부터 차근차근 익혀 보시는 것을 추천합니다.",
      'intro.goSamplesBtn': '텍스트 악보 샘플 둘러보기',
      'intro.goRulesBtn': '텍스트 악보의 작성 규칙 보기',
      'intro.cardContactTitle': '문의 및 의견 보내기',
      'intro.cardContactBody1': "피아고는 '솔개의 공방'에서 교육 및 학습 목적으로 누구나 자유롭게 사용할 수 있도록 제작했습니다.",
      'intro.cardContactBody2': "사용 중 궁금한 점, 개선 제안, 오류 제보 등 개발자에게 보내실 의견이 있으시면 이 페이지 맨 아래에 있는 '문의 메일 주소 복사' 버튼을 눌러 이메일 주소를 복사한 뒤 편하게 연락해 주세요.",

      // 3. 텍스트 악보의 작성 규칙 (프레임)
      'rules.heading': '텍스트 악보의 작성 규칙',
      'rules.lead': '피아고에 첨부할 텍스트 악보(.txt) 작성 방법을 기본규칙과 심화규칙으로 나누어 정리했습니다. 처음에는 기본규칙만으로 단선율 멜로디를 작성해 보시고, 익숙해진 뒤 심화규칙을 살펴보시면 부담 없이 익히실 수 있습니다.',
      'rules.downloadCardTitle': '텍스트 파일(.txt)로 내려받기',
      'rules.downloadCardBody': '원하시는 규칙을 일반 텍스트 파일(.txt)로 내려받아 평소 쓰시는 문서 편집기나 점자정보단말기 등에서 차분하게 읽어보실 수 있습니다.',
      'rules.downloadBasicBtn': '기본규칙 다운로드 (.txt)',
      'rules.downloadAdvancedBtn': '심화규칙 다운로드 (.txt)',
      'rules.downloadFullBtn': '전체 규칙 합본 다운로드 (.txt)',
      'rules.downloadBasicLabel': '기본규칙',
      'rules.downloadAdvancedLabel': '심화규칙',
      'rules.downloadFullLabel': '전체 규칙 합본',
      'rules.sampleHint': "실제로 작성된 텍스트 파일의 샘플은 '텍스트 악보 샘플' 페이지에서 확인하거나 다운받을 수 있습니다.",
      'rules.tabBasicBtn': '기본규칙 보기',
      'rules.tabAdvancedBtn': '심화규칙 보기',
      'rules.jumpAdvancedBtn': '심화규칙 이어서 보기',
      'rules.jumpBasicBtn': '기본규칙 다시 보기',
      'rules.notePrefix': '참고: ',
      'rules.exampleDefault': '작성 예시',

      // 4. 텍스트 악보 샘플 (프레임)
      'samples.heading': '텍스트 악보 샘플',
      'samples.lead': "작성 규칙을 모두 익히기 전이라도 완성된 샘플로 피아고를 먼저 체감해 보실 수 있습니다. 각 샘플의 텍스트 악보를 펼쳐서 확인하거나 파일(.txt)로 내려받을 수 있으며, '피아고에게 첨부해보기' 버튼을 누르면 해당 샘플이 바로 첨부되면서 피아고 메인 화면으로 전환됩니다.",
      'samples.goMainBtn': '피아고 사용하기 화면으로 이동',
      'samples.rulesUsedPrefix': '적용 규칙: ',
      'samples.attachBtn': '피아고에게 첨부해보기',
      'samples.attachBtnAria': '{title}, 피아고에게 첨부해보기',
      'samples.previewLabel': '텍스트 악보 원문 ({filename})',
      'samples.showTextBtn': '악보 텍스트 보기',
      'samples.hideTextBtn': '악보 텍스트 숨기기',
      'samples.toggleBtnAria': '{title}, {action}',
      'samples.downloadBtn': '파일 다운로드 (.txt)',
      'samples.downloadBtnAria': '{title}, 텍스트 파일 다운로드',

      // 하단 정보 영역
      'footer.about': '피아고 (Piago)',
      'footer.maker': "본 프로그램은 '솔개의 공방'에서 제작했습니다. 교육 및 학습 목적으로 자유로운 사용이 가능합니다.",
      'footer.contactPrefix': '프로그램에 대한 의견이나 문의는 ',
      'footer.contactStrong': 'pluskym (네이버 메일)',
      'footer.contactSuffix': '으로 부탁드립니다.',
      'footer.copyEmailBtn': '문의 메일 주소 복사',
      'footer.creditsPrefix': '피아노 음원: Salamander Grand Piano (Alexander Holm, ',

      // 파서 오류 및 위치 메시지
      'parser.encodingError': '텍스트 파일의 문자 인코딩을 읽을 수 없습니다. UTF-8 텍스트 파일로 저장해 주세요.',
      'parser.harmonyFormatError': '텍스트 파일의 내용 형식을 확인해 주십시오.',
      'parser.headerMissingAll': '기본 곡 정보를 입력해 주세요. (문서의 처음 4행에 제목, 조성, 박자, 빠르기가 모두 입력되어 있어야 합니다.)',
      'parser.headerDuplicate': '기본 곡 정보를 입력해 주세요. ({field} 항목이 중복 입력되었습니다.)',
      'parser.headerEmpty': '기본 곡 정보를 입력해 주세요. ({field} 내용이 비어 있습니다.)',
      'parser.headerBadKey': '기본 곡 정보를 입력해 주세요. (조성 표기를 확인할 수 없습니다. 예: 다장조, 가단조, 내림마장조)',
      'parser.headerBadTime': '기본 곡 정보를 입력해 주세요. (박자 표기를 확인할 수 없습니다. 예: 4/4, 3/4, 8분의 6박자)',
      'parser.headerBadTempo': "기본 곡 정보를 입력해 주세요. (빠르기는 '느리게, 조금느리게, 보통, 조금빠르게, 빠르게' 중 하나로 입력해 주세요.)",
      'parser.headerMissingFields': '기본 곡 정보를 입력해 주세요. (처음 4행에서 {fields} 정보를 확인할 수 없습니다.)',
      'parser.fieldTitle': '제목',
      'parser.fieldKey': '조성',
      'parser.fieldTime': '박자',
      'parser.fieldTempo': '빠르기',
      'parser.locBar': '{bar}마디',
      'parser.locBarLayer': '{bar}마디 (괄호 성부 {layer})',
      'parser.locVoice': '{voice}({line}행)',
      'parser.errDuration': '{loc}에서 박자 표기 규칙에 오류가 있습니다.',
      'parser.errTripletUnsupported': '{loc}에서 지원할 수 없는 3연음 형태입니다.',
      'parser.errTripletQuote': '{loc}에서 3연음 작은따옴표 표기가 올바르지 않습니다.',
      'parser.errTripletUnclosed': '{loc}에서 3연음의 닫는 작은따옴표가 누락되었습니다.',
      'parser.errPitch': '{loc}에서 음 표기에 오류가 있습니다.',
      'parser.errTie': '{loc}에서 음 표기(붙임줄)에 오류가 있습니다.',
      'parser.errHarmonyNoParen': '{loc}에서 화성풀이 모드에서는 괄호 화음 표기를 사용할 수 없습니다.',
      'parser.errHarmonyNoPlus': '{loc}에서 화성풀이 모드에서는 화음(+) 표기를 사용할 수 없습니다.',
      'parser.errCommaPos': '{loc}에서 박 구분(콤마) 위치가 맞지 않습니다.',
      'parser.errCommaSyntax': '{loc}에서 박 구분(콤마) 표기에 오류가 있습니다.',
      'parser.errCommaMissing': '{loc}에서 콤마(,)로 구분되지 않은 박자가 있습니다.',
      'parser.errOctaveTritone': '{loc}에서 옥타브 지정이 부족합니다.',
      'parser.errRange': '{loc}에서 음역(피아노 88건반 범위)을 벗어난 음정이 있습니다.',
      'parser.errPlusOctave': '{loc}에서 화음(+)이 포함된 행의 모든 음에는 옥타브를 표기해야 합니다.',
      'parser.errAfterPlusOctave': '{loc}에서 화음(+) 행 다음 마디의 첫 음에는 옥타브를 표기해야 합니다.',
      'parser.errLayerFirstOctave': '{loc}에서 괄호 성부의 첫 음에는 옥타브를 표기해야 합니다.',
      'parser.errLayerTieAmbiguous': '{loc}에서 이전 마디에 괄호 성부가 {count}개 있어 어느 성부를 붙임줄로 잇는지 알 수 없습니다. 빈 성부 자리에 쉼표 행을 넣어 줄 수를 맞춰 주세요.',
      'parser.errBarBeatMismatch': '{loc}에서 박자 합산이 맞지 않습니다.',
      'parser.errLeadingSpaceParen': '{line}행 괄호 화음 표기 앞에 불필요한 공백이 있습니다.',
      'parser.errParenBeforeBar1': '1마디보다 앞에 괄호 화음 행이 올 수 없습니다.',
      'parser.errParenUnclosed': "{bar}마디 괄호 성부의 닫는 괄호 ')' 표기가 올바르지 않습니다.",
      'parser.errNoMelody': '멜로디 내용이 입력되지 않았습니다. 5행 이후에 마디별 멜로디를 입력해 주세요.',
      'parser.errNoHarmonyNotes': '화성풀이에 연주할 음표가 없습니다. 각 성부에 음표를 입력해 주세요.',
      'parser.errSummaryExtra': ' 외 {extra}개 마디에 추가 오류가 있습니다.',
      'parser.errSummarySuffix': ' 검토해 주십시오.',
      'parser.harmonyLengthWarning': '성부별 전체 길이가 다릅니다 ({parts}). 재생은 그대로 진행되며, 시벨리우스 악보 저장 시 짧은 성부의 남은 부분은 쉼표로 채워집니다.',
      'parser.harmonyTimeDisplay': '마디 제한 없음 (악보 저장 시 4/4 기준)',
      'harmonizer.barLine': '{bar}마디: {chords}',
      'harmonizer.pickupDash': '- (못갖춘마디)',
    },

    en: {
      // Document meta, header, main nav
      'meta.title': 'Piago - Text Melody & 4-Part Harmony Sketch',
      'meta.description': 'A web app for validating and listening to text-based melodies and 4-part harmony on piano, generating 3 chord accompaniment styles, and exporting MusicXML (.musicxml) and MIDI (.mid) files.',
      'header.badge': 'Piago',
      'header.title': 'Text Melody & Harmony Sketch',
      'nav.aria': 'Main menu',
      'nav.main': 'Use Piago',
      'nav.intro': 'About Piago',
      'nav.apps': 'Other Programs',
      'nav.rules': 'Notation Rules',
      'nav.samples': 'Sample Scores',

      // 1. Use Piago (main view)
      'main.heading': 'Use Piago',
      'main.lead': 'Attach a melody or 4-part harmony text file (.txt) to check its notation, listen on acoustic piano, generate 3 chord accompaniment styles, and save as MusicXML (.musicxml) or MIDI (.mid).',
      'main.fileLabel': 'Attached text file',
      'main.noFile': "No file attached (press 'Attach Text File')",
      'main.attachBtn': 'Attach Text File',
      'main.statusTitle': 'Status',
      'main.statusIdle': 'Ready (please attach a melody or 4-part harmony text file)',
      'main.songInfoDefault': 'Score Info',
      'main.metaKeyLabel': 'Key:',
      'main.metaTimeLabel': 'Time:',
      'main.metaTempoLabel': 'Tempo:',
      'main.metaBarsLabel': 'Measures:',
      'main.metaFormatLabel': 'Format:',
      'main.metaHarmonyFormat': '4-Part Harmony',
      'main.metaLengthLabel': 'Total length:',
      'main.metaNotesLabel': 'Total notes:',
      'main.startBarLabel': 'Start from measure',
      'main.metronomeLabel': 'Metronome',
      'main.playMelodyBtn': 'Play Melody Only',
      'main.stopBtn': 'Stop',
      'main.harmonyPanelTitle': 'Generate Chord Accompaniment (Default: Primary Triads)',
      'main.useSecondaryLabel': 'Include secondary triads',
      'main.useNondiatonicLabel': 'Include non-diatonic chords (auto-enables secondary triads)',
      'main.useCadenceLabel': 'End final measure with a cadence',
      'main.maxChordsLabel': 'Max chords per measure',
      'main.maxChords1': 'Up to 1 per measure',
      'main.maxChords2': 'Up to 2 per measure',
      'main.maxChords3': 'Up to 3 per measure',
      'main.maxChords4': 'Up to 4 per measure',
      'main.harmonizeBtn': 'Generate 3 Accompaniment Styles',
      'main.harmonyResultsTitle': 'Select Accompaniment Style',
      'main.harmonyNoneLabel': 'Melody only (no accompaniment)',
      'main.playWithHarmonyBtn': 'Play with Selected Accompaniment',
      'main.voicePanelTitle': 'Select Voices to Play',
      'main.playHarmonyExBtn': 'Play Harmony',
      'main.saveTargetMelodyOnly': 'Save target: Melody only',
      'main.downloadMusicXmlBtn': 'Save MusicXML Score (.musicxml)',
      'main.downloadMidiBtn': 'Save MIDI (.mid)',
      'main.downloadChordTextBtn': 'Save Chord Progression Text (.txt)',
      'main.shutdownBtn': 'Quit Piago Server',

      // Dynamic labels
      'dyn.barsCount': '{bars} measures ({notes} notes)',
      'dyn.barsCountPickup': '{bars} measures (incl. pickup bar · {notes} notes)',
      'dyn.harmonyLength': '{beatsText} (approx. {seconds}s)',
      'dyn.totalNotes': '{notes} notes',
      'dyn.voiceOption': '{label} ({notes} notes · {beatsText})',
      'dyn.startBarFirst': 'Measure 1 (from start)',
      'dyn.startBarFirstPickup': 'Measure 1 (from start · pickup bar)',
      'dyn.startBarN': 'From measure {bar}',
      'dyn.harmonyNoneDesc': 'Play or save the melody alone without chord accompaniment.',
      'dyn.defaultFilenameStem': 'piago_melody',
      'dyn.harmonyFileSuffix': '_chords_style{id}',
      'dyn.allFourVoices': 'All 4 voices',
      'dyn.scopePrimary': 'Primary triads',
      'dyn.scopeSecondary': 'Primary & secondary triads',
      'dyn.scopeNondiatonic': 'Primary, secondary & non-diatonic',
      'dyn.cadenceOn': 'Cadence on',
      'dyn.cadenceOff': 'Cadence off',
      'dyn.formatChordText': 'Chord progression text (.txt)',
      'dyn.formatMusicXml': 'MusicXML score (.musicxml)',
      'dyn.formatMidi': 'MIDI (.mid)',

      // Dynamic status & alerts
      'status.stopped': 'Playback stopped. ({title})',
      'status.selectHarmonyFirst': 'Please select an accompaniment style first.',
      'status.noAudioSupport': 'Audio playback is not supported in this browser.',
      'status.noNotesAfterBar': 'There are no notes to play from measure {bar}.',
      'status.playingMelody': 'Playing {title} ({modePart}{startPart}{metroPart})...',
      'status.playStartPart': ', from measure {bar}',
      'status.playModeMelody': 'melody only',
      'status.playModeHarmony': 'with {styleName}',
      'status.playMetroPart': ', metronome on',
      'status.playDone': 'Playback finished. ({title})',
      'status.selectVoiceFirst': 'Please select at least one voice to play.',
      'status.noNotesInVoices': 'There are no notes to play in the selected voices.',
      'status.playingHarmonyEx': 'Playing {title} ({voices})...',
      'status.playHarmonyExDone': 'Playback finished. ({title} · {voices})',
      'status.nondiatonicLinked': 'Secondary triads were also enabled with non-diatonic chords.',
      'status.secondaryUnlinked': 'Non-diatonic chords were also disabled because secondary triads were unchecked.',
      'status.harmonyStyleSelected': "Selected {styleName}. Press 'Play with Selected Accompaniment' to listen.",
      'status.harmonyStyleNone': 'Switched to melody only (no accompaniment).',
      'status.harmonyExLoaded': '{prefix} ({title} · 4-part · {tempo} · {beatsText}) - Select voices below and listen.',
      'status.melodyLoaded': '{prefix} ({title} · {key} · {timeSig} · {tempo} · {bars} measures) - Play the melody or generate chord accompaniment below.',
      'status.prefixSample': 'Sample attached',
      'status.prefixHarmonyDone': '4-part harmony validated',
      'status.prefixMelodyDone': 'Validation complete',
      'status.onlyTxtAllowed': 'Only plain text files (.txt) can be attached. Please choose a .txt file.',
      'status.emptyFile': 'The file is empty. Please enter the song info and melody.',
      'status.fileTooLarge': 'The file is too large. Please attach a text file of 2MB or smaller.',
      'status.validatingFile': 'Checking notation rules... ({filename})',
      'status.unexpectedError': 'An error occurred: {error}',
      'status.harmonizing': 'Generating 3 chord accompaniment styles...',
      'status.harmonizedDone': '3 accompaniment styles ready ({scope} · up to {maxChords}/measure · {cadence}) - Choose Style 1 to 3 below to listen.',
      'status.harmonizeError': 'Accompaniment generation error: {error}',
      'status.voicesSelected': 'Selected voices: {names}',
      'status.startBarChanged': 'Start measure selected: {label}',
      'status.maxChordsChanged': 'Max chords per measure selected: {label}',
      'status.preparingFile': 'Preparing {format}...',
      'status.saveFailed': 'An error occurred while saving the file.',
      'status.savedLocal': "Saved {format} ('save files' folder / {filename})",
      'status.downloadStarted': 'Started downloading {format} ({filename})',
      'status.saveError': 'Save error: {error}',
      'status.serverStopped': 'Piago server has stopped. You may close this browser window.',
      'status.emailCopied': 'Contact email address copied to clipboard.',
      'status.emailCopyFailed': 'Automatic copy failed. Please email pluskym on Naver Mail directly.',
      'status.rulesDownloaded': 'Started downloading {label} text file ({filename}).',
      'status.sampleDownloaded': 'Started downloading sample text file ({filename}).',
      'status.sampleLoadError': 'Error loading sample: {error}',

      // 2. About Piago
      'intro.heading': 'About Piago',
      'intro.lead': 'Piago is a web app designed for blind and visually impaired beginner composers—and anyone who finds notation editors overwhelming—to sketch melodies and harmony using plain text files (.txt) and hear them immediately on piano.',
      'intro.cardFeaturesTitle': 'What You Can Do with Piago',
      'intro.feat1Title': 'Check Text Melodies & Listen on Piano',
      'intro.feat1Body': 'Automatically validates rhythm and pitch rules in your text melody (.txt) and plays it with an acoustic grand piano sound without installing extra instruments. You can also play from any measure with a metronome.',
      'intro.feat2Title': 'Generate 3 Chord Accompaniment Styles',
      'intro.feat2Body': 'Automatically suggests 3 styles of chord accompaniment using primary triads, secondary triads, and non-diatonic chords. Listen with accompaniment and save the measure-by-measure chord progression as a text file.',
      'intro.feat3Title': 'Listen to 4-Part Harmony Exercises',
      'intro.feat3Body': 'Load a 4-part harmony text file written for Soprano, Alto, Tenor, and Bass, and listen to all voices together or isolate specific voices to review voice leading.',
      'intro.feat4Title': 'Export Notation & MIDI Files',
      'intro.feat4Body': 'Export validated melodies, chord accompaniments, and 4-part harmony as MusicXML (.musicxml) and standard MIDI (.mid). MusicXML is a standard score format widely compatible with Sibelius, MuseScore, Dorico, Finale, and other notation software.',
      'intro.cardStartTitle': 'Getting Started',
      'intro.cardStartBody': "You don't need to memorize every rule first. Try attaching a ready-made score in 'Sample Scores' to hear Piago in action, then learn step by step starting with the Basic Rules in 'Notation Rules'.",
      'intro.goSamplesBtn': 'Browse Sample Scores',
      'intro.goRulesBtn': 'Read Notation Rules',
      'intro.cardContactTitle': 'Contact & Feedback',
      'intro.cardContactBody1': "Piago is created by 'Solgae Workshop' and is free to use for education and learning.",
      'intro.cardContactBody2': "If you have questions, suggestions, or bug reports, press 'Copy Contact Email' at the bottom of this page to copy the email address and reach out anytime.",

      // 3. Notation Rules (frame)
      'rules.heading': 'Notation Rules',
      'rules.lead': 'Learn how to write text scores (.txt) for Piago, organized into Basic Rules and Advanced Rules. Start with Basic Rules for simple melodies, then explore Advanced Rules when ready.',
      'rules.downloadCardTitle': 'Download as Text File (.txt)',
      'rules.downloadCardBody': 'Download the rules as plain text (.txt) to read comfortably in your preferred editor or braille display.',
      'rules.downloadBasicBtn': 'Download Basic Rules (.txt)',
      'rules.downloadAdvancedBtn': 'Download Advanced Rules (.txt)',
      'rules.downloadFullBtn': 'Download Complete Rules (.txt)',
      'rules.downloadBasicLabel': 'Basic Rules',
      'rules.downloadAdvancedLabel': 'Advanced Rules',
      'rules.downloadFullLabel': 'Complete Rules',
      'rules.sampleHint': "You can view, download, or directly try complete example files on the 'Sample Scores' page.",
      'rules.tabBasicBtn': 'View Basic Rules',
      'rules.tabAdvancedBtn': 'View Advanced Rules',
      'rules.jumpAdvancedBtn': 'Continue to Advanced Rules',
      'rules.jumpBasicBtn': 'Back to Basic Rules',
      'rules.notePrefix': 'Note: ',
      'rules.exampleDefault': 'Example',

      // 4. Sample Scores (frame)
      'samples.heading': 'Sample Scores',
      'samples.lead': "Experience Piago right away using ready-made sample scores. You can expand any sample to read its text, download it as .txt, or press 'Attach to Piago' to load it immediately on the main screen.",
      'samples.goMainBtn': 'Go to Use Piago',
      'samples.rulesUsedPrefix': 'Rules used: ',
      'samples.attachBtn': 'Attach to Piago',
      'samples.attachBtnAria': '{title}, Attach to Piago',
      'samples.previewLabel': 'Text score source ({filename})',
      'samples.showTextBtn': 'Show Score Text',
      'samples.hideTextBtn': 'Hide Score Text',
      'samples.toggleBtnAria': '{title}, {action}',
      'samples.downloadBtn': 'Download File (.txt)',
      'samples.downloadBtnAria': '{title}, Download text file',

      // Footer
      'footer.about': 'Piago',
      'footer.maker': "Created by 'Solgae Workshop'. Free to use for educational and learning purposes.",
      'footer.contactPrefix': 'For feedback or inquiries, please contact ',
      'footer.contactStrong': 'pluskym (Naver Mail)',
      'footer.contactSuffix': '.',
      'footer.copyEmailBtn': 'Copy Contact Email',
      'footer.creditsPrefix': 'Piano samples: Salamander Grand Piano (Alexander Holm, ',

      // Parser errors & labels
      'parser.encodingError': 'Could not read the file encoding. Please save the file as UTF-8 text.',
      'parser.harmonyFormatError': 'Please check the format of your text file.',
      'parser.headerMissingAll': 'Please enter the basic song info. (The first 4 lines must contain title, key, time signature, and tempo, values only.)',
      'parser.headerDuplicate': 'Please enter the basic song info. (Duplicate {field} entry.)',
      'parser.headerEmpty': 'Please enter the basic song info. ({field} is empty.)',
      'parser.headerBadKey': 'Please enter the basic song info. (Invalid key format. Example: c major, d # minor, g flat minor, b t minor)',
      'parser.headerBadTime': 'Please enter the basic song info. (Invalid time signature. Example: 2/4, 3/4, 4/4, 6/8)',
      'parser.headerBadTempo': 'Please enter the basic song info. (Tempo must be one of: s, ms, m, mf, f.)',
      'parser.headerMissingFields': 'Please enter the basic song info. (Could not find {fields} in the first 4 lines.)',
      'parser.fieldTitle': 'title',
      'parser.fieldKey': 'key',
      'parser.fieldTime': 'time signature',
      'parser.fieldTempo': 'tempo',
      'parser.locBar': 'Measure {bar}',
      'parser.locBarLayer': 'Measure {bar} (voice {layer})',
      'parser.locVoice': '{voice} (line {line})',
      'parser.errDuration': 'Invalid duration notation in {loc}.',
      'parser.errTripletUnsupported': 'Unsupported triplet form in {loc}.',
      'parser.errTripletQuote': 'Invalid triplet quotation mark in {loc}.',
      'parser.errTripletUnclosed': 'Missing closing quotation mark for triplet in {loc}.',
      'parser.errPitch': 'Invalid note notation in {loc}.',
      'parser.errTie': 'Invalid tie (~) notation in {loc}.',
      'parser.errHarmonyNoParen': 'Parenthesized voices (...) are not allowed in 4-part harmony mode ({loc}).',
      'parser.errHarmonyNoPlus': 'Chord (+) notation is not allowed in 4-part harmony mode ({loc}).',
      'parser.errCommaPos': 'Invalid beat separator (comma) position in {loc}.',
      'parser.errCommaSyntax': 'Invalid beat separator (comma) syntax in {loc}.',
      'parser.errCommaMissing': 'Missing beat separator comma (,) in {loc}.',
      'parser.errOctaveTritone': 'Octave number required for ambiguous tritone interval in {loc}.',
      'parser.errRange': 'Note out of 88-key piano range (0a–8c) in {loc}.',
      'parser.errPlusOctave': 'All notes on a line containing chord (+) must specify an octave in {loc}.',
      'parser.errAfterPlusOctave': 'The first note of the measure following a chord (+) line must specify an octave in {loc}.',
      'parser.errLayerFirstOctave': 'The first note of a parenthesized voice must specify an octave in {loc}.',
      'parser.errLayerTieAmbiguous': 'Ambiguous tie (~) in {loc}: the previous measure has {count} parenthesized voices. Add rest lines to match the number of voices.',
      'parser.errBarBeatMismatch': 'Total beats do not match the time signature in {loc}.',
      'parser.errLeadingSpaceParen': 'Unexpected leading space before parenthesized voice on line {line}.',
      'parser.errParenBeforeBar1': 'A parenthesized voice line cannot appear before measure 1.',
      'parser.errParenUnclosed': "Missing or invalid closing parenthesis ')' in measure {bar}.",
      'parser.errNoMelody': 'No melody content found. Please enter measure lines starting from line 5.',
      'parser.errNoHarmonyNotes': 'No playable notes found in the 4-part harmony file.',
      'parser.errSummaryExtra': ' ({extra} more errors omitted.)',
      'parser.errSummarySuffix': ' Please review your text file.',
      'parser.harmonyLengthWarning': 'Voice lengths differ ({parts}). Playback will proceed as written, and shorter voices will be padded with rests when exporting MusicXML.',
      'parser.harmonyTimeDisplay': 'Free measure length (saved in 4/4)',
      'harmonizer.barLine': 'Bar {bar}: {chords}',
      'harmonizer.pickupDash': '- (Pickup bar)',
    },

    ja: {
      // ドキュメントメタ・ヘッダー・メインメニュー
      'meta.title': 'ピアゴ (Piago) - テキストメロディ・4声和声スケッチ',
      'meta.description': 'テキストで作成したメロディや4声和声課題をピアノ音色で試聴し、3種類のコード伴奏やMusicXML(.musicxml)・MIDI(.mid)を保存できるウェブアプリ、ピアゴ(Piago)',
      'header.badge': 'ピアゴ (Piago)',
      'header.title': 'テキストメロディ・和声スケッチ',
      'nav.aria': 'メインメニュー',
      'nav.main': 'ピアゴを使う',
      'nav.intro': 'ピアゴについて',
      'nav.apps': '他のプログラム',
      'nav.rules': 'テキスト楽譜の記法ルール',
      'nav.samples': 'テキスト楽譜サンプル',

      // 1. ピアゴを使う (メイン画面)
      'main.heading': 'ピアゴを使う',
      'main.lead': 'メロディまたは4声和声課題のテキストファイル(.txt)を添付して記法をチェックし、ピアノで試聴したあと、3種類のコード伴奏を生成したりMusicXML(.musicxml)やMIDI(.mid)として保存できます。',
      'main.fileLabel': '添付されたテキストファイル',
      'main.noFile': '添付ファイルなし（「テキストファイルを添付」ボタンを押してください）',
      'main.attachBtn': 'テキストファイルを添付',
      'main.statusTitle': 'ステータスメッセージ',
      'main.statusIdle': '待機中（メロディまたは4声和声のテキストファイルを添付してください）',
      'main.songInfoDefault': '曲の情報',
      'main.metaKeyLabel': '調:',
      'main.metaTimeLabel': '拍子:',
      'main.metaTempoLabel': '速さ:',
      'main.metaBarsLabel': '小節数:',
      'main.metaFormatLabel': '形式:',
      'main.metaHarmonyFormat': '4声和声課題',
      'main.metaLengthLabel': '全体の長さ:',
      'main.metaNotesLabel': '総音符数:',
      'main.startBarLabel': '再生開始小節',
      'main.metronomeLabel': 'メトロノーム',
      'main.playMelodyBtn': 'メロディのみ再生',
      'main.stopBtn': '停止',
      'main.harmonyPanelTitle': 'コード伴奏を作成（基本：主要三和音）',
      'main.useSecondaryLabel': '副三和音を含める',
      'main.useNondiatonicLabel': 'ノンダイアトニックコードを含める（副三和音を自動選択）',
      'main.useCadenceLabel': '最後の小節を終止でまとめる',
      'main.maxChordsLabel': '1小節あたりの最大コード数',
      'main.maxChords1': '1小節に最大1個',
      'main.maxChords2': '1小節に最大2個',
      'main.maxChords3': '1小節に最大3個',
      'main.maxChords4': '1小節に最大4個',
      'main.harmonizeBtn': 'コード伴奏を3スタイル作成',
      'main.harmonyResultsTitle': 'コード伴奏スタイルを選択',
      'main.harmonyNoneLabel': '伴奏なしでメロディのみ使用',
      'main.playWithHarmonyBtn': '選択した伴奏と一緒に再生',
      'main.voicePanelTitle': '再生する声部を選択',
      'main.playHarmonyExBtn': '和音を再生',
      'main.saveTargetMelodyOnly': '現在の保存対象：メロディ単独',
      'main.downloadMusicXmlBtn': 'MusicXML楽譜(.musicxml)を保存',
      'main.downloadMidiBtn': 'MIDI(.mid)を保存',
      'main.downloadChordTextBtn': 'コード進行テキスト(.txt)を保存',
      'main.shutdownBtn': 'ピアゴサーバーを終了',

      // 動的テキスト
      'dyn.barsCount': '全{bars}小節（{notes}音）',
      'dyn.barsCountPickup': '全{bars}小節（アウフタクト含む・{notes}音）',
      'dyn.harmonyLength': '{beatsText}（約{seconds}秒）',
      'dyn.totalNotes': '全{notes}音',
      'dyn.voiceOption': '{label}（{notes}音・{beatsText}）',
      'dyn.startBarFirst': '1小節（最初から）',
      'dyn.startBarFirstPickup': '1小節（最初から・アウフタクト）',
      'dyn.startBarN': '{bar}小節から',
      'dyn.harmonyNoneDesc': '伴奏を含めず、メロディのみで再生または保存します。',
      'dyn.defaultFilenameStem': 'piago_melody',
      'dyn.harmonyFileSuffix': '_伴奏_スタイル{id}',
      'dyn.allFourVoices': '4声すべて',
      'dyn.scopePrimary': '主要三和音',
      'dyn.scopeSecondary': '主要・副三和音',
      'dyn.scopeNondiatonic': '主要・副三和音・ノンダイアトニック',
      'dyn.cadenceOn': '終止あり',
      'dyn.cadenceOff': '終止なし',
      'dyn.formatChordText': 'コード進行テキスト(.txt)',
      'dyn.formatMusicXml': 'MusicXML楽譜(.musicxml)',
      'dyn.formatMidi': 'MIDI(.mid)',

      // 動的ステータス・通知
      'status.stopped': '再生を停止しました。（{title}）',
      'status.selectHarmonyFirst': '先にコード伴奏スタイルを選択してください。',
      'status.noAudioSupport': 'このブラウザでは音声再生機能を使用できません。',
      'status.noNotesAfterBar': '{bar}小節以降に再生できる音符がありません。',
      'status.playingMelody': '{title}を{startPart}{modePart}{metroPart}再生しています...',
      'status.playStartPart': '{bar}小節から',
      'status.playModeMelody': 'メロディのみで',
      'status.playModeHarmony': '{styleName}の伴奏付きで',
      'status.playMetroPart': '（メトロノーム有効）',
      'status.playDone': '再生が完了しました。（{title}）',
      'status.selectVoiceFirst': '再生する声部を1つ以上選択してください。',
      'status.noNotesInVoices': '選択した声部に再生できる音符がありません。',
      'status.playingHarmonyEx': '{title}（{voices}）を再生しています...',
      'status.playHarmonyExDone': '再生が完了しました。（{title}・{voices}）',
      'status.nondiatonicLinked': 'ノンダイアトニックコードを選択したため、副三和音も自動で選択されました。',
      'status.secondaryUnlinked': '副三和音を解除したため、ノンダイアトニックコードも自動で解除されました。',
      'status.harmonyStyleSelected': '{styleName}を選択しました。「選択した伴奏と一緒に再生」で確認してください。',
      'status.harmonyStyleNone': '伴奏なしのメロディ単独に切り替えました。',
      'status.harmonyExLoaded': '{prefix}（{title}・4声・{tempo}・{beatsText}）- 再生する声部を選んで和音を確認してください。',
      'status.melodyLoaded': '{prefix}（{title}・{key}・{timeSig}・{tempo}・全{bars}小節）- メロディを聴くか、下でコード伴奏を作成してください。',
      'status.prefixSample': 'サンプル添付完了',
      'status.prefixHarmonyDone': '4声和声チェック完了',
      'status.prefixMelodyDone': 'チェック完了',
      'status.onlyTxtAllowed': 'テキストファイル(.txt)のみ添付できます。.txtファイルを選択してください。',
      'status.emptyFile': 'ファイルが空です。曲の基本情報とメロディを入力してください。',
      'status.fileTooLarge': 'ファイルサイズが大きすぎます。2MB以下のテキストファイルを添付してください。',
      'status.validatingFile': '記法ルールを確認しています...（{filename}）',
      'status.unexpectedError': 'エラーが発生しました：{error}',
      'status.harmonizing': 'メロディに合う3種類のコード伴奏を生成しています...',
      'status.harmonizedDone': 'コード伴奏3スタイルを作成しました（{scope}・1小節最大{maxChords}個・{cadence}）- 下からスタイル1〜3を選んで試聴してください。',
      'status.harmonizeError': 'コード伴奏生成エラー：{error}',
      'status.voicesSelected': '選択中の声部：{names}',
      'status.startBarChanged': '再生開始小節を選択：{label}',
      'status.maxChordsChanged': '1小節あたりの最大コード数を選択：{label}',
      'status.preparingFile': '{format}を準備しています...',
      'status.saveFailed': 'ファイルの保存中にエラーが発生しました。',
      'status.savedLocal': '{format}を保存しました（save files フォルダ / {filename}）',
      'status.downloadStarted': '{format}のダウンロードを開始しました（{filename}）',
      'status.saveError': '保存エラー：{error}',
      'status.serverStopped': 'ピアゴサーバーを終了しました。ブラウザのウィンドウを閉じても大丈夫です。',
      'status.emailCopied': 'お問い合わせメールアドレスをコピーしました。',
      'status.emailCopyFailed': '自動コピーに失敗しました。NaverメールのID（pluskym）を直接入力してください。',
      'status.rulesDownloaded': '{label}のテキストファイル（{filename}）のダウンロードを開始しました。',
      'status.sampleDownloaded': 'サンプルテキストファイル（{filename}）のダウンロードを開始しました。',
      'status.sampleLoadError': 'サンプルの読み込み中にエラーが発生しました：{error}',

      // 2. ピアゴについて
      'intro.heading': 'ピアゴについて',
      'intro.lead': 'ピアゴ(Piago)は、視覚障害のある作曲初心者をはじめ、複雑な楽譜作成ソフトに負担を感じるすべての方が、普段お使いのテキストファイル(.txt)だけでメロディや和声をスケッチし、すぐにピアノの音色で確かめられるウェブアプリです。',
      'intro.cardFeaturesTitle': 'ピアゴでできること',
      'intro.feat1Title': 'テキストメロディのチェックとピアノ試聴',
      'intro.feat1Body': 'シンプルなテキスト記法で書いたメロディ(.txt)の拍子・音程エラーを自動チェックし、外部音源なしでアコースティック・グランドピアノの音色で再生できます。指定した小節からメトロノーム付きで再生することも可能です。',
      'intro.feat2Title': 'コード伴奏3スタイルの自動生成',
      'intro.feat2Body': 'メロディに合う主要三和音・副三和音・ノンダイアトニックコードの伴奏を3つのスタイルで自動提案します。伴奏付きで試聴したり、小節ごとのコード進行をテキストファイルで保存してじっくり確認できます。',
      'intro.feat3Title': '4声和声課題の試聴',
      'intro.feat3Body': 'ソプラノ・アルト・テナー・バスの4声で書かれた和声課題のテキストファイルを読み込み、全声部または選んだ声部だけを聴きながら進行を確認できます。',
      'intro.feat4Title': '楽譜ソフト用ファイルおよびMIDI保存',
      'intro.feat4Body': 'チェック済みのメロディ、コード伴奏、4声和声課題をMusicXML(.musicxml)と標準MIDI(.mid)で保存できます。MusicXMLはSibelius、MuseScore、Dorico、Finaleなどの主要楽譜作成ソフト間で広く互換性のある標準楽譜形式です。',
      'intro.cardStartTitle': '初めての方へのご案内',
      'intro.cardStartBody': '最初からすべての記法ルールを覚える必要はありません。まずは「テキスト楽譜サンプル」で完成サンプルをそのままピアゴに添付して音色やコード伴奏を体験し、そのあと「テキスト楽譜の記法ルール」の基本ルールから少しずつ進めることをおすすめします。',
      'intro.goSamplesBtn': 'テキスト楽譜サンプルを見る',
      'intro.goRulesBtn': 'テキスト楽譜の記法ルールを見る',
      'intro.cardContactTitle': 'お問い合わせ・ご意見',
      'intro.cardContactBody1': 'ピアゴは「ソルゲの工房」が教育・学習目的でどなたでも自由に使えるよう制作しました。',
      'intro.cardContactBody2': 'ご不明な点や改善のご提案、不具合の報告などがありましたら、このページ最下部の「お問い合わせメールアドレスをコピー」ボタンからメールアドレスをコピーしてご連絡ください。',

      // 3. テキスト楽譜の記法ルール（フレーム）
      'rules.heading': 'テキスト楽譜の記法ルール',
      'rules.lead': 'ピアゴに添付するテキスト楽譜(.txt)の書き方を、基本ルールと応用ルールに分けてまとめました。最初は基本ルールだけで単旋律メロディを作成し、慣れてから応用ルールへ進むと無理なく習得できます。',
      'rules.downloadCardTitle': 'テキストファイル(.txt)でダウンロード',
      'rules.downloadCardBody': 'ご希望のルールをテキストファイル(.txt)として保存し、普段お使いのエディタや点字ディスプレイなどで落ち着いて読むことができます。',
      'rules.downloadBasicBtn': '基本ルールをダウンロード (.txt)',
      'rules.downloadAdvancedBtn': '応用ルールをダウンロード (.txt)',
      'rules.downloadFullBtn': '全ルールまとめをダウンロード (.txt)',
      'rules.downloadBasicLabel': '基本ルール',
      'rules.downloadAdvancedLabel': '応用ルール',
      'rules.downloadFullLabel': '全ルールまとめ',
      'rules.sampleHint': '実際のテキスト楽譜の例は「テキスト楽譜サンプル」ページで確認・ダウンロードできます。',
      'rules.tabBasicBtn': '基本ルールを見る',
      'rules.tabAdvancedBtn': '応用ルールを見る',
      'rules.jumpAdvancedBtn': '続けて応用ルールを見る',
      'rules.jumpBasicBtn': '基本ルールに戻る',
      'rules.notePrefix': '参考：',
      'rules.exampleDefault': '記述例',

      // 4. テキスト楽譜サンプル（フレーム）
      'samples.heading': 'テキスト楽譜サンプル',
      'samples.lead': '記法ルールをすべて覚える前でも、完成サンプルでピアゴの動作を体験できます。各サンプルのテキストを開いて確認したり(.txt)保存できるほか、「ピアゴに添付して試す」ボタンを押すとすぐにメイン画面へ読み込まれます。',
      'samples.goMainBtn': '「ピアゴを使う」画面へ移動',
      'samples.rulesUsedPrefix': '使用ルール：',
      'samples.attachBtn': 'ピアゴに添付して試す',
      'samples.attachBtnAria': '{title}、ピアゴに添付して試す',
      'samples.previewLabel': 'テキスト楽譜原文（{filename}）',
      'samples.showTextBtn': '楽譜テキストを表示',
      'samples.hideTextBtn': '楽譜テキストを隠す',
      'samples.toggleBtnAria': '{title}、{action}',
      'samples.downloadBtn': 'ファイルをダウンロード (.txt)',
      'samples.downloadBtnAria': '{title}、テキストファイルをダウンロード',

      // フッター
      'footer.about': 'ピアゴ (Piago)',
      'footer.maker': '本プログラムは「ソルゲの工房」が制作しました。教育・学習目的で自由にご利用いただけます。',
      'footer.contactPrefix': 'ご意見やお問い合わせは ',
      'footer.contactStrong': 'pluskym（Naverメール）',
      'footer.contactSuffix': ' までお願いします。',
      'footer.copyEmailBtn': 'お問い合わせメールアドレスをコピー',
      'footer.creditsPrefix': 'ピアノ音源: Salamander Grand Piano (Alexander Holm, ',

      // パーサーエラー・位置ラベル
      'parser.encodingError': 'テキストファイルの文字コードを読み込めませんでした。UTF-8形式で保存してください。',
      'parser.harmonyFormatError': 'テキストファイルの記述形式を確認してください。',
      'parser.headerMissingAll': '曲の基本情報を入力してください。（最初の4行にタイトル・調・拍子・速さを値のみで入力する必要があります。）',
      'parser.headerDuplicate': '曲の基本情報を入力してください。（{field}が重複しています。）',
      'parser.headerEmpty': '曲の基本情報を入力してください。（{field}が空です。）',
      'parser.headerBadKey': '曲の基本情報を入力してください。（調の表記を確認してください。例：c major, d # minor, g flat minor, b t minor）',
      'parser.headerBadTime': '曲の基本情報を入力してください。（拍子の表記を確認してください。例：2/4, 3/4, 4/4, 6/8）',
      'parser.headerBadTempo': '曲の基本情報を入力してください。（速さは s, ms, m, mf, f のいずれかで入力してください。）',
      'parser.headerMissingFields': '曲の基本情報を入力してください。（最初の4行で{fields}を確認できませんでした。）',
      'parser.fieldTitle': 'タイトル',
      'parser.fieldKey': '調',
      'parser.fieldTime': '拍子',
      'parser.fieldTempo': '速さ',
      'parser.locBar': '{bar}小節',
      'parser.locBarLayer': '{bar}小節（かっこ声部 {layer}）',
      'parser.locVoice': '{voice}（{line}行目）',
      'parser.errDuration': '{loc}で音価（拍）の記法に誤りがあります。',
      'parser.errTripletUnsupported': '{loc}で対応していない3連符の形式です。',
      'parser.errTripletQuote': '{loc}で3連符の引用符の表記が正しくありません。',
      'parser.errTripletUnclosed': '{loc}で3連符の閉じ引用符が抜けています。',
      'parser.errPitch': '{loc}で音の表記に誤りがあります。',
      'parser.errTie': '{loc}でタイ（~）の表記に誤りがあります。',
      'parser.errHarmonyNoParen': '{loc}で4声和声モードではかっこ声部(...)を使用できません。',
      'parser.errHarmonyNoPlus': '{loc}で4声和声モードでは和音(+)を使用できません。',
      'parser.errCommaPos': '{loc}で拍区切り（カンマ）の位置が合っていません。',
      'parser.errCommaSyntax': '{loc}で拍区切り（カンマ）の表記に誤りがあります。',
      'parser.errCommaMissing': '{loc}でカンマ(,)で区切られていない拍があります。',
      'parser.errOctaveTritone': '{loc}で増4度・減5度のためオクターブ指定が必要です。',
      'parser.errRange': '{loc}でピアノ88鍵（0a〜8c）の音域を超えた音があります。',
      'parser.errPlusOctave': '{loc}で和音(+)を含む行のすべての音にはオクターブを指定する必要があります。',
      'parser.errAfterPlusOctave': '{loc}で和音(+)を含む行の次の小節の最初の音にはオクターブを指定する必要があります。',
      'parser.errLayerFirstOctave': '{loc}でかっこ声部の最初の音にはオクターブを指定する必要があります。',
      'parser.errLayerTieAmbiguous': '{loc}で前の小節にかっこ声部が{count}つあるため、どの声部をタイでつなぐか特定できません。空の声部に休符行を入れて行数を合わせてください。',
      'parser.errBarBeatMismatch': '{loc}で小節の拍数合計が拍子と一致しません。',
      'parser.errLeadingSpaceParen': '{line}行目のかっこ声部の前に不要な空白があります。',
      'parser.errParenBeforeBar1': '1小節より前にかっこ声部の行を置くことはできません。',
      'parser.errParenUnclosed': '{bar}小節のかっこ声部の閉じかっこ「)」が正しくありません。',
      'parser.errNoMelody': 'メロディが入力されていません。5行目以降に各小節のメロディを入力してください。',
      'parser.errNoHarmonyNotes': '4声和声ファイルに再生できる音符がありません。各声部に音符を入力してください。',
      'parser.errSummaryExtra': ' ほか{extra}件のエラーがあります。',
      'parser.errSummarySuffix': ' 内容を確認してください。',
      'parser.harmonyLengthWarning': '声部ごとの長さが異なります（{parts}）。再生はそのまま行われ、MusicXML保存時には短い声部の残りが休符で補完されます。',
      'parser.harmonyTimeDisplay': '小節制限なし（楽譜保存時は4/4基準）',
      'harmonizer.barLine': '{bar}小節: {chords}',
      'harmonizer.pickupDash': '- (アウフタクト)',
    },
  };

  let currentLang = DEFAULT_LANG;
  const listeners = new Set();

  function normalizeLang(lang) {
    if (typeof lang !== 'string') return DEFAULT_LANG;
    const lower = lang.trim().toLowerCase();
    return SUPPORTED_LANGS.includes(lower) ? lower : DEFAULT_LANG;
  }

  function readStoredLang() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved && SUPPORTED_LANGS.includes(saved)) {
          return saved;
        }
      }
    } catch (_) {
      // 프라이빗 브라우징 등 localStorage 접근 제한 환경 무시
    }
    return DEFAULT_LANG;
  }

  function writeStoredLang(lang) {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(STORAGE_KEY, lang);
      }
    } catch (_) {
      // 저장 불가 환경에서도 런타임 언어 전환은 정상 유지
    }
  }

  function syncDocumentLang(lang) {
    if (typeof document !== 'undefined' && document.documentElement) {
      const info = LANGUAGES[lang] || LANGUAGES[DEFAULT_LANG];
      document.documentElement.setAttribute('lang', info.htmlLang);
    }
  }

  function getLanguage() {
    return currentLang;
  }

  function getLanguageInfo(lang) {
    const code = lang ? normalizeLang(lang) : currentLang;
    return LANGUAGES[code];
  }

  function getParserMode(lang) {
    return getLanguageInfo(lang).parserMode;
  }

  function t(key, params = null, lang = null) {
    const code = lang ? normalizeLang(lang) : currentLang;
    const dict = MESSAGES[code] || MESSAGES[DEFAULT_LANG];
    let template = Object.prototype.hasOwnProperty.call(dict, key)
      ? dict[key]
      : (MESSAGES[DEFAULT_LANG][key] !== undefined ? MESSAGES[DEFAULT_LANG][key] : key);

    if (params && typeof params === 'object') {
      template = String(template).replace(/\{(\w+)\}/g, (match, name) => (
        Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : match
      ));
    }
    return template;
  }

  function formatKeyDisplay(keyInfo, lang = null) {
    if (!keyInfo) return '-';
    const code = lang ? normalizeLang(lang) : currentLang;
    if (code === 'ko') {
      return keyInfo.display_name || `${keyInfo.korean_name} (${keyInfo.english_name})`;
    }
    if (code === 'ja') {
      const jaName = JA_KEY_NAMES[keyInfo.english_name];
      return jaName ? `${jaName} (${keyInfo.english_name})` : keyInfo.english_name;
    }
    return keyInfo.english_name || keyInfo.display_name || '-';
  }

  function formatKeyShort(keyInfo, lang = null) {
    if (!keyInfo) return '-';
    const code = lang ? normalizeLang(lang) : currentLang;
    if (code === 'ko') return keyInfo.korean_name || keyInfo.english_name;
    if (code === 'ja') return JA_KEY_NAMES[keyInfo.english_name] || keyInfo.english_name;
    return keyInfo.english_name || keyInfo.korean_name || '-';
  }

  function formatTimeSigDisplay(tsInfo, lang = null, isHarmonyExercise = false) {
    if (!tsInfo) return '-';
    const code = lang ? normalizeLang(lang) : currentLang;
    if (isHarmonyExercise) {
      return t('parser.harmonyTimeDisplay', null, code);
    }
    const num = tsInfo.numerator;
    const den = tsInfo.denominator;
    if (code === 'ko') return `${den}분의 ${num}박자 (${num}/${den})`;
    if (code === 'ja') return `${den}分の${num}拍子 (${num}/${den})`;
    return `${num}/${den}`;
  }

  function formatTimeSigShort(tsInfo, lang = null) {
    if (!tsInfo) return '-';
    const code = lang ? normalizeLang(lang) : currentLang;
    const num = tsInfo.numerator;
    const den = tsInfo.denominator;
    if (code === 'ko') return `${den}분의 ${num}박자`;
    if (code === 'ja') return `${den}分の${num}拍子`;
    return `${num}/${den}`;
  }

  function resolveTempoLevelKey(tempoInfo) {
    if (!tempoInfo) return 'moderate';
    if (tempoInfo.level_key) return tempoInfo.level_key;
    const bpm = Number(tempoInfo.bpm);
    if (bpm <= 70) return 'slow';
    if (bpm <= 90) return 'moderately_slow';
    if (bpm <= 110) return 'moderate';
    if (bpm <= 132) return 'moderately_fast';
    return 'fast';
  }

  function formatTempoShort(tempoInfo, lang = null) {
    if (!tempoInfo) return '-';
    const code = lang ? normalizeLang(lang) : currentLang;
    const levelKey = resolveTempoLevelKey(tempoInfo);
    const table = TEMPO_LABELS[code] || TEMPO_LABELS[DEFAULT_LANG];
    return table[levelKey] || tempoInfo.label || '-';
  }

  function formatTempoDisplay(tempoInfo, lang = null) {
    if (!tempoInfo) return '-';
    const label = formatTempoShort(tempoInfo, lang);
    return `${label} (BPM ${tempoInfo.bpm})`;
  }

  function formatBeatsNumber(val) {
    const num = Number(val);
    if (!Number.isFinite(num)) return '0';
    if (Math.abs(num - Math.round(num)) < 1e-9) {
      return String(Math.round(num));
    }
    return num.toFixed(3).replace(/0+$/, '').replace(/\.$/, '');
  }

  function formatBeatsText(val, lang = null) {
    const code = lang ? normalizeLang(lang) : currentLang;
    const numStr = formatBeatsNumber(val);
    if (code === 'ko') return `${numStr}박`;
    if (code === 'ja') return `${numStr}拍`;
    return numStr === '1' ? '1 beat' : `${numStr} beats`;
  }

  function getVoiceLabel(voiceId, lang = null) {
    const code = lang ? normalizeLang(lang) : currentLang;
    const table = VOICE_LABELS[code] || VOICE_LABELS[DEFAULT_LANG];
    return table[voiceId] || voiceId;
  }

  function getStyleName(optionId, lang = null) {
    const code = lang ? normalizeLang(lang) : currentLang;
    if (code === 'ko') return `${optionId}번 스타일`;
    if (code === 'ja') return `スタイル ${optionId}`;
    return `Style ${optionId}`;
  }

  function setLanguage(lang, options = {}) {
    const nextLang = normalizeLang(lang);
    const prevLang = currentLang;
    const changed = nextLang !== prevLang;
    currentLang = nextLang;

    syncDocumentLang(nextLang);
    if (options.persist !== false) {
      writeStoredLang(nextLang);
    }

    const info = LANGUAGES[nextLang];
    if (options.silent !== true) {
      listeners.forEach((fn) => {
        try {
          fn(nextLang, prevLang, info);
        } catch (err) {
          if (typeof console !== 'undefined' && console.error) {
            console.error('PiagoI18n listener error:', err);
          }
        }
      });
    }

    return {
      lang: nextLang,
      previousLang: prevLang,
      changed,
      info,
    };
  }

  function onChange(listener) {
    if (typeof listener !== 'function') {
      return () => {};
    }
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }

  function init() {
    currentLang = readStoredLang();
    syncDocumentLang(currentLang);
    return currentLang;
  }

  init();

  const api = {
    STORAGE_KEY,
    DEFAULT_LANG,
    SUPPORTED_LANGS,
    LANGUAGES,
    MESSAGES,
    normalizeLang,
    getLanguage,
    getLanguageInfo,
    getParserMode,
    t,
    formatKeyDisplay,
    formatKeyShort,
    formatTimeSigDisplay,
    formatTimeSigShort,
    formatTempoDisplay,
    formatTempoShort,
    formatBeatsText,
    getVoiceLabel,
    getStyleName,
    setLanguage,
    onChange,
    init,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  root.PiagoI18n = api;
})(typeof window !== 'undefined' ? window : globalThis);
