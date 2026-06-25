/* ═══════════════════════════════════════════════════════════════
   TQI Teacher Portfolio — data model
   Framework subset · persona · evidence · i18n (EN · RU · KK)
   All wording is sample content for a design prototype.
   ═══════════════════════════════════════════════════════════════ */
(function () {

/* ── The teacher ── */
const TEACHER = {
  name: "Aigerim Nurlanova",
  initials: "AN",
  subject: "Chemistry",
  stage: "Proficient",
  school: "Nazarbayev Intellectual School, Almaty",
};

/* ── Career stages (only the upper three are certifiable) ── */
const STAGES = [
  { n: 1, key: "provisional",  certifiable: false },
  { n: 2, key: "proficient",   certifiable: false },
  { n: 3, key: "accomplished", certifiable: true  },
  { n: 4, key: "leading",      certifiable: true  },
  { n: 5, key: "master",       certifiable: true  },
];
const STAGE_BY_KEY = Object.fromEntries(STAGES.map(s => [s.key, s]));

/* ── Evidence taxonomy ── */
const EV_TYPES = ["lesson_plan", "observation", "student_work", "dialogue", "cpd", "leadership", "peer", "case_study"];

let EVIDENCE = [];   /* built from the real framework in the builder below */

/* ── Stage-cell wording templates (used where a descriptor isn't hand-authored) ── */
function genCells(title) {
  const t = title.charAt(0).toLowerCase() + title.slice(1);
  return {
    1: `Under guidance, begins to ${t}, drawing on agreed routines and checking decisions with a mentor.`,
    2: `Independently and reliably ${t} across day-to-day teaching, adapting to the needs of the class.`,
    3: `Develops effective, evaluated practice in ${t} and shares evidenced approaches with colleagues.`,
    4: `Leads practice across the school in ${t}, establishing shared expectations and supporting others.`,
    5: `Contributes to the profession's wider knowledge of ${t} through research, policy input or published practice.`,
  };
}

let STANDARDS = [], DESCRIPTORS = {};   /* built from window.TQI_FRAMEWORK below */

const evById = id => EVIDENCE.find(e => e.id === id);

/* Required-set summary for the target designation (sample certification map figures) */
const REQUIRED_SET = {
  accomplished: { mandatoryTotal: 18, electiveChoose: 6, electivePool: 14 },
  leading:      { mandatoryTotal: 22, electiveChoose: 8, electivePool: 16 },
  master:       { mandatoryTotal: 26, electiveChoose: 10, electivePool: 18 },
};

/* ═══ i18n ═══ */
const I18N = {
  en: {
    _name: "English",
    premium: "Premium",
    viewAs: "View as", teacher: "Teacher", assessor: "Assessor",
    /* nav */
    navPortfolio: "Portfolio", navCert: "Certification",
    dashboard: "Dashboard", navigator: "Framework Navigator", library: "Evidence Library",
    aiReview: "AI Review", submission: "Submission & Readiness", designation: "My Designation",
    descriptorEvidence: "Descriptor Evidence", standardWord: "Standard",
    std3:"Teaching and pedagogy", std4:"Assessment and feedback", std5:"Inclusive and responsive practice", std6:"Professional collaboration", std8:"Reflective, evidence-informed practice", std10:"Effective use of technology",
    sub32:"Planning coherent learning", sub41:"Assessment that informs teaching", sub43:"Feedback and progress", sub51:"Adapting for diverse learners", sub62:"Collaborative improvement", sub81:"Reflection and inquiry", sub103:"AI for professional learning and growth",
    d321:"Designing coherent lesson sequences", d332:"Questioning that deepens disciplinary thinking", d412:"Assessment that yields evidence of learning", d431:"Feedback that moves learners forward", d511:"Adapting teaching for diverse learners", d621:"Collaborating to improve practice", d811:"Reflecting on evidence to improve teaching", d1034:"AI as a thinking partner in lesson and unit design", d1035:"AI for personalised professional reading",
    /* stages */
    provisional: "Provisional", proficient: "Proficient", accomplished: "Accomplished",
    leading: "Leading", master: "Master Teacher",
    /* generic */
    addEvidence: "Add evidence", save: "Save", cancel: "Cancel", back: "Back",
    mandatory: "Mandatory", elective: "Elective", waived: "Waived",
    strong: "Strong", adequate: "Adequate", thin: "Thin", notStarted: "Not started", evidenced: "Evidenced",
    /* dashboard */
    dashTitle: "Your portfolio", dashLead: "Evidence your practice against the framework, then submit for certification. Everything here maps to the descriptor codes you already know.",
    targetDesignation: "Target designation", pickOne: "pick one — only the upper three stages are certifiable",
    targetNote: "Your evidence will be judged against the {stage} column (the {code} stage cell of each descriptor).",
    complete: "Complete", readyToSubmit: "Ready to submit", almostThere: "Almost there", keepBuilding: "Keep building",
    completeness: "Portfolio completeness", completeDesc: "Across the required set for your target designation.",
    mandatoryEvidenced: "Mandatory evidenced", electivesChosen: "Electives chosen", artefacts: "Artefacts", thinSpots: "Thin spots",
    byStandard: "By standard", viewAll: "View all", nextSteps: "Next steps", whatToFix: "What to evidence next",
    aiHint: "Formative hint", aiHintBody: "Your AI review flags 3 mandatory descriptors with thin evidence against the Accomplished column. Strengthening these would move you to ready.",
    /* navigator */
    navTitle: "Framework Navigator", navLead: "Browse the standards. Ticks show where you already have evidence — open any descriptor to add more.",
    filterShow: "Show", allDescriptors: "All descriptors", onlyMandatory: "Mandatory only", onlyGaps: "Gaps only", requirement: "Requirement",
    descriptors: "descriptors",
    /* descriptor */
    theFiveStatements: "The five stage statements", yourClaim: "Your claim", evidenceFor: "Evidence for this descriptor",
    noEvidenceYet: "No evidence linked yet. Add a file, link, or reflection and tag it to this stage cell.",
    alsoEvidences: "also evidences", reflection: "Reflection", reflectionHint: "Explain how this evidence demonstrates the descriptor at your target stage.",
    requirementLabel: "Requirement", currentStatus: "Current status", linkedArtefacts: "Linked artefacts", targetStage: "Target stage",
    aiNote: "AI note", aiNoteBody: "Two artefacts link here, but only one reaches the Accomplished bar. A documented-impact reflection would strengthen the claim.",
    addForCode: "Adding evidence for", chooseType: "Evidence type", uploadFile: "Upload a file", dropHere: "Drag a file here or click to browse", fileHint: "PDF, image, document or link — max 25 MB",
    orLink: "…or paste a link", titleField: "Title", strengthField: "Strength of evidence", linkToCells: "Tagged to stage cells", reflectionField: "Reflection / commentary", saveEvidence: "Save evidence",
    /* types */
    lesson_plan: "Lesson plan + reflection", observation: "Observation record", student_work: "Student work sample", dialogue: "Professional dialogue log",
    cpd: "CPD record", leadership: "Leadership artefact", peer: "Peer feedback", case_study: "Case study",
    /* library */
    libTitle: "Evidence Library", libLead: "Every artefact you've uploaded, in one place. One artefact can substantiate several descriptors — store once, link to many.",
    search: "Search artefacts…", allTypes: "All types", linksTo: "links to", descriptorsLower: "descriptors", descriptorSingular: "descriptor",
    /* ai review */
    aiTitle: "AI Review", aiScreenLead: "A formative read of your portfolio. Bounded to the published framework — it never makes a certification decision.",
    aiBadge: "Formative · Claude", whatItDoes: "What this does", mapped: "Evidence mapped", flags: "Where evidence is thin", suggests: "Suggested next steps",
    aiDisclaimer: "Bounded · index-constrained. References only descriptor codes that exist in the framework. Formative guidance — not a certification decision.",
    rerun: "Re-run review", coverage: "Coverage by domain", aiAsideTitle: "How to read this", aiAsideBody: "Findings are keyed to descriptor codes. Green means the Accomplished bar is met; amber means evidence exists but is thin against your target.",
    /* submission */
    subTitle: "Submission & Readiness", subLead: "When every mandatory descriptor is evidenced and you've chosen enough electives, you can submit for assessor review.",
    readiness: "Readiness", submit: "Submit for review", submitFine: "Once submitted, your portfolio locks for assessment. You'll keep read access throughout.",
    notReadyYet: "Not ready yet",
    /* designation */
    desTitle: "My Designation", desLead: "Your submission status and, once decided, your assessor's comments and outcome.",
    submitted: "Submitted", underReview: "Assessor review", decision: "Designation decision",
    awarded: "Awarded", certifies: "The Teacher Quality Institute certifies", asA: "as an", assessorComments: "Assessor comments",
    /* assessor */
    assessTitle: "Assessor Review", assessLead: "Apply the Option B rubric to each claimed descriptor, then record an overall recommendation.",
    reviewing: "Reviewing", claimAt: "Claim at", evidencePresented: "Evidence presented", judgement: "Judgement",
    meets: "Meets", partial: "Partially meets", notMet: "Not met", comment: "Comment to teacher…",
    overallRec: "Overall recommendation", refer: "Refer back", award: "Award designation", decisionRecorded: "Decision recorded",
    savedToast: "Evidence saved to your library", submittedToast: "Portfolio submitted for review", decisionToast: "Decision recorded",
  },
  ru: {
    _name: "Русский",
    premium: "Премиум",
    viewAs: "Просмотр как", teacher: "Учитель", assessor: "Эксперт",
    navPortfolio: "Портфолио", navCert: "Сертификация",
    dashboard: "Обзор", navigator: "Навигатор стандартов", library: "Библиотека доказательств",
    aiReview: "AI-обзор", submission: "Подача и готовность", designation: "Моя квалификация",
    descriptorEvidence: "Доказательства по дескриптору", standardWord: "Стандарт",
    std3:"Преподавание и педагогика", std4:"Оценивание и обратная связь", std5:"Инклюзивная и отзывчивая практика", std6:"Профессиональное сотрудничество", std8:"Рефлексивная практика на основе данных", std10:"Эффективное использование технологий",
    sub32:"Планирование связного обучения", sub41:"Оценивание, информирующее преподавание", sub43:"Обратная связь и прогресс", sub51:"Адаптация для разных учащихся", sub62:"Совместное совершенствование", sub81:"Рефлексия и исследование", sub103:"ИИ для профессионального обучения и роста",
    d321:"Проектирование связных последовательностей уроков", d332:"Вопросы, углубляющие предметное мышление", d412:"Оценивание, дающее данные об обучении", d431:"Обратная связь, продвигающая учащихся", d511:"Адаптация преподавания для разных учащихся", d621:"Сотрудничество для улучшения практики", d811:"Рефлексия над данными для улучшения преподавания", d1034:"ИИ как партнёр по мышлению при планировании уроков", d1035:"ИИ для персонализированного профессионального чтения",
    provisional: "Начинающий", proficient: "Уверенный", accomplished: "Опытный",
    leading: "Ведущий", master: "Учитель-мастер",
    addEvidence: "Добавить доказательство", save: "Сохранить", cancel: "Отмена", back: "Назад",
    mandatory: "Обязательный", elective: "По выбору", waived: "Не требуется",
    strong: "Сильное", adequate: "Достаточное", thin: "Слабое", notStarted: "Не начато", evidenced: "Подтверждено",
    dashTitle: "Ваше портфолио", dashLead: "Подтвердите свою практику доказательствами по стандартам, затем подайте на сертификацию. Всё здесь связано с кодами дескрипторов, которые вы уже знаете.",
    targetDesignation: "Целевая квалификация", pickOne: "выберите одну — сертифицируются только три высшие ступени",
    targetNote: "Ваши доказательства будут оцениваться по столбцу «{stage}» (ячейка ступени {code} каждого дескриптора).",
    complete: "Готово", readyToSubmit: "Готово к подаче", almostThere: "Почти готово", keepBuilding: "Продолжайте",
    completeness: "Полнота портфолио", completeDesc: "По обязательному набору для вашей целевой квалификации.",
    mandatoryEvidenced: "Обязательных подтверждено", electivesChosen: "Выбрано по выбору", artefacts: "Артефактов", thinSpots: "Слабые места",
    byStandard: "По стандартам", viewAll: "Показать все", nextSteps: "Следующие шаги", whatToFix: "Что подтвердить далее",
    aiHint: "Формирующая подсказка", aiHintBody: "AI-обзор отмечает 3 обязательных дескриптора со слабыми доказательствами по столбцу «Опытный». Их усиление приблизит вас к готовности.",
    navTitle: "Навигатор стандартов", navLead: "Просматривайте стандарты. Галочки показывают, где уже есть доказательства — откройте любой дескриптор, чтобы добавить ещё.",
    filterShow: "Показать", allDescriptors: "Все дескрипторы", onlyMandatory: "Только обязательные", onlyGaps: "Только пробелы", requirement: "Требование",
    descriptors: "дескрипторов",
    theFiveStatements: "Пять формулировок ступеней", yourClaim: "Ваша заявка", evidenceFor: "Доказательства по этому дескриптору",
    noEvidenceYet: "Доказательства ещё не привязаны. Добавьте файл, ссылку или рефлексию и привяжите к этой ячейке ступени.",
    alsoEvidences: "также подтверждает", reflection: "Рефлексия", reflectionHint: "Объясните, как это доказательство демонстрирует дескриптор на вашей целевой ступени.",
    requirementLabel: "Требование", currentStatus: "Текущий статус", linkedArtefacts: "Привязанные артефакты", targetStage: "Целевая ступень",
    aiNote: "Заметка AI", aiNoteBody: "Сюда привязаны два артефакта, но только один достигает уровня «Опытный». Рефлексия с документированным влиянием усилит заявку.",
    addForCode: "Добавление доказательства для", chooseType: "Тип доказательства", uploadFile: "Загрузить файл", dropHere: "Перетащите файл сюда или нажмите для выбора", fileHint: "PDF, изображение, документ или ссылка — до 25 МБ",
    orLink: "…или вставьте ссылку", titleField: "Название", strengthField: "Сила доказательства", linkToCells: "Привязано к ячейкам ступеней", reflectionField: "Рефлексия / комментарий", saveEvidence: "Сохранить доказательство",
    lesson_plan: "План урока + рефлексия", observation: "Запись наблюдения", student_work: "Образец работы ученика", dialogue: "Журнал проф. диалога",
    cpd: "Запись о ПК", leadership: "Лидерский артефакт", peer: "Отзыв коллеги", case_study: "Кейс-стади",
    libTitle: "Библиотека доказательств", libLead: "Все загруженные артефакты в одном месте. Один артефакт может подтверждать несколько дескрипторов — храните однажды, связывайте со многими.",
    search: "Поиск артефактов…", allTypes: "Все типы", linksTo: "связан с", descriptorsLower: "дескрипторами", descriptorSingular: "дескриптором",
    aiTitle: "AI-обзор", aiScreenLead: "Формирующий анализ вашего портфолио. Ограничен опубликованными стандартами — никогда не принимает решение о сертификации.",
    aiBadge: "Формирующий · Claude", whatItDoes: "Что это делает", mapped: "Доказательства сопоставлены", flags: "Где доказательства слабы", suggests: "Рекомендуемые шаги",
    aiDisclaimer: "Ограничено индексом. Ссылается только на коды дескрипторов, существующие в стандартах. Формирующее руководство — не решение о сертификации.",
    rerun: "Повторить обзор", coverage: "Покрытие по областям", aiAsideTitle: "Как это читать", aiAsideBody: "Выводы привязаны к кодам дескрипторов. Зелёный — уровень «Опытный» достигнут; янтарный — доказательства есть, но слабы для вашей цели.",
    subTitle: "Подача и готовность", subLead: "Когда каждый обязательный дескриптор подтверждён и выбрано достаточно дескрипторов по выбору, вы можете подать на экспертизу.",
    readiness: "Готовность", submit: "Подать на экспертизу", submitFine: "После подачи портфолио блокируется для оценки. Доступ на чтение сохраняется.",
    notReadyYet: "Ещё не готово",
    desTitle: "Моя квалификация", desLead: "Статус вашей подачи и, после решения, комментарии эксперта и результат.",
    submitted: "Подано", underReview: "Экспертиза", decision: "Решение о квалификации",
    awarded: "Присвоено", certifies: "Институт качества преподавания удостоверяет", asA: "как", assessorComments: "Комментарии эксперта",
    assessTitle: "Экспертиза", assessLead: "Примените рубрику Варианта B к каждому заявленному дескриптору, затем запишите общую рекомендацию.",
    reviewing: "Проверка", claimAt: "Заявка на", evidencePresented: "Представленные доказательства", judgement: "Оценка",
    meets: "Соответствует", partial: "Частично", notMet: "Не соответствует", comment: "Комментарий учителю…",
    overallRec: "Общая рекомендация", refer: "Вернуть", award: "Присвоить квалификацию", decisionRecorded: "Решение записано",
    savedToast: "Доказательство сохранено в библиотеку", submittedToast: "Портфолио подано на экспертизу", decisionToast: "Решение записано",
  },
  kk: {
    _name: "Қазақша",
    premium: "Премиум",
    viewAs: "Қарау", teacher: "Мұғалім", assessor: "Сарапшы",
    navPortfolio: "Портфолио", navCert: "Сертификаттау",
    dashboard: "Шолу", navigator: "Стандарттар навигаторы", library: "Дәлелдер кітапханасы",
    aiReview: "AI-шолу", submission: "Тапсыру және дайындық", designation: "Менің біліктілігім",
    descriptorEvidence: "Дескриптор бойынша дәлелдер", standardWord: "Стандарт",
    std3:"Оқыту және педагогика", std4:"Бағалау және кері байланыс", std5:"Инклюзивті және жауапты тәжірибе", std6:"Кәсіби ынтымақтастық", std8:"Деректерге негізделген рефлексиялық тәжірибе", std10:"Технологияларды тиімді пайдалану",
    sub32:"Байланысты оқытуды жоспарлау", sub41:"Оқытуды хабардар ететін бағалау", sub43:"Кері байланыс және прогресс", sub51:"Әртүрлі оқушыларға бейімдеу", sub62:"Бірлескен жетілдіру", sub81:"Рефлексия және зерттеу", sub103:"Кәсіби оқу мен өсу үшін ЖИ",
    d321:"Байланысты сабақ тізбегін жобалау", d332:"Пәндік ойлауды тереңдететін сұрақтар", d412:"Оқыту туралы дәлел беретін бағалау", d431:"Оқушыларды алға жылжытатын кері байланыс", d511:"Оқытуды әртүрлі оқушыларға бейімдеу", d621:"Тәжірибені жақсарту үшін ынтымақтастық", d811:"Оқытуды жақсарту үшін деректерге рефлексия", d1034:"Сабақ пен бөлімді жоспарлауда ЖИ — ойлау серіктесі", d1035:"Жекелендірілген кәсіби оқу үшін ЖИ",
    provisional: "Бастаушы", proficient: "Сенімді", accomplished: "Тәжірибелі",
    leading: "Жетекші", master: "Шебер-мұғалім",
    addEvidence: "Дәлел қосу", save: "Сақтау", cancel: "Болдырмау", back: "Артқа",
    mandatory: "Міндетті", elective: "Таңдау бойынша", waived: "Талап етілмейді",
    strong: "Күшті", adequate: "Жеткілікті", thin: "Әлсіз", notStarted: "Басталмаған", evidenced: "Расталған",
    dashTitle: "Сіздің портфолиоңыз", dashLead: "Тәжірибеңізді стандарттар бойынша дәлелдеп, содан кейін сертификаттауға тапсырыңыз. Мұндағының бәрі сіз білетін дескриптор кодтарымен байланысты.",
    targetDesignation: "Мақсатты біліктілік", pickOne: "біреуін таңдаңыз — тек жоғарғы үш саты сертификатталады",
    targetNote: "Дәлелдеріңіз «{stage}» бағаны бойынша бағаланады (әр дескриптордың {code} саты ұяшығы).",
    complete: "Дайын", readyToSubmit: "Тапсыруға дайын", almostThere: "Аз қалды", keepBuilding: "Жалғастырыңыз",
    completeness: "Портфолио толықтығы", completeDesc: "Мақсатты біліктілікке арналған міндетті жиынтық бойынша.",
    mandatoryEvidenced: "Міндетті расталды", electivesChosen: "Таңдау бойынша таңдалды", artefacts: "Артефактілер", thinSpots: "Әлсіз тұстар",
    byStandard: "Стандарттар бойынша", viewAll: "Барлығын көру", nextSteps: "Келесі қадамдар", whatToFix: "Келесі нені дәлелдеу керек",
    aiHint: "Қалыптастырушы кеңес", aiHintBody: "AI-шолу «Тәжірибелі» бағаны бойынша әлсіз дәлелі бар 3 міндетті дескрипторды белгілейді. Оларды күшейту сізді дайындыққа жақындатады.",
    navTitle: "Стандарттар навигаторы", navLead: "Стандарттарды қараңыз. Белгілер дәлел бар жерлерді көрсетеді — қосу үшін кез келген дескрипторды ашыңыз.",
    filterShow: "Көрсету", allDescriptors: "Барлық дескрипторлар", onlyMandatory: "Тек міндетті", onlyGaps: "Тек олқылықтар", requirement: "Талап",
    descriptors: "дескриптор",
    theFiveStatements: "Бес саты тұжырымы", yourClaim: "Сіздің өтінішіңіз", evidenceFor: "Осы дескриптор бойынша дәлелдер",
    noEvidenceYet: "Әзірге дәлел байланыстырылмаған. Файл, сілтеме немесе рефлексия қосып, осы саты ұяшығына белгілеңіз.",
    alsoEvidences: "сондай-ақ растайды", reflection: "Рефлексия", reflectionHint: "Бұл дәлел дескрипторды мақсатты сатыда қалай көрсететінін түсіндіріңіз.",
    requirementLabel: "Талап", currentStatus: "Ағымдағы күй", linkedArtefacts: "Байланысқан артефактілер", targetStage: "Мақсатты саты",
    aiNote: "AI ескертпесі", aiNoteBody: "Мұнда екі артефакт байланысқан, бірақ біреуі ғана «Тәжірибелі» деңгейіне жетеді. Әсері құжатталған рефлексия өтінішті күшейтеді.",
    addForCode: "Дәлел қосылуда", chooseType: "Дәлел түрі", uploadFile: "Файл жүктеу", dropHere: "Файлды осында сүйреңіз немесе таңдау үшін басыңыз", fileHint: "PDF, сурет, құжат немесе сілтеме — 25 МБ дейін",
    orLink: "…немесе сілтеме қойыңыз", titleField: "Атауы", strengthField: "Дәлел күші", linkToCells: "Саты ұяшықтарына белгіленген", reflectionField: "Рефлексия / түсініктеме", saveEvidence: "Дәлелді сақтау",
    lesson_plan: "Сабақ жоспары + рефлексия", observation: "Бақылау жазбасы", student_work: "Оқушы жұмысының үлгісі", dialogue: "Кәсіби диалог журналы",
    cpd: "БДК жазбасы", leadership: "Көшбасшылық артефакт", peer: "Әріптес пікірі", case_study: "Кейс-стади",
    libTitle: "Дәлелдер кітапханасы", libLead: "Жүктеген барлық артефактілеріңіз бір жерде. Бір артефакт бірнеше дескрипторды растай алады — бір рет сақтап, көппен байланыстырыңыз.",
    search: "Артефактілерді іздеу…", allTypes: "Барлық түрлер", linksTo: "байланысқан", descriptorsLower: "дескриптормен", descriptorSingular: "дескриптормен",
    aiTitle: "AI-шолу", aiScreenLead: "Портфолиоңыздың қалыптастырушы талдауы. Жарияланған стандарттармен шектелген — ешқашан сертификаттау шешімін қабылдамайды.",
    aiBadge: "Қалыптастырушы · Claude", whatItDoes: "Бұл не істейді", mapped: "Дәлелдер салыстырылды", flags: "Дәлел әлсіз жерлер", suggests: "Ұсынылған қадамдар",
    aiDisclaimer: "Индекспен шектелген. Тек стандарттарда бар дескриптор кодтарына сілтейді. Қалыптастырушы нұсқау — сертификаттау шешімі емес.",
    rerun: "Шолуды қайталау", coverage: "Салалар бойынша қамту", aiAsideTitle: "Мұны қалай оқу керек", aiAsideBody: "Қорытындылар дескриптор кодтарымен байланысты. Жасыл — «Тәжірибелі» деңгейі орындалды; сары — дәлел бар, бірақ мақсат үшін әлсіз.",
    subTitle: "Тапсыру және дайындық", subLead: "Әр міндетті дескриптор расталып, жеткілікті таңдау дескрипторлары таңдалғанда, сараптамаға тапсыра аласыз.",
    readiness: "Дайындық", submit: "Сараптамаға тапсыру", submitFine: "Тапсырғаннан кейін портфолио бағалауға бұғатталады. Оқу қолжетімділігі сақталады.",
    notReadyYet: "Әзірге дайын емес",
    desTitle: "Менің біліктілігім", desLead: "Тапсырыс күйіңіз және шешім қабылданғаннан кейін сарапшының түсініктемелері мен нәтиже.",
    submitted: "Тапсырылды", underReview: "Сараптама", decision: "Біліктілік шешімі",
    awarded: "Берілді", certifies: "Мұғалім сапасы институты куәландырады", asA: "ретінде", assessorComments: "Сарапшы түсініктемелері",
    assessTitle: "Сараптама", assessLead: "Әр мәлімделген дескрипторға B нұсқасының рубрикасын қолданыңыз, содан кейін жалпы ұсынысты жазыңыз.",
    reviewing: "Тексеру", claimAt: "Өтініш", evidencePresented: "Ұсынылған дәлелдер", judgement: "Бағалау",
    meets: "Сәйкес келеді", partial: "Ішінара", notMet: "Сәйкес келмейді", comment: "Мұғалімге түсініктеме…",
    overallRec: "Жалпы ұсыныс", refer: "Қайтару", award: "Біліктілік беру", decisionRecorded: "Шешім жазылды",
    savedToast: "Дәлел кітапханаға сақталды", submittedToast: "Портфолио сараптамаға тапсырылды", decisionToast: "Шешім жазылды",
  },
};

/* ── Build the portfolio's required set from the published framework ──
   Selects real substandards/descriptors from window.TQI_FRAMEWORK, tags each with its
   requirement + current evidence state for this in-progress demo, copies the real (English)
   stage-cell wording, and registers the trilingual titles into the portfolio i18n.
   [substandard code, descriptor index, requirement, status] */
(function buildFromFramework() {
  const FW = window.TQI_FRAMEWORK;
  if (!FW) { console.warn('TQI_FRAMEWORK not loaded — portfolio framework empty'); return; }

  const PICK = [
    // mandatory (18)
    ["1.1",0,"mandatory","strong"], ["1.2",0,"mandatory","strong"], ["2.1",0,"mandatory","strong"],
    ["3.1",0,"mandatory","thin"],   ["3.2",0,"mandatory","strong"], ["3.3",0,"mandatory","none"],
    ["3.4",0,"mandatory","thin"],   ["4.1",0,"mandatory","strong"], ["4.2",0,"mandatory","thin"],
    ["5.1",0,"mandatory","strong"], ["5.2",0,"mandatory","none"],   ["5.3",0,"mandatory","strong"],
    ["6.1",0,"mandatory","strong"], ["8.1",0,"mandatory","strong"], ["8.2",0,"mandatory","none"],
    ["10.1",0,"mandatory","thin"],  ["10.2",0,"mandatory","strong"],["10.3",0,"mandatory","strong"],
    // elective pool (14 — choose 6)
    ["1.1",1,"elective","none"],  ["2.1",1,"elective","none"],  ["3.1",1,"elective","none"],
    ["3.5",0,"elective","none"],  ["3.6",0,"elective","none"],  ["4.3",0,"elective","strong"],
    ["4.4",0,"elective","none"],  ["5.4",0,"elective","thin"],  ["6.2",0,"elective","thin"],
    ["6.3",0,"elective","none"],  ["7.1",0,"elective","none"],  ["9.1",0,"elective","none"],
    ["10.1",1,"elective","none"], ["10.3",1,"elective","none"],
    // waived at this designation (4)
    ["7.2",0,"waived",null], ["8.1",1,"waived",null], ["9.2",0,"waived",null], ["10.3",2,"waived",null],
  ];

  const subByCode = {}, descBySub = {};
  FW.standards.forEach(st => st.subs.forEach(sub => { subByCode[sub.code] = { sub, std: st }; descBySub[sub.code] = sub.descriptors; }));
  const en = o => (o && (o.en || o.ru || o.kk)) || "";
  const reg = (key, titleObj) => Object.keys(I18N).forEach(l => { I18N[l][key] = (titleObj && (titleObj[l] || titleObj.en)) || key; });

  STANDARDS = []; DESCRIPTORS = {};
  const stdMap = {};

  PICK.forEach(function (row) {
    const subCode = row[0], di = row[1], req = row[2], status = row[3];
    const ref = subByCode[subCode]; if (!ref) return;
    const fwStd = ref.std, fwSub = ref.sub;
    const fwDesc = (descBySub[subCode] || [])[di]; if (!fwDesc) return;

    let std = stdMap[fwStd.n];
    if (!std) {
      const stdKey = "fstd_" + fwStd.n;
      reg(stdKey, fwStd.title);
      const dom = FW.domains.find(d => d.id === fwStd.domain);
      std = { n: fwStd.n, domain: (dom && dom.title) || "", titleKey: stdKey, subs: [] };
      stdMap[fwStd.n] = std; STANDARDS.push(std);
    }
    let sub = std.subs.find(x => x.code === fwSub.code);
    if (!sub) {
      const subKey = "fsub_" + fwSub.code.replace(/\./g, "_");
      reg(subKey, fwSub.title);
      sub = { code: fwSub.code, titleKey: subKey, descriptors: [] };
      std.subs.push(sub);
    }
    const dKey = "fd_" + fwDesc.code.replace(/\./g, "_");
    reg(dKey, fwDesc.title);
    const cells = {}; for (let n = 1; n <= 5; n++) cells[n] = en(fwDesc.cells[n]);
    const d = { code: fwDesc.code, titleKey: dKey, titleText: en(fwDesc.title),
                req: req, status: req === "waived" ? "waived" : (status || "none"),
                cells: cells, std: std, sub: sub, evidence: [] };
    sub.descriptors.push(d); DESCRIPTORS[d.code] = d;
  });

  STANDARDS.sort((a, b) => a.n - b.n);
  STANDARDS.forEach(st => st.subs.sort((a, b) => (+a.code.split('.')[1]) - (+b.code.split('.')[1])));

  // evidence artefacts linking to evidenced descriptors (real codes)
  const strongCodes = Object.values(DESCRIPTORS).filter(d => d.status === "strong").map(d => d.code);
  const thinCodes   = Object.values(DESCRIPTORS).filter(d => d.status === "thin").map(d => d.code);
  const titles = [
    "Redox unit — AI-assisted plan + reflection","Lesson observation — peer review, Term 2",
    "Grade 10 titration practical — work sample","Professional dialogue log — AI in planning",
    "Deep module — Assessment for Learning (cert)","Peer feedback — collaborative planning round",
    "Case study — supporting EAL learners in science","Core module record — Inclusive practice",
    "Subject-knowledge study — Olympiad preparation","Department planning lead — schemes of work",
    "Professional learning log — 45-hour CPD record","Stretch tasks — high-attainer work samples",
    "Digital tools trial — interactive simulations","Data conversation — interpreting unit tests"
  ];
  const dates = ["2026-03-04","2026-02-18","2026-02-25","2026-03-11","2026-01-22","2026-03-01","2026-02-09","2026-01-30","2026-02-04","2026-02-14","2026-03-08","2026-02-27","2026-03-02","2026-02-21"];
  EVIDENCE = []; let ei = 0;
  const addEv = (codes, strength) => { if (!codes.length) return; EVIDENCE.push({ id: "e" + (ei + 1), type: EV_TYPES[ei % EV_TYPES.length], title: titles[ei % titles.length], date: dates[ei % dates.length], strength: strength, links: codes.slice() }); ei++; };
  for (let i = 0; i < strongCodes.length; i += 2) addEv(strongCodes.slice(i, i + 2), "strong");
  for (let i = 0; i < thinCodes.length;   i += 2) addEv(thinCodes.slice(i, i + 2), "adequate");
  Object.values(DESCRIPTORS).forEach(d => { d.evidence = EVIDENCE.filter(e => e.links.includes(d.code)).map(e => e.id); });
})();

window.PF = { TEACHER, STAGES, STAGE_BY_KEY, EV_TYPES, EVIDENCE, STANDARDS, DESCRIPTORS, REQUIRED_SET, I18N, evById };

})();
