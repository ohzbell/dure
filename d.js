"use strict";

const SESSION_KEY = "dure.dig.session.v1";
const LIMITS = { q1: 600, q2: 600, q3: 300 };

const ESSAYS = [
  {
    id: "q1",
    title: "1. 자기주도학습 과정 + 지원동기",
    desc: "스스로 학습계획을 세우고 학습해 온 과정과 느낀 점, 학교 특성과 연계해 동탄국제고에 관심을 갖게 된 동기를 구체적으로 씁니다. 띄어쓰기 제외 600자 이내.",
    limit: 600
  },
  {
    id: "q2",
    title: "2. 활동계획 + 진로계획",
    desc: "입학 후 꿈과 끼를 살리기 위한 자기주도 활동계획, 졸업 후 진로계획을 구체적으로 씁니다. 띄어쓰기 제외 600자 이내.",
    limit: 600
  },
  {
    id: "q3",
    title: "3. 인성",
    desc: "배려·나눔·협력·타인 존중·규칙준수 등 인성을 보여줄 개인 경험과 배우고 느낀 점을 씁니다. 띄어쓰기 제외 300자 이내.",
    limit: 300
  }
];

const STRATEGY = {
  title: "작성 전략",
  blocks: [
    {
      title: "자소서가 필요한 이유",
      items: [
        "글 자체를 평가하기보다 ‘학생에 대한 궁금증’을 해소하는 자료입니다.",
        "잘 다듬은 글보다 ‘나’가 잘 드러난 글이 중요합니다.",
        "학교생활기록부와 함께 지원동기·자기주도학습·진로·인성을 검토·확인한 뒤, 그 내용을 바탕으로 면접에서 평가합니다."
      ]
    },
    {
      title: "필수 내용 요소",
      items: [
        "자기주도학습 과정: 스스로 학습계획을 세우고 학습해 온 과정과 그 과정에서 느낀 점",
        "지원 동기: 학교 특성과 연계해 지원학교에 관심을 갖게 된 동기",
        "진로 계획: 입학 후 꿈과 끼를 살리기 위한 활동계획 + 졸업 후 진로계획",
        "인성 경험: 인성을 나타낼 개인적 경험과 배우고 느낀 점"
      ]
    },
    {
      title: "학교생활기록부 분석 팁",
      items: [
        "중학교 3년 중 최선을 다한 부분, 꾸준히 열정을 쏟은 활동, 배우고 느낀 점, 어려움과 나의 역할·극복 노력을 정리합니다.",
        "동아리·자율·교과·독서 등 활동별로 동기–과정–결과가 드러나도록 구조화합니다."
      ]
    },
    {
      title: "자기주도학습 과정",
      items: [
        "단순 공부법·성적 향상법·여러 과목 활동 나열은 지양합니다.",
        "역량과 노력을 보여줄 구체적 학습 경험을 선별합니다.",
        "학습 계기(호기심) → 과정 → 결과 → 배우고 느낀 점 순으로 씁니다.",
        "지적 호기심과 자기주도적 학업 역량·잠재력이 보이게 합니다."
      ]
    },
    {
      title: "지원 동기",
      items: [
        "학교에 관심을 갖게 된 계기 또는 과정을 씁니다.",
        "학교 특성이 진로 목표·관심 분야·키우고 싶은 역량과 어떻게 맞닿는지 연결합니다.",
        "핵심은 ‘왜 동탄국제고여야 하는가’(필연성)입니다."
      ]
    },
    {
      title: "진로 계획",
      items: [
        "학교 교육과정·프로그램을 진로 목표와 연결해 구체적 활용 계획을 씁니다.",
        "중학교 때의 노력·활동과 연계한 성장·발전 계획을 담습니다.",
        "졸업 후 최종 진로 목표 + 사회적 기여·비전을 제시합니다.",
        "진로 목표 구체화 + 성장 과정과 실천 계획 + 비전"
      ]
    },
    {
      title: "인성 경험",
      items: [
        "배려·나눔·협력·타인 존중·규칙 준수와 관련된 구체 경험·사례를 씁니다.",
        "경험에서 느낀 점과 내적 변화가 드러나게 합니다.",
        "공동체 구성원으로서의 강점과 성장 경험이 보이게 합니다."
      ]
    }
  ]
};

const CAUTIONS = {
  title: "주의사항 (배제 사항)",
  blocks: [
    {
      title: "작성 기본 원칙",
      items: [
        "학교에서 주관한 활동을 바탕으로 반드시 본인이 작성합니다.",
        "대리작성·허위작성·표절 시 입학 취소 등 불이익이 부과될 수 있습니다.",
        "자기주도학습(활동) 과정이 드러나도록, 구체적 경험·사례를 바탕으로 정직하고 진솔하게 작성합니다.",
        "배제 사항을 숙지·준수합니다. (26학년도부터 강화)"
      ]
    },
    {
      title: "배제 사항 (기재 금지)",
      items: [
        "1. 공인어학시험 참여 사실·성적·수상 실적",
        "2. 교과·비교과 관련 교내·외 대회 참여 사실·성적·수상 실적",
        "3. 교외 기관·단체(장)에게 받은 교외상(표창장·감사장·공로상 포함)",
        "4. 교내·외 인증시험 참여 사실이나 성적",
        "5. 논문 학회지 투고·등재 또는 학회 발표 사실",
        "6. 도서 출간 사실",
        "7. 지식재산권(특허·실용신안·상표·디자인 등) 출원·등록 사실",
        "8. 어학연수·봉사 등 해외 활동실적 (단, 특례입학대상자 또는 중학교 해당 기간 2년 이상 해외 거주 검정고시생·외국인은 해외 교육기관 교육 경험 포함 가능 / 대회·수상은 제외)",
        "9. 부모(친인척 포함)의 사회·경제적 지위 암시",
        "10. 장학생·장학금 관련 내용",
        "11. 구체적 특정 대학명·기관명(기구·단체·조직 포함)·상호명·강사명 등",
        "12. 자격증 명칭 및 취득 사실",
        "13. 교과목 점수나 석차",
        "14. 영재교육원 교육 및 수료 여부",
        "15. 이름·출신중학교 등 본인을 알 수 있는 인적사항 암시"
      ]
    },
    {
      title: "0점·감점 처리",
      items: [
        "0점 처리: 자격증, 교과 점수·석차, 영재교육원 수료, 공인어학시험 성적·수상, 교내·외 인증시험·대회 성적·수상 등",
        "인증시험·대회 입상 증빙을 참고자료로 제출하거나 우회·간접 진술해도 0점 처리될 수 있습니다. 단, 참여 사실만 기재하면 해당 항목 배점의 10% 이상 감점일 수 있습니다.",
        "감점 처리: 논문 투고·발표, 도서 출간, 지식재산권, 해외 활동, 부모·친인척 지위 암시, 장학금, 특정 대학·기관·상호·강사명, 인적사항 암시 등 (입학전형위원회 결정)",
        "자소서에 쓰지 않았더라도 면접에서 언급하면 동일하게 적용될 수 있습니다.",
        "제출 일정(2027학년도): 자기소개서 입력·제출 2026.12.15.(화) ~ 12.16.(수) 17:00 마감"
      ]
    }
  ]
};

const EVALUATION = {
  title: "평가 방법",
  blocks: [
    {
      title: "2단계 전형 · 평가 요소",
      items: [
        "자기소개서(꿈과 끼·인성, 1,500자 이내): 자기주도 학습과정, 지원 동기, 진로 계획, 인성 경험",
        "학교생활기록부Ⅱ(외고·국제고 옵션): 자소서 내용 확인·검증",
        "면접: 공통 문항 1문제 + 개별 문항 2문제 / 자기주도학습·지원동기 및 진로계획·인성 영역"
      ]
    },
    {
      title: "면접 흐름",
      items: [
        "대기실 → 공통 문항 답변 구상(필기구 사용 불가, 일체 질문 받지 않음) → 면접(3:1)",
        "입실 후 이름·수험번호, 착석, 문항지 확인(공통 1 + 개별 2)",
        "총 5분 이내에 공통·개별 문항에 모두 답변, 문항별 시간은 수험생이 자유롭게 배분"
      ]
    },
    {
      title: "개별 문항 출제 방식",
      items: [
        "자소서 내용 중심 + 학교생활기록부 내용 참조",
        "발문에 자소서 내용을 직접 인용해, 어느 부분에서 출제됐는지 확인 가능",
        "한 문항당 보통 두 가지 답변 요소 포함, 조건이 있으면 조건에 맞게 답변",
        "생기부와 맞지 않으면 진정성 의심 → 개별 문항으로 역량·잠재력을 확인"
      ]
    },
    {
      title: "성공적인 면접을 위해",
      items: [
        "자소서와 학교생활기록부를 100% 숙지합니다.",
        "면접은 역량·잠재력 평가와 진실성 확인 과정입니다.",
        "활동의 동기·과정·결과를 키워드로 정리해 다양한 상황·조건에 적용·연습합니다.",
        "문항의 핵심·의도를 파악하고, 답변 요소·조건에 맞게 시간 배분합니다.",
        "두괄식 답변을 권장합니다(구조화·전달력)."
      ]
    },
    {
      title: "원서 접수 참고",
      items: [
        "공통 제출: 입학원서(온라인 접수 후 출력·학교장 직인), 개인정보활용 동의서, 학교생활기록부Ⅱ 2부(외고·국제고 입시용 옵션), 주민등록등본(접수일 기준 최근 7일 이내)",
        "전형별 지원자격 증빙 서류는 모집요강 확인"
      ]
    }
  ]
};

