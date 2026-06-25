/* TQI Option C Diagnostic — Substandard 10.3 (AI for professional learning and growth)
   Scoring key from TQI_OptionC_ScoringKey_10.3.json (authoritative).
   Item STEMS below are a working draft (behaviour statements) pending TQI's official item text —
   the scoring structure (Boundary/Anchor, formula, bands) is the source's, unchanged. */
window.TQI_PSA_103 = {
  substandard: "10.3",
  substandard_title: "AI for professional learning and growth",
  target_stage: 2,
  target_stage_label: "Proficient",
  scale: [
    { key: "R1", value: 1, label: "This is just part of how I work now" },
    { key: "R2", value: 2, label: "I do this in some situations" },
    { key: "R3", value: 3, label: "I handle this as it comes up" },
    { key: "R4", value: 4, label: "I haven't really taken this up yet" }
  ],
  scale_note: "Positively keyed. Lower value = more embedded. Embeddedness E = 5 − value.",
  descriptors: {
    "10.3.1": "Using AI to extend subject and pedagogical content knowledge",
    "10.3.2": "AI-supported reflective practice and professional self-evaluation",
    "10.3.3": "Engaging with educational research and evidence through AI tools",
    "10.3.4": "Using AI as a thinking partner in lesson and unit design",
    "10.3.5": "AI-assisted multilingual professional access (Kazakh, Russian, English)",
    "10.3.6": "Critical evaluation of AI-driven professional development offerings",
    "10.3.7": "Modelling principled and transparent AI use for students and colleagues",
    "10.3.8": "Sustaining and renewing AI competency across the career",
    "10.3.9": "Preserving professional judgement in AI-augmented professional work",
    "10.3.10": "Contributing to the professional knowledge base on AI in teaching"
  },
  /* descriptor → Module reader code, where a reading exists */
  readers: { "10.3.4": "10.3.4.2" },
  items: [
    { id:"C-10.3.1-a", code:"10.3.1", type:"Boundary", stem:"I use AI to deepen my own understanding of a topic before I teach it." },
    { id:"C-10.3.1-b", code:"10.3.1", type:"Boundary", stem:"When I meet an unfamiliar concept in my subject, I use AI to build my background knowledge." },
    { id:"C-10.3.1-c", code:"10.3.1", type:"Boundary", stem:"I check AI explanations of subject content against reliable sources before relying on them." },
    { id:"C-10.3.1-d", code:"10.3.1", type:"Anchor",   stem:"I use AI to explore how my subject connects to others, and bring those connections into my teaching." },
    { id:"C-10.3.2-a", code:"10.3.2", type:"Boundary", stem:"After a lesson, I use AI to help me think through what worked and what didn't." },
    { id:"C-10.3.2-b", code:"10.3.2", type:"Boundary", stem:"I use AI prompts to question my own assumptions about my teaching." },
    { id:"C-10.3.2-c", code:"10.3.2", type:"Anchor",   stem:"I use AI to analyse patterns across several of my lessons to guide my development." },
    { id:"C-10.3.2-d", code:"10.3.2", type:"Anchor",   stem:"I combine AI-supported reflection with colleague feedback to set my own development goals." },
    { id:"C-10.3.3-a", code:"10.3.3", type:"Boundary", stem:"I use AI to find research relevant to a teaching problem I'm facing." },
    { id:"C-10.3.3-b", code:"10.3.3", type:"Boundary", stem:"I ask AI to summarise educational research, then check the key claims myself." },
    { id:"C-10.3.3-c", code:"10.3.3", type:"Anchor",   stem:"I critically appraise AI-surfaced research for quality and relevance to my context before acting on it." },
    { id:"C-10.3.4-a", code:"10.3.4", type:"Boundary", stem:"I use AI to suggest alternative approaches when planning a lesson." },
    { id:"C-10.3.4-b", code:"10.3.4", type:"Boundary", stem:"I ask AI to anticipate likely student misconceptions for a topic I'm planning." },
    { id:"C-10.3.4-c", code:"10.3.4", type:"Anchor",   stem:"I use AI to expand my design options, then make selective pedagogical choices the AI could not." },
    { id:"C-10.3.4-d", code:"10.3.4", type:"Anchor",   stem:"The plans I produce remain clearly my own, even when AI contributed to the thinking." },
    { id:"C-10.3.5-a", code:"10.3.5", type:"Boundary", stem:"I use AI to access professional materials in Kazakh, Russian or English as needed." },
    { id:"C-10.3.5-b", code:"10.3.5", type:"Boundary", stem:"I use AI to move between languages when preparing teaching or professional materials." },
    { id:"C-10.3.5-c", code:"10.3.5", type:"Anchor",   stem:"I check AI translations of professional content for accuracy and context before using them." },
    { id:"C-10.3.6-a", code:"10.3.6", type:"Boundary", stem:"I question the quality of AI-driven professional development before engaging with it." },
    { id:"C-10.3.6-b", code:"10.3.6", type:"Boundary", stem:"I check who is behind an AI PD tool and what evidence supports it." },
    { id:"C-10.3.6-c", code:"10.3.6", type:"Anchor",   stem:"I judge AI PD offerings against my own development needs rather than taking them at face value." },
    { id:"C-10.3.7-a", code:"10.3.7", type:"Boundary", stem:"I am open with colleagues about where and how I use AI in my work." },
    { id:"C-10.3.7-b", code:"10.3.7", type:"Boundary", stem:"I can explain which parts of my planning AI contributed to and which are mine." },
    { id:"C-10.3.7-c", code:"10.3.7", type:"Anchor",   stem:"I model principled, transparent AI use for students and colleagues." },
    { id:"C-10.3.8-a", code:"10.3.8", type:"Boundary", stem:"I keep my AI skills current as tools change." },
    { id:"C-10.3.8-b", code:"10.3.8", type:"Boundary", stem:"I set aside time to learn about new AI developments relevant to teaching." },
    { id:"C-10.3.8-c", code:"10.3.8", type:"Anchor",   stem:"I plan my own ongoing AI-competency development across my career." },
    { id:"C-10.3.9-a", code:"10.3.9", type:"Boundary", stem:"I pause to apply my own judgement before accepting an AI suggestion." },
    { id:"C-10.3.9-b", code:"10.3.9", type:"Boundary", stem:"I treat AI output as input to a decision, not the decision itself." },
    { id:"C-10.3.9-c", code:"10.3.9", type:"Anchor",   stem:"I can recognise when AI is starting to substitute for my professional judgement, and step back." },
    { id:"C-10.3.10-a", code:"10.3.10", type:"Boundary", stem:"I share what I learn about using AI in teaching with colleagues." },
    { id:"C-10.3.10-b", code:"10.3.10", type:"Boundary", stem:"I document my AI-in-teaching practice so others can learn from it." },
    { id:"C-10.3.10-c", code:"10.3.10", type:"Anchor",   stem:"I contribute to the wider professional knowledge base on AI in teaching (sessions, writing, networks)." }
  ]
};
