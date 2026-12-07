/**
 * 피아고 (Piago) - 텍스트 악보 작성 규칙 데이터 (기본규칙 / 심화규칙 · 한국어 / English / 日本語)
 * 화면 표시 내용과 다운로드되는 .txt 파일 원문을 언어별 단일 데이터로 일관 관리합니다.
 * 한국어 모드는 한글 표기 규칙을, 영어·일본어 모드는 통일된 알파벳 표기 규칙을 안내합니다.
 */
(function (global) {
  'use strict';

  // =========================================================================
  // 1. 한국어 (ko) — 기존 한글 표기 규칙 원문 유지
  // =========================================================================
  const KO_BASIC_META = {
    docTitle: '피아고(Piago) 텍스트 악보 작성 규칙 - 기본규칙',
    filename: '피아고_텍스트_작성_기본규칙.txt',
    heading: '기본규칙 — 처음 시작하는 단선율 멜로디',
    intro: '단선율 멜로디 텍스트 파일(.txt)을 처음 작성할 때 꼭 알아둬야 하는 핵심 규칙입니다. 이 8가지 기본규칙만으로도 피아고에서 멜로디 청취, 코드 반주 3가지 스타일 생성, 사보 프로그램용 MusicXML 악보와 미디 저장을 모두 사용하실 수 있습니다.',
  };

  const KO_BASIC_SECTIONS = [
    {
      title: '1. 파일 형식',
      paragraphs: [
        '확장자가 .txt인 일반 텍스트 파일로 작성합니다.',
        'macOS(텍스트 편집기 등)와 Windows(메모장 등)에서 작성한 텍스트 파일(UTF-8, CP949/EUC-KR)을 모두 그대로 사용할 수 있습니다.',
      ],
    },
    {
      title: '2. 첫 4행: 기본 곡 정보 (필수 · 순서 무관)',
      paragraphs: [
        '문서의 1행부터 4행까지는 곡의 기본 정보 4가지(제목, 조성, 박자, 빠르기)를 한 행에 하나씩 적어야 합니다.',
        '네 항목의 순서는 달라도 처음 4행 안에 모두 확인되면 정상 인식되며, 하나라도 빠지거나 형식이 맞지 않으면 \'기본 곡 정보를 입력해 주세요\' 안내와 함께 입력이 반려됩니다.',
      ],
      items: [
        '제목: 곡의 이름을 적습니다. (예: 작은 별)',
        '조성: 곡의 장조 또는 단조를 적습니다. (예: 다장조, 라장조, 가단조, 내림마장조, 올림바단조, C장조, A단조, C major, Am 등)',
        '박자: 곡의 박자를 적습니다. (예: 4/4, 3/4, 2/4, 6/8, 4분의 4박자, 8분의 6박자 등)',
        '빠르기: 아래 5단계 표현 중 하나를 선택해 적습니다. 느리게(약 BPM 66), 조금느리게(약 BPM 82), 보통(약 BPM 100), 조금빠르게(약 BPM 120), 빠르게(약 BPM 144)',
      ],
      notes: [
        '처음 4행은 값만 한 줄씩 적어도 되고, \'제목: 작은 별\', \'조성: 다장조\', \'박자: 4/4\', \'빠르기: 보통\'처럼 항목 이름을 붙여 적어도 모두 인식됩니다.',
        '기본 곡 정보 4행을 적은 뒤 한 줄을 비우고 6행부터 멜로디를 시작하면 읽기 편합니다(빈 줄 없이 5행부터 바로 시작해도 인식됩니다).',
      ],
    },
    {
      title: '3. 마디와 동기 구분',
      items: [
        '멜로디는 한 행에 한 마디씩만 표기합니다.',
        '1마디부터 4마디까지 4행을 적었다면 한 줄을 비우고 다음 행부터 5마디를 이어 적으면 곡이 길어져도 4마디 단위로 동기를 쉽게 구분할 수 있습니다(빈 줄은 마디 번호에 포함되지 않습니다).',
      ],
    },
    {
      title: '4. 음이름과 임시표 표기 (고정도법)',
      items: [
        '음이름은 한글 계이름 \'도, 레, 미, 파, 솔, 라, 시\'로 표기합니다(알파벳 음이름은 플랫 기호 b와 혼동될 수 있으므로 사용하지 않습니다).',
        '고정도법 기준이므로 조성을 미리 적었더라도 실제 울리는 음에 임시표(# 또는 b)를 매번 직접 붙입니다. 예) 라장조 음계라면 \'레, 미, 파#, 솔, 라, 시, 도#, 레\'로 표기합니다.',
        '제자리표는 따로 쓰지 않습니다. 제자리음이 필요할 때는 임시표 없이 음이름만 적습니다.',
        '반음 올림(샵) 허용 표기: #, 샵, 샾 (음이름 바로 뒤에 공백 없이 입력 / 예: 파#, 파샵, 도샾)',
        '반음 내림(플랫) 허용 표기: b, 플랫, 플렛 (음이름 바로 뒤에 공백 없이 입력 / 예: 미b, 미플랫, 솔플렛)',
      ],
      notes: [
        '허용되지 않은 문자나 오타가 있으면 해당 마디의 음 표기 오류로 안내하고 입력을 반려합니다.',
      ],
    },
    {
      title: '5. 옥타브 표기와 음역',
      items: [
        '음이름 앞에 숫자를 적으면 옥타브를 의미합니다. 예) \'4도\'는 피아노 가운데 도(4옥타브 도), \'5레#\'은 5옥타브 레 샵입니다.',
        '곡의 맨 첫 음에 옥타브 숫자를 생략하면 기본값인 4옥타브에서 시작합니다.',
        '그다음 음부터 옥타브 숫자를 생략하면 직전 음에서 음정이 가장 가까운 음으로 자동 연결됩니다.',
        '단, 직전 음에서 위쪽과 아래쪽 거리가 똑같이 6반음(증4도/감5도, 예: 파#에서 도)이어서 더 가까운 음을 정할 수 없을 때는 반드시 옥타브 숫자를 적어야 합니다. 누락 시 \'옥타브 지정이 부족합니다\' 안내와 함께 반려됩니다.',
        '표기할 수 있는 음역은 피아노 88건반(0라 ~ 8도)과 같습니다. 이 범위를 넘으면 오류 안내 후 반려됩니다.',
        '옥타브 숫자가 꼭 필요하지 않은 자리라도 확인 편의를 위해 숫자를 적어 두는 것은 무방합니다.',
      ],
    },
    {
      title: '6. 박자(음표 길이)와 점음표 표기',
      paragraphs: [
        '음이름(임시표가 있으면 임시표) 바로 뒤에 붙이는 기호로 음표의 길이를 결정합니다.',
      ],
      items: [
        '간격 없이 다음 음을 바로 이어쓰기: 8분음표 (반 박)',
        '스페이스바 1번: 4분음표 (1박)',
        '탭(Tab) 1번: 2분음표 (2박)',
        '탭(Tab) 2번: 온음표 (4박)',
        '슬래시(/) 1번: 16분음표 (4분의 1박)',
        '슬래시 2번(//): 32분음표 (8분의 1박)',
        '점음표: 음이름(및 임시표) 뒤에 마침표(.)를 찍고 바로 뒤에 길이 기호를 붙입니다(원래 길이의 1.5배). 예) \'솔. \'(점4분음표), \'레.\'+탭 1번(점2분음표), \'솔.파/\'(점8분음표 솔 + 16분음표 파 — \'들장미\' 샘플 1마디 참고), \'5레#. \'(5옥타브 레 샵 점4분음표)',
      ],
      notes: [
        '마디의 맨 마지막 음표가 4분음표라면 줄 끝에 반드시 스페이스바 1번을 넣어야 합니다. 공백 없이 줄을 바꾸면 8분음표로 계산되어 마디 박자 합산 오류가 발생합니다.',
        '스페이스바 2번 이상, 탭 3번 이상, 스페이스바와 탭을 섞어 쓰는 입력은 박자 표기 규칙 오류로 반려됩니다.',
        '한 마디 안의 모든 음표·쉼표·붙임줄 길이의 합은 기본 곡 정보에 적은 박자와 정확히 일치해야 합니다.',
      ],
    },
    {
      title: '7. 쉼표와 붙임줄 표기',
      items: [
        '쉼표는 한글 \'쉼\'으로 표기하며, 길이 기호와 점표기 규칙은 음표와 완전히 같습니다. 예) \'쉼 \'(4분쉼표), \'쉼\'+탭 1번(2분쉼표), \'쉼\' 뒤 바로 다음 음(8분쉼표)',
        '붙임줄은 물결표(~)로 표기합니다. \'~\' 뒤에 스페이스바나 탭 등으로 이어 붙일 길이를 적습니다. 예) \'도. ~ \' = 점4분음표 도와 4분음표 도를 붙임줄로 이음 (총 2.5박)',
        '이전 마디의 마지막 음을 다음 마디의 첫 음으로 이어 붙일 때는 다음 마디 맨 앞에 \'~\'와 길이를 적습니다.',
        '곡의 맨 처음이나 쉼표 바로 뒤에는 이어 붙일 음이 없으므로 \'~\'를 적을 수 없습니다.',
      ],
    },
    {
      title: '8. 기본규칙 작성 예시 (작은 별 앞 4마디)',
      exampleFirst: true,
      exampleLabel: '예시 원문 (\'텍스트 악보 샘플\' — 작은 별 1~4마디, 실제 공백·탭 포함)',
      exampleCode: [
        '제목: 작은 별',
        '조성: 다장조',
        '박자: 4/4',
        '빠르기: 보통',
        '',
        '4도 도 4솔 솔 ',
        '라 라 솔\t',
        '파 파 미 미 ',
        '레 레 도\t',
      ].join('\n'),
      items: [
        '1마디 (4도 도 4솔 솔 ): 4분음표 4개 (4도에서 위로 5도 도약하는 4솔에 옥타브 표기, 줄 끝 스페이스바 1번 포함) = 총 4박',
        '2마디 (라 라 솔[탭]): 4분음표 라 + 4분음표 라 + 2분음표 솔(줄 끝 탭 1번) = 총 4박',
        '3마디 (파 파 미 미 ): 4분음표 4개 (줄 끝 스페이스바 1번 포함) = 총 4박',
        '4마디 (레 레 도[탭]): 4분음표 레 + 4분음표 레 + 2분음표 도(줄 끝 탭 1번) = 총 4박',
      ],
      notes: [
        '이 예시는 \'텍스트 악보 샘플\' 페이지의 \'작은 별 (반짝반짝 작은 별)\' 앞 4마디와 동일합니다. 샘플을 바로 첨부해 소리를 들으며 대조해 보실 수 있습니다.',
      ],
    },
  ];

  const KO_ADVANCED_META = {
    docTitle: '피아고(Piago) 텍스트 악보 작성 규칙 - 심화규칙',
    filename: '피아고_텍스트_작성_심화규칙.txt',
    heading: '심화규칙 — 못갖춘마디·화음·3연음·박 구분·4성부 화성풀이',
    intro: '기본규칙에 익숙해진 뒤 더 풍부한 리듬과 화음, 다성부 진행, 4성부 화성풀이를 표현하고 싶을 때 사용하는 확장 규칙입니다.',
  };

  const KO_ADVANCED_SECTIONS = [
    {
      title: '1. 못갖춘마디 (약박 시작 마디)',
      items: [
        '2마디 이상으로 이루어진 곡에서 1마디의 길이 합이 정박보다 짧으면 피아고가 못갖춘마디로 자동 인식해 허용합니다.',
        '못갖춘마디가 있는 곡의 마지막 마디는 온전한 정박 길이로 끝내거나, 1마디 길이와 합쳐 정박이 되는 보완 길이로 끝내는 두 가지 방식 모두 허용됩니다.',
        '코드 반주 생성 시 못갖춘마디 1마디는 반주를 비워 두고 2마디 첫 박을 강박 기준점으로 정렬하며, 메트로놈과 MusicXML 악보(.musicxml)에도 못갖춘마디가 반영됩니다.',
      ],
      notes: [
        '아래 예시는 \'텍스트 악보 샘플\' 페이지의 \'자장가 (브람스)\' 3/4박자 샘플에서 1마디(8분음표 2개 = 1박 시작)와 마지막 9마디(2분음표 = 2박 보완 마무리, 1+2=3박)를 발췌한 것입니다.',
      ],
      exampleLabel: '못갖춘마디 예시 (\'텍스트 악보 샘플\' — 브람스 자장가 1~2마디 및 9마디)',
      exampleCode: [
        '4미미',
        '솔. 미미 ',
        '(3도.\t)',
        '... (중간 마디 생략) ...',
        '5도\t',
        '(3도\t)',
      ].join('\n'),
    },
    {
      title: '2. 같은 길이 동시 화음 (+ 표기)',
      paragraphs: [
        '같은 길이로 동시에 울리는 두 개 이상의 음은 \'+\' 기호로 공백 없이 묶어 표기합니다.',
      ],
      items: [
        '음표 길이 기호(스페이스바, 탭, 슬래시, 점음표 등)는 \'+\'로 묶은 마지막 음 뒤에만 한 번 적습니다. 예) \'4솔+4미 \'(4분음표 2화음), \'4도+4미+4솔\'+탭 1번(2분음표 3화음)',
        '화음 안의 음은 높은 음과 낮은 음 중 어느 쪽을 먼저 적어도 상관없습니다.',
        '화음 뒤에 붙임줄(\'~\')을 적으면 직전 화음의 모든 구성음이 함께 연장됩니다.',
        '옥타브 필수 규칙: \'+\' 화음이 포함된 행의 모든 음과, 그 성부의 다음 마디 첫 실제 음에는 반드시 옥타브 숫자를 적어야 합니다(자동 음정 연결 오인을 막기 위한 안전 검증).',
      ],
      notes: [
        '\'텍스트 악보 샘플\' 페이지의 \'작은 별 (화음 · 괄호 성부 · 3연음 · 콤마 편곡)\' 5~6마디와 마지막 12마디에서 실제 소리를 바로 확인하실 수 있습니다.',
      ],
      exampleLabel: '같은 길이 화음 예시 (\'텍스트 악보 샘플\' — 작은 별 편곡 5~6마디 및 12마디)',
      exampleCode: [
        '4솔+4미 4솔+4미 4파+4레 4파+4레 ',
        '4미+4도 4미+4도 4레+3시\t',
        '4레+3시 4레+3시 4도+4미+4솔\t',
      ].join('\n'),
    },
    {
      title: '3. 길이가 다른 동시 화음 (괄호 성부 \'(...)\')',
      paragraphs: [
        '같은 마디 안에서 서로 다른 리듬이나 길이로 동시에 울리는 성부를 추가할 때는, 해당 마디 바로 아래 행에 전체를 소괄호 \'(...)\'로 묶어 적습니다.',
      ],
      items: [
        '괄호 행은 바로 위 마디에 종속되는 독립 성부로 해석되며, 마디 번호에는 포함되지 않습니다. 필요한 만큼 여러 개의 괄호 행을 연속으로 둘 수 있습니다.',
        '닫는 괄호 \')\' 바로 앞의 스페이스바·탭도 마지막 음의 길이 기호로 그대로 보존됩니다.',
        '\'+\' 화음이 없는 괄호 행은 붙임줄(\'~\')로 시작하는 경우를 제외하고 첫 실제 음에만 옥타브를 반드시 적으면, 이후 음은 기존 단선율 자동 연결 규칙이 적용됩니다.',
        '앞 마디에 괄호 성부가 2개 이상 있었는데 이번 마디의 괄호 행이 그보다 적은 상태에서 붙임줄(\'~\')로 시작하면 어느 성부를 잇는지 모호해지므로 반려됩니다. 이때는 쉼표 괄호 행(\'(쉼[탭][탭])\' 등)으로 줄 수를 맞춰 주세요.',
        '괄호 성부와 연동되는 메인 행도 \'+\'가 없다면 기존 단선율 옥타브 규칙을 그대로 유지합니다.',
      ],
      notes: [
        '아래 예시는 \'작은 별 (화음 · 괄호 성부 · 3연음 · 콤마 편곡)\' 샘플 1~2마디입니다. 위 성부 4분음표 멜로디와 동시에 아래 괄호 성부의 2분음표 화음이 함께 울립니다.',
      ],
      exampleLabel: '괄호 성부 예시 (\'텍스트 악보 샘플\' — 작은 별 편곡 1~2마디)',
      exampleCode: [
        '4도 도 4솔 솔 ',
        '(3도\t3미\t)',
        '라 라 솔\t',
        '(3파\t3미\t)',
      ].join('\n'),
    },
    {
      title: '4. 한 박 3연음 (작은따옴표 \'...\' 표기)',
      paragraphs: [
        '4분음표 1박 안에 들어가는 3음 3연음은 작은따옴표(\'...\')로 묶어 표기합니다. macOS 텍스트 편집기 등에서 자동 변환되는 굽은 작은따옴표(‘...’)도 동일하게 인식됩니다.',
      ],
      items: [
        '작은따옴표 안의 세 음은 원래 길이의 합이 1.5박(예: 8분음표 3개, 또는 점8분음표 + 16분음표 + 8분음표)일 때 한 박(4분음표) 길이의 3연음으로 계산됩니다.',
        '작은따옴표 묶음 자체가 4분음표 1박을 차지하므로 닫는 따옴표 뒤에 별도 길이 공백을 넣지 않고 다음 음을 바로 이어 적습니다.',
        '변형 리듬 예시: \'도.미/레\'처럼 점8분음표 + 16분음표 + 8분음표(원길이 합 1.5박)로 구성된 1박 3연음도 동일하게 지원합니다.',
        '쉼표·붙임줄·화음(+) 혼입이나 2음·2박·반박 등 그 외 형태, 따옴표 짝 누락은 \'지원할 수 없는 3연음 형태입니다\' 안내와 함께 반려됩니다.',
      ],
      notes: [
        '아래 예시는 \'작은 별 (화음 · 괄호 성부 · 3연음 · 콤마 편곡)\' 샘플 9마디입니다. 3번째 박을 8분음표 3연음 \'4솔라솔\'로 장식했습니다.',
      ],
      exampleLabel: '한 박 3연음 예시 (\'텍스트 악보 샘플\' — 작은 별 편곡 9마디)',
      exampleCode: [
        '4도 도 \'4솔라솔\'솔 ',
        '(3도\t3미\t)',
      ].join('\n'),
    },
    {
      title: '5. 한 박 구분 콤마 (,)',
      paragraphs: [
        '리듬이 복잡한 마디에서 박자 경계를 쉽게 확인하기 위해 콤마(,)를 \'한 박\' 구분 기호로 사용할 수 있습니다.',
      ],
      items: [
        '기준 한 박: 4/4·3/4·2/4 등 단순박자는 4분음표(1박), 6/8·9/8·12/8 등 복합박자는 점4분음표(큰 1박)가 한 박 기준입니다.',
        '콤마 앞 스페이스바는 4분음표 길이 기호로 인정되며, 콤마 바로 뒤에는 공백을 넣지 않고 다음 박의 음을 바로 이어 적습니다.',
        '어떤 마디에서 콤마를 사용했다면 그 마디 안의 모든 내부 박 경계에 콤마를 빠짐없이 적어야 합니다(마디 맨 끝 콤마는 생략 가능).',
        '긴 음표나 붙임줄이 박 경계를 가로지를 때는 해당 경계의 콤마를 생략합니다. 박 경계가 아닌 곳에 콤마를 넣거나 내부 경계를 빠뜨리면 오류로 반려됩니다.',
      ],
      notes: [
        '아래 예시는 \'작은 별 (화음 · 괄호 성부 · 3연음 · 콤마 편곡)\' 샘플 7~8마디입니다. 8마디의 2분음표 \'4레[탭]\'은 3·4박을 가로지르므로 3박 끝 콤마를 생략했습니다.',
      ],
      exampleLabel: '한 박 구분 콤마 예시 (\'텍스트 악보 샘플\' — 작은 별 편곡 7~8마디)',
      exampleCode: [
        '4솔 ,\'솔라솔\',4파 ,\'파솔파\'',
        '4미 ,\'미파미\',4레\t',
      ].join('\n'),
    },
    {
      title: '6. 4성부 화성풀이(성부풀이) 작성 방법',
      paragraphs: [
        '단선율 멜로디가 아닌 4성부(소프라노·알토·테너·베이스) 화음 진행을 동시에 재생하고 피아노 대보표(.musicxml)로 저장하고 싶을 때 사용하는 간편형 형식입니다.',
      ],
      items: [
        '1행 (제목 겸 구분 키워드): 첫 번째 행에 \'화성풀이\' 또는 \'성부풀이\'라는 단어가 들어가도록 적습니다. (예: 화성풀이 - 다장조 기본 종지 진행)',
        '2행 이후 (정확히 4행 고정): 빈 줄을 제외하고 정확히 4행을 적습니다. 위에서부터 1번째 행은 소프라노, 2번째 행은 알토, 3번째 행은 테너, 4번째 행은 베이스로 인식됩니다.',
        '조성·박자·빠르기 행은 적지 않습니다(빠르기는 화음 확인에 알맞은 \'조금느리게(BPM 82)\'로 자동 적용됩니다).',
        '각 성부는 독립된 단선율로 해석되므로 음이름·임시표·옥타브·길이·쉼표·붙임줄·3연음·콤마 규칙을 모두 쓸 수 있습니다. 단, 화음(\'+\')과 괄호 성부(\'(...)\') 표기는 허용되지 않습니다.',
        '성부별 음역을 정확히 지정하려면 각 성부의 첫 음에 옥타브 숫자를 직접 적어 주는 것이 좋습니다.',
        '화성풀이는 마디별 박자 합산 계산을 생략합니다. 단, 행 수가 4행이 아니거나 일반 멜로디 곡 정보(조성·박자 등)가 섞이면 \'텍스트 파일의 내용 형식을 확인해 주십시오.\' 안내와 함께 반려됩니다.',
        '4성부 전체 길이가 서로 달라도 재생은 허용되며 상태메시지에 성부별 길이 차이가 안내됩니다. MusicXML 악보(.musicxml) 저장 시 4/4박자 기준 피아노 대보표(짧은 성부의 남은 구간은 쉼표 처리)로 저장됩니다.',
      ],
      notes: [
        '아래 예시는 \'텍스트 악보 샘플\' 페이지의 \'4성부 화성풀이 — 다장조 기본 종지 진행\' 원문 그대로입니다. 샘플 페이지에서 바로 첨부해 성부별 소리를 들어보실 수 있습니다.',
      ],
      exampleLabel: '4성부 화성풀이 작성 예시 (\'텍스트 악보 샘플\' — 다장조 기본 종지 진행 원문)',
      exampleCode: [
        '화성풀이 - 다장조 기본 종지 진행',
        '',
        '5도\t5도\t4시\t5도\t5도\t5레\t4시\t5도\t',
        '4미\t4파\t4레\t4미\t4미\t4파\t4파\t4미\t',
        '3솔\t3라\t3솔\t3솔\t3라\t3라\t3솔\t3솔\t',
        '3도\t2파\t2솔\t3도\t2라\t3레\t2솔\t3도\t',
      ].join('\n'),
    },
  ];

  // =========================================================================
  // 2. 영어 (en) — 통일 알파벳 표기 규칙
  // =========================================================================
  const EN_BASIC_META = {
    docTitle: 'Piago Text Score Notation Rules - Basic Rules',
    filename: 'piago_notation_basic_rules_en.txt',
    heading: 'Basic Rules — Getting Started with Single-Line Melodies',
    intro: 'These 8 core rules cover everything you need to write a single-line melody (.txt) using Piago\'s alphabet notation—allowing you to check your score, listen on piano, generate 3 chord accompaniment styles, and export MusicXML and MIDI.',
  };

  const EN_BASIC_SECTIONS = [
    {
      title: '1. File Format',
      paragraphs: [
        'Write your score in a plain text file with the .txt extension.',
        'Standard UTF-8 text files created on macOS (TextEdit, etc.) or Windows (Notepad, etc.) are fully supported.',
      ],
    },
    {
      title: '2. First 4 Lines: Basic Song Info (Required · Any Order · Values Only)',
      paragraphs: [
        'Lines 1 to 4 must contain 4 pieces of basic song information—title, key, time signature, and tempo—one item per line, in any order.',
        'Enter values only without labels or prefixes (do NOT write "Title:", "Key:", "Time:", or "Tempo:"). If any item is missing or invalid, validation will stop with a notice.',
      ],
      items: [
        'Title: Any song title in English, Japanese, or other languages. (Example: Twinkle, Twinkle, Little Star)',
        'Key: Write in English with "major" or "minor" (case-insensitive). Examples: c major, d # minor, f sharp major, g flat minor, a p major, b t minor. For sharps use #, sharp, or p. For flats use flat or t only—do NOT use "b" as a flat sign (e.g., write "b t minor" or "b flat minor", not "bb minor").',
        'Time Signature: Numeric fraction only. Examples: 2/4, 3/4, 4/4, 6/8',
        'Tempo: Choose one of the 5 tempo codes (case-insensitive): s (Slow, ~66 BPM), ms (Moderately slow, ~82 BPM), m (Moderate, ~100 BPM), mf (Moderately fast, ~120 BPM), f (Fast, ~144 BPM)',
      ],
      notes: [
        'Leaving a blank line on line 5 before starting the melody on line 6 makes your file easier to read (starting directly on line 5 is also accepted).',
      ],
    },
    {
      title: '3. Measures and Phrase Grouping',
      items: [
        'Write exactly one measure per line.',
        'You can insert blank lines between phrases (for example, every 4 measures) to keep longer pieces easy to navigate. Blank lines are not counted as measure numbers.',
      ],
    },
    {
      title: '4. Note Names and Accidentals (Fixed-Do Alphabet Notation)',
      items: [
        'Write note names using the letters c, d, e, f, g, a, b (case-insensitive).',
        'Notation uses Fixed-Do: even after declaring a key on lines 1–4, always attach accidentals directly to each sounded note. Example (D major scale): d, e, f#, g, a, b, c#, d (or d, e, fp, g, a, b, cp, d).',
        'No natural sign is needed—simply write the bare note letter for a natural pitch.',
        'Sharp (+1 semitone): write # or p immediately after the note letter with no space ("p" comes from the last letter of "sharp"). Examples: f#, fp, c#, cp',
        'Flat (-1 semitone): write t immediately after the note letter with no space ("t" comes from the last letter of "flat", avoiding conflict with the note letter b). Examples: et, bt, at',
      ],
      notes: [
        'Remember that "b" is always the pitch B, never a flat sign. Writing "eb" means eighth-note E followed by B, whereas "et" means E-flat.',
        'Any unsupported letter or typo will be flagged as a note notation error in that measure.',
      ],
    },
    {
      title: '5. Octaves and Pitch Range',
      items: [
        'Place an octave number immediately before a note letter. Example: "4c" is middle C (C4), and "5d#" is D#5.',
        'If you omit the octave number on the very first note of a piece, Piago defaults to octave 4.',
        'For subsequent notes, omitting the octave number automatically selects the pitch closest to the previous note.',
        'Exception (tritone / 6 semitones): when the interval to the next note is equally 6 semitones up or down (augmented 4th / diminished 5th, e.g., f# to c), you must write an explicit octave number.',
        'The valid pitch range matches an 88-key piano (0a to 8c). Notes outside this range are rejected.',
        'Writing an octave number even when optional is always allowed and can make your score easier to verify.',
      ],
    },
    {
      title: '6. Note Durations and Dotted Notes',
      paragraphs: [
        'The symbol placed immediately after a note name (and its accidental, if any) determines its duration.',
      ],
      items: [
        'No space (next note immediately follows): eighth note (1/2 beat)',
        '1 Space: quarter note (1 beat)',
        '1 Tab: half note (2 beats)',
        '2 Tabs: whole note (4 beats)',
        '1 Slash (/): 16th note (1/4 beat)',
        '2 Slashes (//): 32nd note (1/8 beat)',
        'Dotted note: place a period (.) right after the note (and accidental), followed by the duration symbol (1.5× length). Examples: "g. " (dotted quarter), "d." + 1 Tab (dotted half), "g.f/" (dotted 8th G + 16th F — see Wild Rose measure 1), "5d#. " (dotted quarter D#5).',
      ],
      notes: [
        'If the last note of a measure is a quarter note, you must include a trailing Space before the line break. Without it, the note is counted as an eighth note and the beat total will not match.',
        'Two or more spaces, three or more tabs, or mixing spaces and tabs on one note are rejected as duration errors.',
        'The sum of all notes, rests, and ties in each measure must exactly match the time signature.',
      ],
    },
    {
      title: '7. Rests and Ties',
      items: [
        'Write a rest as "r" (case-insensitive, from "rest"). Duration symbols and dots work identically to notes. Examples: "r " (quarter rest), "r" + 1 Tab (half rest), "r" immediately followed by a note (eighth rest).',
        'Write a tie as "~" followed by the duration to add. Example: "c. ~ " ties a dotted quarter C to a quarter C (2.5 beats total).',
        'To tie across a barline, start the next measure with "~" and its duration.',
        'You cannot place "~" at the very beginning of a song or immediately after a rest.',
      ],
    },
    {
      title: '8. Basic Rules Example (Twinkle, Twinkle, Little Star — Bars 1–4)',
      exampleFirst: true,
      exampleLabel: "Source Example ('Sample Scores' — Twinkle Bars 1–4, with exact Spaces and Tabs)",
      exampleCode: [
        'Twinkle, Twinkle, Little Star',
        'c major',
        '4/4',
        'm',
        '',
        '4c c 4g g ',
        'a a g\t',
        'f f e e ',
        'd d c\t',
      ].join('\n'),
      items: [
        'Measure 1 (4c c 4g g ): four quarter notes (explicit octave on 4g for the upward 5th leap, including trailing Space) = 4 beats',
        'Measure 2 (a a g[Tab]): quarter A + quarter A + half G (trailing Tab) = 4 beats',
        'Measure 3 (f f e e ): four quarter notes (trailing Space) = 4 beats',
        'Measure 4 (d d c[Tab]): quarter D + quarter D + half C (trailing Tab) = 4 beats',
      ],
      notes: [
        "This example matches measures 1–4 of 'Twinkle, Twinkle, Little Star' on the 'Sample Scores' page. Try attaching the sample to listen along.",
      ],
    },
  ];

  const EN_ADVANCED_META = {
    docTitle: 'Piago Text Score Notation Rules - Advanced Rules',
    filename: 'piago_notation_advanced_rules_en.txt',
    heading: 'Advanced Rules — Pickup Bars · Chords · Triplets · Commas · 4-Part Harmony',
    intro: 'Once you are comfortable with the Basic Rules, use these extended rules to write pickup measures, simultaneous chords, independent voices, triplets, beat markers, and 4-part SATB harmony.',
  };

  const EN_ADVANCED_SECTIONS = [
    {
      title: '1. Pickup Bar (Anacrusis)',
      items: [
        'In pieces of 2 or more measures, if measure 1 is shorter than a full bar, Piago automatically treats it as a pickup bar.',
        'The final measure may either be a full bar or a complementary bar whose length plus measure 1 equals one full bar.',
        'Chord accompaniment leaves measure 1 empty and aligns measure 2 beat 1 as the first downbeat; the metronome and MusicXML export follow the pickup structure as well.',
      ],
      notes: [
        "Excerpt below is from 'Brahms' Lullaby' (3/4) on the 'Sample Scores' page: measure 1 has two 8th notes (1 beat) and measure 9 closes with a half note (2 beats; 1 + 2 = 3 beats).",
      ],
      exampleLabel: "Pickup Bar Example ('Sample Scores' — Brahms' Lullaby Bars 1–2 and Bar 9)",
      exampleCode: [
        '4ee',
        'g. ee ',
        '(3c.\t)',
        '... (middle measures omitted) ...',
        '5c\t',
        '(3c\t)',
      ].join('\n'),
    },
    {
      title: '2. Equal-Length Simultaneous Chords (+)',
      paragraphs: [
        'Join two or more notes that sound together for the same duration using "+" with no spaces.',
      ],
      items: [
        'Place the duration symbol (Space, Tab, slash, dot) only once, after the last note of the chord. Examples: "4g+4e " (quarter dyad), "4c+4e+4g" + Tab (half triad).',
        'Notes inside a chord can be listed in any pitch order (high-to-low or low-to-high).',
        'A tie ("~") right after a chord extends all notes of that chord together.',
        'Mandatory octave rule: every note on any line containing "+", as well as the first actual note of the following measure in that voice, must specify an explicit octave number.',
      ],
      notes: [
        "Hear this in measures 5–6 and 12 of 'Twinkle, Twinkle, Little Star (Chords · Voices · Triplets · Commas)' on the 'Sample Scores' page.",
      ],
      exampleLabel: "Chord Example ('Sample Scores' — Twinkle Arrangement Bars 5–6 and Bar 12)",
      exampleCode: [
        '4g+4e 4g+4e 4f+4d 4f+4d ',
        '4e+4c 4e+4c 4d+3b\t',
        '4d+3b 4d+3b 4c+4e+4g\t',
      ].join('\n'),
    },
    {
      title: '3. Different-Length Simultaneous Voices (Parenthesized Voices "(...)")',
      paragraphs: [
        'To add another independent voice with a different rhythm in the same measure, write it on the line directly below the measure, enclosed in parentheses "(...)".',
      ],
      items: [
        'Parenthesized lines belong to the measure above and are not counted as separate measure numbers. Multiple parenthesized lines can be stacked under one measure.',
        'Any Space or Tab right before the closing parenthesis ")" is preserved as the duration of the final note.',
        'If a parenthesized line does not use "+", write an explicit octave on its first actual note (unless the line begins with a tie "~"); remaining notes follow normal single-line octave rules.',
        'If the previous measure had 2 or more parenthesized voices and the current measure has fewer, starting a voice with "~" is rejected as ambiguous. Pad unused voice slots with rest lines such as "(r[Tab][Tab])".',
        'A main measure line paired with parenthesized voices still follows standard single-line octave rules unless the main line itself uses "+".',
      ],
      notes: [
        "Excerpt below is measures 1–2 of the 'Twinkle' arrangement sample: quarter-note melody above with half-note harmony below.",
      ],
      exampleLabel: "Parenthesized Voice Example ('Sample Scores' — Twinkle Arrangement Bars 1–2)",
      exampleCode: [
        '4c c 4g g ',
        '(3c\t3e\t)',
        'a a g\t',
        '(3f\t3e\t)',
      ].join('\n'),
    },
    {
      title: '4. One-Beat Triplets (\'...\')',
      paragraphs: [
        'Enclose a 3-note triplet occupying one quarter-note beat inside single quotes (\'...\'). Curly single quotes (‘...’) converted automatically by macOS editors are also accepted.',
      ],
      items: [
        'The three notes inside the quotes must have an unscaled duration sum of 1.5 beats (e.g., three 8th notes, or dotted 8th + 16th + 8th) to fit into 1 quarter-note beat.',
        'Because the quoted group itself equals 1 full beat, do not add a trailing Space after the closing quote—continue immediately with the next note.',
        'Variant rhythm example: \'c.e/d\' (dotted 8th + 16th + 8th = 1.5 raw beats) is also supported.',
        'Rests, ties, chords (+), 2-note groups, 2-beat or half-beat triplets, and unclosed quotes are rejected.',
      ],
      notes: [
        "Excerpt below is measure 9 of the 'Twinkle' arrangement sample, ornamenting beat 3 with the triplet '4gag'.",
      ],
      exampleLabel: "Triplet Example ('Sample Scores' — Twinkle Arrangement Bar 9)",
      exampleCode: [
        "4c c '4gag'g ",
        '(3c\t3e\t)',
      ].join('\n'),
    },
    {
      title: '5. Beat Separator Comma (,)',
      paragraphs: [
        'In rhythmically dense measures, you can insert a comma (",") as a beat boundary marker to verify alignment.',
      ],
      items: [
        'One-beat unit: a quarter note (1 beat) in simple meters (4/4, 3/4, 2/4), or a dotted quarter note (1.5 beats) in compound meters (6/8, 9/8, 12/8).',
        'A Space before a comma counts as a quarter-note duration. Do not put a Space immediately after a comma—continue straight into the next beat.',
        'If you use a comma in a measure, every internal beat boundary in that measure must have a comma (a trailing comma at the end of the line is optional).',
        'Omit the comma where a longer note or tie crosses a beat boundary. Placing a comma off a beat boundary or skipping an internal boundary causes a validation error.',
      ],
      notes: [
        "Excerpt below is measures 7–8 of the 'Twinkle' arrangement sample. In measure 8, the half note '4d[Tab]' crosses beat 3–4, so no comma appears between beats 3 and 4.",
      ],
      exampleLabel: "Beat Comma Example ('Sample Scores' — Twinkle Arrangement Bars 7–8)",
      exampleCode: [
        "4g ,'gag',4f ,'fgf'",
        "4e ,'efe',4d\t",
      ].join('\n'),
    },
    {
      title: '6. 4-Part Harmony Mode (SATB)',
      paragraphs: [
        'A simplified format for listening to 4-part (Soprano, Alto, Tenor, Bass) progressions together or by individual voice, and exporting as a piano grand-staff MusicXML score.',
      ],
      items: [
        'Line 1 (Title & Keyword): Include the English word "harmony" (case-insensitive) on line 1. Example: Harmony - C Major Basic Cadence',
        'Next 4 lines (fixed order): Excluding blank lines, write exactly 4 lines—Line 1 Soprano, Line 2 Alto, Line 3 Tenor, Line 4 Bass.',
        'Do NOT include key, time signature, or tempo lines (tempo is automatically set to Moderately slow, BPM 82).',
        'Each voice is parsed as a single melodic line: note names, accidentals, octaves, durations, rests (r), ties (~), triplets, and commas are all supported, while chords (+) and parenthesized voices ((...)) are not allowed.',
        'Write an explicit octave number on the first note of each voice to place Soprano, Alto, Tenor, and Bass in their intended registers.',
        'Measure bar-sum checks are skipped in 4-part harmony mode. However, having other than 4 voice lines or mixing melody headers will trigger a format error.',
        'If voice lengths differ, playback still works with a length-difference notice; MusicXML export formats into 4/4 measures and pads shorter voices with rests.',
      ],
      notes: [
        "The example below is the exact source of '4-Part Harmony — C Major Basic Cadence' on the 'Sample Scores' page.",
      ],
      exampleLabel: "4-Part Harmony Example ('Sample Scores' — C Major Basic Cadence)",
      exampleCode: [
        'Harmony - C Major Basic Cadence',
        '',
        '5c\t5c\t4b\t5c\t5c\t5d\t4b\t5c\t',
        '4e\t4f\t4d\t4e\t4e\t4f\t4f\t4e\t',
        '3g\t3a\t3g\t3g\t3a\t3a\t3g\t3g\t',
        '3c\t2f\t2g\t3c\t2a\t3d\t2g\t3c\t',
      ].join('\n'),
    },
  ];

  // =========================================================================
  // 3. 일본어 (ja) — 日本語解説 + 統一アルファベット記法ルール
  // =========================================================================
  const JA_BASIC_META = {
    docTitle: 'ピアゴ(Piago) テキスト楽譜記法ルール - 基本ルール',
    filename: 'piago_notation_basic_rules_ja.txt',
    heading: '基本ルール — 単旋律メロディの書き方',
    intro: 'アルファベット記法で単旋律メロディのテキストファイル(.txt)を初めて作成するときに必要な8つの基本ルールです。これだけでピアノ試聴、コード伴奏3スタイル生成、MusicXML楽譜・MIDI保存のすべてを利用できます。',
  };

  const JA_BASIC_SECTIONS = [
    {
      title: '1. ファイル形式',
      paragraphs: [
        '拡張子が .txt のプレーンテキストファイルで作成します。',
        'macOS（テキストエディット等）やWindows（メモ帳等）で作成したUTF-8形式のテキストファイルをそのまま利用できます。',
      ],
    },
    {
      title: '2. 最初の4行：曲の基本情報（必須・順序自由・値のみ入力）',
      paragraphs: [
        '1行目から4行目には、曲の基本情報4項目（タイトル・調・拍子・速さ）を1行に1つずつ入力します。順序は自由です。',
        '「Title:」「Key:」などの項目名は付けず、値のみを入力してください。1つでも不足・誤りがある場合はエラーとして差し戻されます。',
      ],
      items: [
        'タイトル：日本語・英語など言語を問わず自由に記入できます。（例：きらきら星）',
        '調：英語表記で「major」または「minor」を付けて記入します（大文字・小文字は区別しません）。例：c major, d # minor, f sharp major, g flat minor, a p major, b t minor。半音上げは # / sharp / p、半音下げは flat / t のみ使用可能です（音名 b との混同を防ぐため、フラットの記号に b は使用できません）。',
        '拍子：数字表記のみ使用します。例：2/4, 3/4, 4/4, 6/8',
        '速さ：次の5段階コードから選びます（大文字・小文字不問）。s（遅く・約BPM 66）、ms（やや遅く・約BPM 82）、m（普通・約BPM 100）、mf（やや速く・約BPM 120）、f（速く・約BPM 144）',
      ],
      notes: [
        '基本情報4行のあとに1行空けて6行目からメロディを書き始めると読みやすくなります（空行なしで5行目から始めても認識されます）。',
      ],
    },
    {
      title: '3. 小節とフレーズの区切り',
      items: [
        'メロディは1行に1小節ずつ記述します。',
        '4小節ごとに空行を入れると長い曲でもフレーズを把握しやすくなります（空行は小節番号に含まれません）。',
      ],
    },
    {
      title: '4. 音名と臨時記号（固定ド・アルファベット記法）',
      items: [
        '音名はアルファベット「c, d, e, f, g, a, b」で表記します（大文字・小文字の区別はありません）。',
        '固定ド方式のため、最初の4行に調を書いてあっても、実際に鳴る音には毎回臨時記号を付けます。例（ニ長調の音階）：d, e, f#, g, a, b, c#, d（または d, e, fp, g, a, b, cp, d）',
        'ナチュラル記号は不要です。臨時記号を付けずに音名だけ書けばナチュラルになります。',
        '半音上げ（シャープ）：音名の直後にスペースなしで「#」または「p」（sharp の末尾文字）を付けます。例：f#, fp, c#, cp',
        '半音下げ（フラット）：音名の直後にスペースなしで「t」（flat の末尾文字）を付けます。音名「b」（シ）との衝突を避けるための記法です。例：et, bt, at',
      ],
      notes: [
        '「b」は常に音名のシ（B）として解釈され、フラットにはなりません。「eb」は8分音符のミ＋シ、「et」がミのフラットになります。',
        '対応していない文字や誤入力がある場合は、その小節の音表記エラーとして通知されます。',
      ],
    },
    {
      title: '5. オクターブ表記と音域',
      items: [
        '音名の直前に数字を書くとオクターブを指定できます。例：「4c」は中央のド（C4）、「5d#」は5オクターブのレ♯です。',
        '曲の最初の音でオクターブを省略すると、既定値の4オクターブから始まります。',
        '2音目以降でオクターブを省略すると、直前の音から最も距離が近い音へ自動的に接続されます。',
        'ただし直前の音から上下ともに6半音（増4度／減5度、例：f# から c）で距離が等しい場合は、必ずオクターブ番号を明記する必要があります。',
        '使用できる音域はピアノ88鍵（0a〜8c）です。範囲を超えるとエラーになります。',
        '省略できる位置でも確認のためにオクターブ番号を明記して差し支えありません。',
      ],
    },
    {
      title: '6. 音価（音の長さ）と付点音符',
      paragraphs: [
        '音名（臨時記号がある場合はその直後）に続ける記号で音の長さを決めます。',
      ],
      items: [
        '記号なしで次の音を続けて書く：8分音符（0.5拍）',
        'スペース1回：4分音符（1拍）',
        'Tab 1回：2分音符（2拍）',
        'Tab 2回：全音符（4拍）',
        'スラッシュ1回（/）：16分音符（0.25拍）',
        'スラッシュ2回（//）：32分音符（0.125拍）',
        '付点音符：音名（および臨時記号）の直後にピリオド「.」を打ち、その直後に長さ記号を付けます（元の長さの1.5倍）。例：「g. 」（付点4分音符）、「d.」＋Tab 1回（付点2分音符）、「g.f/」（付点8分音符ソ＋16分音符ファ — 「野ばら」サンプル1小節目参照）、「5d#. 」（付点4分音符レ♯5）',
      ],
      notes: [
        '小節の最後の音が4分音符のときは、行末に必ずスペースを1回入れてください。スペースなしで改行すると8分音符と判定され拍数合計が合わなくなります。',
        'スペース2回以上、Tab 3回以上、スペースとTabの混在は音価記法エラーとなります。',
        '1小節内の音符・休符・タイの合計拍数は、基本情報に書いた拍子と正確に一致する必要があります。',
      ],
    },
    {
      title: '7. 休符とタイの表記',
      items: [
        '休符は「r」（rest の頭文字、大文字・小文字不問）で表記し、長さ記号と付点のルールは音符とまったく同じです。例：「r 」（4分休符）、「r」＋Tab 1回（2分休符）、「r」の直後に次の音（8分休符）',
        'タイはチルダ「~」で表記し、直後に延長する長さを付けます。例：「c. ~ 」は付点4分音符のドと4分音符のドをタイで結びます（計2.5拍）。',
        '小節線をまたいで前の小節の最後の音を延ばすときは、次の小節の先頭に「~」と長さを書きます。',
        '曲の最初や休符の直後には延ばす音がないため「~」は書けません。',
      ],
    },
    {
      title: '8. 基本ルールの記述例（きらきら星 1〜4小節）',
      exampleFirst: true,
      exampleLabel: '記述例原文（「テキスト楽譜サンプル」— きらきら星 1〜4小節、実際のスペース・Tabを含む）',
      exampleCode: [
        'きらきら星',
        'c major',
        '4/4',
        'm',
        '',
        '4c c 4g g ',
        'a a g\t',
        'f f e e ',
        'd d c\t',
      ].join('\n'),
      items: [
        '1小節（4c c 4g g ）：4分音符4つ（4cから上へ5度跳躍する4gにオクターブ明記、行末スペース1回を含む）＝ 計4拍',
        '2小節（a a g[Tab]）：4分音符a＋4分音符a＋2分音符g（行末Tab 1回）＝ 計4拍',
        '3小節（f f e e ）：4分音符4つ（行末スペース1回）＝ 計4拍',
        '4小節（d d c[Tab]）：4分音符d＋4分音符d＋2分音符c（行末Tab 1回）＝ 計4拍',
      ],
      notes: [
        'この例は「テキスト楽譜サンプル」ページの「きらきら星」1〜4小節と同一です。サンプルを添付して音と照らし合わせてみてください。',
      ],
    },
  ];

  const JA_ADVANCED_META = {
    docTitle: 'ピアゴ(Piago) テキスト楽譜記法ルール - 応用ルール',
    filename: 'piago_notation_advanced_rules_ja.txt',
    heading: '応用ルール — アウフタクト・和音・3連符・カンマ・4声和声課題',
    intro: '基本ルールに慣れたあと、弱起（アウフタクト）、和音、独立した多声部、3連符、拍区切り、4声和声課題を表現するための拡張ルールです。',
  };

  const JA_ADVANCED_SECTIONS = [
    {
      title: '1. アウフタクト（弱起・不完全小節）',
      items: [
        '2小節以上の曲で1小節目の拍数合計が1小節分より短い場合、ピアゴが自動的にアウフタクトとして認識します。',
        'アウフタクトがある曲の最終小節は、完全な1小節分で終わる形と、1小節目と合わせて1小節分になる補完長のどちらでも許容されます。',
        'コード伴奏では1小節目を空白にして2小節目の1拍目を強拍基準に揃え、メトロノームやMusicXML出力にも反映されます。',
      ],
      notes: [
        '下の例は「テキスト楽譜サンプル」の「ブラームスの子守歌」（3/4拍子）から1〜2小節目（8分音符2つ＝1拍開始）と最終9小節目（2分音符＝2拍補完、1+2=3拍）を抜粋したものです。',
      ],
      exampleLabel: 'アウフタクトの例（「テキスト楽譜サンプル」— ブラームスの子守歌 1〜2小節・9小節）',
      exampleCode: [
        '4ee',
        'g. ee ',
        '(3c.\t)',
        '... (中略) ...',
        '5c\t',
        '(3c\t)',
      ].join('\n'),
    },
    {
      title: '2. 同じ長さの同時和音（+ 表記）',
      paragraphs: [
        '同じ長さで同時に鳴る2音以上の和音は、「+」記号でスペースを入れずに結びます。',
      ],
      items: [
        '音価記号（スペース・Tab・スラッシュ・付点）は「+」で結んだ最後の音の後ろに1回だけ付けます。例：「4g+4e 」（4分音符の2和音）、「4c+4e+4g」＋Tab 1回（2分音符の3和音）',
        '和音内の音の並び順は高い音・低い音のどちらから書いても構いません。',
        '和音の直後にタイ「~」を書くと、直前の和音の構成音すべてが同時に延長されます。',
        'オクターブ必須ルール：「+」和音を含む行のすべての音と、その声部の次の小節の最初の実音には、誤接続防止のため必ずオクターブ番号を明記してください。',
      ],
      notes: [
        '「テキスト楽譜サンプル」の「きらきら星（和音・かっこ声部・3連符・カンマ編曲）」5〜6小節および12小節で実際の響きを確認できます。',
      ],
      exampleLabel: '同時和音の例（「テキスト楽譜サンプル」— きらきら星編曲 5〜6小節・12小節）',
      exampleCode: [
        '4g+4e 4g+4e 4f+4d 4f+4d ',
        '4e+4c 4e+4c 4d+3b\t',
        '4d+3b 4d+3b 4c+4e+4g\t',
      ].join('\n'),
    },
    {
      title: '3. 長さの異なる同時声部（かっこ声部「(...)」）',
      paragraphs: [
        '同じ小節の中で異なるリズムや音価で同時に鳴る別声部を追加するには、その小節のすぐ下の行に全体を丸かっこ「(...)」で囲んで書きます。',
      ],
      items: [
        'かっこ行は直上の小節に属する独立声部として扱われ、小節番号には数えられません。必要に応じて複数のかっこ行を続けられます。',
        '閉じかっこ「)」の直前にあるスペースやTabも、最後の音の長さ記号としてそのまま保持されます。',
        '「+」和音を含まないかっこ行では、タイ「~」で始まる場合を除き最初の実音のみオクターブ必須とし、以降は通常の単旋律自動接続ルールが適用されます。',
        '前の小節にかっこ声部が2つ以上あり、今回の小節のかっこ行がそれより少ない状態で「~」から始めると接続先が曖昧になるためエラーになります。空き声部には休符行「(r[Tab][Tab])」などを入れて行数を揃えてください。',
        'かっこ声部を伴うメイン行も、「+」を使わなければ通常の単旋律オクターブルールを維持します。',
      ],
      notes: [
        '下の例は「きらきら星」編曲サンプルの1〜2小節です。上の4分音符メロディと同時に下の2分音符和音が鳴ります。',
      ],
      exampleLabel: 'かっこ声部の例（「テキスト楽譜サンプル」— きらきら星編曲 1〜2小節）',
      exampleCode: [
        '4c c 4g g ',
        '(3c\t3e\t)',
        'a a g\t',
        '(3f\t3e\t)',
      ].join('\n'),
    },
    {
      title: '4. 1拍3連符（シングルクォート \'...\'）',
      paragraphs: [
        '4分音符1拍の中に収まる3音3連符はシングルクォート（\'...\'）で囲みます。macOS等で自動変換される曲がり引用符（‘...’）も同様に認識されます。',
      ],
      items: [
        '引用符内の3音は、元の長さの合計が1.5拍（例：8分音符3つ、または付点8分音符＋16分音符＋8分音符）のとき、4分音符1拍分の3連符として計算されます。',
        '引用符のまとまり自体が1拍を占めるため、閉じ引用符の後ろにスペースは入れず、次の音をすぐ続けて書きます。',
        '変形リズムの例：\'c.e/d\'（付点8分＋16分＋8分＝元長1.5拍）の1拍3連符にも対応しています。',
        '休符・タイ・和音(+)の混入や、2音・2拍・半拍3連符などその他の形式、閉じ引用符の欠落はエラーになります。',
      ],
      notes: [
        '下の例は「きらきら星」編曲サンプル9小節目で、3拍目を8分3連符 \'4gag\' で装飾しています。',
      ],
      exampleLabel: '1拍3連符の例（「テキスト楽譜サンプル」— きらきら星編曲 9小節）',
      exampleCode: [
        "4c c '4gag'g ",
        '(3c\t3e\t)',
      ].join('\n'),
    },
    {
      title: '5. 拍区切りカンマ（,）',
      paragraphs: [
        'リズムが複雑な小節で拍の境目をわかりやすく確認するため、カンマ（,）を「1拍」の区切り記号として使えます。',
      ],
      items: [
        '1拍の基準：4/4・3/4・2/4などの単純拍子は4分音符（1拍）、6/8・9/8・12/8などの複合拍子は付点4分音符（1.5拍）が基準です。',
        'カンマの前のスペースは4分音符の長さ記号として認識されます。カンマの直後にはスペースを入れず、次の拍の音を続けて書きます。',
        'ある小節でカンマを使った場合は、その小節内のすべての拍の境目に漏れなくカンマを入れてください（行末のカンマは省略可能です）。',
        '長い音符やタイが拍の境目をまたぐ箇所ではカンマを省略します。拍の境目以外の位置や内部境界の抜けはエラーになります。',
      ],
      notes: [
        '下の例は「きらきら星」編曲サンプル7〜8小節です。8小節の2分音符「4d[Tab]」は3・4拍目をまたぐため、3拍目の終わりのカンマを省略しています。',
      ],
      exampleLabel: '拍区切りカンマの例（「テキスト楽譜サンプル」— きらきら星編曲 7〜8小節）',
      exampleCode: [
        "4g ,'gag',4f ,'fgf'",
        "4e ,'efe',4d\t",
      ].join('\n'),
    },
    {
      title: '6. 4声和声課題（SATB）の書き方',
      paragraphs: [
        '単旋律ではなく、ソプラノ・アルト・テナー・バスの4声進行を同時に試聴し、大譜表(.musicxml)として保存するための簡易形式です。',
      ],
      items: [
        '1行目（タイトル兼キーワード）：最初の行に英語キーワード「harmony」（大文字・小文字不問）を含めて記述します。例：Harmony - ハ長調基本終止進行',
        '2行目以降（4行固定）：空行を除いてちょうど4行を記述します。上から1行目がソプラノ、2行目がアルト、3行目がテナー、4行目がバスとして認識されます。',
        '調・拍子・速さの行は書かないでください（速さは和音確認に適した「やや遅く（BPM 82）」が自動適用されます）。',
        '各声部は独立した単旋律として解析されるため、音名・臨時記号・オクターブ・音価・休符(r)・タイ(~)・3連符・カンマをすべて使えます。ただし和音(+)とかっこ声部((...))は使用できません。',
        '各声部の音域を正確に設定するため、声部ごとの最初の音にはオクターブ番号を明記することをおすすめします。',
        '4声和声モードでは小節ごとの拍数合計チェックを省略します。ただし声部数が4行でない場合やメロディ用基本情報が混ざっている場合は形式エラーになります。',
        '4声全体の長さが異なっていても再生でき、長さの違いが案内されます。MusicXML保存時は4/4拍子のピアノ大譜表（短い声部の残りは休符）として出力されます。',
      ],
      notes: [
        '下の例は「テキスト楽譜サンプル」の「4声和声課題 — ハ長調基本終止進行」原文そのままです。サンプルページから直接添付して各声部を聴き比べられます。',
      ],
      exampleLabel: '4声和声課題の記述例（「テキスト楽譜サンプル」— ハ長調基本終止進行 原文）',
      exampleCode: [
        'Harmony - ハ長調基本終止進行',
        '',
        '5c\t5c\t4b\t5c\t5c\t5d\t4b\t5c\t',
        '4e\t4f\t4d\t4e\t4e\t4f\t4f\t4e\t',
        '3g\t3a\t3g\t3g\t3a\t3a\t3g\t3g\t',
        '3c\t2f\t2g\t3c\t2a\t3d\t2g\t3c\t',
      ].join('\n'),
    },
  ];

  const RULES_CONFIG_BY_LANG = {
    ko: {
      basicMeta: KO_BASIC_META,
      advancedMeta: KO_ADVANCED_META,
      basicSections: KO_BASIC_SECTIONS,
      advancedSections: KO_ADVANCED_SECTIONS,
      fullFilename: '피아고_텍스트_작성_규칙_전체.txt',
      defaultExampleLabel: '작성 예시',
      notePrefix: '참고: ',
      fullDocTitle: '피아고(Piago) 텍스트 악보 작성 규칙 안내서 (전체 합본)',
      fullDocIntro1: '이 문서는 피아고 프로그램에 입력할 멜로디 및 4성부 화성풀이 텍스트 파일(.txt)을 작성하는 방법을 기본규칙과 심화규칙으로 나누어 정리한 공식 안내서입니다.',
      fullDocIntro2: '피아고는 첨부된 텍스트 파일의 표기 규칙을 먼저 검토한 뒤, 오류가 없으면 피아노 소리로 들려주고 코드 반주 3가지 스타일 생성과 사보 프로그램용 MusicXML 악보(.musicxml, 시벨리우스·뮤즈스코어·도리코·피날레 등 호환)·미디(.mid)·코드 진행 텍스트(.txt) 저장을 지원합니다.',
      part1Heading: '제1부. 기본규칙 (처음 시작하는 단선율 멜로디)',
      part2Heading: '제2부. 심화규칙 (못갖춘마디·화음·3연음·박 구분·4성부 화성풀이)',
    },
    en: {
      basicMeta: EN_BASIC_META,
      advancedMeta: EN_ADVANCED_META,
      basicSections: EN_BASIC_SECTIONS,
      advancedSections: EN_ADVANCED_SECTIONS,
      fullFilename: 'piago_notation_full_rules_en.txt',
      defaultExampleLabel: 'Example',
      notePrefix: 'Note: ',
      fullDocTitle: 'Piago Text Score Notation Guide (Complete Edition)',
      fullDocIntro1: 'This official guide explains how to write melody and 4-part harmony text files (.txt) for Piago using alphabet notation, organized into Basic Rules and Advanced Rules.',
      fullDocIntro2: 'Piago validates your text score first, plays it on an acoustic grand piano sound, generates 3 chord accompaniment styles, and exports MusicXML (.musicxml, compatible with Sibelius, MuseScore, Dorico, Finale, etc.), standard MIDI (.mid), and chord progression text (.txt).',
      part1Heading: 'Part 1. Basic Rules (Single-Line Melodies)',
      part2Heading: 'Part 2. Advanced Rules (Pickup Bars · Chords · Triplets · Commas · 4-Part Harmony)',
    },
    ja: {
      basicMeta: JA_BASIC_META,
      advancedMeta: JA_ADVANCED_META,
      basicSections: JA_BASIC_SECTIONS,
      advancedSections: JA_ADVANCED_SECTIONS,
      fullFilename: 'piago_notation_full_rules_ja.txt',
      defaultExampleLabel: '記述例',
      notePrefix: '参考：',
      fullDocTitle: 'ピアゴ(Piago) テキスト楽譜記法ガイド（全ルールまとめ）',
      fullDocIntro1: 'この文書は、ピアゴで読み込むメロディおよび4声和声課題テキストファイル(.txt)のアルファベット記法を、基本ルールと応用ルールに分けてまとめた公式ガイドです。',
      fullDocIntro2: 'ピアゴはテキストファイルの記法を自動チェックしたあと、アコースティック・グランドピアノ音色で再生し、3スタイルのコード伴奏生成およびMusicXML(.musicxml、Sibelius・MuseScore・Dorico・Finale等互換)・標準MIDI(.mid)・コード進行テキスト(.txt)の保存に対応しています。',
      part1Heading: '第1部. 基本ルール（単旋律メロディの書き方）',
      part2Heading: '第2部. 応用ルール（アウフタクト・和音・3連符・カンマ・4声和声課題）',
    },
  };

  function formatSectionPlainText(section, cfg) {
    const lines = [section.title];
    if (section.paragraphs && section.paragraphs.length > 0) {
      section.paragraphs.forEach((p) => lines.push(p));
    }
    if (section.exampleFirst && section.exampleCode) {
      lines.push('');
      lines.push(`[${section.exampleLabel || cfg.defaultExampleLabel}]`);
      lines.push(section.exampleCode);
      lines.push('');
    }
    if (section.items && section.items.length > 0) {
      section.items.forEach((item) => lines.push(`- ${item}`));
    }
    if (section.notes && section.notes.length > 0) {
      section.notes.forEach((note) => lines.push(`${cfg.notePrefix}${note}`));
    }
    if (!section.exampleFirst && section.exampleCode) {
      lines.push('');
      lines.push(`[${section.exampleLabel || cfg.defaultExampleLabel}]`);
      lines.push(section.exampleCode);
    }
    return lines.join('\n');
  }

  function createBundle(lang) {
    const cfg = RULES_CONFIG_BY_LANG[lang] || RULES_CONFIG_BY_LANG.ko;
    const getBasicText = () => {
      const header = [
        cfg.basicMeta.docTitle,
        '',
        cfg.basicMeta.intro,
        '',
      ].join('\n');
      const body = cfg.basicSections.map((s) => formatSectionPlainText(s, cfg)).join('\n\n\n');
      return `${header}\n${body}\n`;
    };
    const getAdvancedText = () => {
      const header = [
        cfg.advancedMeta.docTitle,
        '',
        cfg.advancedMeta.intro,
        '',
      ].join('\n');
      const body = cfg.advancedSections.map((s) => formatSectionPlainText(s, cfg)).join('\n\n\n');
      return `${header}\n${body}\n`;
    };
    const getFullText = () => {
      const introBlock = [
        cfg.fullDocTitle,
        '',
        cfg.fullDocIntro1,
        cfg.fullDocIntro2,
        '',
        '============================================================',
        cfg.part1Heading,
        '============================================================',
        '',
        cfg.basicSections.map((s) => formatSectionPlainText(s, cfg)).join('\n\n\n'),
        '',
        '',
        '============================================================',
        cfg.part2Heading,
        '============================================================',
        '',
        cfg.advancedSections.map((s) => formatSectionPlainText(s, cfg)).join('\n\n\n'),
        '',
      ];
      return introBlock.join('\n');
    };

    return {
      lang,
      basicMeta: cfg.basicMeta,
      advancedMeta: cfg.advancedMeta,
      fullFilename: cfg.fullFilename,
      basicSections: cfg.basicSections,
      advancedSections: cfg.advancedSections,
      getBasicText,
      getAdvancedText,
      getFullText,
    };
  }

  const BUNDLES = {
    ko: createBundle('ko'),
    en: createBundle('en'),
    ja: createBundle('ja'),
  };

  function resolveLang(lang) {
    if (lang && Object.prototype.hasOwnProperty.call(BUNDLES, lang)) {
      return lang;
    }
    if (global.PiagoI18n && typeof global.PiagoI18n.getLanguage === 'function') {
      const active = global.PiagoI18n.getLanguage();
      if (Object.prototype.hasOwnProperty.call(BUNDLES, active)) {
        return active;
      }
    }
    return 'ko';
  }

  function getRulesBundle(lang) {
    return BUNDLES[resolveLang(lang)] || BUNDLES.ko;
  }

  global.PiagoRulesData = {
    basicMeta: BUNDLES.ko.basicMeta,
    advancedMeta: BUNDLES.ko.advancedMeta,
    fullFilename: BUNDLES.ko.fullFilename,
    basicSections: BUNDLES.ko.basicSections,
    advancedSections: BUNDLES.ko.advancedSections,
    getBasicText: BUNDLES.ko.getBasicText,
    getAdvancedText: BUNDLES.ko.getAdvancedText,
    getFullText: BUNDLES.ko.getFullText,
    getRulesBundle,
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
