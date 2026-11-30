"use strict";

const SESSION_KEY = "dure.dig.session.v1";
const LIMITS = { q1: 600, q2: 600, q3: 300 };

const ESSAYS = [
  {
    id: "q1",
    title: "1. 자기주도학습 과정 + 지원동기",
    desc: "궁금증을 스스로 계획·실행한 과정과, 동탄국제고여야 하는 이유를 연결해 씁니다. 띄어쓰기 제외 600자 이내.",
    limit: 600
  },
  {
    id: "q2",
    title: "2. 활동계획 + 진로계획",
    desc: "입학 후 주도할 활동과 졸업 후 진로가 이어지도록 씁니다. 띄어쓰기 제외 600자 이내.",
    limit: 600
  },
  {
    id: "q3",
    title: "3. 인성",
    desc: "배려·나눔·협력의 구체 에피소드 하나를 사건-행동-배움 순으로 씁니다. 띄어쓰기 제외 300자 이내.",
    limit: 300
  }
];

const STRATEGY = {
  title: "작성 전략",
  items: [
    "자기주도학습: 공부법 나열이 아니라, 궁금증을 해결하려고 스스로 계획을 세우고 실행한 과정과 그 과정에서 느낀 점을 구체적으로 씁니다.",
    "지원동기: 학교의 특성(교육과정, 특화 프로그램)과 자신의 학업 목표를 연결해 ‘왜 동탄국제고여야 하는지’를 보여줍니다.",
    "활동 및 진로계획: 입학 후 어떤 활동을 주도적으로 할 것인지와 졸업 후 진로가 어떻게 이어지는지 연속성을 담습니다.",
    "인성: 배려, 나눔, 협력 등의 가치를 보여주는 구체 에피소드 하나에 집중해 ‘사건-행동-배움’ 순으로 작성합니다."
  ]
};