const MODEL_ANSWERS = {
  q1: [
    {
      title: "자기주도학습 예시",
      text: "교과서 내용을 단순히 암기하는 것보다 알고 싶은 것에 대해 직접 다양한 활동을 찾아서 하다 보니 훨씬 심도 있는 수준까지 배울 수 있었으며 더 오래 기억할 수 있었습니다. 예를 들어 ESD(지속가능발전) 도우미로서 2년간 지구의 환경에 관해 학생들의 인식을 높이기 위한 캠페인과 프로젝트를 기획하고 실행하였습니다. 그러면서 환경에 관심이 생겼고 교과 수업 시간에 배운 내용을 바탕으로 탄소발자국 기록장을 꾸준히 작성하며 나와 주변 사람들의 엄청난 탄소배출량을 반성하게 되었습니다. 이후 ‘인간의 환경오염이 해양생물에 어떤 영향을 끼쳤는가’를 1인 1 자유 탐구 주제로 정하여 설문조사를 하고 전문서적을 찾아보는 등 다양한 방법으로 연구하였습니다. 인간의 무심한 행동 하나가 얼마나 무서운 영향을 미치는지 깨달아 우리 환경의 실태와 앞으로 나아가야 할 방향에 대해 알리고 싶어졌습니다. 그래서 3학년 학교 축제 때 ‘인간으로 인해 멸종 위기에 처한 동물’에 관한 부스를 만들어 게임, 팔찌, 포스터 등으로 학생들이 더욱 쉽게 멸종위기 동물의 상황을 알게 하였습니다.",
      comments: [
        "도입에서 ‘암기보다 궁금한 것을 직접 활동으로 찾아 깊게 배운다’는 자기주도학습의 핵심이 드러납니다.",
        "호기심 → 캠페인·탐구 → 결과·나눔으로 과정이 이어집니다."
      ]
    },
    {
      title: "지원동기 예시",
      text: "국제 사회의 다양한 문제를 탐구해 보면서 세계와 소통하는 국제기구 종사자의 꿈을 키웠고 자연스럽게 국제고에 관심을 갖게 되었습니다. 특히 동탄국제고에 개설되어 있는 국제 계열 선택과목과 학생주도적으로 해볼 수 있는 다양한 탐구 및 소통 활동은 제가 관심 있는 국제 문제를 깊이 탐구하고 의사소통 역량을 키우는 데 꼭 필요하다고 생각합니다. 세계를 바라보는 힘을 기를 수 있는 동탄국제고에서 제 진로를 구체화하고 싶습니다.",
      comments: [
        "꿈 → 국제고 관심 → 동탄국제고 특성(선택과목·탐구·소통)과의 필연성이 연결됩니다."
      ]
    }
  ],
  q2: [
    {
      title: "진로계획 예시",
      text: "동탄국제고에 진학한 후에는 학교의 특색 있는 국제교류 프로그램과 관련 동아리 활동을 적극 활용하여 글로벌 이슈를 다각도로 분석하는 안목을 키우겠습니다. 특히 중학교 때 기후 위기나 국제적 불평등과 같은 세계 시민적 과제에 관심을 가지고 탐구한 경험을 바탕으로 교내 모의 국제 기구 토론 활동에 참여하여 각국 입장을 조율하고 해결책을 모색하는 실천적 경험을 쌓고 싶습니다. 또 이러한 국제 무대에서의 소통 역량을 뒷받침하기 위해 관심 분야의 전공 원서를 꾸준히 읽고 심화 영어 수업을 통해 학술적 독해력과 논증 능력을 키워나가고 싶습니다. 졸업 후에는 국제법 및 국제관계학 분야로 진학하여 전문적인 지식을 쌓겠습니다. 나아가 국가 간 외교적 갈등을 중재하고 지속 가능한 국제 협력을 이끄는 국제법 전문가로 성장하여 글로벌 사회의 상생과 발전에 기여하는 인재가 되겠습니다.",
      comments: [
        "진로 목표와 연계해 입학 후 활동계획을 구체적으로 서술합니다. (중학교 활동 경험 활용)",
        "졸업 이후 비전을 제시합니다.",
        "강조 포인트: 국제교류·동아리, 글로벌 이슈 분석, 모의 국제기구 토론, 전공 원서·심화 영어, 국제법·국제관계"
      ]
    }
  ],
  q3: [
    {
      title: "인성 예시 · 협력·소통",
      text: "모둠활동 중간 점검 날 우리 조는 준비한 내용에 대해 더 고민해 보라는 평가를 받았습니다. 조원들과 소통의 자리를 가졌고 그 자리에서 조원들은 제가 조장이라고 일방적으로 결정하는 모습이 고집불통으로 느껴졌다고 말했습니다. 저도 조장으로 나름 노력한 건데, 이런 말을 들으니 조원들이 야속하기도 했습니다. 하지만 시간이 지날수록 조장으로서 성과에만 급급했던 제 모습을 발견하며 팀원들의 평가를 어느정도 받아들일 수 있었습니다. 결단력있는 조장이 되고 싶었던 욕심은 조원들을 수동적으로 만들고 소통을 차단했음을 깨달았습니다. 이후 저의 실수를 인정하고 팀원들과 대화하려고 노력했습니다. 먼저 일주일간 등하교 시간과 쉬는 시간에 한 친구씩 먼저 찾아가 친구들이 모둠활동에 대해 가진 고민, 생각을 듣기 시작했습니다.",
      comments: [
        "갈등 → 성찰 → 행동 변화(경청) 구조로 인성·성장이 드러납니다."
      ]
    },
    {
      title: "인성 예시 · 배려·나눔 (생기부 연계)",
      text: "중학교 2년간 지적 장애인 친구의 학교생활을 도운 경험이 있습니다. 처음에는 어떻게 친구를 도와야 할지 낯설고 두렵기도 했습니다. 하지만 체험학습 장소에 함께 가고 귀가하기부터 시작해 짝이 된 후에 공부를 도와주는 등 서로 마음을 열었습니다. 친구가 돌발행동을 할 때는 당황하고 힘들기도 했습니다. 하지만 그 친구를 도와주면서 다른 친구들과의 사이에 중재 역할을 한 결과, 친구들이 장애인에 대한 편견을 버리고 스스럼없이 그 친구와 어울리는 모습을 보며 제가 보낸 시간이 헛되지 않았음을 깨닫고 보람도 느꼈습니다.\n\n3학년이 된 후 사회복지관에서 성인 지체장애인 분들을 도와드리는 봉사를 했습니다. 그분들이 필요한 부분을 자연스레 도와줄 수 있었던 것은 그 친구를 도와준 경험이 있었기 때문입니다. 이런 뜻깊은 경험 덕분에 타인에 대한 진정한 배려와 나눔이란 상대에게 눈높이를 맞추고 도움이 필요한 부분을 진심으로 돕는 것임을 알게 되었고, 제가 가진 것을 나눌 때 행복이 더 커짐을 느꼈습니다.",
      comments: [
        "장기 경험(2년)과 이후 봉사로의 확장이 연결됩니다.",
        "학교 코멘트: 생기부에 ‘사회복지관’이 학교 주관 단체봉사 1회뿐이라면 진정성이 의심될 수 있고, 면접 개별문항으로 확인할 수 있습니다."
      ]
    }
  ]
};

const SCHOOL = {
  title: "동탄국제고 소개",
  blocks: [
    {
      title: "학교 개요",
      html: "<p>경기도 화성시 동탄나루로 27에 있는 공립 국제고등학교입니다. 2011년 개교했으며, 인성과 기초·기본 교육을 바탕으로 국제적 시야와 창의성을 갖춘 인재 양성을 목표로 합니다.</p><ul><li>설립 유형: 공립 · 특수목적고등학교(국제고)</li><li>전교생 기숙사 생활, 유네스코 협동학교, 재능기부 봉사 등 인성·공동체 교육 강조</li><li>입학홍보 문의: 031-8015-9060~61</li></ul>"
    },
    {
      title: "교육과정 · 특화 프로그램",
      html: "<ul><li><strong>English Immersion Program</strong>: 원어민 협동수업, speaking·debate·presentation, SAT 관련 방과후, 영어 친화 환경</li><li><strong>독서·토론·논술</strong>: 독서의 명장(졸업까지 100권 이상), 인문고전 읽기, 사회과학 고전 탐구, 논술 정규·방과후</li><li><strong>개인 주제 탐구</strong>: 교과 심화와 사회 문제 탐구를 통한 자기주도·분석력 신장</li><li><strong>데이터·AI 연계</strong>: AI 아카데미, 데이터 분석 프로젝트, 통계·지리정보 활용 교육</li><li><strong>1인 1악기</strong>, 아침건강지킴이, 스포츠축제(루디스) 등 전인교육</li></ul>"
    },
    {
      title: "동아리 운영 체계",
      html: "<p>동탄국제고는 <strong>창체(메인) A·B</strong>, <strong>자율동아리</strong>, <strong>스포츠클럽</strong>으로 나뉩니다. 1·2학년은 창체 A·B에 각 1개씩 필수가입하고, 자율·스포츠는 방과후에 활동합니다. 2025 공시 기준 창체동아리 약 61개, 자율동아리 약 8개 규모입니다. 매년 최소 인원·지도교사 조건이 되면 학생 개설도 가능합니다.</p>"
    },
    {
      title: "경제·경영 계열 동아리",
      html: "<p>국제고 특성상 경제·경영 탐구 동아리가 특히 많습니다. 전국 국제고 경제·경영 연합 학술제(IDEA)에 DEAL, ITEC 등이 참여한 전례도 있습니다.</p><ul><li><strong>딜 DEAL</strong> — 경제·경영 학술 탐구, 연합 학술제 참여</li><li><strong>늘품경제경영이텍(ITEC)</strong> — 경제·경영 심화 탐구</li><li><strong>경영 마케팅 여우비</strong> — 경영·마케팅</li><li><strong>경제경영 델타</strong> — 경제·경영</li><li><strong>경제경영 콘실리움</strong> — 경제·경영</li><li><strong>예술경영 아르템</strong> — 예술과 경영의 융합</li><li><strong>임팩트</strong> — 학술·프로젝트형 탐구</li><li><strong>3학년</strong>: 경제경영융합탐구, 이코노미스트, 이코노머스 등</li></ul>"
    },
    {
      title: "국제·정치·법률 계열 동아리",
      html: "<p>모의유엔, 법률, 국제교류·국제시사, 정책연구 성격의 동아리가 두텁습니다. 자소서·면접에서 ‘입학 후 활동 계획’으로 자주 연결되는 계열입니다.</p><ul><li><strong>모의유엔·국제교류</strong> — 외교·국제기구 시뮬레이션, 국제 이슈 토론 (재학생 소개에도 대표 유형으로 언급)</li><li><strong>유스티치아</strong> — 법률·사법 탐구, 모의재판 경연 참여 사례</li><li><strong>폴리티카</strong> — 정책연구, 지역·외교·선거제도 등 정책 제언·토론</li><li><strong>정책연구 포렌시스</strong> — 정책·사회 이슈 연구</li><li><strong>사회정책연구 이스텝</strong> — 사회정책 탐구</li><li><strong>국제인권시사 소수</strong> — 국제인권·시사</li><li><strong>포렌티아</strong> — 학술·정책 성격 탐구</li><li><strong>3학년</strong>: 국제시사 디커넥티드, 프레센티아 등</li></ul>"
    },
    {
      title: "인문·사회·언론 계열 동아리",
      html: "<p>인문고전·사회과학·지리·언론·영어·교육 등 학술 동아리도 많습니다.</p><ul><li><strong>인문사회과학포럼 리케이온</strong> — 인문·사회과학 포럼·토론</li><li><strong>소시에타스</strong> — 사회과학 탐구</li><li><strong>아포리아</strong> — 철학·인문 탐구 성격</li><li><strong>융합연구학술 유비크</strong> — 융합 학술 연구</li><li><strong>지오그라티아</strong> — 지리·공간·지역 탐구</li><li><strong>베리타스 / 유레카 / 디문 / 디유니버스</strong> — 학술·탐구</li><li><strong>교지편집부 세계인 / 동글영문저널부 / 크라이미디어</strong> — 교지·영문저널·미디어·언론</li><li><strong>잉글리시멘토링 / 커넥팅 클래스룸</strong> — 영어·멘토링·교육 교류</li><li><strong>커뮤니타스 / 누리보듬 / 구원하자 / 에스오에스</strong> — 공동체·봉사·나눔</li><li><strong>키스토리 / 크루다 / 링크 / 루모스 / 꿈틀 / 에뛰드 / 마위또 / 엠오티 / 위더스</strong> — 인문·사회·프로젝트형 학술</li><li><strong>3학년</strong>: 인문정신, 호사탐탐, 시엔티아, 소시에다드, 미디엄(언론) 등</li></ul>"
    },
    {
      title: "예술·공연 동아리",
      html: "<p>학교 공식 특색으로 소개되는 예술 동아리입니다. 창체·자율로 운영되며 공연·전시와 연결됩니다.</p><ul><li>아르템 — 예술·경영</li><li>미동 — 창작미술</li><li>아르모니아 — 오케스트라</li><li>리듬 — 뮤지컬</li><li>브이샵(V#) — 랩·보컬</li><li>클라우드나인 — 밴드</li><li>우노 — 댄스</li><li>홀리스 — 치어리딩</li><li>비아테 — 현대무용</li><li>옴니버스 / 국외자들 — 예술문화</li></ul><p>관련 행사: <strong>한여름밤의 버스킹</strong>, <strong>음악과 그림이 있는 풍경</strong>, 스포츠축제 축하공연.</p><p class=\"muted\">※ 동아리명·개설 수는 학년마다 바뀔 수 있습니다. 박람회·설명회에서 본 최신 안내를 함께 참고하세요.</p>"
    },
    {
      title: "스포츠클럽",
      html: "<ul><li>더스틱스 — 플로어볼</li><li>디넷피구 — 넷볼·피구</li><li>렛미토 — 배드민톤</li><li>버저비터 — 농구</li><li>스파이크 — 배구</li><li>핑크퐁 — 탁구</li><li>킥오프 — 축구</li></ul><p>화~목 16:30~18:30 중심의 방과후 활동이며, 학생 주도로 운영합니다. 가입은 보통 1인 2개까지로 제한되는 편입니다. 교내 <strong>DGHS 스포츠축제</strong>, <strong>루디스(LUDIS)</strong>, 화성오산 스포츠클럽축제 등과 연계됩니다.</p>"
    }
  ]
};

function q(id, text, years) {
  return { id: id, text: text, years: years || [], answer: "", updatedAt: "" };
}

