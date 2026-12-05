import type { Pathway, Resource } from "../types";

const checked = "2026-12-05";
const ok = (text: string) => ({ by: "coach", text });
const R = (r: Omit<Resource, "checked">): Resource => ({ ...r, checked });

const openlearnNurse = (use: string) => R({ title: "So, you want to be a nurse? A brief introduction to nursing", provider: "The Open University (OpenLearn)", url: "https://www.open.edu/openlearn/health-sports-psychology/so-you-want-be-nurse-a-brief-introduction-nursing", time: "Level 1 introductory course; a few hours", cost: "Free, with a statement of participation", use });
const nmcCode = (use: string) => R({ title: "The Code: professional standards of practice and behaviour", provider: "Nursing & Midwifery Council (NMC)", url: "https://www.nmc.org.uk/standards/code/", time: "About 1–2 hours to read", cost: "Free", use });
const news2 = (use: string) => R({ title: "NEWS2 e-learning", provider: "Royal College of Physicians with Health Education England (OCB Media)", url: "https://news.ocbmedia.com", time: "About 1–2 hours", cost: "Free", use });

export const nursingFoundationsPathway: Pathway = {
  id: "nursing-foundations",
  role: "career-healthcare-nurse",
  version: 1,
  title: "Pre-nursing: Foundations of Safe Care",
  level: "Beginner · for anyone thinking about nursing",
  summary: "Find out what nurses really do and build the foundations of safe care: the NMC Code, person-centred communication, infection prevention, observations and NEWS2, escalation with SBAR, medicines safety, and safeguarding and consent, ending with a ward simulation and your personal statement.",
  forWho: "Year 10 and up, college students, healthcare assistants and career changers considering nursing. This is preparation and insight only: it does not qualify you to give care. Becoming a Registered Nurse needs an NMC-approved degree or degree apprenticeship.",
  weeks: 8,
  hoursPerWeek: "about 5 hours a week",
  minDays: 35,
  outcomes: [
    "Explain the four fields of nursing and the routes into them",
    "Apply the NMC Code’s four themes to everyday situations",
    "Communicate in a person-centred way and reflect with Gibbs’ cycle",
    "Explain hand hygiene and the WHO 5 moments",
    "Calculate a NEWS2 score and know what response it needs",
    "Escalate concerns clearly using SBAR",
    "Do basic medicine calculations and know the rights of administration",
    "Explain safeguarding, consent, confidentiality and the Mental Capacity Act",
  ],
  certificateNote: "The IllumWorld Career Pathway certificate records about 41 hours of guided study over at least 5 weeks, 8 assessed modules with projects, and the live Nurse simulation. It shows commitment and understanding for applications and interviews. It is not a clinical qualification, does not count towards NMC registration and does not allow you to give care.",
  nextSteps: [
    "Get experience: volunteering, a healthcare support worker job, or NHS work experience",
    "Check UCAS entry requirements for nursing degrees in your chosen field (usually about 3 years, with 2,300 practice hours)",
    "Registered nurse degree apprenticeships and the nursing associate route let you earn while you train",
    "The Care Certificate is taken by new healthcare support workers once employed",
    "Speak to a nurse about their day: insight days and university open days help",
  ],
  modules: [
    {
      id: "nf-1-nursing", week: 1, title: "Nursing in the UK and the NMC Code", hours: 5,
      outcomes: ["Describe the four fields of nursing", "Compare the routes to registration", "Apply the four themes of the NMC Code"],
      lesson: [
        { kind: "points", heading: "The four fields of nursing", points: [
          "Adult nursing: hospitals, GP practices, community and care homes.",
          "Children’s nursing: babies to teenagers, working closely with families.",
          "Learning disability nursing: helping people with learning disabilities stay healthy and live full, independent lives.",
          "Mental health nursing: building therapeutic relationships with people experiencing mental illness, in hospitals and the community.",
        ] },
        { kind: "table", heading: "Routes to becoming a Registered Nurse", columns: ["Route", "What it involves"], rows: [
          ["Nursing degree", "About 3 years at university; half theory, half practice placements; at least 2,300 practice hours"],
          ["Registered nurse degree apprenticeship", "Paid by an employer while you study towards the same NMC-approved degree"],
          ["Nursing associate, then top-up", "A 2-year Level 5 apprenticeship; nursing associates are registered with the NMC and can top up to Registered Nurse"],
        ] },
        { kind: "text", heading: "The NMC and its Code", paragraphs: ["The Nursing & Midwifery Council regulates nurses, midwives and nursing associates in the UK. “Registered Nurse” is a legally protected title. Every registrant must follow the NMC Code, built around four themes: prioritise people, practise effectively, preserve safety, and promote professionalism and trust."] },
        { kind: "example", heading: "The Code in a real moment", paragraphs: ["A patient asks a student nurse to post a photo of them on social media because they look better today. The student kindly declines: posting it would breach confidentiality and professionalism, even with a smile and good intentions (promote professionalism and trust, prioritise people)."] },
      ],
      practice: [
        { id: "nf1-fields", kind: "select", skill: "Nursing careers", prompt: "Select the four fields of nursing in the UK.", source: { items: [{ id: "adult", label: "Adult" }, { id: "children", label: "Children’s" }, { id: "ld", label: "Learning disability" }, { id: "mh", label: "Mental health" }, { id: "surgical", label: "Surgical" }] }, answer: ["adult", "children", "ld", "mh"], correct: ok("Surgical nursing is a specialism you can move into later, not one of the four fields."), retry: ok("Four fields, each with its own degree.") },
        { id: "nf1-hours", kind: "number", skill: "Nursing careers", prompt: "How many practice hours must a pre-registration nursing student complete?", unit: "hours", answer: 2300, tolerance: 0, hint: "It’s in the routes table.", correct: ok("2,300 hours, alongside 2,300 hours of theory."), retry: ok("Look at the nursing degree row.") },
        { id: "nf1-code", kind: "choice", skill: "Professional standards", prompt: "Which of these is one of the NMC Code’s four themes?", options: [{ id: "safety", label: "Preserve safety" }, { id: "speed", label: "Work as fast as possible", reply: ok("Speed isn’t a theme; safety is.") }, { id: "obey", label: "Always follow doctors’ instructions", reply: ok("Nurses are accountable for their own practice and must challenge unsafe instructions.") }], answer: "safety", correct: ok("Prioritise people, practise effectively, preserve safety, promote professionalism and trust."), retry: ok("Check the four themes in the lesson.") },
      ],
      resources: [openlearnNurse("The whole course: the four fields, training routes and what makes a great nurse."), nmcCode("Read the introduction and the four themes.")],
      project: {
        title: "Which field, and why?",
        brief: ["Research two of the four fields. For each, describe a typical day, the settings and the people cared for. Then say which field interests you most and why, which route you would take, and how one theme of the NMC Code would show up in your daily work."],
        minWords: 180,
        checks: [
          { label: "Two fields compared", pattern: "(adult|children|learning disab|mental health)", hint: "Describe two fields." },
          { label: "Route", pattern: "(degree|apprentice|associate)", hint: "Choose a route." },
          { label: "NMC Code", pattern: "(code|nmc)", hint: "Link to the NMC Code." },
          { label: "Your reasons", pattern: "(because|why|interest)", hint: "Explain your reasons." },
        ],
        rubric: ["Accurate about the fields and routes", "Realistic understanding of the role", "Personal, reflective reasons"],
      },
    },
    {
      id: "nf-2-communication", week: 2, title: "Person-centred care, communication and reflection", hours: 5,
      outcomes: ["Explain person-centred care and the 6Cs", "Use active listening techniques", "Reflect on an experience with Gibbs’ cycle"],
      lesson: [
        { kind: "text", paragraphs: ["Person-centred care means seeing the person, not the condition: their preferences, culture, family and what matters to them. It’s at the heart of the NMC Code’s first theme, prioritise people."] },
        { kind: "points", heading: "The 6Cs of nursing", points: ["Care", "Compassion", "Competence", "Communication", "Courage: speaking up when something is wrong", "Commitment"] },
        { kind: "points", heading: "Communication that helps", points: [
          "Introduce yourself by name and role.",
          "Use open questions (“How are you feeling about going home?”) to understand, closed questions to check facts.",
          "Active listening: face the person, sit at their level, keep an open posture, and summarise what you heard.",
          "Plain English, no jargon; check understanding by asking them to explain it back.",
          "Make reasonable adjustments: interpreters, easy-read leaflets, hearing aids in, extra time.",
        ] },
        { kind: "table", heading: "Gibbs’ reflective cycle", columns: ["Stage", "Question"], rows: [["1. Description", "What happened?"], ["2. Feelings", "What was I thinking and feeling?"], ["3. Evaluation", "What was good and bad?"], ["4. Analysis", "What sense can I make of it?"], ["5. Conclusion", "What else could I have done?"], ["6. Action plan", "What will I do next time?"]] },
      ],
      practice: [
        { id: "nf2-open", kind: "choice", skill: "Communication", prompt: "Which is an open question?", options: [{ id: "open", label: "“How have you been feeling since the operation?”" }, { id: "pain", label: "“Are you in pain?”", reply: ok("That’s closed: yes or no. Useful for facts, less for understanding.") }, { id: "slept", label: "“Did you sleep?”", reply: ok("Closed again.") }], answer: "open", correct: ok("Open questions invite the person to tell you what matters."), retry: ok("Which can’t be answered with yes or no?") },
        { id: "nf2-gibbs", kind: "rank", skill: "Reflection", prompt: "Order the stages of Gibbs’ reflective cycle.", items: [{ id: "analysis", label: "Analysis" }, { id: "description", label: "Description" }, { id: "action", label: "Action plan" }, { id: "feelings", label: "Feelings" }, { id: "conclusion", label: "Conclusion" }, { id: "evaluation", label: "Evaluation" }], answer: ["description", "feelings", "evaluation", "analysis", "conclusion", "action"], correct: ok("Description, feelings, evaluation, analysis, conclusion, action plan."), retry: ok("Start with what happened, end with what you’ll do next.") },
        { id: "nf2-adjust", kind: "select", skill: "Communication", prompt: "Mr Ahmed speaks little English and seems anxious. Select the right steps.", source: { items: [{ id: "interp", label: "Book a professional interpreter" }, { id: "plain", label: "Use plain words and check understanding" }, { id: "name", label: "Introduce yourself and smile" }, { id: "family", label: "Ask his 10-year-old grandson to interpret medical details" }] }, answer: ["interp", "name", "plain"], correct: ok("Children shouldn’t interpret clinical information: accuracy and privacy matter."), retry: ok("Who should interpret medical information?") },
      ],
      resources: [R({ title: "Person-centred care made simple", provider: "The Health Foundation", url: "https://www.health.org.uk/publications/person-centred-care-made-simple", time: "About 1 hour", cost: "Free", use: "What person-centred care means and why it matters." }), nmcCode("Theme 1, prioritise people: sections 1 to 5.")],
      project: {
        title: "A reflective account",
        brief: ["Think of a time you supported someone (a relative, a friend, a customer, a volunteer role). Write a reflection using all six stages of Gibbs’ cycle. Don’t include anyone’s real name or private details."],
        minWords: 200,
        checks: [
          { label: "Description", pattern: "(happened|description)", hint: "Describe what happened." },
          { label: "Feelings", pattern: "(felt|feel)", hint: "Include your feelings." },
          { label: "Analysis", pattern: "(analys|because|why)", hint: "Analyse it." },
          { label: "Action plan", pattern: "(next time|action plan|in future|will)", hint: "End with an action plan." },
        ],
        rubric: ["All six stages used", "Honest and specific", "Confidentiality respected"],
      },
    },
    {
      id: "nf-3-infection", week: 3, title: "Infection prevention and control", hours: 5,
      outcomes: ["Explain the chain of infection", "Apply the WHO 5 moments for hand hygiene", "Choose between hand rub and soap and water"],
      lesson: [
        { kind: "text", paragraphs: ["Infections caught in healthcare harm patients and cost lives. Good hand hygiene is the single most effective way staff prevent them. In England, the National Infection Prevention and Control Manual (NIPCM) sets the standard precautions every NHS worker follows."] },
        { kind: "points", heading: "The WHO 5 moments for hand hygiene", points: ["Before touching a patient", "Before a clean or aseptic procedure", "After body fluid exposure risk", "After touching a patient", "After touching a patient’s surroundings"] },
        { kind: "points", heading: "Rub or wash?", points: [
          "Alcohol hand rub is quick and effective for most moments, on hands that look clean.",
          "Use soap and water when hands are visibly dirty, and when caring for patients with vomiting or diarrhoea, including suspected C. difficile or norovirus. Alcohol doesn’t reliably kill their spores and particles.",
          "Clean hands after removing gloves: gloves don’t replace hand hygiene.",
          "Bare below the elbows: short sleeves, no wrist watch or jewellery except a plain band.",
        ] },
        { kind: "points", heading: "The chain of infection", points: ["Infectious agent", "Reservoir (where it lives)", "Way out", "Way it travels (hands, air, equipment)", "Way in", "Susceptible person", "Breaking any link stops the spread; hand hygiene breaks the travel link"] },
      ],
      practice: [
        { id: "nf3-moments", kind: "select", skill: "Infection prevention", prompt: "Select the WHO 5 moments for hand hygiene.", source: { items: [{ id: "before", label: "Before touching a patient" }, { id: "aseptic", label: "Before a clean or aseptic procedure" }, { id: "fluid", label: "After body fluid exposure risk" }, { id: "after", label: "After touching a patient" }, { id: "surround", label: "After touching a patient’s surroundings" }, { id: "break", label: "Only at the start of a shift" }] }, answer: ["after", "aseptic", "before", "fluid", "surround"], correct: ok("All five, every time."), retry: ok("Hand hygiene happens many times a shift, not once.") },
        { id: "nf3-cdiff", kind: "choice", skill: "Infection prevention", prompt: "You’ve just helped a patient with diarrhoea and suspected C. difficile. How do you clean your hands?", options: [{ id: "soap", label: "Soap and water" }, { id: "gel", label: "Alcohol hand rub", reply: ok("Alcohol doesn’t reliably kill C. difficile spores.") }, { id: "gloves", label: "No need: I wore gloves", reply: ok("Always clean hands after removing gloves.") }], answer: "soap", correct: ok("Soap and water physically removes spores."), retry: ok("Think about spores.") },
        { id: "nf3-chain", kind: "choice", skill: "Infection prevention", prompt: "Which link in the chain of infection does hand hygiene mainly break?", options: [{ id: "travel", label: "The way it travels" }, { id: "agent", label: "The infectious agent", reply: ok("It removes germs from hands, which stops them travelling to the next person.") }, { id: "person", label: "The susceptible person", reply: ok("Vaccination strengthens that link; hand hygiene works on transmission.") }], answer: "travel", correct: ok("Hands are the main way germs travel between patients."), retry: ok("How do germs get from one patient to another?") },
      ],
      resources: [R({ title: "National infection prevention and control manual (NIPCM) for England", provider: "NHS England", url: "https://www.england.nhs.uk/national-infection-prevention-and-control-manual-nipcm-for-england/", time: "About 1–2 hours for chapter 1", cost: "Free", use: "Chapter 1, standard infection control precautions, especially hand hygiene and PPE." })],
      project: {
        title: "A hand hygiene poster",
        brief: ["Create the text for a poster for a ward or care home explaining the WHO 5 moments, when to use soap and water instead of hand rub, and bare below the elbows. Then write a paragraph explaining how it breaks the chain of infection."],
        minWords: 150,
        checks: [
          { label: "5 moments", pattern: "(5 moments|five moments)", hint: "Include the 5 moments." },
          { label: "Soap and water", pattern: "soap", hint: "Explain when to use soap and water." },
          { label: "Bare below the elbows", pattern: "bare below", hint: "Include bare below the elbows." },
          { label: "Chain of infection", pattern: "chain", hint: "Link it to the chain of infection." },
        ],
        rubric: ["Accurate infection control guidance", "Clear for busy staff", "Explains why, not just what"],
      },
    },
    {
      id: "nf-4-news2", week: 4, title: "Observations and NEWS2", hours: 6,
      outcomes: ["Explain each vital sign", "Calculate a NEWS2 score", "Know the clinical response each score needs"],
      lesson: [
        { kind: "text", paragraphs: ["NEWS2 (National Early Warning Score 2), from the Royal College of Physicians, is used across the NHS to spot patients who are getting worse. Each observation scores 0 to 3, and the total decides how often observations are repeated and who must be told."] },
        { kind: "table", heading: "NEWS2 scoring (SpO2 scale 1)", columns: ["Parameter", "3", "2", "1", "0", "1", "2", "3"], rows: [
          ["Respiration rate (per min)", "≤8", "", "9–11", "12–20", "", "21–24", "≥25"],
          ["SpO2 (%)", "≤91", "92–93", "94–95", "≥96", "", "", ""],
          ["Air or oxygen", "", "Oxygen", "", "Air", "", "", ""],
          ["Systolic BP (mmHg)", "≤90", "91–100", "101–110", "111–219", "", "", "≥220"],
          ["Pulse (per min)", "≤40", "", "41–50", "51–90", "91–110", "111–130", "≥131"],
          ["Consciousness", "", "", "", "Alert", "", "", "New confusion, V, P or U"],
          ["Temperature (°C)", "≤35.0", "", "35.1–36.0", "36.1–38.0", "38.1–39.0", "≥39.1", ""],
        ] },
        { kind: "table", heading: "What the total means", columns: ["Score", "Minimum observations", "Response"], rows: [["0", "12-hourly", "Continue routine monitoring"], ["1–4", "4–6-hourly", "Registered nurse assesses"], ["3 in any one parameter", "Hourly", "Urgent ward-based response"], ["5–6", "Hourly", "Urgent response: registered nurse informs the medical team"], ["7 or more", "Continuous monitoring", "Emergency response: critical care outreach"]] },
        { kind: "example", heading: "Worked example", paragraphs: ["Patient B on air, alert: respiration 24 (2), SpO2 93% (2), systolic BP 98 (2), pulse 118 (2), temperature 38.6 °C (1). Total 9: an emergency response with continuous monitoring. New confusion alone would score 3 and need urgent review even if everything else were normal."] },
      ],
      practice: [
        { id: "nf4-a", kind: "number", skill: "Clinical observations", prompt: "Patient A, on air and alert: respiration 16, SpO2 97%, systolic BP 128, pulse 98, temperature 37.2 °C. What is the NEWS2 score?", answer: 1, tolerance: 0, hint: "Only one parameter is outside the 0 range.", correct: ok("1: pulse 98 scores 1. Observations at least 4–6-hourly."), retry: ok("Score each observation using the table, then add.") },
        { id: "nf4-b", kind: "number", skill: "Clinical observations", prompt: "Recalculate Patient B from the worked example yourself: respiration 24, SpO2 93%, systolic BP 98, pulse 118, temperature 38.6 °C, on air, alert. Total?", answer: 9, tolerance: 0, hint: "2 + 2 + 2 + 2 + 1.", correct: ok("9. That’s an emergency response."), retry: ok("Use the table for each value.") },
        { id: "nf4-response", kind: "choice", skill: "Escalation", prompt: "What response does a NEWS2 score of 9 need?", options: [{ id: "emergency", label: "Emergency response and continuous monitoring" }, { id: "routine", label: "Repeat observations in 4 hours", reply: ok("Far too slow: 7 or more is an emergency.") }, { id: "tomorrow", label: "Mention it at handover", reply: ok("This patient may be seriously unwell now.") }], answer: "emergency", correct: ok("Escalate immediately."), retry: ok("Check the score bands.") },
      ],
      resources: [news2("Complete the full module and its assessment."), R({ title: "Sepsis", provider: "NHS", url: "https://www.nhs.uk/conditions/sepsis/", time: "About 20 minutes", cost: "Free", use: "Signs of sepsis in adults and children; why rising NEWS2 scores matter." })],
      project: {
        title: "Score and explain a patient",
        brief: ["Mrs Clarke, 78, two days after hip surgery, on air and alert: respiration 21, SpO2 95%, systolic BP 105, pulse 104, temperature 38.2 °C. Score each parameter, give the total, state the minimum observation frequency and the response, and explain which signs worry you most and why."],
        minWords: 160,
        checks: [
          { label: "Total score", pattern: "6", hint: "Give the total score." },
          { label: "Observation frequency", pattern: "hour", hint: "State how often observations are needed." },
          { label: "Response", pattern: "(urgent|escalat|inform)", hint: "State the response." },
          { label: "Clinical concern", pattern: "(sepsis|infection|worse|deteriorat)", hint: "Explain what worries you." },
        ],
        rubric: ["Each parameter scored correctly", "Correct response and frequency", "Shows clinical reasoning, not just arithmetic"],
      },
    },
    {
      id: "nf-5-sbar", week: 5, title: "Escalation, SBAR and handover", hours: 5,
      outcomes: ["Structure an escalation with SBAR", "Recognise signs of sepsis", "Speak up with courage"],
      lesson: [
        { kind: "table", heading: "SBAR", columns: ["Part", "What to say"], rows: [["Situation", "Who you are, where you are, the patient, and the problem in one sentence"], ["Background", "Why they’re here, relevant history, recent changes"], ["Assessment", "The observations, NEWS2 score and what you think is happening"], ["Recommendation", "What you need: review within a set time, and what you’ll do meanwhile"]] },
        { kind: "example", heading: "An SBAR call", paragraphs: [
          "S: “This is Sam, staff nurse on Ward 6. I’m calling about Mr Patel in bed 4. His NEWS2 has risen from 2 to 7.”",
          "B: “He’s 67, admitted yesterday with a chest infection, on oral antibiotics.”",
          "A: “Respiration 26, SpO2 92% on air, BP 96 systolic, pulse 124. He’s new to being confused. I’m worried he may have sepsis.”",
          "R: “I need you to review him now. I’ve started hourly observations and will stay with him.”",
        ] },
        { kind: "points", heading: "Sepsis: think about it early", points: ["Sepsis is the body’s life-threatening response to infection", "Warning signs include new confusion or slurred speech, very fast breathing, mottled, blue or very pale skin, a rash that doesn’t fade, and not passing urine", "Treated quickly it’s often survivable; delays cost lives", "Escalate concerns even if you’re unsure. Courage is one of the 6Cs"] },
      ],
      practice: [
        { id: "nf5-order", kind: "rank", skill: "Escalation", prompt: "Order the parts of an SBAR call.", items: [{ id: "a", label: "Assessment" }, { id: "r", label: "Recommendation" }, { id: "s", label: "Situation" }, { id: "b", label: "Background" }], answer: ["s", "b", "a", "r"], correct: ok("Situation, background, assessment, recommendation."), retry: ok("The letters spell it out.") },
        { id: "nf5-rec", kind: "choice", skill: "Escalation", prompt: "Which is the strongest recommendation?", options: [{ id: "clear", label: "“I need you to review him in the next 15 minutes; I’m doing hourly observations meanwhile.”" }, { id: "vague", label: "“Could you have a look at some point?”", reply: ok("Vague requests get deprioritised.") }, { id: "none", label: "“Just letting you know.”", reply: ok("That gives the doctor nothing to act on.") }], answer: "clear", correct: ok("Specific: what, when and what you’re doing."), retry: ok("Which one says exactly what’s needed and when?") },
        { id: "nf5-sepsis", kind: "select", skill: "Clinical observations", prompt: "Select the signs that should make you think about sepsis in an adult with an infection.", source: { items: [{ id: "confusion", label: "New confusion" }, { id: "breathing", label: "Very fast breathing" }, { id: "skin", label: "Mottled or bluish skin" }, { id: "urine", label: "Not passing urine all day" }, { id: "hungry", label: "Feeling hungry" }] }, answer: ["breathing", "confusion", "skin", "urine"], correct: ok("Any of these with an infection needs urgent escalation."), retry: ok("Which signs suggest organs are struggling?") },
      ],
      resources: [R({ title: "Sepsis", provider: "NHS", url: "https://www.nhs.uk/conditions/sepsis/", time: "About 20 minutes", cost: "Free", use: "Symptoms in adults and children, and when to call 999." }), news2("Revisit the escalation sections.")],
      project: {
        title: "Write an SBAR escalation",
        brief: ["Using Mrs Clarke from module 4, imagine her next observations are worse: respiration 25, SpO2 93%, systolic BP 96, pulse 118, temperature 38.9 °C, and she is newly confused. Calculate her new NEWS2 score and write the full SBAR call you would make."],
        minWords: 160,
        checks: [
          { label: "Situation", pattern: "situation", hint: "Label and write the Situation." },
          { label: "Background", pattern: "background", hint: "Write the Background." },
          { label: "Assessment with NEWS2", pattern: "(assessment|news2)", hint: "Give the assessment and score." },
          { label: "Recommendation", pattern: "recommend", hint: "End with a clear recommendation." },
        ],
        rubric: ["New score correct (13)", "Concise and structured", "A clear, time-bound request"],
      },
    },
    {
      id: "nf-6-medicines", week: 6, title: "Medicines safety and drug calculations", hours: 5,
      outcomes: ["Explain the rights of medicine administration", "Do common dose calculations", "Know how to respond to a medicines error"],
      lesson: [
        { kind: "points", heading: "The rights of medicine administration", points: ["Right person: check ID band against the chart", "Right medicine", "Right dose", "Right route (by mouth, injection, inhaled…)", "Right time", "Plus: right to refuse, right documentation, and check allergies every time"] },
        { kind: "code", heading: "The formula", language: "text", lines: [
          "Amount to give = (what you want ÷ what you’ve got) × what it’s in",
          "",
          "Tablets: 500 mg prescribed, 250 mg tablets  →  500 ÷ 250 = 2 tablets",
          "Liquid: 375 mg prescribed, 250 mg in 5 mL  →  (375 ÷ 250) × 5 = 7.5 mL",
        ] },
        { kind: "points", heading: "Units and errors", points: ["1 g = 1,000 mg; 1 mg = 1,000 micrograms. Write “micrograms” in full; abbreviations cause errors", "If an answer seems strange (10 tablets?), stop and recheck", "Never be rushed or interrupted while preparing medicines", "If an error happens: make the patient safe, tell the nurse in charge and doctor, document it and report it. Openness (the duty of candour) protects patients"] },
        { kind: "text", heading: "Your role as a student", paragraphs: ["Students and healthcare assistants work within their organisation’s policies and under supervision. In this pathway you practise the thinking, not the procedure."] },
      ],
      practice: [
        { id: "nf6-tabs", kind: "number", skill: "Drug calculations", prompt: "Prescribed: paracetamol 1 g. Available: 500 mg tablets. How many tablets?", unit: "tablets", answer: 2, tolerance: 0, hint: "Convert 1 g to mg first.", correct: ok("1,000 mg ÷ 500 mg = 2 tablets."), retry: ok("1 g = 1,000 mg.") },
        { id: "nf6-liquid", kind: "number", skill: "Drug calculations", prompt: "Prescribed: 375 mg. Available: a liquid containing 250 mg in 5 mL. How many mL?", unit: "mL", answer: 7.5, tolerance: 0, hint: "(375 ÷ 250) × 5.", correct: ok("7.5 mL."), retry: ok("Want ÷ got × what it’s in.") },
        { id: "nf6-error", kind: "rank", skill: "Patient safety", prompt: "You realise a patient was given a dose at the wrong time. Order the response.", items: [{ id: "report", label: "Document and report it through the incident system" }, { id: "safe", label: "Check the patient is safe" }, { id: "tell", label: "Tell the nurse in charge and the doctor" }], answer: ["safe", "tell", "report"], correct: ok("Patient first, then escalate, then document and report."), retry: ok("Who comes first?") },
      ],
      resources: [R({ title: "Medicines A to Z", provider: "NHS", url: "https://www.nhs.uk/medicines/", time: "About 30 minutes exploring", cost: "Free", use: "Read two common medicines’ pages: what they’re for, side effects, and who can’t take them." }), nmcCode("Section 18: advise on, prescribe, supply, dispense or administer medicines within your competence.")],
      project: {
        title: "A calculations workbook",
        brief: ["Write and solve six dose calculations of your own: two tablets, two liquids and two needing unit conversion (g to mg, or mg to micrograms). Show your working for each, then explain three checks you would do before giving any medicine."],
        minWords: 150,
        checks: [
          { label: "Shows working", pattern: "(÷|divid|×|multipl)", hint: "Show your working." },
          { label: "Unit conversion", pattern: "(microgram|1000|1,000)", hint: "Include unit conversions." },
          { label: "Liquids", pattern: "ml", hint: "Include liquid doses." },
          { label: "Safety checks", pattern: "(allerg|check|identity|id band)", hint: "Explain safety checks." },
        ],
        rubric: ["All answers correct", "Working is clear", "Safety checks are specific"],
      },
    },
    {
      id: "nf-7-safeguarding", week: 7, title: "Safeguarding, consent, confidentiality and capacity", hours: 5,
      outcomes: ["Recognise and report safeguarding concerns", "Explain valid consent and confidentiality", "Apply the five principles of the Mental Capacity Act 2005"],
      lesson: [
        { kind: "points", heading: "Safeguarding", points: ["Everyone has a duty to protect children and adults at risk from abuse and neglect", "Types include physical, emotional, sexual, financial, neglect, and discriminatory abuse", "If someone discloses: listen, stay calm, don’t promise to keep it secret, write down their words, and report to your safeguarding lead the same day", "If someone is in immediate danger, call 999"] },
        { kind: "points", heading: "Consent and confidentiality", points: ["Valid consent is informed, voluntary and given by someone with capacity", "People can withdraw consent at any time", "Share information on a need-to-know basis only; never discuss patients in public places or online", "Confidentiality can be broken to protect someone from serious harm, following policy"] },
        { kind: "table", heading: "The Mental Capacity Act 2005: five principles", columns: ["Principle", "In practice"], rows: [["1. Assume capacity", "Everyone is assumed to have capacity unless shown otherwise"], ["2. Support decisions", "Give all practical help first: easy-read information, the right time of day"], ["3. Unwise decisions", "Making a choice others disagree with doesn’t mean lacking capacity"], ["4. Best interests", "Decisions for someone without capacity must be in their best interests"], ["5. Least restrictive", "Choose the option that restricts their rights and freedom least"]] },
      ],
      practice: [
        { id: "nf7-unwise", kind: "choice", skill: "Mental capacity", prompt: "Mrs Okoro, who has capacity, refuses a blood test the team thinks she needs. What applies?", options: [{ id: "respect", label: "Respect her decision, make sure she understands the risks, and document it" }, { id: "force", label: "Do the test anyway in her best interests", reply: ok("Best interests only applies when someone lacks capacity for that decision.") }, { id: "assume", label: "Assume she lacks capacity because the decision is unwise", reply: ok("Principle 3: an unwise decision isn’t proof of lacking capacity.") }], answer: "respect", correct: ok("Adults with capacity can refuse treatment."), retry: ok("Does she have capacity?") },
        { id: "nf7-principles", kind: "select", skill: "Mental capacity", prompt: "Select the five principles of the Mental Capacity Act.", source: { items: [{ id: "assume", label: "Assume capacity" }, { id: "support", label: "Support people to make their own decisions" }, { id: "unwise", label: "Unwise decisions don’t mean lack of capacity" }, { id: "best", label: "Best interests" }, { id: "least", label: "Least restrictive option" }, { id: "family", label: "Family members decide for older people" }] }, answer: ["assume", "best", "least", "support", "unwise"], correct: ok("Family are consulted, but don’t automatically decide."), retry: ok("Which item isn’t in the Act?") },
        { id: "nf7-disclose", kind: "choice", skill: "Safeguarding", prompt: "A patient tells you a relative takes their pension and won’t let them buy food, then asks you to keep it secret. What do you do?", options: [{ id: "report", label: "Explain kindly that you can’t keep it secret, write down what they said and report it to the safeguarding lead today" }, { id: "secret", label: "Promise to keep it secret to keep their trust", reply: ok("You can’t promise that; it may stop them being protected.") }, { id: "confront", label: "Confront the relative at visiting time", reply: ok("That could put the patient at greater risk.") }], answer: "report", correct: ok("This could be financial abuse and neglect."), retry: ok("What does safeguarding policy say about secrets?") },
      ],
      resources: [R({ title: "Mental Capacity Act 2005", provider: "legislation.gov.uk", url: "https://www.legislation.gov.uk/ukpga/2005/9/contents", time: "About 30 minutes for sections 1–4", cost: "Free", use: "Read section 1 (the principles) and sections 2–4." }), nmcCode("Themes on consent (section 4) and confidentiality (section 5), and raising concerns (section 16).")],
      project: {
        title: "Three scenarios, three decisions",
        brief: ["Write three short scenarios of your own: one safeguarding concern, one consent or refusal, and one capacity question. For each, explain what you’d do, who you’d tell, and which law, principle or section of the NMC Code guides you."],
        minWords: 200,
        checks: [
          { label: "Safeguarding", pattern: "safeguard", hint: "Include a safeguarding scenario." },
          { label: "Consent", pattern: "consent", hint: "Include a consent scenario." },
          { label: "Capacity", pattern: "capacity", hint: "Include a capacity scenario." },
          { label: "Escalation", pattern: "(report|lead|tell|escalat)", hint: "Say who you’d tell." },
        ],
        rubric: ["Actions are lawful and safe", "Principles applied correctly", "Respects dignity and confidentiality"],
      },
    },
    {
      id: "nf-8-capstone", week: 8, title: "Capstone: a ward shift and your personal statement", hours: 5,
      outcomes: ["Bring safe-care skills together in the live ward simulation", "Write a strong, honest nursing personal statement"],
      lesson: [
        { kind: "text", paragraphs: ["This week you put the pathway to work. In the live Nurse simulation (about 24 minutes) you take handover, score observations with NEWS2, escalate with SBAR and prioritise care for several patients. Then you write the personal statement you could use for a nursing application."] },
        { kind: "text", heading: "The UCAS personal statement now", paragraphs: ["Since 2026 entry, the UCAS personal statement is three questions instead of one essay: why you want to study the course, how your qualifications and studies have prepared you, and what you’ve done outside education to prepare. Together the answers share a 4,000-character limit, with at least 350 characters each, and tutors read them as one statement."] },
        { kind: "points", heading: "What admissions tutors look for", points: ["Why nursing, and why this field, backed by real experience", "Understanding of the role’s realities: shifts, emotion, responsibility", "Values: the 6Cs and the NMC Code, shown through examples rather than listed", "Reflection: what you learned from experiences, not just what you did", "Your own voice; never copy or let AI write it for you"] },
        { kind: "points", heading: "Then", points: ["Claim your Career Pathway certificate", "Use your projects (SBAR, NEWS2, reflection) as talking points at interview"] },
      ],
      practice: [
        { id: "nf8-show", kind: "choice", skill: "Applications", prompt: "Which sentence shows a value best?", options: [{ id: "show", label: "“Volunteering at a care home, I learned to slow down and let residents finish their sentences; one man began telling me about his life in Jamaica.”" }, { id: "tell", label: "“I am a very compassionate and caring person.”", reply: ok("Telling isn’t showing. Give evidence.") }, { id: "tv", label: "“I have always loved hospital dramas.”", reply: ok("TV isn’t real experience of the role.") }], answer: "show", correct: ok("Specific, reflective, and it shows compassion without naming it."), retry: ok("Which one gives evidence?") },
        { id: "nf8-prioritise", kind: "rank", skill: "Prioritisation", prompt: "Three patients need you. Who first?", items: [{ id: "tea", label: "Patient asking for a cup of tea" }, { id: "news7", label: "Patient whose NEWS2 just rose to 7" }, { id: "dis", label: "Patient waiting for discharge paperwork" }], answer: ["news7", "dis", "tea"], correct: ok("Deteriorating patient first; then flow; then comfort (asking a colleague to help)."), retry: ok("Who is at most risk?") },
        { id: "nf8-limits", kind: "choice", skill: "Professional standards", prompt: "What does this pathway certificate allow you to do?", options: [{ id: "show", label: "Show your learning in applications and interviews" }, { id: "care", label: "Work as a nurse", reply: ok("Only NMC registration allows that.") }, { id: "meds", label: "Give medicines", reply: ok("No: that requires training and authorisation in your role.") }], answer: "show", correct: ok("It’s insight and commitment, not a clinical qualification."), retry: ok("Re-read the certificate note.") },
      ],
      resources: [R({ title: "Personal statements for university applications", provider: "Prospects", url: "https://www.prospects.ac.uk/applying-for-university/getting-into-university/personal-statements-for-university-applications", time: "About 1 hour", cost: "Free", use: "How to answer the three UCAS questions, and a link to the UCAS personal statement builder." }), openlearnNurse("Revisit “what makes a great nurse” before you write.")],
      project: {
        title: "Capstone: your three personal statement answers",
        brief: [
          "Draft your answers to the three UCAS questions for a nursing degree in your chosen field: (1) why nursing and this field, (2) how your studies have prepared you, including this pathway and the live simulation, (3) what you’ve done outside education, such as volunteering, caring or work, and what it taught you. Use examples, not lists of adjectives, and keep the total under 4,000 characters.",
          "At least 350 words across the three answers. An apprenticeship application asks similar things.",
        ],
        minWords: 350,
        checks: [
          { label: "Chosen field", pattern: "(adult|children|learning disab|mental health)", hint: "Name your field." },
          { label: "Experience", pattern: "(volunteer|experience|work|placement)", hint: "Describe your experience." },
          { label: "Learning", pattern: "(learn|news2|sbar|simulation)", hint: "Show what you learned." },
          { label: "Values", pattern: "(compassion|courage|communicat|care)", hint: "Show your values." },
          { label: "Reflection", pattern: "(reflect|realis|taught me)", hint: "Reflect on your experiences." },
        ],
        rubric: ["Clear motivation for the field", "Evidence and reflection, not claims", "Realistic understanding of nursing", "Written in your own voice"],
      },
    },
  ],
};