const CAUTIONS = {
  title: "주의사항 (배제 사항)",
  items: [
    "0점 처리: 공인어학시험 성적, 교내외 대회 수상 실적, 교과 점수·석차, 자격증, 영재교육원 수료 여부 등",
    "감점 처리: 부모·친인척의 사회·경제적 지위 암시, 이름·출신 중학교 등 인적사항 암시, 특정 대학·기관·상호명 등",
    "주의: 자소서에 쓰지 않았더라도 면접에서 언급하면 동일하게 적용될 수 있습니다.",
    "제출 일정(2027학년도): 자기소개서 입력 및 제출 2026.12.15.(화) ~ 12.16.(수) 17:00 마감"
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
    q("c01", "사람들이 일정한 기준을 맞추느라 존엄을 잃었지만, 여전히 개성을 존중받고 고유한 본성대로 배우고 싶어 한다는 제시문을 읽고, 본인 의견을 말해 보세요.", ["2024"]),
    q("c02", "합창대회를 이끄는 학급 회장으로서, 친구들이 싫어서·비교당하기 싫어서·질 것 같아서 연습을 거부한다면 어떻게 대처할지 말해 보세요.", ["2024"]),
    q("c03", "수행평가 조장으로서, 친구들이 이해되지 않아서·다른 과목 때문에·집안 사정으로 무임승차하려 한다면 어떻게 대처할지 말해 보세요.", ["2024"]),
    q("c04", "『노인과 바다』의 노인이 아리스토텔레스가 말하는 행복의 관점에서 행복한지, 본인 경험과 연결해 설명해 보세요.", ["2023"]),
    q("c05", "병자호란의 주화론과 척화론을 비교하고, 본인의 가치관은 어느 쪽에 더 가까운지 말해 보세요.", ["2023"]),
    q("c06", "공동의 목표와 개인의 목표가 충돌할 때, 본인이 우선하는 기준과 그 이유를 사례로 말해 보세요.", ["2025", "유형"]),
    q("c07", "다른 의견을 가진 친구를 설득해야 하는 상황에서, 상대의 입장을 어떻게 반영할지 말해 보세요.", ["2025", "유형"]),
    q("c08", "규칙 준수와 창의적 시도가 동시에 필요할 때, 본인은 어떻게 균형을 맞출지 말해 보세요.", ["2026", "유형"]),
    q("c09", "짧은 시간에 여러 과제를 맡게 된다면, 우선순위를 정하는 기준과 실행 방법을 말해 보세요.", ["유형"]),
    q("c10", "본인이 생각하는 ‘좋은 공동체’의 조건 두 가지를 들고, 중학교 경험과 연결해 설명해 보세요.", ["유형"])
  ],
  essay1: [
    q("e101", "궁금증을 해결하기 위해 스스로 학습 계획을 세운 경험을 과정·결과·배움 순으로 설명해 보세요.", ["유형"]),
    q("e102", "자소서에 쓴 자기주도학습 방법 중 가장 효과적이었던 것과, 잘되지 않았던 보완 방법을 말해 보세요.", ["2024", "유형"]),
    q("e103", "읽은 책을 탐구에 어떻게 활용했는지, 구체 사례로 설명해 보세요.", ["2024", "2023"]),
    q("e104", "동탄국제고의 English Immersion·토론·탐구 프로그램 중 본인이 가장 활용하고 싶은 것과 이유를 말해 보세요.", ["유형"]),
    q("e105", "왜 다른 학교가 아니라 동탄국제고여야 하는지, 본인의 학업 목표와 연결해 말해 보세요.", ["2023"]),
    q("e106", "학습 과정에서 막혔을 때 질문·자료 조사·실험 중 무엇을 선택했고, 그 이유는 무엇인지 말해 보세요.", ["유형"]),
    q("e107", "자소서의 탐구 주제에서 아직 해결하지 못한 질문이 있다면, 입학 후 어떻게 이어갈지 말해 보세요.", ["유형"]),
    q("e108", "교과 공부와 주제 탐구를 병행할 때 시간 관리를 어떻게 했는지 말해 보세요.", ["2022", "유형"]),
    q("e109", "본인의 학습법에서 ‘스스로 한 선택’이 드러나는 지점을 하나 집어 설명해 보세요.", ["유형"]),
    q("e110", "지원동기에서 언급한 학교 특성과, 중학교 때 본인이 실제로 경험한 활동의 연결 고리를 말해 보세요.", ["유형"])
  ],
  essay2: [
    q("e201", "입학 후 가장 먼저 참여하고 싶은 동아리 또는 프로그램과, 그 안에서 본인이 맡을 역할을 말해 보세요.", ["2024"]),
    q("e202", "진로에 필요한 역량 두 가지를 들고, 동탄국제고에서 각각을 어떻게 키울지 말해 보세요.", ["유형"]),
    q("e203", "자소서의 활동 계획이 졸업 후 진로로 어떻게 이어지는지 연속성 있게 설명해 보세요.", ["유형"]),
    q("e204", "개인 주제 탐구를 입학 후에도 이어간다면, 1학년 때 설정할 질문과 탐구 방법을 말해 보세요.", ["유형"]),
    q("e205", "국제적 이슈 하나를 고르고, 본인 진로와 연결해 학교에서 어떻게 탐구할 수 있을지 말해 보세요.", ["2024", "유형"]),
    q("e206", "독서·토론·논술 프로그램이 본인 진로 준비에 어떤 도움이 될지 구체적으로 말해 보세요.", ["유형"]),
    q("e207", "자소서에 쓴 활동 중 ‘주도성’이 가장 잘 드러나는 부분을 설명해 보세요.", ["유형"]),
    q("e208", "진로가 바뀌더라도 동탄국제고에서 키운 역량이 어떻게 남을 수 있는지 말해 보세요.", ["유형"]),
    q("e209", "스포츠클럽·예술동아리·학술활동 중 본인이 균형을 맞추려는 방식은 무엇인지 말해 보세요.", ["유형"]),
    q("e210", "입학 후 3년의 학습·활동 로드맵을 간단히 말해 보세요.", ["유형"])
  ],
  essay3: [
    q("e301", "자소서 인성 에피소드에서 ‘사건-행동-배움’을 30초 안에 요약해 말해 보세요.", ["유형"]),
    q("e302", "갈등 상황에서 본인이 한 행동과, 그 행동이 상대에게 준 영향을 말해 보세요.", ["2023", "유형"]),
    q("e303", "배려와 규칙 준수가 충돌할 때 무엇을 우선했는지, 이유를 말해 보세요.", ["유형"]),
    q("e304", "협력 활동에서 본인의 역할과, 팀이 더 나아지게 만든 선택을 말해 보세요.", ["유형"]),
    q("e305", "봉사·나눔 활동 후 가장 크게 달라진 생각 하나를 말해 보세요.", ["2024", "유형"]),
    q("e306", "다른 친구의 실수를 발견했을 때 어떻게 소통했는지 말해 보세요.", ["유형"]),
    q("e307", "기숙사·모둠처럼 가까운 공동생활에서 중요한 태도는 무엇이라고 생각하나요?", ["유형"]),
    q("e308", "본인이 받은 도움을 다른 사람에게 되돌려준 경험이 있다면 말해 보세요.", ["유형"]),
    q("e309", "인성 경험에서 배운 가치가 입학 후 학교생활에 어떻게 이어질지 말해 보세요.", ["유형"]),
    q("e310", "자소서에 쓰지 못한 인성 관련 에피소드가 있다면, 왜 빠졌는지와 핵심만 말해 보세요.", ["유형"])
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

function setSaveState(text) {
  document.getElementById("save-state").textContent = text || "";
}

function countChars(text) {
  return String(text || "").replace(/\s/g, "").length;
}

function uid() {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  return Array.from(bytes).map((b) => b.toString(16).padStart(2, "0")).join("");
}

function readSession() {
  try {
    const data = JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null");
    if (!data || typeof data.id !== "string" || typeof data.token !== "string" || typeof data.exp !== "number") return null;
    if (data.exp < Date.now()) {
      sessionStorage.removeItem(SESSION_KEY);
      return null;
    }
    return data;
  } catch (error) {
    return null;
  }
}

function writeSession(session) {
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

function clearSession() {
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
        text: found.text || item.text,
        years: Array.isArray(found.years) && found.years.length ? found.years : item.years,
        answer: found.answer || "",
        updatedAt: found.updatedAt || ""
      };
    });
    list.forEach((item) => {
      if (!item || !item.id) return;
      if (merged.some((row) => row.id === item.id)) return;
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
    updatedAt: state.doc.updatedAt || new Date().toISOString()
  };
}

function queueSave(manual) {
  window.clearTimeout(saveTimer);
  state.dirty = true;
  setSaveState(manual ? "저장 중…" : "입력 중… 잠시 후 자동 저장");
  saveTimer = window.setTimeout(() => { flushSave(); }, manual ? 0 : 700);
}

async function flushSave() {
  if (!state.session) return;
  window.clearTimeout(saveTimer);
  const payload = snapshot();
  state.saving = true;
  setSaveState("저장 중…");
  saveChain = saveChain.then(async () => {
    try {
      const doc = await api(payload);
      applyDoc(doc);
      state.dirty = false;
      state.lastSaved = new Date().toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
      setSaveState("저장됨 · " + state.lastSaved);
      state.saving = false;
    } catch (error) {
      state.saving = false;
      setSaveState("저장하지 못했습니다. 다시 시도해 주세요.");
      if (error.status === 401) logout(true);
    }
  });
  return saveChain;
}

function openModal(title, bodyNode, footerNode) {
  document.getElementById("modal-title").textContent = title;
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
  const footer = document.getElementById("modal-footer");
  footer.hidden = true;
  footer.replaceChildren();
}

function infoButtons() {
  return el("div", { class: "tool-row" }, [
    el("button", { type: "button", class: "btn btn-blue", text: "작성 전략", onclick: () => openModal(STRATEGY.title, el("ul", {}, STRATEGY.items.map((item) => el("li", { text: item })))) }),
    el("button", { type: "button", class: "btn btn-blue", text: "주의사항", onclick: () => openModal(CAUTIONS.title, el("ul", {}, CAUTIONS.items.map((item) => el("li", { text: item })))) })
  ]);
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
      const btn = el("button", { type: "button", class: "post-item" }, [
        el("strong", { text: post.title }),
        el("span", { class: "meta", text: (post.authorName || authorLabel(post.authorId)) + " · " + formatWhen(post.updatedAt || post.createdAt) })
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
        state.doc.posts = (state.doc.posts || []).filter((row) => row.id !== post.id);
        queueSave(true);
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
  openModal("정보", el("div", { class: "stack" }, [
    el("h3", { class: "post-read-title", text: post.title }),
    el("p", { class: "post-read-meta", text: (post.authorName || authorLabel(post.authorId)) + " · " + formatWhen(post.updatedAt || post.createdAt) }),
    el("pre", { class: "post-read-body", text: post.body || "(내용 없음)" })
  ]), footer);
}

function openInfoEditor(post) {
  const isEdit = Boolean(post && post.id);
  const title = el("input", { maxlength: "120", placeholder: "제목", "aria-label": "제목" });
  title.value = isEdit ? (post.title || "") : "";
  const body = el("textarea", { rows: "12", maxlength: "20000", placeholder: "내용을 입력하세요.", "aria-label": "내용" });
  body.value = isEdit ? (post.body || "") : "";
  const save = el("button", { type: "button", class: "btn btn-primary", text: "저장" });
  const cancel = el("button", { type: "button", class: "btn btn-ghost", text: "취소" });
  save.addEventListener("click", () => {
    const nextTitle = title.value.trim();
    const nextBody = body.value.trim();
    if (!nextTitle) {
      toast("제목을 입력해 주세요.");
      return;
    }
    const now = new Date().toISOString();
    if (!state.doc.posts) state.doc.posts = [];
    if (isEdit) {
      post.title = nextTitle;
      post.body = nextBody;
      post.updatedAt = now;
      if (!post.authorName) post.authorName = authorLabel(post.authorId);
    } else {
      const authorId = state.session ? state.session.id : "";
      state.doc.posts.unshift({
        id: uid(),
        title: nextTitle,
        body: nextBody,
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
    if (isEdit) openInfoRead(post.id);
    else openInfoBoard();
  });
  openModal(isEdit ? "글 수정" : "글쓰기", el("div", { class: "stack" }, [
    el("p", { class: "section-title", text: "제목" }),
    title,
    el("p", { class: "section-title", text: "내용" }),
    body
  ]), el("div", { class: "action-row" }, [cancel, save]));
}

function showSchool() {
  const wrap = el("div", { class: "stack" });
  SCHOOL.blocks.forEach((block) => {
    wrap.append(el("section", { class: "school-block" }, [
      el("h3", { text: block.title }),
      el("div", { html: block.html })
    ]));
  });
  openModal(SCHOOL.title, wrap);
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

function renderEssayCard(meta) {
  const row = state.doc.essays[meta.id];
  const area = el("textarea", { "aria-label": meta.title, maxlength: "2000" });
  area.value = row.text || "";
  const ideas = el("textarea", { class: "ideas", "aria-label": "아이디어", maxlength: "4000", placeholder: "아이디어, 에피소드, 키워드를 자유롭게 적어두세요." });
  ideas.value = row.ideas || "";
  const count = el("span", { class: "ok" });
  const paintCount = () => {
    const n = countChars(area.value);
    count.textContent = n + " / " + meta.limit;
    count.className = n > meta.limit ? "over" : "ok";
  };
  paintCount();
  area.addEventListener("input", () => {
    row.text = area.value;
    row.updatedAt = new Date().toISOString();
    paintCount();
    queueSave(false);
  });
  ideas.addEventListener("input", () => {
    row.ideas = ideas.value;
    row.updatedAt = new Date().toISOString();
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
          readBtn
        ]),
        area,
        el("div", { class: "count-row" }, [el("span", { text: "띄어쓰기 제외" }), count])
      ]),
      el("div", { class: "ideas-wrap" }, [
        el("p", { class: "section-title", text: "아이디어 메모" }),
        ideas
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
  main.replaceChildren(
    infoButtons(),
    ...ESSAYS.map(renderEssayCard)
  );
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
    setSaveState("DB 연결됨");
    render();
  } catch (error) {
    showApp(false);
    clearSession();
    state.session = null;
    throw error;
  }
}

function logout(expired) {
  clearSession();
  state.session = null;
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
  try {
    if (!state.endpoint) await loadStore();
    const data = await api({ op: "login", id: id, password: password });
    passwordInput.value = "";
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
  document.getElementById("school-open").addEventListener("click", showSchool);
  document.getElementById("info-open").addEventListener("click", openInfoBoard);
  document.getElementById("modal-close").addEventListener("click", closeModal);
  document.getElementById("modal-scrim").addEventListener("click", closeModal);
  document.querySelectorAll(".tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      state.tab = tab.getAttribute("data-tab");
      render();
    });
  });
  window.addEventListener("pagehide", () => { if (state.dirty) flushSave(); });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden" && state.dirty) flushSave();
  });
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