const SEED_INTERVIEW = {
  common: [
    q("c01", "외적 동기만 자극했을 때와 내적 동기만 자극했을 때의 한계점을 각각 말하고, 정적 강화(㉠)와 부적 강화(㉡)를 모두 활용한 효과적인 제도 실행 방안을 제안해 보세요. (2026 기출 유형: 동기·강화 제시문)", ["2026"]),
    q("c02", "사람들이 일정한 기준을 맞추느라 존엄을 잃었지만, 여전히 개성을 존중받고 고유한 본성대로 배우고 싶어 한다는 제시문을 읽고, 본인 의견을 말해 보세요.", ["2024"]),
    q("c03", "합창대회를 이끄는 학급 회장으로서, 친구들이 싫어서·비교당하기 싫어서·질 것 같아서 연습을 거부한다면 어떻게 대처할지 말해 보세요.", ["2024"]),
    q("c04", "수행평가 조장으로서, 친구들이 이해되지 않아서·다른 과목 때문에·집안 사정으로 무임승차하려 한다면 어떻게 대처할지 말해 보세요.", ["2024"]),
    q("c05", "『노인과 바다』의 노인이 아리스토텔레스가 말하는 행복의 관점에서 행복한지, 본인 경험과 연결해 설명해 보세요.", ["2023"]),
    q("c06", "병자호란의 주화론과 척화론을 비교하고, 본인의 가치관은 어느 쪽에 더 가까운지 말해 보세요.", ["2023"]),
    q("c07", "공동의 목표와 개인의 목표가 충돌할 때, 본인이 우선하는 기준과 그 이유를 사례로 말해 보세요.", ["2025", "유형"]),
    q("c08", "다른 의견을 가진 친구를 설득해야 하는 상황에서, 상대의 입장을 어떻게 반영할지 말해 보세요.", ["2025", "유형"]),
    q("c09", "짧은 시간에 여러 과제를 맡게 된다면, 우선순위를 정하는 기준과 실행 방법을 말해 보세요.", ["유형"]),
    q("c10", "본인이 생각하는 ‘좋은 공동체’의 조건 두 가지를 들고, 중학교 경험과 연결해 설명해 보세요.", ["유형"])
  ],
  essay1: [
    q("e101", "[탐구 동기 및 초기 가설] 미디어를 통해 빈곤 국가의 생활상을 접하고 부당함을 느꼈다고 했는데, 구체적으로 어떤 매체의 어떤 장면이 가장 충격적이었으며, 처음 탐구를 시작할 때 본인이 세운 가설은 무엇이었나요?", ["유형"]),
    q("e102", "[탐구 동기 및 초기 가설] 단순한 동정심이나 봉사 활동에서 그치지 않고 '국가 간 부의 격차 원인'이라는 구조적 탐구로 주제를 확장한 이유는 무엇이며, 그 과정에서 가장 어려웠던 점은 무엇이었나요?", ["유형"]),
    q("e103", "[「10대를 위한 총균쇠 수업」 및 지리적 요인 검증] 「10대를 위한 총균쇠 수업」에서 말하는 '지리적 차이'가 국가 발전과 어떻게 연결되는지 쉽게 설명해 보고, 본인이 생각하기에 지리적 환경이 오늘날에도 여전히 절대적인 영향을 미친다고 보나요?", ["유형"]),
    q("e104", "[「10대를 위한 총균쇠 수업」 및 지리적 요인 검증] 지리적 여건이 비슷한 동남아 지역에서도 국가 간 빈부 격차가 크다는 점을 반례로 들었는데, 구체적으로 어떤 두 국가를 비교해 보았으며 두 나라의 차이를 가른 결정적 요인은 무엇이라고 분석했나요?", ["유형"]),
    q("e105", "[로빈슨 강연(포용적·착취적 제도) 검증] 로빈슨의 강연을 어떤 계기로 찾아보게 되었으며, 강연에서 다룬 '포용적 정치제도'와 '착취적 정치제도'의 핵심 차이를 구체적인 사례를 들어 설명해 볼 수 있나요?", ["유형"]),
    q("e106", "[로빈슨 강연(포용적·착취적 제도) 검증] '잘 정비된 사회적 제도가 국가 번영의 기초가 된다'고 배웠다고 했는데, 반대로 제도가 아무리 잘 만들어져 있어도 현실에서 실패하는 이유는 무엇이라고 생각하나요?", ["유형"]),
    q("e107", "[로빈슨 강연(포용적·착취적 제도) 검증] 로빈슨의 이론을 우리나라의 경제 발전 과정이나 현재 직면한 사회 문제에 적용해 본다면, 어떤 점을 시사한다고 생각하나요?", ["유형"]),
    q("e108", "[「왜 세계의 절반은 굶주리는가?」 및 경제 구조 검증] 「왜 세계의 절반은 굶주리는가?」에서 강대국과 거대 기업의 불평등한 경제 구조가 기아를 심화시킨다고 했는데, 책에서 가장 인상 깊었던 사례 한 가지를 꼽고 그 구조가 왜 잘못되었는지 말해 보세요.", ["유형"]),
    q("e109", "[「왜 세계의 절반은 굶주리는가?」 및 경제 구조 검증] 거대 기업은 본질적으로 이윤을 추구하는 집단인데, 이들에게 '책임 의식'을 요구하는 것이 현실적으로 가능하다고 보나요? 가능하다면 어떤 방식으로 이끌어낼 수 있을까요?", ["유형"]),
    q("e110", "[「왜 세계의 절반은 굶주리는가?」 및 경제 구조 검증] 선진국의 원조(ODA)가 오히려 빈곤 국가의 자생력을 떨어뜨릴 수 있다는 비판도 있는데, 이에 대한 본인의 생각은 어떠하며 진정한 도움은 어떤 모습이어야 한다고 보나요?", ["유형"]),
    q("e111", "[빈곤국가 활동가 서면 인터뷰 팩트 체크 (최고 빈출 구간)] 빈곤국가 활동가분은 어떤 경로로 섭외하게 되었고, 서면 인터뷰를 준비하면서 가장 심혈을 기울여 작성한 질문 한 가지는 무엇이었나요?", ["유형"]),
    q("e112", "[빈곤국가 활동가 서면 인터뷰 팩트 체크 (최고 빈출 구간)] 서면 인터뷰에서 활동가분이 답변해 주신 내용 중, 책이나 강연으로 배운 이론과 가장 달랐거나 새롭게 깨달은 현장 사례는 무엇이었나요?", ["유형"]),
    q("e113", "[빈곤국가 활동가 서면 인터뷰 팩트 체크 (최고 빈출 구간)] 인터뷰를 통해 '사람에 대한 가치관과 사회적 연대 의식'이 국가 발전에 영향을 미친다는 시각을 얻었다고 했는데, 구체적으로 어떤 연대 의식이 어떤 변화를 만들어낸다고 이해했나요?", ["유형"]),
    q("e114", "[빈곤국가 활동가 서면 인터뷰 팩트 체크 (최고 빈출 구간)] 만약 빈곤국가 활동가분을 직접 만나 대면 인터뷰를 할 기회가 다시 주어진다면, 서면 인터뷰 때 미처 묻지 못했던 어떤 질문을 추가로 던지고 싶나요?", ["유형"]),
    q("e115", "[통합 결론 및 동탄국제고 지원동기 검증] 탐구 결론으로 '제도, 선진국·기업의 책임 의식, 사회적 가치관' 세 가지를 꼽았는데, 국제기구 종사자가 된다면 이 세 가지 중 가장 먼저 개혁해야 할 우선순위는 무엇이며 그 이유는 무엇인가요?", ["유형"]),
    q("e116", "[통합 결론 및 동탄국제고 지원동기 검증] 지리적 환경, 제도, 경제 구조, 가치관이라는 네 가지 관점을 종합해 나만의 결론을 내리는 과정에서, 서로 충돌하는 관점들을 어떻게 조율했나요?", ["유형"]),
    q("e117", "[통합 결론 및 동탄국제고 지원동기 검증] 국제기구 종사자라는 꿈을 이루기 위해 일반고가 아닌 굳이 '동탄국제고'에 지원한 결정적 이유는 무엇이며, 우리 학교의 어떤 프로그램이 본인의 목표에 가장 부합한다고 생각하나요?", ["유형"]),
    q("e118", "[통합 결론 및 동탄국제고 지원동기 검증] 동탄국제고의 국제 계열 동아리에서 연구하고 싶다고 했는데, 입학 후 본인이 직접 동아리 부원들에게 제안하고 싶은 탐구 프로젝트 주제가 있다면 무엇인가요?", ["유형"]),
    q("e119", "[통합 결론 및 동탄국제고 지원동기 검증] 스스로 부족하다 느꼈던 '토론 능력'을 구체적으로 어떤 계기로 체감하게 되었으며, 중학교 시절 이를 보완하기 위해 스스로 시도해 본 노력이 있다면 말해 보세요.", ["유형"]),
    q("e120", "[통합 결론 및 동탄국제고 지원동기 검증] 1번 문항의 탐구 과정을 진행하면서 탐구 전과 후로 본인의 세계관이나 일상생활 태도가 가장 크게 달라진 점은 무엇인가요?", ["유형"])
  ],
  essay2: [
    q("e201", "[1~3학년 교육과정 및 자기주도학습 검증] 1학년 때 통합사회를 중심으로 기본 역량을 강화하고 자기주도학습 습관을 기르겠다고 했는데, 본인이 중학교 때 실천해 온 자기주도학습 방식 중 고등학교에서도 유지할 핵심 루틴은 무엇인가요?", ["유형"]),
    q("e202", "[1~3학년 교육과정 및 자기주도학습 검증] 2학년 때 '심화 영어'와 '비평적 읽기·쓰기'를 선택해 의사소통과 사고력을 키우겠다고 했는데, 영어로 된 비평문을 읽고 쓰는 수업 난이도를 따라가기 위해 현재 어떻게 준비하고 있나요?", ["유형"]),
    q("e203", "[1~3학년 교육과정 및 자기주도학습 검증] 개인 시간에 뉴스나 서적으로 국제 이슈를 읽겠다고 했는데, 최근 6개월 내에 본인이 관심 있게 찾아본 국제 뉴스 한 가지를 소개하고 그에 대한 본인의 관점을 말해 보세요.", ["유형"]),
    q("e204", "[1~3학년 교육과정 및 자기주도학습 검증] 선택 과목으로 '국제 정치'와 '세계 문제와 미래 사회'를 꼽았는데, 두 과목이 각각 본인의 진로 목표인 '국제기구 종사자' 역량에 어떤 다른 도움을 줄 것이라고 생각하나요?", ["유형"]),
    q("e205", "[1~3학년 교육과정 및 자기주도학습 검증] 3학년 때 '국제현안과 지역 탐구'를 통해 지역 전문성을 함양하겠다고 했는데, 고등학교 3학년 입시 부담 속에서도 탐구 과목에 깊이 몰입할 수 있는 본인만의 시간 관리 전략이 있나요?", ["유형"]),
    q("e206", "[스페인어 및 남미 진로 로드맵 검증] 국제기구에서 많이 쓰이는 프랑스어나 아랍어 대신 '스페인어'를 선택한 이유는 무엇이며, 3년간 수업 외에 영상과 도서로 꾸준히 학습하기 위한 구체적인 실천 계획이 있나요?", ["유형"]),
    q("e207", "[스페인어 및 남미 진로 로드맵 검증] 언어뿐만 아니라 '스페인어권 문화'도 학습하겠다고 했는데, 남미 국가에서 국제기구 활동을 할 때 현지 문화를 이해하는 것이 왜 중요하며 어떤 태도가 필요하다고 생각하나요?", ["유형"]),
    q("e208", "[스페인어 및 남미 진로 로드맵 검증] 저개발국가가 비교적 많은 남미 국가에서 일하며 도움을 주고 싶다고 했는데, 현재 남미 지역에서 가장 심각하다고 생각하는 사회 문제(빈곤, 치안, 환경, 난민 등) 한 가지를 꼽고 그 원인을 말해 보세요.", ["유형"]),
    q("e209", "[스페인어 및 남미 진로 로드맵 검증] 남미의 여러 국가 중 특별히 관심이 가거나 향후 인턴십을 통해 직접 가서 일해보고 싶은 특정 국가가 있다면 어디이며, 그 나라의 어떤 현안을 해결하고 싶나요?", ["유형"]),
    q("e210", "[과거 활동 연결 및 대학·진로 확장성 검증] 중학교 국어 수행평가에서 조장으로 논설문을 완성한 경험이 있다고 했는데, 당시 어떤 주제의 논설문이었고 조원들 간의 의견 차이를 어떻게 조율해 글을 완성했나요?", ["유형"]),
    q("e211", "[과거 활동 연결 및 대학·진로 확장성 검증] 중학교 운동 동아리에 성실히 참여한 경험이 고등학교 학술 성격의 국제 계열 동아리에 어떻게 도움이 될 수 있다고 보며, 두 동아리의 공통점은 무엇이라고 생각하나요?", ["유형"]),
    q("e212", "[과거 활동 연결 및 대학·진로 확장성 검증] 동아리에서 '국가 간 빈부 차이의 해결 방안'을 탐구할 때, 추상적인 구호에 그치지 않고 실현 가능한 대안을 도출하기 위해 어떤 조사 방법을 활용할 계획인가요?", ["유형"]),
    q("e213", "[과거 활동 연결 및 대학·진로 확장성 검증] 대학에서 경제·국제 분야를 전공하겠다고 했는데, 국제기구에서 일하기 위해 '국제관계학'뿐만 아니라 '경제학' 지식이 반드시 필요한 이유는 무엇이라고 생각하나요?", ["유형"]),
    q("e214", "[과거 활동 연결 및 대학·진로 확장성 검증] 국제기구 인턴은 경쟁률이 매우 높고 현지 생활 여건이 열악한 경우도 많은데, 본인이 그 과정을 버텨낼 수 있는 가장 큰 내면적 강점은 무엇이라고 생각하나요?", ["유형"]),
    q("e215", "[과거 활동 연결 및 대학·진로 확장성 검증] 만약 동탄국제고에 입학한 뒤 원하는 선택 과목이 개설되지 않거나 동아리 활동이 기대와 다르게 흘러간다면, 본인은 어떻게 대처할 것인가요?", ["유형"]),
    q("e216", "[과거 활동 연결 및 대학·진로 확장성 검증] '많은 사람이 평등하고 행복하게 살아갈 수 있는 세상'을 만들고 싶다고 했는데, 본인이 정의하는 '평등'이란 결과의 평등인가요, 기회의 평등인가요? 그 이유도 함께 말해 보세요.", ["유형"]),
    q("e217", "[과거 활동 연결 및 대학·진로 확장성 검증] 고등학교 3년 동안 학업 성적 관리와 진로 탐구 활동이 충돌해 둘 중 하나를 선택해야 하는 순간이 온다면, 어떤 기준으로 우선순위를 정할 것인가요?", ["유형"]),
    q("e218", "[과거 활동 연결 및 대학·진로 확장성 검증] 국제기구 외에도 사회적 기업이나 국제 NGO 등 유사한 진로 분야가 많은데, 굳이 '국제기구 종사자'여야만 하는 특별한 이유가 있나요?", ["유형"])
  ],
  essay3: [
    q("e301", "[배구 반 대항전 리더십 및 갈등 조율 검증] 다수를 이끌어 본 일이 적었다고 했는데, 처음 반 친구들에게 배구 기초 자세와 규칙을 가르쳐주기로 결심했을 때 가장 망설여졌던 부분은 무엇이고 어떻게 용기를 냈나요?", ["유형"]),
    q("e302", "[배구 반 대항전 리더십 및 갈등 조율 검증] 배구에 전혀 관심이 없거나 운동 신경이 부족해 소외되려던 친구들에게는 어떤 방식으로 다가갔으며, 그 친구들이 적극적으로 바뀌게 된 결정적 계기는 무엇이었나요?", ["유형"]),
    q("e303", "[배구 반 대항전 리더십 및 갈등 조율 검증] 결승전 초반 계속된 실수로 점수 차가 크게 벌어졌을 때, 실수를 반복한 친구와 다른 팀원들 사이에 미묘한 원망이나 갈등 분위기는 없었나요? 있었다면 어떻게 중재했나요?", ["유형"]),
    q("e304", "[배구 반 대항전 리더십 및 갈등 조율 검증] '점수 차에 대한 부담보다 눈앞의 한 점에 집중하자'고 제안했는데, 당시 본인은 긴장되거나 조급하지 않았나요? 본인의 감정을 다스리고 팀을 격려할 수 있었던 비결은 무엇인가요?", ["유형"]),
    q("e305", "[배구 반 대항전 리더십 및 갈등 조율 검증] 본인의 격려 한마디 이후 경기 분위기가 반전되어 승리했다고 했는데, 단순히 응원 덕분만은 아닐 것입니다. 전술이나 역할 분담 면에서 팀이 바꾼 구체적인 변화가 있었나요?", ["유형"]),
    q("e306", "[배구 반 대항전 리더십 및 갈등 조율 검증] 만약 그 결승전에서 끝까지 최선을 다했음에도 결국 패배했다면, 경기 직후 위축된 친구들에게 어떤 말을 해줬을 것이며 그 경험은 본인에게 어떤 의미로 남았을까요?", ["유형"]),
    q("e307", "[기숙사 공동체 생활 및 인성 확장 검증] 배구 반 대항전을 통해 '협동의 강력함'을 깨달았다고 했는데, 혼자 잘해서 얻는 성취감과 여럿이 협력해 얻는 성취감의 가장 큰 차이는 무엇이라고 생각하나요?", ["유형"]),
    q("e308", "[기숙사 공동체 생활 및 인성 확장 검증] 본인은 팀을 이끌 때 앞에서 방향을 제시하는 '추진형 리더'와 뒤에서 구성원의 마음을 다독이는 '조율형 리더' 중 어디에 가깝다고 보며, 기숙사 생활에서는 어떤 역할을 할 수 있을까요?", ["유형"]),
    q("e309", "[기숙사 공동체 생활 및 인성 확장 검증] 동탄국제고는 전교생이 기숙사 생활을 하며 24시간 함께 지냅니다. 취침 시간, 청결 기준 등 생활 습관이 전혀 다른 룸메이트와 갈등이 생긴다면 어떤 원칙으로 해결할 건가요?", ["유형"]),
    q("e310", "[기숙사 공동체 생활 및 인성 확장 검증] 기숙사나 동아리에서 본인의 의견은 옳다고 확신하는데 다수의 친구들이 반대하는 상황에 부딪힌다면, 본인은 설득을 계속할 것인가요, 아니면 다수의 뜻에 따를 것인가요?", ["유형"]),
    q("e311", "[기숙사 공동체 생활 및 인성 확장 검증] 중학교 시절 친구들과 협력하면서 본인이 실수하거나 팀에 피해를 주었던 경험이 있다면 솔직하게 말해 보고, 그때 주변 친구들의 어떤 반응이 큰 힘이 되었나요?", ["유형"]),
    q("e312", "[기숙사 공동체 생활 및 인성 확장 검증] 마지막으로, 동탄국제고에서 3년간 함께 생활할 친구들과 선생님들에게 본인은 어떤 학생으로 기억되고 싶으며, 우리 학교 공동체에 어떤 긍정적인 에너지를 줄 수 있나요?", ["유형"])
  ],
  essayAll: [
    q("a01", "자소서 세 문항을 관통하는 본인의 키워드 하나를 고르고, 각 문항과 어떻게 연결되는지 말해 보세요.", ["유형"]),
    q("a02", "면접관이 자소서에서 가장 먼저 물어볼 것 같은 부분과, 그 답을 준비해 말해 보세요.", ["유형"]),
    q("a03", "자기주도학습·진로·인성 중 본인이 가장 자신 있는 영역과, 보완이 필요한 영역을 말해 보세요.", ["유형"]),
    q("a04", "자소서에 나온 활동·탐구를 입학 후 한 단계 깊게 발전시키는 계획을 말해 보세요.", ["유형"]),
    q("a05", "동탄국제고 생활에서 본인이 기여하고 싶은 공동체 모습을 자소서 내용과 연결해 말해 보세요.", ["유형"]),
    q("a06", "자소서의 구체 사례 중 하나를 골라, 당시의 선택 이유를 더 자세히 설명해 보세요.", ["유형"]),
    q("a07", "자소서에 적지 않은 실패 경험이 있다면, 그 경험이 지금의 계획에 준 영향을 말해 보세요.", ["유형"]),
    q("a08", "지원동기와 진로계획이 모순되지 않는지 스스로 점검하고, 연결 문장으로 말해 보세요.", ["유형"]),
    q("a09", "인성 에피소드가 자기주도학습·진로와 어떻게 맞닿는지 설명해 보세요.", ["유형"]),
    q("a10", "1분 안에 ‘나는 이런 학생으로서 동탄국제고에 오고 싶다’를 말해 보세요.", ["유형"])
  ]
};

