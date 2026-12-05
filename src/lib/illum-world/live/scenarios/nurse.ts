import type { LiveScenario } from "../types";

/**
 * A morning on an adult surgical ward. Uses the Royal College of Physicians'
 * NEWS2 scoring bands (scale 1). Educational and fictional: not clinical guidance.
 */
export const nurse: LiveScenario = {
  role: "career-healthcare-nurse",
  version: 1,
  setting: "Adult surgical ward · simulated hospital. Fictional and educational: not clinical guidance.",
  premise: "You’re a newly qualified nurse starting a day shift with four patients. One of them is becoming unwell.",
  people: [
    { id: "fiona", name: "Fiona Grant", role: "Nurse in charge", colour: "#c2416b" },
    { id: "kwame", name: "Kwame Mensah", role: "Healthcare assistant", colour: "#0f7b5f" },
    { id: "ellis", name: "Dr Ellis Ward", role: "Surgical doctor (registrar)", colour: "#365f8c" },
  ],
  stages: [
    {
      id: "handover",
      title: "Handover and planning",
      clock: "07:45",
      minutes: 5,
      realWorld: "Shift handover takes about 30 minutes. Nurses then plan their patients’ care around what is urgent and what must happen at a set time.",
      messages: [
        { from: "fiona", text: "Here are your four patients from the night team. Who will you see first, second, third and fourth?" },
        { from: "kwame", text: "Just so you know, Mr Hughes in bay 2 seemed a bit muddled when I helped him at 05:00, and his temperature was up overnight." },
      ],
      artefacts: [],
      tasks: [
        {
          id: "nu-rank",
          kind: "rank",
          skill: "Prioritising care",
          prompt: "Put your patients in the order you will see them.",
          items: [
            { id: "hughes", label: "Bay 2 · Mr Daniel Hughes, 68", detail: "Day 2 after a hip replacement. Temperature 38.3°C overnight; seemed confused at 05:00." },
            { id: "khan", label: "Bay 3 · Mr Ali Khan, 57", detail: "Type 1 diabetes. Insulin due at 08:00 with breakfast." },
            { id: "carter", label: "Bay 1 · Ms Ruth Carter, 45", detail: "Stable. IV antibiotics due at 10:00." },
            { id: "price", label: "Bay 4 · Mrs Joan Price, 82", detail: "Stable. Going home; transport booked for 14:00." },
          ],
          answer: ["hughes", "khan", "carter", "price"],
          correct: { by: "fiona", text: "Good plan. Possible deterioration first, then the time-critical insulin, then the 10:00 medicines, then discharge planning." },
          retry: { by: "fiona", text: "Who might be becoming unwell? Then think about what has to happen at a fixed time." },
        },
      ],
    },
    {
      id: "observations",
      title: "Assess and score",
      clock: "08:00",
      minutes: 8,
      realWorld: "A full set of observations takes 5 to 10 minutes. The NEWS2 score is used across NHS hospitals to spot deterioration early and decide how fast to escalate.",
      messages: [{ from: "kwame", text: "I’ve just done Mr Hughes’s observations with you. He doesn’t know where he is, which is new since yesterday." }],
      artefacts: [
        {
          id: "nu-obs",
          kind: "table",
          title: "Mr Hughes · observations 08:00",
          columns: ["Measure", "Reading"],
          rows: [
            { id: "rr", cells: ["Respiration rate", "22 per minute"] },
            { id: "spo2", cells: ["Oxygen saturation (SpO2, scale 1)", "95%"] },
            { id: "air", cells: ["Air or oxygen?", "Room air"] },
            { id: "bp", cells: ["Systolic blood pressure", "118 mmHg"] },
            { id: "hr", cells: ["Pulse", "112 per minute"] },
            { id: "acvpu", cells: ["Consciousness (ACVPU)", "New confusion"] },
            { id: "temp", cells: ["Temperature", "38.4°C"] },
          ],
        },
        {
          id: "nu-news2",
          kind: "table",
          title: "NEWS2 scoring bands (scale 1)",
          columns: ["Measure", "3", "2", "1", "0", "1", "2", "3"],
          rows: [
            { id: "b-rr", cells: ["Respiration rate", "≤8", "", "9–11", "12–20", "", "21–24", "≥25"] },
            { id: "b-spo2", cells: ["SpO2 scale 1 (%)", "≤91", "92–93", "94–95", "≥96", "", "", ""] },
            { id: "b-air", cells: ["Air or oxygen?", "", "Oxygen", "", "Air", "", "", ""] },
            { id: "b-bp", cells: ["Systolic BP", "≤90", "91–100", "101–110", "111–219", "", "", "≥220"] },
            { id: "b-hr", cells: ["Pulse", "≤40", "", "41–50", "51–90", "91–110", "111–130", "≥131"] },
            { id: "b-acvpu", cells: ["Consciousness", "", "", "", "Alert", "", "", "New confusion, V, P or U"] },
            { id: "b-temp", cells: ["Temperature (°C)", "≤35.0", "", "35.1–36.0", "36.1–38.0", "38.1–39.0", "≥39.1", ""] },
          ],
          note: "Adapted from the Royal College of Physicians’ National Early Warning Score (NEWS) 2. Total 1–4: low; 5–6 or a 3 in any single measure: urgent response; 7 or more: emergency response.",
        },
      ],
      tasks: [
        {
          id: "nu-score",
          kind: "number",
          skill: "Clinical observation",
          prompt: "What is Mr Hughes’s NEWS2 score?",
          answer: 9,
          tolerance: 0,
          hint: "Score each reading using the bands, then add them up: respiration, SpO2, air, blood pressure, pulse, consciousness and temperature.",
          correct: { by: "fiona", text: "9: respiration 2, SpO2 1, air 0, BP 0, pulse 2, new confusion 3, temperature 1. That needs an emergency response." },
          retry: { by: "fiona", text: "Go line by line. New confusion scores 3 on its own." },
        },
        {
          id: "nu-escalate",
          kind: "choice",
          skill: "Escalation",
          prompt: "What do you do now?",
          options: [
            { id: "emergency", label: "Stay with him, ask Fiona to call the doctor and the critical care outreach team urgently, and monitor him continuously." },
            { id: "recheck", label: "Recheck his observations in an hour and see if they improve.", reply: { by: "fiona", text: "A score of 7 or more needs an emergency response now. Waiting an hour could be dangerous." } },
            { id: "paracetamol", label: "Give paracetamol for the temperature and recheck in four hours.", reply: { by: "fiona", text: "That treats one number and hides the bigger picture. New confusion plus a high score means escalate now." } },
          ],
          answer: "emergency",
          correct: { by: "fiona", text: "Right call. Outreach and Dr Ward are on their way. Call Dr Ward now and hand over using SBAR." },
          retry: { by: "fiona", text: "Check the response for his score on the chart." },
        },
      ],
    },
    {
      id: "sbar",
      title: "Hand over to the doctor",
      clock: "08:10",
      minutes: 6,
      realWorld: "SBAR (Situation, Background, Assessment, Recommendation) is the standard way to hand over an unwell patient by phone. A good call takes about two minutes.",
      messages: [{ from: "ellis", text: "Dr Ward here, I’ve got two minutes before I come up. What’s going on with bay 2?" }],
      artefacts: [],
      tasks: [
        {
          id: "nu-sbar",
          kind: "written",
          skill: "Professional communication",
          prompt: "Write your SBAR handover to Dr Ward.",
          minWords: 45,
          checks: [
            { label: "Situation: the score", pattern: "(news|score)", hint: "Open with his NEWS2 score and why you’re calling." },
            { label: "The new confusion", pattern: "confus", hint: "Say that his confusion is new." },
            { label: "Key observations", pattern: "(pulse|heart rate|112|resp|22|temperature|38)", hint: "Give the observations that are abnormal." },
            { label: "Background: his surgery", pattern: "(hip|surgery|operation|post-op)", hint: "Remind the doctor he’s day 2 after a hip replacement." },
            { label: "Recommendation: what you need", pattern: "(review|come|attend|see him|assess)", hint: "Ask clearly for what you need, e.g. an urgent review." },
          ],
          model: "Situation: I’m calling about Mr Daniel Hughes in bay 2. His NEWS2 score is 9 and he has new confusion. Background: he’s 68 and day 2 after a hip replacement, with a temperature of 38.3 overnight. Assessment: respiration 22, SpO2 95% on air, pulse 112, BP 118 systolic, temperature 38.4. I’m worried about infection, possibly sepsis. Recommendation: please come and review him now. Outreach has been called and I’m monitoring him continuously.",
          correct: { by: "ellis", text: "Clear, thank you. I’m on my way. Please start the sepsis screen and get blood cultures ready." },
          retry: { by: "ellis", text: "Sorry, I need a bit more before I can decide what to do." },
        },
      ],
    },
    {
      id: "medicines",
      title: "Medicines safety check",
      clock: "08:40",
      minutes: 5,
      realWorld: "Nurses check every medicine against the patient, the prescription and allergies before giving it. It takes seconds and prevents serious harm.",
      messages: [{ from: "ellis", text: "I’ve prescribed IV co-amoxiclav for Mr Hughes. Please give the first dose as soon as possible." }],
      artefacts: [
        {
          id: "nu-chart",
          kind: "document",
          title: "Mr Hughes · medicines chart",
          lines: [
            "Allergies: PENICILLIN (anaphylaxis, 2019)",
            "08:35 Co-amoxiclav 1.2 g IV, three times a day (prescribed by Dr E. Ward)",
            "Regular: Enoxaparin 40 mg subcutaneous, once a day",
            "Regular: Paracetamol 1 g, four times a day as needed",
          ],
        },
      ],
      tasks: [
        {
          id: "nu-allergy",
          kind: "choice",
          skill: "Patient safety",
          prompt: "Co-amoxiclav contains amoxicillin, a penicillin. What do you do?",
          options: [
            { id: "stop", label: "Don’t give it. Tell Dr Ward about the penicillin allergy straight away so a safe alternative can be prescribed quickly, and record what happened." },
            { id: "give", label: "Give it: the doctor prescribed it and antibiotics are urgent.", reply: { by: "fiona", text: "Never give a medicine the patient is allergic to, whoever prescribed it. Anaphylaxis can kill." } },
            { id: "half", label: "Give half the dose to be careful.", reply: { by: "fiona", text: "Any dose can cause anaphylaxis. Half a dose isn’t safer." } },
          ],
          answer: "stop",
          correct: { by: "ellis", text: "Good catch, thank you. I missed the allergy. I’ll prescribe a suitable alternative now so there’s no delay." },
          retry: { by: "fiona", text: "Check his allergy against what’s been prescribed." },
        },
      ],
    },
  ],
  realJob: "Nurses assess patients, plan and give care and medicines, spot deterioration, and coordinate with doctors, therapists and families. In the UK you qualify through a nursing degree (often three years) or a nursing degree apprenticeship, then register with the Nursing and Midwifery Council (NMC).",
  debrief: "You prioritised a deteriorating patient, scored his observations accurately with NEWS2, escalated at the right level, handed over clearly using SBAR, and stopped a medicine that could have caused a serious allergic reaction.",
};
