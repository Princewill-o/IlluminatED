import type { Pathway, Resource } from "../types";

const checked = "2026-12-05";
const ok = (text: string) => ({ by: "coach", text });
const R = (r: Omit<Resource, "checked">): Resource => ({ ...r, checked });

const openlearnCyber = (use: string) => R({ title: "Introduction to cyber security: stay safe online", provider: "The Open University (OpenLearn), with the UK Government’s National Cyber Security Programme", url: "https://www.open.edu/openlearn/digital-computing/introduction-cyber-security-stay-safe-online", time: "About 24 hours over 8 weeks", cost: "Free, with a badge and statement of participation", use });
const cs50Cyber = (use: string) => R({ title: "CS50’s Introduction to Cybersecurity", provider: "Harvard University", url: "https://cs50.harvard.edu/cybersecurity", time: "5 weeks at 2–6 hours a week (Harvard’s listing)", cost: "Free (paid edX certificate optional)", use });

export const cybersecurityPathway: Pathway = {
  id: "cybersecurity-analyst",
  role: "cybersecurity-analyst",
  version: 1,
  title: "Cybersecurity Analyst",
  level: "Beginner · no experience needed",
  summary: "Learn how attacks work and how defenders stop them: risk, accounts, networks, phishing and malware, logs and alerts, incident response and the law, ending with a security plan for a real organisation.",
  forWho: "Year 10 and up, college and university students, and career changers. You only need a computer and curiosity. Everything here is defensive; you never attack anything you don’t own.",
  weeks: 8,
  hoursPerWeek: "about 5 hours a week",
  minDays: 35,
  outcomes: [
    "Explain confidentiality, integrity and availability, and assess risk",
    "Secure accounts with strong passwords, password managers and MFA",
    "Explain how data moves across networks and the web",
    "Recognise phishing and common malware",
    "Read logs and triage alerts",
    "Follow an incident response process",
    "Act legally and ethically under UK law",
    "Recommend controls using the NCSC’s Cyber Essentials",
  ],
  certificateNote: "The IllumWorld Career Pathway certificate records about 42 hours of guided study over at least 5 weeks, 8 assessed modules with projects, and the live Cybersecurity Analyst simulation. It shows real practice, but it is not a regulated qualification or an industry certification.",
  nextSteps: [
    "Cyber security technologist apprenticeship (Level 4, England): paid, with an employer",
    "NCSC CyberFirst courses and bursaries for school and university students",
    "Finish CS50’s Introduction to Cybersecurity and TryHackMe’s Pre Security path, then the SOC Level 1 path",
    "CompTIA Security+ is a widely recognised entry-level certification once you have the basics",
    "Degrees in cyber security or computer science; look for NCSC-certified degrees",
  ],
  modules: [
    {
      id: "cy-1-risk", week: 1, title: "Threats, risk and the CIA triad", hours: 5,
      outcomes: ["Use confidentiality, integrity and availability to describe harm", "Tell threats, vulnerabilities and risks apart", "Score and prioritise risks"],
      lesson: [
        { kind: "points", heading: "The CIA triad: what security protects", points: [
          "Confidentiality: only the right people can see the information (e.g. exam results, medical records).",
          "Integrity: information is accurate and hasn’t been tampered with (e.g. a bank balance, a prescription).",
          "Availability: systems and data are there when needed (e.g. a hospital booking system on a Monday morning).",
        ] },
        { kind: "points", heading: "Key words defenders use precisely", points: [
          "Asset: something valuable, such as data, devices, accounts or reputation.",
          "Threat: something that could cause harm: a criminal group, a careless insider, a flood.",
          "Vulnerability: a weakness the threat could use: an unpatched laptop, a reused password.",
          "Risk: how likely harm is, combined with how bad it would be.",
          "Control: something that reduces risk: updates, MFA, backups, training.",
        ] },
        { kind: "text", heading: "Scoring risk", paragraphs: [
          "A simple risk matrix scores likelihood and impact from 1 (very low) to 5 (very high) and multiplies them. A likely (4) attack with severe impact (5) scores 20 out of 25 and goes to the top of the list. You can’t fix everything at once; risk tells you what to fix first.",
        ] },
        { kind: "example", heading: "A school’s top risk", paragraphs: [
          "Asset: pupil records. Threat: criminals sending phishing emails to staff. Vulnerability: staff accounts without MFA. Impact: confidentiality breach of children’s data (5). Likelihood: phishing is constant (4). Risk = 20. Control: turn on MFA and run phishing awareness training.",
        ] },
      ],
      practice: [
        { id: "cy1-cia", kind: "choice", skill: "Security principles", prompt: "Ransomware encrypts a GP surgery’s booking system so nobody can book appointments. Which part of the CIA triad is mainly affected?", options: [{ id: "a", label: "Availability" }, { id: "c", label: "Confidentiality", reply: ok("Ransomware can also steal data, but here the immediate harm is that the system can’t be used.") }, { id: "i", label: "Integrity", reply: ok("The data isn’t changed in a misleading way; it’s locked away.") }], answer: "a", correct: ok("Availability: the system isn’t there when it’s needed."), retry: ok("What can’t people do?") },
        { id: "cy1-vuln", kind: "select", skill: "Security principles", prompt: "Select every item that is a vulnerability (not a threat or an asset).", source: { items: [
          { id: "reuse", label: "A manager reuses the same password on every site" }, { id: "gang", label: "A ransomware criminal group" }, { id: "patch", label: "A laptop that hasn’t had security updates for a year" },
          { id: "records", label: "The customer database" }, { id: "port", label: "A remote access service exposed to the internet with a default password" },
        ] }, answer: ["patch", "port", "reuse"], correct: ok("Right. The gang is a threat and the database is an asset."), retry: ok("A vulnerability is a weakness, not an attacker and not the thing being protected.") },
        { id: "cy1-score", kind: "number", skill: "Risk assessment", prompt: "On a 5 × 5 matrix, likelihood is 4 and impact is 5. What is the risk score?", answer: 20, tolerance: 0, hint: "Multiply likelihood by impact.", correct: ok("20 out of 25: deal with it first."), retry: ok("Risk = likelihood × impact.") },
      ],
      resources: [openlearnCyber("Weeks 1–2: the threat landscape and protecting your accounts."), R({ title: "Introduction to Cybersecurity", provider: "Cisco Networking Academy", url: "https://www.netacad.com/courses/introduction-to-cybersecurity", time: "15 hours (Cisco’s course page)", cost: "Free", use: "Modules 1–2: the cyber world and attacks, concepts and techniques." })],
      project: {
        title: "Threat model your home or school",
        brief: ["Pick your home network or your school. List at least three assets, three threats and three vulnerabilities. Score the top three risks (likelihood × impact) and suggest a control for each. Don’t include real passwords or anything sensitive."],
        minWords: 150,
        checks: [
          { label: "Names assets", pattern: "asset", hint: "List what you’re protecting." },
          { label: "Names threats", pattern: "threat", hint: "List who or what could cause harm." },
          { label: "Names vulnerabilities", pattern: "vulnerab", hint: "List the weaknesses." },
          { label: "Scores risk", pattern: "(risk|likelihood|impact)", hint: "Score each risk." },
          { label: "Suggests controls", pattern: "(control|mfa|update|backup|training)", hint: "Suggest a control for each risk." },
        ],
        rubric: ["Assets, threats and vulnerabilities are correctly distinguished", "Scores are reasoned", "Controls actually reduce the named risks"],
      },
    },
    {
      id: "cy-2-accounts", week: 2, title: "Securing accounts: passwords, managers and MFA", hours: 5,
      outcomes: ["Explain why long passwords beat complex short ones", "Use a password manager safely", "Choose strong multi-factor authentication"],
      lesson: [
        { kind: "text", paragraphs: ["Most breaches start with an account: a guessed, reused or phished password. Defending accounts is the cheapest, most effective security there is."] },
        { kind: "points", heading: "What actually makes a password strong", points: [
          "Length beats complexity: “three random words” (the NCSC’s advice) is longer and easier to remember than “P@ssw0rd1!”.",
          "Never reuse passwords. When one site is breached, attackers try the same email and password everywhere (credential stuffing).",
          "Use a password manager so every password can be long, random and unique.",
          "Protect your email account above all: it can reset everything else.",
        ] },
        { kind: "points", heading: "Multi-factor authentication (MFA)", points: [
          "Something you know (password), have (phone or security key) or are (fingerprint).",
          "An authenticator app or security key is stronger than SMS codes, which can be intercepted or stolen by SIM swapping.",
          "Even phished passwords are useless to most attackers if MFA is on. Never read an MFA code to someone who calls you.",
        ] },
        { kind: "example", heading: "Why short PINs are weak", paragraphs: ["A 4-digit PIN has 10 × 10 × 10 × 10 = 10,000 possibilities. A computer can try them all in moments, which is why phones lock after a few wrong tries. A 12-character random password has trillions of trillions of possibilities."] },
      ],
      practice: [
        { id: "cy2-pin", kind: "number", skill: "Authentication", prompt: "How many different 4-digit PINs are there (0000 to 9999)?", answer: 10000, tolerance: 0, hint: "10 options for each of 4 digits: 10 × 10 × 10 × 10.", correct: ok("10,000. Tiny for a computer."), retry: ok("Count the combinations: 10 to the power of 4.") },
        { id: "cy2-best", kind: "choice", skill: "Authentication", prompt: "Which approach gives the best protection for a student’s accounts?", options: [{ id: "a", label: "A password manager with unique random passwords, plus authenticator-app MFA on email and important accounts" }, { id: "b", label: "One very complex password used everywhere", reply: ok("One breach exposes every account.") }, { id: "c", label: "Changing passwords every week", reply: ok("Frequent forced changes lead to weaker, predictable passwords. Change them when there’s a reason to.") }], answer: "a", correct: ok("Unique passwords and MFA stop most account attacks."), retry: ok("Think about reuse and what stops a stolen password working.") },
        { id: "cy2-call", kind: "choice", skill: "Social engineering", prompt: "Someone phones claiming to be IT and asks for the code just sent to your phone “to fix your account”. What do you do?", options: [{ id: "a", label: "Refuse, hang up, and report it through your organisation’s official channel" }, { id: "b", label: "Read it out: IT needs it", reply: ok("Real IT teams never need your MFA code. Sharing it hands over your account.") }], answer: "a", correct: ok("That’s an MFA-phishing attempt."), retry: ok("Who should ever know that code?") },
      ],
      resources: [cs50Cyber("Lecture 0, Securing Accounts, and its assignment."), R({ title: "Top tips for staying secure online", provider: "National Cyber Security Centre (NCSC)", url: "https://www.ncsc.gov.uk/collection/top-tips-for-staying-secure-online", time: "About 30 minutes", cost: "Free", use: "Three random words, password managers and two-step verification." })],
      project: {
        title: "A personal account security plan",
        brief: ["Without sharing any real passwords, review your own accounts. Which have MFA? Which share passwords? Write a plan: which accounts you’ll secure first and why, how you’ll use a password manager, which MFA method you’ll use, and how you’ll protect your email account."],
        minWords: 140,
        checks: [
          { label: "Prioritises accounts", pattern: "(email|first|priority)", hint: "Say which accounts come first and why." },
          { label: "Password manager", pattern: "password manager", hint: "Explain how you’ll use a password manager." },
          { label: "MFA", pattern: "(mfa|multi-factor|two-step|2fa|authenticator)", hint: "Choose an MFA method." },
          { label: "Avoids reuse", pattern: "(reuse|unique)", hint: "Explain how you’ll stop reusing passwords." },
        ],
        rubric: ["Prioritises email and high-value accounts", "Chooses strong MFA and explains why", "No real secrets are included"],
      },
    },
    {
      id: "cy-3-networks", week: 3, title: "How networks and the web work", hours: 6,
      outcomes: ["Explain IP addresses, DNS and ports", "Describe what happens when you visit a website", "Explain what HTTPS protects"],
      lesson: [
        { kind: "points", heading: "The building blocks", points: [
          "IP address: a device’s address on a network. Private ranges (10.x.x.x, 172.16–31.x.x, 192.168.x.x) are used inside homes and offices.",
          "DNS: the internet’s phone book, turning names like bbc.co.uk into IP addresses.",
          "Ports: numbered doors on a device for different services: 443 for HTTPS, 80 for HTTP, 22 for SSH, 53 for DNS, 25 for email between servers.",
          "Firewalls: decide which traffic is allowed in and out, by address and port.",
        ] },
        { kind: "points", heading: "Visiting a website, step by step", points: ["Your device asks DNS for the site’s IP address", "It opens a connection to that address on port 443", "A TLS handshake sets up encryption and checks the site’s certificate", "Your browser sends an HTTP request", "The server sends back the page"] },
        { kind: "text", heading: "What HTTPS does and doesn’t do", paragraphs: ["HTTPS encrypts traffic between you and the site and proves you’re talking to the domain in the address bar. It does not prove the site is honest. Phishing sites use HTTPS too. The padlock means “private connection”, not “safe site”."] },
      ],
      practice: [
        { id: "cy3-port", kind: "choice", skill: "Networking", prompt: "Which port does HTTPS normally use?", options: [{ id: "443", label: "443" }, { id: "80", label: "80", reply: ok("80 is plain HTTP.") }, { id: "22", label: "22", reply: ok("22 is SSH, for remote administration.") }], answer: "443", correct: ok("443."), retry: ok("Check the list of common ports.") },
        { id: "cy3-private", kind: "select", skill: "Networking", prompt: "Select every private (internal) IP address.", source: { items: [{ id: "a", label: "192.168.1.20" }, { id: "b", label: "10.4.0.7" }, { id: "c", label: "8.8.8.8" }, { id: "d", label: "172.20.1.5" }, { id: "e", label: "151.101.0.81" }] }, answer: ["a", "b", "d"], correct: ok("Right: 10.x, 172.16–31.x and 192.168.x are private."), retry: ok("Use the three private ranges from the lesson.") },
        { id: "cy3-steps", kind: "rank", skill: "Networking", prompt: "Order what happens when you visit an HTTPS website.", items: [{ id: "http", label: "Browser sends the HTTP request" }, { id: "dns", label: "DNS lookup for the IP address" }, { id: "page", label: "Server sends the page back" }, { id: "tls", label: "TLS handshake and certificate check" }, { id: "tcp", label: "Connection opened to port 443" }], answer: ["dns", "tcp", "tls", "http", "page"], correct: ok("DNS, connect, TLS, request, response."), retry: ok("You need the address before connecting, and encryption before sending anything.") },
      ],
      resources: [R({ title: "Pre Security learning path", provider: "TryHackMe", url: "https://tryhackme.com/path/outline/presecurity", time: "Several hours of short hands-on rooms", cost: "Free rooms with a free account", use: "Network fundamentals and “How the web works”." }), openlearnCyber("Weeks 4–5: networking and how data travels.")],
      project: {
        title: "Explain the web to a younger student",
        brief: ["In your own words, explain to a Year 7 student what happens between typing a website address and the page appearing. Include DNS, IP addresses, port 443, HTTPS and what the padlock does and doesn’t mean."],
        minWords: 160,
        checks: [
          { label: "DNS", pattern: "dns", hint: "Explain DNS." },
          { label: "IP address", pattern: "ip", hint: "Explain IP addresses." },
          { label: "Port 443", pattern: "443", hint: "Mention port 443." },
          { label: "HTTPS and encryption", pattern: "(https|encrypt)", hint: "Explain HTTPS." },
          { label: "Padlock limits", pattern: "(padlock|phishing|doesn)", hint: "Say what the padlock doesn’t prove." },
        ],
        rubric: ["Steps are in the right order", "Accurate but simple language", "The padlock misconception is addressed"],
      },
    },
    {
      id: "cy-4-phishing", week: 4, title: "Phishing and malware", hours: 5,
      outcomes: ["Spot phishing using headers, links and context", "Name the main types of malware", "Know what to do after a click"],
      lesson: [
        { kind: "points", heading: "Phishing tells", points: [
          "Look-alike sender domains (rn for m, 0 for o) and Reply-To addresses on a different domain.",
          "Failed SPF, DKIM or DMARC checks in the headers: the email wasn’t sent by who it claims.",
          "Links whose real destination doesn’t match the text. Hover or long-press to check, and never click to find out.",
          "Pressure: urgency, fear, rewards, or a request to bypass normal processes (“pay this new bank account today”).",
        ] },
        { kind: "table", heading: "Malware families", columns: ["Type", "What it does"], rows: [["Virus", "Attaches to files and spreads when they’re opened"], ["Worm", "Spreads across networks on its own"], ["Trojan", "Pretends to be useful software"], ["Ransomware", "Encrypts files and demands payment"], ["Spyware / infostealer", "Secretly steals passwords and data"]] },
        { kind: "points", heading: "If someone clicks", points: ["Don’t panic and don’t hide it: report immediately", "If they entered a password: change it from a clean device and check MFA", "Security teams check the device and look for the same email elsewhere", "Organisations that thank reporters get more reports, and catch attacks sooner"] },
      ],
      practice: [
        { id: "cy4-indicators", kind: "select", skill: "Phishing awareness", prompt: "Select every phishing indicator.", source: { items: [{ id: "domain", label: "Sender: it-desk@rnicrosoft-support.example" }, { id: "dmarc", label: "Authentication-Results: dmarc=fail" }, { id: "link", label: "Link text says portal.school.uk but points to login-portal-check.example" }, { id: "logo", label: "The email includes the organisation’s logo" }, { id: "urgent", label: "“Your account will be deleted in 1 hour”" }] }, answer: ["dmarc", "domain", "link", "urgent"], correct: ok("Logos are trivially copied, so they prove nothing either way."), retry: ok("Which items would a real sender never produce?") },
        { id: "cy4-ransom", kind: "choice", skill: "Malware", prompt: "Which malware encrypts files and demands payment?", options: [{ id: "r", label: "Ransomware" }, { id: "w", label: "Worm", reply: ok("A worm spreads by itself; ransomware is the payload that encrypts.") }, { id: "s", label: "Spyware", reply: ok("Spyware steals quietly.") }], answer: "r", correct: ok("Ransomware."), retry: ok("Which name includes the demand?") },
        { id: "cy4-click", kind: "rank", skill: "Incident response", prompt: "A colleague clicked a link and typed their password. Order the response.", items: [{ id: "watch", label: "Security checks for the same email elsewhere and monitors the account" }, { id: "report", label: "Report it immediately" }, { id: "reset", label: "Change the password from a clean device and check MFA" }], answer: ["report", "reset", "watch"], correct: ok("Report, reset, then investigate."), retry: ok("Speed matters: tell someone first.") },
      ],
      resources: [cs50Cyber("Lecture 1, Securing Data, and Lecture 2, Securing Systems (phishing and malware)."), openlearnCyber("Weeks 3 and 6: malware and recognising attacks.")],
      project: {
        title: "Analyse a phishing email",
        brief: ["Find a phishing or spam email (remove your own details) or use the one in the live simulation. Write an analysis: the sender and any domain tricks, header checks, where links really go, the pressure tactics, the likely goal of the attacker, and what the recipient should do."],
        minWords: 160,
        checks: [
          { label: "Sender analysis", pattern: "(sender|domain|from)", hint: "Analyse the sender." },
          { label: "Links", pattern: "link", hint: "Explain where the links go." },
          { label: "Pressure tactics", pattern: "(urgen|pressure|threat|reward)", hint: "Name the pressure tactics." },
          { label: "Recommended action", pattern: "(report|delete|block)", hint: "Say what to do." },
        ],
        rubric: ["Evidence-based (headers and links, not just “looks dodgy”)", "Goal of the attack identified", "Safe handling: no clicking"],
      },
    },
    {
      id: "cy-5-logs", week: 5, title: "Logs, alerts and triage", hours: 5,
      outcomes: ["Read authentication and firewall log lines", "Spot brute-force and impossible-travel patterns", "Separate real alerts from false positives"],
      lesson: [
        { kind: "text", paragraphs: ["Logs are the security team’s memory: every sign-in, file access and network connection can be recorded. Analysts in a SOC (security operations centre) spend much of their day reading logs to decide which alerts matter."] },
        { kind: "code", heading: "Authentication log extract", language: "log", lines: [
          "09:01:02 FAIL user=jsmith src=203.0.113.7",
          "09:01:04 FAIL user=jsmith src=203.0.113.7",
          "09:01:05 FAIL user=jsmith src=203.0.113.7",
          "09:01:07 FAIL user=jsmith src=203.0.113.7",
          "09:01:09 OK   user=jsmith src=203.0.113.7",
          "09:14:30 OK   user=apatel src=10.4.0.21",
        ] },
        { kind: "points", heading: "Patterns to recognise", points: [
          "Brute force: many failures in seconds from one source, sometimes followed by a success (very bad).",
          "Password spraying: one or two attempts against many accounts, to avoid lockouts.",
          "Impossible travel: sign-ins from places too far apart for the time between them.",
          "False positive: an alert that looks bad but is explained (a scheduled vulnerability scan, a known VPN).",
        ] },
        { kind: "text", heading: "Triage", paragraphs: ["For each alert ask: is it real, is it linked to anything else, how bad could it be, and who needs to know? Record what you checked, even when it turns out to be nothing. That record saves the next analyst time."] },
      ],
      practice: [
        { id: "cy5-fails", kind: "number", skill: "Log analysis", prompt: "In the log extract, how many failed sign-ins for jsmith came before the success?", answer: 4, tolerance: 0, hint: "Count the FAIL lines for jsmith.", correct: ok("Four failures in seven seconds, then success: likely a successful brute force. Escalate."), retry: ok("Count only the FAIL lines.") },
        { id: "cy5-fp", kind: "choice", skill: "Triage", prompt: "Which alert is most likely a false positive?", options: [{ id: "scan", label: "Many failed logins on a service account during the documented weekly vulnerability-scan window" }, { id: "travel", label: "Finance user signs in from London then from abroad 9 minutes later", reply: ok("That’s impossible travel: investigate.") }, { id: "rule", label: "A new rule forwarding a manager’s email outside the company", reply: ok("Forwarding rules are a classic sign of account takeover.") }], answer: "scan", correct: ok("Explained by a known, scheduled activity. Still record that you checked."), retry: ok("Which one has an innocent, documented explanation?") },
        { id: "cy5-pattern", kind: "choice", skill: "Log analysis", prompt: "One source tries the password “Winter2026!” once against 300 different accounts. This is:", options: [{ id: "spray", label: "Password spraying" }, { id: "brute", label: "Brute force against one account", reply: ok("Brute force hammers one account; this spreads one guess across many.") }, { id: "travel", label: "Impossible travel", reply: ok("That’s about location, not guesses.") }], answer: "spray", correct: ok("Spraying avoids lockouts by trying one guess per account."), retry: ok("One password, many accounts.") },
      ],
      resources: [R({ title: "Pre Security learning path", provider: "TryHackMe", url: "https://tryhackme.com/path/outline/presecurity", time: "Several hours of short hands-on rooms", cost: "Free rooms with a free account", use: "Operating systems basics, then try free SOC introduction rooms." })],
      project: {
        title: "Write triage notes",
        brief: ["For the jsmith log extract and the three alerts in the practice questions, write triage notes for each: what you see, whether it’s real, how serious it is, links to other alerts, and the next action and who to tell."],
        minWords: 160,
        checks: [
          { label: "Brute force identified", pattern: "brute", hint: "Name the jsmith pattern." },
          { label: "False positive explained", pattern: "(false positive|scan)", hint: "Explain the scan alert." },
          { label: "Severity", pattern: "(sever|priority|serious|critical|high)", hint: "Rate each alert." },
          { label: "Next action", pattern: "(escalat|reset|block|investigat)", hint: "Give the next action." },
        ],
        rubric: ["Each alert has a clear verdict", "Severity is justified", "Actions and escalations are proportionate"],
      },
    },
    {
      id: "cy-6-incident", week: 6, title: "Incident response", hours: 5,
      outcomes: ["Follow the incident response lifecycle", "Contain without destroying evidence", "Write a clear incident report"],
      lesson: [
        { kind: "points", heading: "The incident response lifecycle (based on NIST’s model)", points: [
          "Preparation: plans, contacts, backups and logging, ready before anything happens.",
          "Detection and analysis: confirm what’s happening and how far it reaches.",
          "Containment, eradication and recovery: stop the spread, remove the cause, restore safely.",
          "Post-incident activity: learn lessons and improve, without blame.",
        ] },
        { kind: "text", heading: "Containment done right", paragraphs: ["If one laptop shows ransomware, disconnect it from the network straight away to stop it spreading. Don’t wipe it immediately: it holds evidence of how the attack got in. Tell the incident lead and follow the plan; improvising under pressure causes mistakes."] },
        { kind: "points", heading: "A good incident report contains", points: ["A timeline with times", "What was affected and what wasn’t", "Actions taken and by whom", "Who was notified (leaders, data protection officer, the ICO if required)", "Root cause and lessons learned"] },
      ],
      practice: [
        { id: "cy6-order", kind: "rank", skill: "Incident response", prompt: "Order the incident response lifecycle.", items: [{ id: "post", label: "Post-incident activity" }, { id: "contain", label: "Containment, eradication and recovery" }, { id: "prep", label: "Preparation" }, { id: "detect", label: "Detection and analysis" }], answer: ["prep", "detect", "contain", "post"], correct: ok("Prepare, detect, contain, learn."), retry: ok("What has to exist before an incident starts?") },
        { id: "cy6-first", kind: "choice", skill: "Incident response", prompt: "A laptop’s files are suddenly encrypted with a ransom note. What first?", options: [{ id: "isolate", label: "Disconnect it from the network and tell the incident lead" }, { id: "wipe", label: "Wipe and reinstall it immediately", reply: ok("That destroys evidence of how the attackers got in.") }, { id: "pay", label: "Pay the ransom to get the files back", reply: ok("Paying funds criminals, doesn’t guarantee recovery, and isn’t your decision to make.") }], answer: "isolate", correct: ok("Contain first, preserve evidence, follow the plan."), retry: ok("Stop the spread without destroying evidence.") },
        { id: "cy6-report", kind: "select", skill: "Professional writing", prompt: "Select what belongs in an incident report.", source: { items: [{ id: "timeline", label: "Timeline with times" }, { id: "actions", label: "Actions taken and by whom" }, { id: "notified", label: "Who was notified" }, { id: "blame", label: "Which colleague is to blame" }, { id: "lessons", label: "Lessons learned" }] }, answer: ["actions", "lessons", "notified", "timeline"], correct: ok("Blame-free reports get honest information."), retry: ok("Reports should help an organisation improve.") },
      ],
      resources: [R({ title: "Incident management", provider: "National Cyber Security Centre (NCSC)", url: "https://www.ncsc.gov.uk/collection/incident-management", time: "About 1 hour", cost: "Free", use: "How organisations plan for and respond to incidents." }), cs50Cyber("Lecture 3, Securing Software, and the week’s assignment.")],
      project: {
        title: "Write an incident report",
        brief: ["Scenario: at 10:05 on Monday a school office PC shows a ransom note. Staff disconnected it at 10:12, IT confirmed at 10:40 that it entered through a malicious email attachment opened at 09:50, backups restored files by 15:00, and no other device was affected. Write the incident report."],
        minWords: 180,
        checks: [
          { label: "Timeline", pattern: "(09:50|10:05|10:12|timeline)", hint: "Include a timeline with times." },
          { label: "Containment", pattern: "(disconnect|isolat|contain)", hint: "Describe containment." },
          { label: "Recovery", pattern: "(backup|restor|recover)", hint: "Describe recovery." },
          { label: "Root cause", pattern: "(attachment|email|root cause|cause)", hint: "State how it got in." },
          { label: "Lessons", pattern: "(lesson|improve|training|prevent)", hint: "Add lessons learned." },
        ],
        rubric: ["Accurate, factual timeline", "Scope stated (what was and wasn’t affected)", "Constructive, blame-free lessons"],
      },
    },
    {
      id: "cy-7-law", week: 7, title: "The law, ethics and careers in cyber", hours: 5,
      outcomes: ["Explain the Computer Misuse Act 1990", "Know when a breach must be reported to the ICO", "Practise ethical, authorised security work"],
      lesson: [
        { kind: "points", heading: "Computer Misuse Act 1990 (UK)", points: [
          "It’s an offence to access a computer, account or data without authorisation, even “just to look”, even if it was easy.",
          "Accessing without permission in order to commit further crimes, and impairing a computer’s operation (e.g. a DDoS or malware), are more serious offences.",
          "Ethical hackers work only with written permission and an agreed scope. Without it, “testing” is a crime.",
        ] },
        { kind: "text", heading: "Personal data breaches", paragraphs: ["Under UK GDPR, an organisation must report a personal data breach to the Information Commissioner’s Office within 72 hours of becoming aware of it, unless it’s unlikely to risk people’s rights and freedoms. If the risk to people is high, they must be told too. That’s why analysts escalate quickly to the data protection officer."] },
        { kind: "points", heading: "Responsible disclosure", points: ["If you notice a vulnerability, don’t exploit it or access anyone’s data", "Report it privately to the organisation (many publish a security.txt or a vulnerability disclosure policy)", "Give clear, minimal details and time to fix it", "Never publicise it before it’s fixed"] },
        { kind: "points", heading: "Roles in cyber", points: ["SOC analyst: monitors and responds to alerts", "Penetration tester: authorised testing to find weaknesses", "Security engineer: builds secure systems", "Governance, risk and compliance: policies, audits and standards", "Incident responder and digital forensics"] },
      ],
      practice: [
        { id: "cy7-cma", kind: "choice", skill: "Law and ethics", prompt: "A student guesses a teacher’s password and logs in “just to see if it works”, changing nothing. Under the Computer Misuse Act this is:", options: [{ id: "offence", label: "An offence: unauthorised access" }, { id: "fine", label: "Fine because nothing was changed", reply: ok("Unauthorised access is an offence in itself.") }, { id: "ethical", label: "Ethical hacking", reply: ok("Ethical hacking requires written permission.") }], answer: "offence", correct: ok("Unauthorised access is the basic offence."), retry: ok("Was there permission?") },
        { id: "cy7-ico", kind: "number", skill: "Law and ethics", prompt: "Within how many hours of becoming aware must a reportable personal data breach be reported to the ICO?", unit: "hours", answer: 72, tolerance: 0, hint: "It’s three days.", correct: ok("72 hours."), retry: ok("Three days, in hours.") },
        { id: "cy7-ethical", kind: "select", skill: "Law and ethics", prompt: "You notice your school website shows other pupils’ data if you change a number in the address. Select the right actions.", source: { items: [{ id: "stop", label: "Stop: don’t look at more records" }, { id: "report", label: "Report it privately to the school’s IT or data protection lead" }, { id: "detail", label: "Give clear steps so it can be fixed" }, { id: "share", label: "Post screenshots online to warn people" }, { id: "download", label: "Download records as proof" }] }, answer: ["detail", "report", "stop"], correct: ok("Responsible disclosure protects people and protects you."), retry: ok("Never access more data, and never publicise before it’s fixed.") },
      ],
      resources: [R({ title: "Computer Misuse Act 1990", provider: "legislation.gov.uk", url: "https://www.legislation.gov.uk/ukpga/1990/18/contents", time: "About 30 minutes for sections 1–3", cost: "Free", use: "Read sections 1 to 3." }), R({ title: "Report a breach", provider: "Information Commissioner’s Office (ICO)", url: "https://ico.org.uk/for-organisations/report-a-breach/", time: "About 20 minutes", cost: "Free", use: "When and how organisations report personal data breaches." })],
      project: {
        title: "Write a responsible disclosure report",
        brief: ["Using the school-website example, write the email you’d send. Include what you noticed and how, what you did not do, the possible impact, and a request to fix it, without including any pupil data."],
        minWords: 140,
        checks: [
          { label: "Describes the issue", pattern: "(vulnerab|issue|problem)", hint: "Describe the issue." },
          { label: "Says what you didn’t do", pattern: "(did not|didn’t|have not|haven’t)", hint: "Confirm you didn’t access more data." },
          { label: "Impact", pattern: "(impact|risk|data)", hint: "Explain the possible impact." },
          { label: "Request to fix", pattern: "(fix|resolve|patch)", hint: "Ask for a fix." },
        ],
        rubric: ["No personal data included", "Clear, calm and professional", "Shows awareness of the law"],
      },
    },
    {
      id: "cy-8-capstone", week: 8, title: "Cyber Essentials, the live simulation and your capstone", hours: 6,
      outcomes: ["Apply the five Cyber Essentials controls", "Prioritise security improvements for a real organisation", "Complete a SOC shift in the live simulation"],
      lesson: [
        { kind: "text", paragraphs: ["The NCSC’s Cyber Essentials scheme sets five technical controls that protect organisations from the most common attacks. They’re the backbone of most small organisations’ security, and a great framework for your capstone."] },
        { kind: "table", heading: "The five Cyber Essentials controls", columns: ["Control", "In practice"], rows: [
          ["Firewalls", "Every device protected; only needed services exposed"],
          ["Secure configuration", "Remove default passwords, unused accounts and unnecessary software"],
          ["Security update management", "Supported software only; critical and high-risk updates within 14 days"],
          ["User access control", "Least privilege; separate admin accounts; MFA"],
          ["Malware protection", "Anti-malware and controls on what software can run"],
        ] },
        { kind: "points", heading: "This week’s capstone", points: ["Complete the live Cybersecurity Analyst simulation (about 27 minutes)", "Write a security improvement plan for a small organisation", "Then claim your Career Pathway certificate"] },
      ],
      practice: [
        { id: "cy8-controls", kind: "select", skill: "Security controls", prompt: "Select the five Cyber Essentials technical controls.", source: { items: [{ id: "fw", label: "Firewalls" }, { id: "config", label: "Secure configuration" }, { id: "updates", label: "Security update management" }, { id: "access", label: "User access control" }, { id: "malware", label: "Malware protection" }, { id: "cctv", label: "CCTV in the office" }] }, answer: ["access", "config", "fw", "malware", "updates"], correct: ok("All five."), retry: ok("CCTV is physical security, not one of the five.") },
        { id: "cy8-days", kind: "number", skill: "Security controls", prompt: "Within how many days must critical or high-risk security updates be applied under Cyber Essentials?", unit: "days", answer: 14, tolerance: 0, hint: "Two weeks.", correct: ok("14 days."), retry: ok("It’s two weeks.") },
        { id: "cy8-admin", kind: "choice", skill: "Security controls", prompt: "A charity’s staff all use admin accounts for everyday work. The best fix is:", options: [{ id: "least", label: "Give staff standard accounts, and use separate admin accounts only when needed" }, { id: "longer", label: "Make the admin passwords longer", reply: ok("Helpful, but malware running as admin can still do anything.") }, { id: "nothing", label: "Nothing: it’s a small charity", reply: ok("Small organisations are attacked constantly.") }], answer: "least", correct: ok("Least privilege limits the damage from any compromise."), retry: ok("Think user access control.") },
      ],
      resources: [R({ title: "Cyber Essentials overview", provider: "National Cyber Security Centre (NCSC)", url: "https://www.ncsc.gov.uk/cyberessentials/overview", time: "About 1 hour with the requirements document", cost: "Free", use: "The five controls and the requirements document (v3.3)." })],
      project: {
        title: "Capstone: a security plan for a small organisation",
        brief: [
          "Choose a real-world type of small organisation (a local charity, sports club, dental practice or family business). Describe its likely assets and top three risks, assess it against the five Cyber Essentials controls, and recommend prioritised improvements with rough costs, who does what, and how staff will be trained.",
          "At least 300 words.",
        ],
        minWords: 300,
        checks: [
          { label: "Assets and risks", pattern: "risk", hint: "Name the top risks." },
          { label: "Firewalls", pattern: "firewall", hint: "Cover firewalls." },
          { label: "Updates", pattern: "update", hint: "Cover security updates." },
          { label: "Access control", pattern: "(access|mfa|admin)", hint: "Cover user access control." },
          { label: "Malware", pattern: "malware", hint: "Cover malware protection." },
          { label: "Training", pattern: "training", hint: "Include staff training." },
        ],
        rubric: ["Risks are realistic for the organisation", "All five controls are assessed", "Recommendations are prioritised and affordable", "Clear ownership and next steps"],
      },
    },
  ],
};