const INTERVIEW_TABS = [
  { id: "common", title: "공통문항" },
  { id: "essay1", title: "자소서 1번" },
  { id: "essay2", title: "자소서 2번" },
  { id: "essay3", title: "자소서 3번" },
  { id: "essayAll", title: "종합" }
];

const state = {
  session: null,
  tab: "essay",
  interviewTab: "common",
  doc: emptyDoc(),
  endpoint: "",
  saving: false,
  dirty: false,
  lastSaved: ""
};

let saveTimer = 0;
let toastTimer = 0;
let saveChain = Promise.resolve();

const AUTHOR_NAMES = {
  yirum: "이룸",
  dad: "아빠",
  mom: "엄마"
};

function emptyDoc() {
  return {
    essays: {
      q1: { text: "", ideas: "", updatedAt: "", backups: [] },
      q2: { text: "", ideas: "", updatedAt: "", backups: [] },
      q3: { text: "", ideas: "", updatedAt: "", backups: [] }
    },
    interview: JSON.parse(JSON.stringify(SEED_INTERVIEW)),
    posts: [],
    updatedAt: ""
  };
}

function authorLabel(id) {
  return AUTHOR_NAMES[id] || id || "가족";
}

function formatWhen(iso) {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString("ko-KR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  });
}

function el(tag, attrs, children) {
  const node = document.createElement(tag);
  Object.keys(attrs || {}).forEach((key) => {
    const value = attrs[key];
    if (value == null || value === false) return;
    if (key === "class") node.className = value;
    else if (key === "text") node.textContent = value;
    else if (key === "html") node.innerHTML = value;
    else if (key.indexOf("on") === 0 && typeof value === "function") node.addEventListener(key.slice(2).toLowerCase(), value);
    else node.setAttribute(key, value === true ? "" : String(value));
  });
  (Array.isArray(children) ? children : children == null ? [] : [children]).forEach((child) => {
    if (child == null || child === false) return;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  });
  return node;
}

function toast(message) {
  const node = document.getElementById("toast");
  node.hidden = false;
  node.textContent = message;
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => { node.hidden = true; }, 2800);
}

function setSaveState(text, kind) {
  document.querySelectorAll("[data-save-state]").forEach((node) => {
    node.textContent = text || "";
    node.classList.remove("is-ok", "is-warn", "is-err");
    if (kind) node.classList.add("is-" + kind);
  });
}

function setDbStatus(connected) {
  document.querySelectorAll("[data-db-status]").forEach((node) => {
    node.hidden = !connected;
  });
}

function setSaveButtonsBusy(busy) {
  document.querySelectorAll("[data-save-btn]").forEach((btn) => {
    btn.disabled = !!busy;
    btn.classList.toggle("is-busy", !!busy);
    btn.textContent = busy ? "저장 중…" : "저장";
  });
}

function contentStamp(payload) {
  return JSON.stringify({
    essays: payload.essays,
    interview: payload.interview,
    posts: payload.posts
  });
}

function countChars(text) {
  return String(text || "").replace(/\s/g, "").length;
}

function uid() {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  return Array.from(bytes).map((b) => b.toString(16).padStart(2, "0")).join("");
}

let sessionPersistent = false;

function parseStoredSession(raw) {
  try {
    const data = JSON.parse(raw || "null");
    if (!data || typeof data.id !== "string" || typeof data.token !== "string" || typeof data.exp !== "number") return null;
    if (data.exp < Date.now()) return null;
    return data;
  } catch (error) {
    return null;
  }
}

function readSession() {
  const fromLocal = parseStoredSession(localStorage.getItem(SESSION_KEY));
  if (fromLocal) {
    sessionPersistent = true;
    return fromLocal;
  }
  if (localStorage.getItem(SESSION_KEY)) localStorage.removeItem(SESSION_KEY);
  const fromSession = parseStoredSession(sessionStorage.getItem(SESSION_KEY));
  if (fromSession) {
    sessionPersistent = false;
    return fromSession;
  }
  if (sessionStorage.getItem(SESSION_KEY)) sessionStorage.removeItem(SESSION_KEY);
  return null;
}

function writeSession(session, persistent) {
  if (typeof persistent === "boolean") sessionPersistent = persistent;
  try {
    if (sessionPersistent) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      sessionStorage.removeItem(SESSION_KEY);
    } else {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
      localStorage.removeItem(SESSION_KEY);
    }
  } catch (error) {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  }
}

function clearSession() {
  sessionPersistent = false;
  try { localStorage.removeItem(SESSION_KEY); } catch (error) { /* ignore */ }
  sessionStorage.removeItem(SESSION_KEY);
}

async function loadStore() {
  const response = await fetch("data/store.json", { cache: "no-store" });
  if (!response.ok) throw new Error("store");
  const store = await response.json();
  const base = String(store.base || "").replace(/\/$/, "");
  if (!base) throw new Error("store");
  state.endpoint = base + "/dig.php";
}

async function api(body) {
  const response = await fetch(state.endpoint, {
    method: "POST",
    cache: "no-store",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
  let data = null;
  try { data = await response.json(); } catch (error) { data = null; }
  if (!response.ok || !data || data.ok !== true) {
    const err = new Error((data && data.message) || "서버에 연결하지 못했습니다.");
    err.status = response.status;
    throw err;
  }
  return data;
}

function isSeedInterviewId(id) {
  return /^(c|a|e)\d/.test(String(id || ""));
}

function mergeInterview(remote) {
  const out = {};
  INTERVIEW_TABS.forEach((tab) => {
    const seed = SEED_INTERVIEW[tab.id] || [];
    const list = Array.isArray(remote && remote[tab.id]) ? remote[tab.id] : [];
    if (!list.length) {
      out[tab.id] = JSON.parse(JSON.stringify(seed));
      return;
    }
    const byId = {};
    list.forEach((item) => { if (item && item.id) byId[item.id] = item; });
    const merged = seed.map((item) => {
      const found = byId[item.id];
      if (!found) return JSON.parse(JSON.stringify(item));
      return {
        id: item.id,
        text: item.text,
        years: Array.isArray(item.years) ? item.years.slice() : [],
        answer: found.answer || "",
        updatedAt: found.updatedAt || ""
      };
    });
    list.forEach((item) => {
      if (!item || !item.id) return;
      if (merged.some((row) => row.id === item.id)) return;
      if (isSeedInterviewId(item.id)) return;
      merged.push({
        id: item.id,
        text: item.text || "",
        years: Array.isArray(item.years) ? item.years : [],
        answer: item.answer || "",
        updatedAt: item.updatedAt || ""
      });
    });
    out[tab.id] = merged;
  });
  return out;
}

function applyDoc(doc) {
  const next = emptyDoc();
  if (doc && doc.essays) {
    ESSAYS.forEach((essay) => {
      const row = doc.essays[essay.id] || {};
      next.essays[essay.id] = {
        text: row.text || "",
        ideas: row.ideas || "",
        updatedAt: row.updatedAt || "",
        backups: Array.isArray(row.backups) ? row.backups : []
      };
    });
  }
  next.interview = mergeInterview(doc && doc.interview);
  next.posts = Array.isArray(doc && doc.posts)
    ? doc.posts.map((row) => ({
      id: row.id || uid(),
      title: row.title || "",
      body: row.body || "",
      bodyHtml: row.bodyHtml || "",
      attachments: Array.isArray(row.attachments)
        ? row.attachments.filter((a) => a && a.id && a.name).map((a) => ({
          id: a.id,
          name: a.name,
          mime: a.mime || "",
          size: Number(a.size) || 0
        }))
        : [],
      authorId: row.authorId || "",
      authorName: row.authorName || authorLabel(row.authorId),
      createdAt: row.createdAt || "",
      updatedAt: row.updatedAt || row.createdAt || ""
    }))
    : [];
  next.updatedAt = (doc && doc.updatedAt) || "";
  state.doc = next;
}

function snapshot() {
  return {
    op: "save",
    session: state.session,
    essays: JSON.parse(JSON.stringify(state.doc.essays)),
    interview: JSON.parse(JSON.stringify(state.doc.interview)),
    posts: JSON.parse(JSON.stringify(state.doc.posts || [])),
    updatedAt: new Date().toISOString()
  };
}

function queueSave(manual) {
  window.clearTimeout(saveTimer);
  state.dirty = true;
  setSaveState(manual ? "저장 중…" : "입력 중… 잠시 후 자동 저장", "warn");
  saveTimer = window.setTimeout(() => { flushSave(!!manual); }, manual ? 0 : 900);
}

async function flushSave(manual) {
  if (!state.session) return Promise.resolve();
  window.clearTimeout(saveTimer);
  const run = async () => {
    if (!state.session) return;
    const payload = snapshot();
    const stamp = contentStamp(payload);
    state.saving = true;
    setSaveButtonsBusy(true);
    setSaveState(manual ? "저장 중…" : "자동 저장 중…", "warn");
    try {
      const doc = await api(payload);
      const nowStamp = contentStamp(snapshot());
      if (stamp === nowStamp) {
        state.dirty = false;
        state.doc.updatedAt = doc.updatedAt || payload.updatedAt || "";
        state.lastSaved = new Date().toLocaleTimeString("ko-KR", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit"
        });
        setSaveState("저장됨 · " + state.lastSaved, "ok");
        if (manual) toast("저장했습니다.");
      } else {
        state.dirty = true;
        setSaveState("추가 입력 반영 중…", "warn");
        window.clearTimeout(saveTimer);
        saveTimer = window.setTimeout(() => { flushSave(false); }, 400);
      }
    } catch (error) {
      state.dirty = true;
      setSaveState("저장 실패 · 저장 버튼을 다시 눌러 주세요", "err");
      if (manual) toast(error.message || "저장하지 못했습니다.");
      if (error.status === 401) logout(true);
    } finally {
      state.saving = false;
      setSaveButtonsBusy(false);
    }
  };
  saveChain = saveChain.then(run, run);
  return saveChain;
}

async function manualSave() {
  window.clearTimeout(saveTimer);
  state.dirty = true;
  await flushSave(true);
}

function openModal(title, bodyNode, footerNode) {
  document.getElementById("modal-title").textContent = title;
  const listBtn = document.getElementById("modal-list");
  if (listBtn) listBtn.hidden = true;
  const body = document.getElementById("modal-body");
  const footer = document.getElementById("modal-footer");
  body.replaceChildren(bodyNode || document.createDocumentFragment());
  footer.replaceChildren();
  if (footerNode) {
    footer.hidden = false;
    footer.append(footerNode);
  } else {
    footer.hidden = true;
  }
  document.getElementById("modal").hidden = false;
  body.scrollTop = 0;
}

function closeModal() {
  document.getElementById("modal").hidden = true;
  const listBtn = document.getElementById("modal-list");
  if (listBtn) listBtn.hidden = true;
  const footer = document.getElementById("modal-footer");
  footer.hidden = true;
  footer.replaceChildren();
}

const URL_PATTERN = /(https?:\/\/[^\s<>"'()\[\]{}]+|www\.[^\s<>"'()\[\]{}]+)/g;

function makeUrlLink(raw) {
  let url = raw;
  let trailing = "";
  while (url && /[.,;:!?…]$/.test(url)) {
    trailing = url.slice(-1) + trailing;
    url = url.slice(0, -1);
  }
  while (url && url.endsWith(")") && (url.match(/\(/g) || []).length < (url.match(/\)/g) || []).length) {
    trailing = ")" + trailing;
    url = url.slice(0, -1);
  }
  const href = /^https?:\/\//i.test(url) ? url : "https://" + url;
  const link = document.createElement("a");
  link.href = href;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = url;
  return { link: link, trailing: trailing };
}

function appendLinkifiedText(parent, text) {
  const value = String(text || "");
  URL_PATTERN.lastIndex = 0;
  let last = 0;
  let match;
  while ((match = URL_PATTERN.exec(value)) !== null) {
    if (match.index > last) parent.append(document.createTextNode(value.slice(last, match.index)));
    const made = makeUrlLink(match[0]);
    parent.append(made.link);
    if (made.trailing) parent.append(document.createTextNode(made.trailing));
    last = match.index + match[0].length;
  }
  if (last < value.length) parent.append(document.createTextNode(value.slice(last)));
}

function linkifyElement(root) {
  if (!root) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
      let parent = node.parentElement;
      while (parent && parent !== root) {
        if (parent.tagName === "A" || parent.tagName === "SCRIPT" || parent.tagName === "STYLE") return NodeFilter.FILTER_REJECT;
        parent = parent.parentElement;
      }
      if (parent && parent.tagName === "A") return NodeFilter.FILTER_REJECT;
      URL_PATTERN.lastIndex = 0;
      return URL_PATTERN.test(node.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
    }
  });
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach((node) => {
    const fragment = document.createDocumentFragment();
    appendLinkifiedText(fragment, node.nodeValue);
    node.replaceWith(fragment);
  });
}

function guideBody(guide) {
  const wrap = el("div", { class: "stack" });
  (guide.blocks || []).forEach((block) => {
    wrap.append(el("section", { class: "school-block" }, [
      el("h3", { text: block.title }),
      el("ul", {}, (block.items || []).map((item) => el("li", { text: item })))
    ]));
  });
  return wrap;
}

const GUIDE_MAP = {
  strategy: STRATEGY,
  caution: CAUTIONS,
  evaluation: EVALUATION
};

function openGuideDrawer(key) {
  const drawer = document.getElementById("guide-drawer");
  const workspace = document.querySelector(".workspace");
  const title = document.getElementById("guide-drawer-title");
  const body = document.getElementById("guide-drawer-body");
  document.querySelectorAll(".rail-btn[data-drawer], .guide-bar-btn[data-drawer]").forEach((btn) => {
    btn.classList.toggle("is-on", btn.getAttribute("data-drawer") === key);
  });
  if (key === "school") {
    title.textContent = SCHOOL.title;
    body.replaceChildren();
    SCHOOL.blocks.forEach((block) => {
      body.append(el("section", { class: "school-block" }, [
        el("h3", { text: block.title }),
        el("div", { html: block.html })
      ]));
    });
  } else {
    const guide = GUIDE_MAP[key];
    if (!guide) return;
    title.textContent = guide.title;
    body.replaceChildren(guideBody(guide));
  }
  drawer.hidden = false;
  if (workspace) workspace.classList.add("is-drawer-open");
  body.scrollTop = 0;
}

function closeGuideDrawer() {
  const drawer = document.getElementById("guide-drawer");
  const workspace = document.querySelector(".workspace");
  drawer.hidden = true;
  if (workspace) workspace.classList.remove("is-drawer-open");
  document.querySelectorAll(".rail-btn[data-drawer], .guide-bar-btn[data-drawer]").forEach((btn) => {
    btn.classList.remove("is-on");
  });
}

const ATTACH_EXTS = ["pdf", "hwp", "hwpx", "doc", "docx", "xls", "xlsx", "ppt", "pptx", "txt", "csv", "rtf", "odt", "ods", "odp", "zip", "jpg", "jpeg", "png", "gif", "webp", "bmp", "svg", "mp4", "webm", "mov", "m4v", "mp3", "wav", "m4a", "ogg"];
const ATTACH_MAX = 30 * 1024 * 1024;

function fileUrl(id) {
  const base = String(state.endpoint || "").replace(/dig\.php(?:\?.*)?$/, "dig_file.php");
  return base + "?id=" + encodeURIComponent(id);
}

function formatBytes(size) {
  const n = Number(size) || 0;
  if (n < 1024) return n + " B";
  if (n < 1024 * 1024) return (n / 1024).toFixed(1) + " KB";
  return (n / (1024 * 1024)).toFixed(1) + " MB";
}

function attachmentKind(att) {
  const mime = String((att && att.mime) || "").toLowerCase();
  const ext = String((att && att.name) || "").split(".").pop().toLowerCase();
  if (mime.indexOf("image/") === 0 || ["jpg", "jpeg", "png", "gif", "webp", "bmp", "svg"].indexOf(ext) >= 0) return "image";
  if (mime.indexOf("video/") === 0 || ["mp4", "webm", "mov", "m4v"].indexOf(ext) >= 0) return "video";
  if (mime.indexOf("audio/") === 0 || ["mp3", "wav", "m4a", "ogg"].indexOf(ext) >= 0) return "audio";
  return "file";
}

async function deleteAttachmentFile(id) {
  if (!id || !state.session) return;
  try {
    await api({ op: "delete_file", session: state.session, id: id });
  } catch (error) { /* best effort */ }
}

async function uploadFiles(fileList, postId) {
  const files = Array.from(fileList || []);
  if (!files.length) return [];
  if (files.length > 10) throw new Error("첨부는 한 번에 10개까지 올릴 수 있습니다.");
  files.forEach((file) => {
    const ext = String(file.name || "").split(".").pop().toLowerCase();
    if (ATTACH_EXTS.indexOf(ext) < 0 && file.type.indexOf("image/") !== 0 && file.type.indexOf("video/") !== 0) {
      throw new Error("올릴 수 없는 파일 형식입니다: " + file.name);
    }
    if (file.size > ATTACH_MAX) throw new Error("파일은 30MB까지 올릴 수 있습니다: " + file.name);
    if (!file.size) throw new Error("빈 파일은 올릴 수 없습니다: " + (file.name || "파일"));
  });
  const form = new FormData();
  form.append("op", "upload");
  form.append("session", JSON.stringify(state.session));
  form.append("postId", postId || "");
  files.forEach((file) => form.append("files[]", file, file.name || "file"));
  const response = await fetch(state.endpoint, { method: "POST", cache: "no-store", body: form });
  let data = null;
  try { data = await response.json(); } catch (error) { data = null; }
  if (!response.ok || !data || data.ok !== true) {
    throw new Error((data && data.message) || "파일을 올리지 못했습니다.");
  }
  return (data.files || []).map((row) => ({
    id: row.id,
    name: row.name,
    mime: row.mime || "",
    size: Number(row.size) || 0
  }));
}

const RICH_ALLOWED = ["A", "B", "STRONG", "I", "EM", "U", "S", "STRIKE", "SUB", "SUP", "P", "BR", "DIV", "SPAN", "UL", "OL", "LI", "BLOCKQUOTE", "H1", "H2", "H3", "H4", "H5", "H6", "HR", "PRE", "CODE", "TABLE", "THEAD", "TBODY", "TFOOT", "TR", "TH", "TD", "IMG", "FONT", "FIGURE", "FIGCAPTION"];
const RICH_DROP = ["SCRIPT", "STYLE", "IFRAME", "OBJECT", "EMBED", "FORM", "INPUT", "BUTTON", "TEXTAREA", "SELECT", "LINK", "META", "TITLE", "SVG", "MATH", "VIDEO", "AUDIO", "SOURCE", "CANVAS"];
const RICH_STYLE_PROPS = ["color", "background-color", "font-size", "font-weight", "font-style", "font-family", "text-align", "text-decoration", "line-height", "letter-spacing"];

function cleanRichStyle(style) {
  return String(style || "").split(";").map((part) => {
    const idx = part.indexOf(":");
    if (idx < 0) return "";
    const prop = part.slice(0, idx).trim().toLowerCase();
    const value = part.slice(idx + 1).trim();
    if (RICH_STYLE_PROPS.indexOf(prop) < 0 || !value) return "";
    if (/(url\s*\(|expression|javascript|<|>)/i.test(value)) return "";
    return prop + ": " + value.slice(0, 120);
  }).filter(Boolean).join("; ");
}

function cleanRichUrl(url, isImage) {
  const value = String(url || "").trim();
  if (!value) return "";
  if (isImage && value.indexOf("data:image/") === 0) return value;
  if (value.indexOf("//") === 0) return "https:" + value;
  if (/^https?:\/\//i.test(value)) return value;
  if (!isImage && /^(mailto:|tel:)/i.test(value)) return value;
  if (isImage && /^dig_file\.php\?id=[A-Za-z0-9_-]+$/.test(value)) return value;
  return "";
}

function sanitizeHtml(html) {
  const doc = new DOMParser().parseFromString(String(html || ""), "text/html");
  const cleanNode = (node) => {
    Array.from(node.childNodes).forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) return;
      if (child.nodeType !== Node.ELEMENT_NODE) {
        child.remove();
        return;
      }
      const tag = child.tagName;
      if (RICH_DROP.indexOf(tag) >= 0) {
        child.remove();
        return;
      }
      cleanNode(child);
      if (RICH_ALLOWED.indexOf(tag) < 0) {
        while (child.firstChild) node.insertBefore(child.firstChild, child);
        child.remove();
        return;
      }
      if (tag === "IMG") {
        const lazy = child.getAttribute("data-src") || child.getAttribute("data-original") || "";
        if (!child.getAttribute("src") && lazy) child.setAttribute("src", lazy);
      }
      Array.from(child.attributes).forEach((attr) => {
        const name = attr.name.toLowerCase();
        const value = attr.value;
        if (name === "style") {
          const style = cleanRichStyle(value);
          if (style) child.setAttribute("style", style);
          else child.removeAttribute("style");
          return;
        }
        let keep = false;
        if (tag === "A" && (name === "href" || name === "title")) keep = true;
        if (tag === "IMG" && ["src", "alt", "title", "width", "height"].indexOf(name) >= 0) keep = true;
        if ((tag === "TD" || tag === "TH") && (name === "colspan" || name === "rowspan")) keep = true;
        if (tag === "FONT" && ["color", "face", "size"].indexOf(name) >= 0) keep = true;
        if (!keep) {
          child.removeAttribute(attr.name);
          return;
        }
        if (name === "href") {
          const url = cleanRichUrl(value, false);
          if (url) child.setAttribute("href", url);
          else child.removeAttribute("href");
        } else if (name === "src") {
          const url = cleanRichUrl(value, true);
          if (url) child.setAttribute("src", url);
          else child.removeAttribute("src");
        }
      });
      if (tag === "A" && child.getAttribute("href")) {
        child.setAttribute("target", "_blank");
        child.setAttribute("rel", "noopener noreferrer");
      }
      if (tag === "IMG" && !child.getAttribute("src")) child.remove();
    });
  };
  cleanNode(doc.body);
  return doc.body.innerHTML.trim();
}

function escapeHtmlText(text) {
  return String(text || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function plainTextToHtml(text) {
  const value = String(text || "").trim();
  if (!value) return "";
  return value.split(/\n{2,}/).map((block) => "<p>" + escapeHtmlText(block).replace(/\n/g, "<br>") + "</p>").join("");
}

function insertHtmlIntoEditor(editor, savedRange, html) {
  editor.focus();
  const selection = window.getSelection();
  if (savedRange && editor.contains(savedRange.commonAncestorContainer)) {
    selection.removeAllRanges();
    selection.addRange(savedRange);
  }
  if (document.queryCommandSupported && document.queryCommandSupported("insertHTML")) {
    document.execCommand("insertHTML", false, html);
    return;
  }
  const range = selection.rangeCount ? selection.getRangeAt(0) : document.createRange();
  range.deleteContents();
  const template = document.createElement("template");
  template.innerHTML = html;
  const last = template.content.lastChild;
  range.insertNode(template.content);
  if (last) {
    range.setStartAfter(last);
    range.collapse(true);
    selection.removeAllRanges();
    selection.addRange(range);
  }
}

function sortedPosts() {
  return (state.doc.posts || []).slice().sort((a, b) => String(b.updatedAt || b.createdAt || "").localeCompare(String(a.updatedAt || a.createdAt || "")));
}

function openInfoBoard() {
  const list = el("div", { class: "post-list" });
  const posts = sortedPosts();
  if (!posts.length) {
    list.append(el("p", { class: "post-empty", text: "아직 글이 없습니다. 새 글을 남겨 보세요." }));
  } else {
    posts.forEach((post) => {
      const attachCount = (post.attachments || []).length;
      const btn = el("button", { type: "button", class: "post-item" }, [
        el("strong", { text: post.title }),
        el("span", { class: "meta", text: (post.authorName || authorLabel(post.authorId)) + " · " + formatWhen(post.updatedAt || post.createdAt) + (attachCount ? " · 첨부 " + attachCount : "") })
      ]);
      btn.addEventListener("click", () => openInfoRead(post.id));
      list.append(btn);
    });
  }
  const write = el("button", {
    type: "button",
    class: "btn btn-primary",
    text: "글쓰기",
    onclick: () => openInfoEditor(null)
  });
  openModal("정보", el("div", { class: "stack" }, [
    el("div", { class: "post-toolbar" }, [write]),
    list
  ]));
}

function renderAttachmentView(att) {
  const kind = attachmentKind(att);
  const url = fileUrl(att.id);
  if (kind === "image") {
    return el("figure", { class: "attach-view" }, [
      el("img", { src: url, alt: att.name, loading: "lazy" }),
      el("figcaption", {}, [
        el("a", { href: url, target: "_blank", rel: "noopener", text: att.name }),
        el("span", { text: " · " + formatBytes(att.size) })
      ])
    ]);
  }
  if (kind === "video") {
    return el("figure", { class: "attach-view" }, [
      el("video", { src: url, controls: "", preload: "metadata" }),
      el("figcaption", {}, [
        el("a", { href: url, target: "_blank", rel: "noopener", text: att.name }),
        el("span", { text: " · " + formatBytes(att.size) })
      ])
    ]);
  }
  if (kind === "audio") {
    return el("div", { class: "attach-view" }, [
      el("audio", { src: url, controls: "", preload: "metadata" }),
      el("p", { class: "attach-caption" }, [
        el("a", { href: url, target: "_blank", rel: "noopener", text: att.name }),
        el("span", { text: " · " + formatBytes(att.size) })
      ])
    ]);
  }
  return el("p", { class: "attach-file" }, [
    el("a", { href: url, target: "_blank", rel: "noopener", text: "📎 " + att.name }),
    el("span", { text: " · " + formatBytes(att.size) })
  ]);
}

function openInfoRead(postId) {
  const post = (state.doc.posts || []).find((row) => row.id === postId);
  if (!post) {
    openInfoBoard();
    return;
  }
  const footer = el("div", { class: "action-row" }, [
    el("button", {
      type: "button",
      class: "btn btn-danger",
      text: "삭제",
      onclick: () => {
        if (!window.confirm("이 글을 삭제할까요?")) return;
        const fileIds = (post.attachments || []).map((a) => a.id);
        state.doc.posts = (state.doc.posts || []).filter((row) => row.id !== post.id);
        queueSave(true);
        fileIds.forEach((id) => { deleteAttachmentFile(id); });
        toast("글을 삭제했습니다.");
        openInfoBoard();
      }
    }),
    el("button", {
      type: "button",
      class: "btn btn-ghost",
      text: "수정",
      onclick: () => openInfoEditor(post)
    }),
    el("button", {
      type: "button",
      class: "btn btn-primary",
      text: "새글 쓰기",
      onclick: () => openInfoEditor(null)
    })
  ]);
  let bodyNode;
  if (post.bodyHtml) {
    bodyNode = el("div", { class: "post-read-rich", html: sanitizeHtml(post.bodyHtml) });
    linkifyElement(bodyNode);
  } else {
    bodyNode = el("div", { class: "post-read-body" });
    const lines = String(post.body || "(내용 없음)").split("\n");
    lines.forEach((line, index) => {
      if (index > 0) bodyNode.append(el("br"));
      appendLinkifiedText(bodyNode, line);
    });
  }
  const children = [
    el("h3", { class: "post-read-title", text: post.title }),
    el("p", { class: "post-read-meta", text: (post.authorName || authorLabel(post.authorId)) + " · " + formatWhen(post.updatedAt || post.createdAt) }),
    bodyNode
  ];
  if ((post.attachments || []).length) {
    children.push(el("div", { class: "post-attachments" }, [
      el("p", { class: "section-title", text: "첨부파일" }),
      ...(post.attachments || []).map(renderAttachmentView)
    ]));
  }
  openModal("정보", el("div", { class: "stack" }, children), footer);
  const listBtn = document.getElementById("modal-list");
  if (listBtn) listBtn.hidden = false;
}

function openInfoEditor(post) {
  const isEdit = Boolean(post && post.id);
  const postId = isEdit ? post.id : uid();
  const title = el("input", { maxlength: "120", placeholder: "제목", "aria-label": "제목" });
  title.value = isEdit ? (post.title || "") : "";
  const editor = el("div", {
    class: "rich-editor",
    contenteditable: "true",
    "aria-label": "내용",
    "data-placeholder": "내용을 입력하거나, 웹·문서에서 복사한 내용을 그대로 붙여 넣으세요. 이미지도 함께 붙여 넣을 수 있습니다."
  });
  editor.innerHTML = isEdit
    ? (post.bodyHtml ? sanitizeHtml(post.bodyHtml) : plainTextToHtml(post.body || ""))
    : "";
  let attachments = isEdit && Array.isArray(post.attachments)
    ? post.attachments.map((a) => ({ id: a.id, name: a.name, mime: a.mime || "", size: Number(a.size) || 0 }))
    : [];
  const uploadedIds = [];
  let uploading = 0;
  let savedRange = null;

  const attachList = el("div", { class: "attach-list" });
  const uploadState = el("p", { class: "attach-state", role: "status" });
  const paintUploadState = () => {
    uploadState.textContent = uploading > 0 ? "파일을 올리는 중입니다. 잠시만 기다려 주세요." : "";
  };
  const renderAttach = () => {
    attachList.replaceChildren();
    if (!attachments.length) {
      attachList.append(el("p", { class: "muted attach-empty", text: "첨부된 파일이 없습니다." }));
      return;
    }
    attachments.forEach((att) => {
      const kind = attachmentKind(att);
      const thumb = kind === "image"
        ? el("img", { class: "attach-thumb", src: fileUrl(att.id), alt: "" })
        : el("span", { class: "attach-icon", text: kind === "video" ? "▶" : kind === "audio" ? "♪" : "📎" });
      const remove = el("button", { type: "button", class: "btn btn-ghost attach-remove", text: "삭제" });
      remove.addEventListener("click", () => {
        attachments = attachments.filter((row) => row.id !== att.id);
        editor.querySelectorAll("img").forEach((img) => {
          if (img.getAttribute("src") === fileUrl(att.id)) img.remove();
        });
        deleteAttachmentFile(att.id);
        renderAttach();
      });
      attachList.append(el("div", { class: "attach-item" }, [
        thumb,
        el("span", { class: "attach-name", text: att.name + " · " + formatBytes(att.size) }),
        remove
      ]));
    });
  };
  renderAttach();

  const fileInput = el("input", {
    type: "file",
    multiple: "",
    class: "attach-input",
    accept: ".pdf,.hwp,.hwpx,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.rtf,.odt,.ods,.odp,.zip,image/*,video/*,audio/*",
    "aria-label": "첨부파일"
  });
  const addFiles = async (files, insertImages) => {
    const list = Array.from(files || []);
    if (!list.length) return [];
    uploading += 1;
    paintUploadState();
    try {
      const added = await uploadFiles(list, postId);
      added.forEach((att) => {
        attachments.push(att);
        uploadedIds.push(att.id);
      });
      renderAttach();
      if (insertImages) {
        const imgs = added.filter((a) => attachmentKind(a) === "image");
        if (imgs.length) {
          insertHtmlIntoEditor(editor, savedRange, imgs.map((a) => '<p><img src="' + fileUrl(a.id) + '" alt="' + escapeHtmlText(a.name) + '"></p>').join(""));
        }
      }
      return added;
    } catch (error) {
      toast(error.message || "파일을 올리지 못했습니다.");
      return [];
    } finally {
      uploading -= 1;
      paintUploadState();
    }
  };
  fileInput.addEventListener("change", () => {
    addFiles(fileInput.files, false);
    fileInput.value = "";
  });
  const attachBtn = el("button", { type: "button", class: "btn btn-ghost", text: "파일 첨부" });
  attachBtn.addEventListener("click", () => fileInput.click());

  const rememberSelection = () => {
    const selection = window.getSelection();
    if (!selection.rangeCount) return;
    const range = selection.getRangeAt(0);
    if (editor.contains(range.commonAncestorContainer)) savedRange = range.cloneRange();
  };
  editor.addEventListener("keyup", rememberSelection);
  editor.addEventListener("mouseup", rememberSelection);
  editor.addEventListener("focus", rememberSelection);

  editor.addEventListener("paste", (event) => {
    const clipboard = event.clipboardData;
    if (!clipboard) return;
    event.preventDefault();
    rememberSelection();
    const rangeAtPaste = savedRange;
    const imageFiles = [];
    Array.from(clipboard.items || []).forEach((item) => {
      if (item.kind === "file" && item.type.indexOf("image/") === 0) {
        const file = item.getAsFile();
        if (file) imageFiles.push(new File([file], "붙여넣은-이미지-" + Date.now() + "." + (file.type.split("/")[1] || "png").replace("jpeg", "jpg"), { type: file.type }));
      }
    });
    if (imageFiles.length) {
      addFiles(imageFiles, true);
      return;
    }
    const html = clipboard.getData("text/html") || "";
    const plain = clipboard.getData("text/plain") || "";
    (async () => {
      if (html) {
        let cleaned = sanitizeHtml(html);
        // Images embedded as data: URLs are uploaded, then pointed at the file server.
        const holder = document.createElement("div");
        holder.innerHTML = cleaned;
        const dataImgs = Array.from(holder.querySelectorAll('img[src^="data:image/"]'));
        if (dataImgs.length) {
          uploading += 1;
          paintUploadState();
          try {
            for (const img of dataImgs) {
              try {
                const blob = await (await fetch(img.getAttribute("src"))).blob();
                const file = new File([blob], "붙여넣은-이미지-" + Date.now() + ".png", { type: blob.type || "image/png" });
                const added = await uploadFiles([file], postId);
                if (added.length) {
                  attachments.push(added[0]);
                  uploadedIds.push(added[0].id);
                  img.setAttribute("src", fileUrl(added[0].id));
                } else {
                  img.remove();
                }
              } catch (error) {
                img.remove();
              }
            }
            renderAttach();
          } finally {
            uploading -= 1;
            paintUploadState();
          }
          cleaned = holder.innerHTML;
        }
        insertHtmlIntoEditor(editor, rangeAtPaste, cleaned);
        rememberSelection();
      } else if (plain) {
        insertHtmlIntoEditor(editor, rangeAtPaste, escapeHtmlText(plain).replace(/\n/g, "<br>"));
        rememberSelection();
      }
    })();
  });

  const save = el("button", { type: "button", class: "btn btn-primary", text: "저장" });
  const cancel = el("button", { type: "button", class: "btn btn-ghost", text: "취소" });
  save.addEventListener("click", () => {
    if (uploading > 0) {
      toast("파일 업로드가 끝난 뒤 저장해 주세요.");
      return;
    }
    const nextTitle = title.value.trim();
    if (!nextTitle) {
      toast("제목을 입력해 주세요.");
      return;
    }
    const nextHtml = sanitizeHtml(editor.innerHTML);
    const nextBody = (editor.innerText || "").trim();
    const now = new Date().toISOString();
    if (!state.doc.posts) state.doc.posts = [];
    if (isEdit) {
      post.title = nextTitle;
      post.body = nextBody;
      post.bodyHtml = nextHtml;
      post.attachments = attachments.slice();
      post.updatedAt = now;
      if (!post.authorName) post.authorName = authorLabel(post.authorId);
    } else {
      const authorId = state.session ? state.session.id : "";
      state.doc.posts.unshift({
        id: postId,
        title: nextTitle,
        body: nextBody,
        bodyHtml: nextHtml,
        attachments: attachments.slice(),
        authorId: authorId,
        authorName: authorLabel(authorId),
        createdAt: now,
        updatedAt: now
      });
    }
    queueSave(true);
    toast(isEdit ? "글을 수정했습니다." : "글을 저장했습니다.");
    if (isEdit) openInfoRead(post.id);
    else openInfoBoard();
  });
  cancel.addEventListener("click", () => {
    uploadedIds.forEach((id) => { deleteAttachmentFile(id); });
    if (isEdit) openInfoRead(post.id);
    else openInfoBoard();
  });
  openModal(isEdit ? "글 수정" : "글쓰기", el("div", { class: "stack" }, [
    el("p", { class: "section-title", text: "제목" }),
    title,
    el("p", { class: "section-title", text: "내용" }),
    el("p", { class: "muted editor-hint", text: "웹·문서에서 복사해 붙여 넣으면 서식과 이미지가 함께 들어갑니다." }),
    editor,
    el("p", { class: "section-title", text: "첨부파일" }),
    el("div", { class: "attach-actions" }, [attachBtn, fileInput]),
    uploadState,
    attachList
  ]), el("div", { class: "action-row" }, [cancel, save]));
}

function showSchool() {
  openGuideDrawer("school");
}

function openEssayRead(meta) {
  const row = state.doc.essays[meta.id] || {};
  const text = (row.text || "").trim();
  const n = countChars(text);
  openModal(meta.title, el("div", { class: "stack" }, [
    el("p", { class: "read-meta", text: "띄어쓰기 제외 " + n + " / " + meta.limit + " · 읽기 모드" }),
    el("pre", { class: "read-mode", text: text || "(아직 작성한 내용이 없습니다.)" })
  ]));
}

function openEssayModel(meta) {
  const samples = MODEL_ANSWERS[meta.id] || [];
  if (!samples.length) {
    toast("모범답안이 아직 없습니다.");
    return;
  }
  const wrap = el("div", { class: "stack" });
  samples.forEach((sample, index) => {
    wrap.append(el("section", { class: "school-block" }, [
      el("h3", { text: (samples.length > 1 ? (index + 1) + ". " : "") + sample.title }),
      el("pre", { class: "read-mode", text: sample.text }),
      sample.comments && sample.comments.length
        ? el("div", { class: "model-comments" }, [
          el("p", { class: "section-title", text: "학교 코멘트·강조 포인트" }),
          el("ul", {}, sample.comments.map((item) => el("li", { text: item })))
        ])
        : null
    ]));
  });
  openModal(meta.title + " · 모범답안", wrap);
}

function renderEssayCard(meta) {
  const row = state.doc.essays[meta.id];
  const area = el("textarea", { "aria-label": meta.title, maxlength: "2000" });
  area.value = row.text || "";
  const ideas = el("textarea", { class: "ideas", "aria-label": "아이디어", maxlength: "4000", placeholder: "아이디어, 에피소드, 키워드를 자유롭게 적어두세요." });
  ideas.value = row.ideas || "";
  const count = el("span", { class: "ok" });
  const ideasCount = el("span", { class: "ok" });
  const paintCount = () => {
    const n = countChars(area.value);
    count.textContent = n + " / " + meta.limit;
    count.className = n > meta.limit ? "over" : "ok";
  };
  const paintIdeasCount = () => {
    ideasCount.textContent = countChars(ideas.value) + "자";
    ideasCount.className = "ok";
  };
  paintCount();
  paintIdeasCount();
  area.addEventListener("input", () => {
    row.text = area.value;
    row.updatedAt = new Date().toISOString();
    paintCount();
    queueSave(false);
  });
  ideas.addEventListener("input", () => {
    row.ideas = ideas.value;
    row.updatedAt = new Date().toISOString();
    paintIdeasCount();
    queueSave(false);
  });
  const backup = el("button", { type: "button", class: "btn btn-ghost", text: "지금 내용 백업" });
  backup.addEventListener("click", () => {
    if (!Array.isArray(row.backups)) row.backups = [];
    row.backups.unshift({
      id: uid(),
      label: new Date().toLocaleString("ko-KR"),
      text: row.text || "",
      ideas: row.ideas || "",
      at: new Date().toISOString()
    });
    row.backups = row.backups.slice(0, 30);
    queueSave(true);
    toast("백업을 저장했습니다.");
    render();
  });
  const listBtn = el("button", { type: "button", class: "btn btn-ghost", text: "백업본 보기 (" + (row.backups || []).length + ")" });
  listBtn.addEventListener("click", () => openBackups(meta.id));
  const modelBtn = el("button", {
    type: "button",
    class: "btn btn-model",
    text: "모범답안",
    onclick: () => openEssayModel(meta)
  });
  const readBtn = el("button", {
    type: "button",
    class: "btn btn-read",
    text: "Read",
    onclick: () => openEssayRead(meta)
  });
  return el("section", { class: "card stack" }, [
    el("h2", { text: meta.title }),
    el("p", { class: "desc", text: meta.desc }),
    el("div", { class: "essay-grid" }, [
      el("div", {}, [
        el("div", { class: "section-title-row" }, [
          el("p", { class: "section-title", text: "자소서 작성" }),
          el("div", { class: "title-actions" }, [modelBtn, readBtn])
        ]),
        area,
        el("div", { class: "count-row" }, [el("span", { text: "띄어쓰기 제외" }), count])
      ]),
      el("div", { class: "ideas-wrap" }, [
        el("p", { class: "section-title", text: "아이디어 메모" }),
        ideas,
        el("div", { class: "count-row" }, [el("span", { text: "띄어쓰기 제외" }), ideasCount])
      ])
    ]),
    el("div", { class: "action-row" }, [backup, listBtn])
  ]);
}

function openBackups(essayId) {
  const row = state.doc.essays[essayId];
  const list = el("div", { class: "backup-list" });
  if (!(row.backups || []).length) {
    list.append(el("p", { class: "muted", text: "저장된 백업이 없습니다." }));
  } else {
    row.backups.forEach((item) => {
      const open = el("button", { type: "button", class: "btn btn-ghost", text: "내용 보기" });
      open.addEventListener("click", () => {
        const body = el("div", { class: "stack" }, [
          el("p", { class: "muted", text: item.label || item.at }),
          el("p", { class: "section-title", text: "자소서" }),
          el("pre", { class: "preview", text: item.text || "(비어 있음)" }),
          el("p", { class: "section-title", text: "아이디어" }),
          el("pre", { class: "preview", text: item.ideas || "(비어 있음)" }),
          el("button", {
            type: "button",
            class: "btn btn-primary",
            text: "이 글로 다시 작성",
            onclick: () => {
              if (!window.confirm("현재 입력값을 이 백업본으로 바꿀까요?")) return;
              row.text = item.text || "";
              row.ideas = item.ideas || "";
              row.updatedAt = new Date().toISOString();
              closeModal();
              queueSave(true);
              render();
              toast("백업본으로 다시 작성했습니다.");
            }
          })
        ]);
        openModal("백업 내용", body);
      });
      list.append(el("div", { class: "backup-item" }, [
        el("strong", { text: item.label || item.at }),
        el("p", { class: "muted", text: countChars(item.text) + "자 · 아이디어 " + countChars(item.ideas) + "자" }),
        open
      ]));
    });
  }
  openModal("백업본 목록", list);
}

function renderEssay() {
  const main = document.getElementById("main");
  main.replaceChildren(...ESSAYS.map(renderEssayCard));
}

function pencilIcon() {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("width", "18");
  svg.setAttribute("height", "18");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "1.8");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", "M12 20h9");
  const path2 = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path2.setAttribute("d", "M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z");
  svg.append(path, path2);
  return svg;
}

function openQuestionEdit(item) {
  const text = el("textarea", { rows: "5", maxlength: "1000", "aria-label": "문항" });
  text.value = item.text || "";
  const years = el("input", { maxlength: "40", placeholder: "예: 2024, 유형" });
  years.value = (item.years || []).join(", ");
  const save = el("button", { type: "button", class: "btn btn-primary", text: "저장" });
  const remove = el("button", { type: "button", class: "btn btn-danger", text: "삭제" });
  save.addEventListener("click", () => {
    const next = text.value.trim();
    if (!next) {
      toast("문항을 입력해 주세요.");
      return;
    }
    item.text = next;
    item.years = years.value
      .split(",")
      .map((part) => part.trim().replace(/년$/, ""))
      .filter(Boolean);
    item.updatedAt = new Date().toISOString();
    closeModal();
    queueSave(true);
    render();
    toast("문항을 저장했습니다.");
  });
  remove.addEventListener("click", () => {
    if (!window.confirm("이 문항을 삭제할까요?")) return;
    const list = state.doc.interview[state.interviewTab] || [];
    state.doc.interview[state.interviewTab] = list.filter((row) => row.id !== item.id);
    closeModal();
    queueSave(true);
    render();
    toast("문항을 삭제했습니다.");
  });
  openModal("문항 수정", el("div", { class: "stack" }, [
    el("p", { class: "section-title", text: "질문" }),
    text,
    el("p", { class: "section-title", text: "출제 연도/유형" }),
    years,
    el("div", { class: "action-row" }, [save, remove])
  ]));
}

function renderInterview() {
  const main = document.getElementById("main");
  const nav = el("div", { class: "interview-nav" });
  INTERVIEW_TABS.forEach((tab) => {
    const chip = el("button", {
      type: "button",
      class: "chip" + (state.interviewTab === tab.id ? " is-on" : ""),
      text: tab.title
    });
    chip.addEventListener("click", () => {
      state.interviewTab = tab.id;
      render();
    });
    nav.append(chip);
  });
  const list = state.doc.interview[state.interviewTab] || [];
  const stack = el("div", { class: "stack" }, [nav]);
  list.forEach((item, index) => {
    const area = el("textarea", { rows: "5", maxlength: "8000", "aria-label": "답변" });
    area.value = item.answer || "";
    area.addEventListener("input", () => {
      item.answer = area.value;
      item.updatedAt = new Date().toISOString();
      queueSave(false);
    });
    const pills = el("div", { class: "pill-row" });
    (item.years || []).forEach((year) => {
      const label = year === "유형" ? "유형" : year + "년 출제";
      pills.append(el("span", { class: "pill", text: label }));
    });
    if (!(item.years || []).length) pills.append(el("span", { class: "pill is-soft", text: "연습" }));
    const edit = el("button", {
      type: "button",
      class: "btn btn-icon",
      "aria-label": "문항 수정",
      title: "문항 수정",
      onclick: () => openQuestionEdit(item)
    }, [pencilIcon()]);
    stack.append(el("article", { class: "q-card" }, [
      el("div", { class: "q-head" }, [
        el("h3", { text: (index + 1) + ". " + item.text }),
        edit
      ]),
      pills,
      area
    ]));
  });
  const addText = el("textarea", { rows: "3", maxlength: "1000", placeholder: "새 면접 문항을 입력하세요." });
  const addYear = el("input", { maxlength: "20", placeholder: "예: 2024 또는 유형" });
  const addBtn = el("button", { type: "button", class: "btn btn-primary", text: "문항 추가" });
  addBtn.addEventListener("click", () => {
    const text = addText.value.trim();
    if (!text) {
      toast("문항을 입력해 주세요.");
      return;
    }
    const years = addYear.value.trim() ? [addYear.value.trim().replace(/년$/, "")] : ["유형"];
    state.doc.interview[state.interviewTab].push({
      id: uid(),
      text: text,
      years: years,
      answer: "",
      updatedAt: new Date().toISOString()
    });
    queueSave(true);
    render();
    toast("문항을 추가했습니다.");
  });
  stack.append(el("section", { class: "card stack" }, [
    el("h2", { text: "문항 추가" }),
    el("p", { class: "desc", text: "연습하다 떠오른 예상 질문을 바로 넣고 답변란도 함께 만듭니다." }),
    addText,
    addYear,
    addBtn
  ]));
  main.replaceChildren(stack);
}

function render() {
  document.querySelectorAll(".tab").forEach((tab) => {
    const on = tab.getAttribute("data-tab") === state.tab;
    tab.classList.toggle("is-on", on);
    tab.setAttribute("aria-selected", on ? "true" : "false");
  });
  if (state.tab === "essay") renderEssay();
  else renderInterview();
}

function showApp(show) {
  const login = document.getElementById("login-view");
  const app = document.getElementById("app");
  login.hidden = !!show;
  app.hidden = !show;
  document.body.classList.toggle("is-app", !!show);
  if (show) {
    window.scrollTo(0, 0);
  }
}

async function enterApp(session) {
  state.session = session;
  writeSession(session);
  showApp(true);
  setSaveState("불러오는 중…");
  try {
    const doc = await api({ op: "get", session: session });
    applyDoc(doc);
    setDbStatus(true);
    setSaveState("LOAD OK", "ok");
    render();
  } catch (error) {
    setDbStatus(false);
    showApp(false);
    clearSession();
    state.session = null;
    throw error;
  }
}

function logout(expired) {
  clearSession();
  state.session = null;
  setDbStatus(false);
  showApp(false);
  if (expired) toast("다시 로그인해 주세요.");
}

function bindPasswordToggle() {
  const input = document.getElementById("login-password");
  const toggle = document.getElementById("password-toggle");
  if (!input || !toggle) return;
  toggle.addEventListener("click", () => {
    const show = input.type === "password";
    input.type = show ? "text" : "password";
    toggle.classList.toggle("is-visible", show);
    toggle.setAttribute("aria-pressed", show ? "true" : "false");
    toggle.setAttribute("aria-label", show ? "비밀번호 숨기기" : "비밀번호 보기");
    toggle.title = show ? "비밀번호 숨기기" : "비밀번호 보기";
    input.focus();
  });
}

let loginBusy = false;

function showLoginError(message) {
  const error = document.getElementById("login-error");
  if (!error) return;
  error.hidden = !message;
  error.textContent = message || "";
}

async function submitLogin(event) {
  if (event) {
    event.preventDefault();
    event.stopPropagation();
  }
  if (loginBusy) return false;
  const idInput = document.getElementById("login-id");
  const passwordInput = document.getElementById("login-password");
  const submitBtn = document.getElementById("login-submit");
  const id = (idInput.value || "").trim().toLowerCase();
  const password = passwordInput.value || "";
  showLoginError("");
  if (!id || !password) {
    showLoginError("아이디와 비밀번호를 입력해 주세요.");
    return false;
  }
  loginBusy = true;
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = "들어가는 중…";
  }
  const rememberInput = document.getElementById("login-remember");
  const remember = !!(rememberInput && rememberInput.checked);
  try {
    if (!state.endpoint) await loadStore();
    const data = await api({ op: "login", id: id, password: password, remember: remember });
    passwordInput.value = "";
    sessionPersistent = remember;
    await enterApp(data.session);
  } catch (err) {
    showLoginError(err.message || "로그인하지 못했습니다.");
  } finally {
    loginBusy = false;
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = "들어가기";
    }
  }
  return false;
}

function bind() {
  bindPasswordToggle();
  const form = document.getElementById("login-form");
  const submitBtn = document.getElementById("login-submit");
  form.addEventListener("submit", submitLogin);
  submitBtn.addEventListener("click", submitLogin);
  form.addEventListener("keydown", (event) => {
    if (event.key !== "Enter") return;
    if (event.target && event.target.id === "password-toggle") return;
    event.preventDefault();
    submitLogin(event);
  });
  document.getElementById("logout").addEventListener("click", () => logout(false));
  document.querySelectorAll("[data-save-btn]").forEach((btn) => {
    btn.addEventListener("click", () => { manualSave(); });
  });
  document.querySelectorAll("[data-info-btn]").forEach((btn) => {
    btn.addEventListener("click", openInfoBoard);
  });
  document.getElementById("guide-drawer-close").addEventListener("click", closeGuideDrawer);
  document.querySelectorAll(".rail-btn[data-drawer], .guide-bar-btn[data-drawer]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-drawer");
      const drawer = document.getElementById("guide-drawer");
      const active = !drawer.hidden && btn.classList.contains("is-on");
      if (active) closeGuideDrawer();
      else openGuideDrawer(key);
    });
  });
  document.getElementById("modal-list").addEventListener("click", openInfoBoard);
  document.getElementById("modal-close").addEventListener("click", closeModal);
  document.getElementById("modal-scrim").addEventListener("click", closeModal);
  document.querySelectorAll(".tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      state.tab = tab.getAttribute("data-tab");
      render();
    });
  });
  window.addEventListener("pagehide", () => { if (state.dirty) flushSave(true); });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden" && state.dirty) flushSave(true);
  });
  window.setInterval(() => {
    if (state.session && state.dirty && !state.saving) flushSave(false);
  }, 15000);
}

async function boot() {
  try {
    bind();
  } catch (error) {
    showLoginError("화면을 준비하지 못했습니다. 새로고침 해 주세요.");
    return;
  }
  try {
    await loadStore();
  } catch (error) {
    showLoginError("저장 서버 설정을 불러오지 못했습니다.");
    return;
  }
  const session = readSession();
  if (!session) return;
  try {
    await api({ op: "session", session: session });
    await enterApp(session);
  } catch (error) {
    clearSession();
  }
}

boot();
