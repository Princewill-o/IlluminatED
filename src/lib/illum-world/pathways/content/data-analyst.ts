import type { Task } from "../../live/types";
import type { Pathway, Resource } from "../types";

const checked = "2026-12-05";
const ok = (text: string) => ({ by: "coach", text });
const R = (r: Omit<Resource, "checked">): Resource => ({ ...r, checked });

const openlearnData = (use: string) => R({ title: "Learn to code for data analysis", provider: "The Open University (OpenLearn)", url: "https://www.open.edu/openlearn/digital-computing/learn-code-data-analysis", time: "About 24 hours over 8 weeks (around 3 hours a week)", cost: "Free, with a badge and statement of participation", use });

export const dataAnalystPathway: Pathway = {
  id: "data-analyst",
  role: "data-analyst",
  version: 1,
  title: "Data Analyst",
  level: "Beginner · no experience needed",
  summary: "Learn to turn questions into decisions with data: spreadsheets, cleaning, statistics, SQL, charts and clear recommendations, ending with a real analysis project of your own.",
  forWho: "Year 10 and up, college and university students, and career changers. You need a computer and a free spreadsheet tool (Google Sheets or Excel).",
  weeks: 8,
  hoursPerWeek: "about 5 hours a week",
  minDays: 35,
  outcomes: [
    "Agree a clear analysis question that is tied to a decision",
    "Build tidy spreadsheets and use the core formulas analysts rely on",
    "Clean real-world data and keep a cleaning log",
    "Summarise data with the right statistics, rates and percentage changes",
    "Query a database with SQL",
    "Choose honest, accessible charts",
    "Write a recommendation with evidence and caveats",
    "Handle personal data lawfully and spot bias",
  ],
  certificateNote: "The IllumWorld Career Pathway certificate records about 43 hours of guided study over at least 5 weeks, 8 assessed modules with projects, and the live Data Analyst simulation. It shows real practice, but it is not a regulated qualification. Certificates from external courses are separate and issued by their providers.",
  nextSteps: [
    "Data analyst Level 4 apprenticeship (England): paid, around 2 years, with an employer",
    "Finish the full OpenLearn “Learn to code for data analysis” course and Kaggle’s Python and pandas courses",
    "CS50’s Introduction to Databases with SQL (Harvard, free)",
    "Microsoft Power BI Data Analyst certification (PL-300) once you have practised with real dashboards",
    "A levels or degrees in maths, statistics, computing, economics or geography all build analysis skills",
  ],
  modules: [
    {
      id: "da-1-question",
      week: 1,
      title: "What analysts do and asking the right question",
      hours: 5,
      outcomes: ["Describe the stages of an analysis", "Tell metrics from dimensions", "Turn a vague request into a question tied to a decision"],
      lesson: [
        { kind: "text", paragraphs: [
          "Data analysts help people make better decisions. A manager, a teacher or a council team has a decision to make; the analyst finds and checks the data, works out what it says, and explains it clearly enough to act on.",
          "Surprisingly little of the job is complicated maths. Most of the time goes on agreeing the question, finding the right data, cleaning it, and explaining the answer. If the question is wrong, every chart that follows is wasted.",
        ] },
        { kind: "points", heading: "The six stages of an analysis", points: [
          "Ask: agree the decision, the question and how you will measure it.",
          "Prepare: find the data and check where it came from and what it covers.",
          "Process: clean it and write down every change you make.",
          "Analyse: calculate, compare and test your ideas against the data.",
          "Share: show the answer with a clear chart and a recommendation.",
          "Act: the decision is made, and you measure whether it worked.",
        ] },
        { kind: "text", heading: "Metrics and dimensions", paragraphs: [
          "A metric is a number you measure: sales, number of complaints, average waiting time, transactions per staff hour. A dimension is a way of slicing that number: by store, by day, by region, by age group.",
          "“Average waiting time (metric) by hospital (dimension) by month (dimension)” is a typical analysis. Naming your metric and dimensions early makes the rest of the work much easier.",
        ] },
        { kind: "example", heading: "From a vague request to a real question", paragraphs: [
          "Vague: “How are the stores doing?” There’s no decision, no measure and no time period, so there’s no way to know when you’ve answered it.",
          "Better: “Which store had the most transactions per staff hour on weekends in November, so we can decide where extra weekend staff should go?” It names the decision, the metric, the dimension and the time period.",
        ] },
        { kind: "points", heading: "A good analysis question is", points: ["Tied to a decision someone will make", "Specific about the measure", "Clear about the time period and who or what is included", "Answerable with data you can get", "Agreed with the person who asked, before you start"] },
      ],
      practice: [
        {
          id: "da1-question", kind: "choice", skill: "Asking the right question",
          prompt: "A head teacher asks: “Is the homework club working?” Which is the best analysis question?",
          options: [
            { id: "a", label: "“What was the average homework completion rate of Year 9 pupils who attended the club at least once a week this term, compared with those who didn’t?”" },
            { id: "b", label: "“How many pupils go to homework club?”", reply: ok("That counts attendance but says nothing about whether it works.") },
            { id: "c", label: "“Is homework club good?”", reply: ok("Still vague: good by what measure, for whom, over what period?") },
          ],
          answer: "a", correct: ok("Yes. It names the measure, the group, the comparison and the time period."), retry: ok("Look for the option with a measure, a group, a comparison and a time period."),
        },
        {
          id: "da1-metrics", kind: "select", skill: "Metrics and dimensions",
          prompt: "Select every metric (the others are dimensions).",
          source: { items: [
            { id: "revenue", label: "Revenue" }, { id: "store", label: "Store name" }, { id: "complaints", label: "Number of complaints" },
            { id: "region", label: "Region" }, { id: "basket", label: "Average basket value" }, { id: "month", label: "Month" },
          ] },
          answer: ["basket", "complaints", "revenue"], correct: ok("Right. Metrics are the numbers; store, region and month are ways to slice them."), retry: ok("Metrics are things you measure as numbers. Dimensions are labels you group by."),
        },
        {
          id: "da1-stages", kind: "rank", skill: "The analysis process",
          prompt: "Put the stages of an analysis in order.",
          items: [{ id: "share", label: "Share" }, { id: "ask", label: "Ask" }, { id: "analyse", label: "Analyse" }, { id: "prepare", label: "Prepare" }, { id: "act", label: "Act" }, { id: "process", label: "Process" }],
          answer: ["ask", "prepare", "process", "analyse", "share", "act"], correct: ok("Ask, prepare, process, analyse, share, act."), retry: ok("Start with the question and end with the decision."),
        },
      ],
      resources: [openlearnData("Week 1: “Having a go at it”. Load a dataset and ask your first questions of it.")],
      project: {
        title: "Write an analysis brief",
        brief: [
          "Your local library is deciding whether to open for longer on Saturdays. Write a one-page analysis brief before any data is touched.",
          "Include: the decision being made and who makes it; your analysis question; the metric and dimensions; the data you would need and where it might come from; the time period; and when the answer is needed.",
        ],
        minWords: 120,
        checks: [
          { label: "States the decision", pattern: "(decision|decide)", hint: "Say what decision the library will make." },
          { label: "States the question", pattern: "question", hint: "Write your analysis question." },
          { label: "Names a metric or measure", pattern: "(metric|measure)", hint: "Say what you will measure." },
          { label: "Lists data needed", pattern: "data", hint: "Say what data you need and where it might come from." },
          { label: "Gives a time period", pattern: "(week|month|year|period|saturday)", hint: "Say which time period the data should cover." },
        ],
        rubric: ["The question is specific and tied to the decision", "The metric would actually answer the question", "Data sources are realistic", "Written clearly for a non-analyst"],
      },
    },
    {
      id: "da-2-spreadsheets",
      week: 2,
      title: "Spreadsheets for analysis",
      hours: 5,
      outcomes: ["Lay data out tidily", "Use SUM, AVERAGE, COUNTIF and SUMIF", "Use absolute references when copying formulas"],
      lesson: [
        { kind: "points", heading: "Tidy data: the layout every tool expects", points: ["One row per observation (one sale, one day, one pupil)", "One column per variable, with a single header row", "One value per cell: no “£5 (evening)” mixing numbers and notes", "No merged cells, blank spacer rows or totals in the middle of the data"] },
        { kind: "table", heading: "Example: cinema ticket sales (cells A1 to C6)", columns: ["Day (A)", "Tickets (B)", "Price £ (C)"], rows: [["Mon", "120", "5"], ["Tue", "80", "5"], ["Wed", "100", "5"], ["Thu", "150", "5"], ["Fri", "250", "8"]] },
        { kind: "points", heading: "The formulas you’ll use every week", points: [
          "=SUM(B2:B6) adds a range: 700 tickets.",
          "=AVERAGE(B2:B6) is the mean: 140 tickets a day.",
          "=COUNTIF(B2:B6,\">100\") counts cells meeting a condition: 3 days.",
          "=SUMIF(C2:C6,8,B2:B6) adds tickets only where the price is £8: 250.",
          "=B2*C2 gives Monday’s revenue. Copy it down to get each day’s revenue.",
          "=ROUND(value,1) rounds to one decimal place for presentation.",
        ] },
        { kind: "text", heading: "Relative and absolute references", paragraphs: [
          "When you copy =B2*C2 down a row, it becomes =B3*C3. That’s a relative reference, and usually what you want.",
          "Sometimes one cell must stay fixed, like a VAT rate in E1. Write $E$1: =B2*$E$1 copies down as =B3*$E$1. The dollar signs lock the row and column.",
        ] },
      ],
      practice: [
        { id: "da2-revenue", kind: "number", skill: "Spreadsheet calculations", prompt: "Using the cinema table, what is the total revenue for the week in pounds?", unit: "£", answer: 4250, tolerance: 0, hint: "Work out tickets × price for each day, then add them: 600 + 400 + 500 + 750 + 2,000.", correct: ok("£4,250. Friday’s higher price makes it nearly half the week’s revenue."), retry: ok("Multiply each day’s tickets by that day’s price, then add.") },
        { id: "da2-countif", kind: "choice", skill: "Spreadsheet calculations", prompt: "Which formula counts the days with more than 100 tickets?", options: [{ id: "a", label: "=COUNTIF(B2:B6,\">100\")" }, { id: "b", label: "=SUM(B2:B6>100)" }, { id: "c", label: "=COUNT(B2:B6)" }], answer: "a", correct: ok("COUNTIF counts the cells that meet a condition."), retry: ok("You need a count with a condition.") },
        { id: "da2-average", kind: "number", skill: "Spreadsheet calculations", prompt: "What is the average number of tickets sold per day?", answer: 140, tolerance: 0, hint: "Add the five days (700) and divide by 5.", correct: ok("140 a day."), retry: ok("Total tickets ÷ number of days.") },
        { id: "da2-absolute", kind: "choice", skill: "Spreadsheet calculations", prompt: "A booking fee is in cell E1. You write =C2+$E$1 and copy it down. What does the $ do?", options: [{ id: "a", label: "Keeps the formula pointing at E1 on every row" }, { id: "b", label: "Formats the answer as money" }, { id: "c", label: "Makes the formula run faster" }], answer: "a", correct: ok("Exactly. An absolute reference stays fixed when copied."), retry: ok("Think about what happens to E1 as the formula moves down rows.") },
      ],
      resources: [
        R({ title: "Excel help and learning: training videos", provider: "Microsoft", url: "https://support.microsoft.com/en-us/excel", time: "Short self-paced videos; about 2 hours for formulas and functions", cost: "Free", use: "Formulas and functions, and sorting and filtering." }),
        R({ title: "Google Sheets help centre", provider: "Google (Docs Editors Help)", url: "https://support.google.com/docs", time: "Self-paced guides; about 1–2 hours", cost: "Free", use: "If you use Google Sheets: the function list and the guides to formulas and filters." }),
      ],
      project: {
        title: "Your own tidy dataset",
        brief: [
          "Record two weeks of something you care about in a tidy spreadsheet: journeys, screen time, training sessions, spending or sleep. Use one row per day and one column per variable.",
          "Use SUM, AVERAGE, COUNTIF and SUMIF at least once each. Explain what each formula calculates and write down one finding it shows you.",
          "Share a view-only link to your spreadsheet if you can.",
        ],
        minWords: 100,
        checks: [
          { label: "Uses SUM", pattern: "sum", hint: "Explain a SUM formula." },
          { label: "Uses AVERAGE", pattern: "average", hint: "Explain an AVERAGE formula." },
          { label: "Uses COUNTIF", pattern: "countif", hint: "Explain a COUNTIF formula." },
          { label: "Uses SUMIF", pattern: "sumif", hint: "Explain a SUMIF formula." },
          { label: "States a finding", pattern: "(found|finding|shows|noticed|learned|learnt)", hint: "Say what the numbers showed you." },
        ],
        rubric: ["Data is tidy (one row per day, one value per cell)", "Formulas are correct and explained", "The finding follows from the numbers"],
        evidenceLink: "Link to your spreadsheet (view only)",
      },
    },
    {
      id: "da-3-cleaning",
      week: 3,
      title: "Cleaning data and keeping a cleaning log",
      hours: 5,
      outcomes: ["Spot the common data problems", "Choose a fair way to handle missing values", "Write a cleaning log someone else could check"],
      lesson: [
        { kind: "points", heading: "Problems you will meet in almost every dataset", points: [
          "Duplicates: the same record twice, often from an export run twice.",
          "Missing values: blanks, “N/A”, or zeros that really mean unknown.",
          "Inconsistent categories: “Riverside”, “riverside ” and “RIVERSIDE” counted as three stores.",
          "Wrong types: numbers stored as text, dates in mixed formats.",
          "Impossible values: an age of 240 or a date in the future.",
          "Out-of-scope rows: a Friday in a weekend analysis, or last year’s data.",
        ] },
        { kind: "text", heading: "Outliers are not always errors", paragraphs: [
          "A very large or small value might be a mistake, or it might be real and important. A £2,400 order is an error if it should be £24.00. If the receipt confirms it, it’s a real customer and deleting it would hide the truth. Check before you remove anything.",
        ] },
        { kind: "text", heading: "Missing values: honest options", paragraphs: [
          "You can leave the rows out and say so; fill a value only when you genuinely know it (for example, from another system); or keep the rows but exclude them from that one calculation. Never quietly invent numbers, such as filling blanks with the average, without saying so. It makes results look more certain than they are.",
        ] },
        { kind: "table", heading: "A cleaning log", columns: ["Issue", "Rows affected", "Action", "Reason"], rows: [
          ["Duplicate batch RV-0711", "1", "Removed second copy", "Same batch ID and values: exported twice"],
          ["Store name spelt 3 ways", "42", "Standardised to “Riverside”", "So all rows group together"],
          ["Transactions blank", "1", "Excluded from totals", "Unknown value; not invented"],
        ] },
      ],
      practice: [
        { id: "da3-fix", kind: "select", skill: "Data quality", prompt: "Select every issue you must fix before analysing this customer dataset.", source: { items: [
          { id: "dup", label: "Customer C104 appears twice with identical details" },
          { id: "case", label: "Region is written as “north”, “North” and “NORTH”" },
          { id: "age", label: "One customer’s age is recorded as 240" },
          { id: "big", label: "One order is £2,400, ten times the usual, and the receipt confirms it" },
          { id: "postcode", label: "Postcode is blank for three online-only customers who never need delivery" },
        ] }, answer: ["age", "case", "dup"], correct: ok("Right. The big order is real, and the missing postcodes don’t matter for this analysis."), retry: ok("Fix errors, not unusual-but-true values. Ask whether each issue would make a result wrong.") },
        { id: "da3-missing", kind: "choice", skill: "Data quality", prompt: "Two of 60 days have no transaction figures. What is the most honest approach?", options: [{ id: "a", label: "Exclude those two days from the calculation and say so in your report" }, { id: "b", label: "Fill them with the average so the totals look complete", reply: ok("That invents data and hides the gap.") }, { id: "c", label: "Delete the transactions column", reply: ok("That throws away 58 good days.") }], answer: "a", correct: ok("Yes. Be transparent about what’s missing."), retry: ok("Pick the option that doesn’t invent or throw away data.") },
        { id: "da3-rows", kind: "number", skill: "Data quality", prompt: "A dataset has 1,200 rows. You remove 36 duplicates and 14 rows outside the time period. How many rows remain?", answer: 1150, tolerance: 0, hint: "1,200 − 36 − 14.", correct: ok("1,150. Put each of those numbers in your cleaning log."), retry: ok("Subtract both groups of removed rows.") },
      ],
      resources: [
        R({ title: "Data Cleaning (micro-course)", provider: "Kaggle Learn", url: "https://www.kaggle.com/learn/data-cleaning", time: "A few hours", cost: "Free", use: "Handling missing values and inconsistent data entry. Uses Python; skip if you’re not coding yet." }),
        openlearnData("Weeks 3–4: cleaning and combining datasets."),
      ],
      project: {
        title: "Clean a messy dataset and log every change",
        brief: [
          "Download any small open dataset (for example from data.gov.uk or your council’s open data page) or use the one from week 2.",
          "Find at least four problems. For each one, record the issue, how many rows it affects, what you did and why, then state how many rows you started and finished with.",
        ],
        minWords: 120,
        checks: [
          { label: "Deals with duplicates", pattern: "duplicat", hint: "Check for and log duplicates (even if you found none)." },
          { label: "Deals with missing values", pattern: "(missing|blank|empty)", hint: "Log how you handled missing values." },
          { label: "Counts rows", pattern: "row", hint: "Say how many rows each change affects." },
          { label: "Explains reasons", pattern: "(because|reason|so that)", hint: "Give the reason for each action." },
        ],
        rubric: ["At least four genuine issues", "Actions are proportionate and honest", "Row counts add up", "Someone else could repeat the cleaning"],
        evidenceLink: "Link to the dataset or your cleaned file",
      },
    },
    {
      id: "da-4-statistics",
      week: 4,
      title: "Describing data: averages, spread, rates and percentages",
      hours: 5,
      outcomes: ["Choose between mean and median", "Calculate percentage change correctly", "Use rates to compare fairly"],
      lesson: [
        { kind: "points", heading: "Averages and spread", points: [
          "Mean: add everything up and divide by how many values. Pulled about by extreme values.",
          "Median: the middle value when sorted (or the halfway point between the two middle values). Not affected by extremes.",
          "Mode: the most common value.",
          "Range: largest minus smallest. A quick sense of spread.",
        ] },
        { kind: "example", heading: "Why the median often tells the truth", paragraphs: [
          "Delivery times in days: 3, 4, 4, 5, 6, 40. The mean is 62 ÷ 6 ≈ 10.3 days. Nobody actually waited about 10 days. The median is 4.5 days, which describes a typical customer far better. The 40-day delivery still matters, so report it separately.",
        ] },
        { kind: "text", heading: "Percentages and percentage points", paragraphs: [
          "Percentage change = (new − old) ÷ old × 100. Visitors going from 80 to 100 is (100 − 80) ÷ 80 × 100 = a 25% increase.",
          "When the numbers are already percentages, be careful. An unemployment rate rising from 4% to 5% is a rise of 1 percentage point, which is also a 25% increase in the rate. Say “percentage points” for the first.",
        ] },
        { kind: "text", heading: "Rates make comparisons fair", paragraphs: [
          "Totals favour bigger things. A big store will always have more sales; a big city more crime. Divide by something sensible to compare fairly: transactions per staff hour, incidents per 1,000 people, cost per pupil.",
        ] },
      ],
      practice: [
        { id: "da4-median", kind: "number", skill: "Statistics", prompt: "What is the median of 3, 4, 4, 5, 6, 40?", answer: 4.5, tolerance: 0, hint: "With six values, the median is halfway between the 3rd and 4th: 4 and 5.", correct: ok("4.5."), retry: ok("Sort them and find the middle of the two central values.") },
        { id: "da4-mean", kind: "number", skill: "Statistics", prompt: "What is the mean of the same numbers, to one decimal place?", answer: 10.3, tolerance: 0.05, hint: "They add up to 62. Divide by 6.", correct: ok("10.3, pulled up by the 40."), retry: ok("Add all six values, then divide by six.") },
        { id: "da4-typical", kind: "choice", skill: "Statistics", prompt: "Which number best describes a typical delivery in that data?", options: [{ id: "median", label: "The median, 4.5 days" }, { id: "mean", label: "The mean, 10.3 days", reply: ok("The mean is dragged up by one extreme value.") }, { id: "range", label: "The range, 37 days", reply: ok("The range measures spread, not a typical value.") }], answer: "median", correct: ok("Yes. Report the median, and mention the outlier separately."), retry: ok("Which measure isn’t affected by the 40-day outlier?") },
        { id: "da4-change", kind: "number", skill: "Statistics", prompt: "Visitors rose from 80 to 100. What is the percentage increase?", unit: "%", answer: 25, tolerance: 0, hint: "(100 − 80) ÷ 80 × 100.", correct: ok("25%."), retry: ok("Divide the change by the original value, not the new one.") },
        { id: "da4-points", kind: "choice", skill: "Statistics", prompt: "A rate rises from 4% to 5%. Which statement is correct?", options: [{ id: "a", label: "It rose by 1 percentage point, a 25% increase in the rate" }, { id: "b", label: "It rose by 1%", reply: ok("Ambiguous: it rose by 1 percentage point, which is 25% of the old rate.") }, { id: "c", label: "It rose by 20%", reply: ok("Check the calculation: (5 − 4) ÷ 4.") }], answer: "a", correct: ok("Exactly right, and many news reports get this wrong."), retry: ok("Separate the change in points from the percentage change.") },
      ],
      resources: [R({ title: "Statistics and probability", provider: "Khan Academy", url: "https://www.khanacademy.org/math/statistics-probability", time: "Self-paced; about 3 hours for the “summarising quantitative data” unit", cost: "Free", use: "Summarising quantitative data: mean, median, spread and outliers." })],
      project: {
        title: "Summarise a dataset properly",
        brief: [
          "Ten students’ weekly hours of part-time work: 0, 4, 6, 6, 8, 8, 8, 10, 12, 30.",
          "Calculate the mean, median, mode and range. Explain which number best describes a typical student and why, and give one caution someone should know before using these figures.",
        ],
        minWords: 90,
        checks: [
          { label: "Mean", pattern: "mean", hint: "Give the mean." },
          { label: "Median", pattern: "median", hint: "Give the median." },
          { label: "Correct mean value", pattern: "9\\.2", hint: "Check your mean: the hours add to 92." },
          { label: "Discusses the outlier", pattern: "(outlier|30)", hint: "Mention the student working 30 hours." },
        ],
        rubric: ["All four statistics are correct (mean 9.2, median 8, mode 8, range 30)", "The choice of typical value is justified", "The caution is relevant (e.g. small sample, the outlier)"],
      },
    },
    {
      id: "da-5-sql",
      week: 5,
      title: "Getting answers from databases with SQL",
      hours: 6,
      outcomes: ["Read and write SELECT queries", "Filter, group and sort results", "Know when to use WHERE and HAVING"],
      lesson: [
        { kind: "text", paragraphs: [
          "Most organisations keep their data in databases rather than spreadsheets. SQL (Structured Query Language) is how analysts ask a database questions. The same core commands work in almost every database.",
        ] },
        { kind: "table", heading: "A table called sales", columns: ["store", "day", "transactions"], rows: [["Station", "Sat", "450"], ["Station", "Sun", "420"], ["Riverside", "Sat", "640"], ["Riverside", "Sun", "520"], ["Station", "Fri", "300"]] },
        { kind: "code", heading: "Total weekend transactions per store, busiest first", language: "sql", lines: [
          "SELECT store, SUM(transactions) AS weekend_total",
          "FROM sales",
          "WHERE day IN ('Sat', 'Sun')",
          "GROUP BY store",
          "ORDER BY weekend_total DESC;",
        ] },
        { kind: "points", heading: "What each part does", points: [
          "SELECT: the columns or calculations you want back.",
          "FROM: the table.",
          "WHERE: filters rows before grouping (only weekend days).",
          "GROUP BY: one result row per store.",
          "HAVING: filters groups after calculating, e.g. HAVING SUM(transactions) > 1000.",
          "ORDER BY: sorts the result; DESC means largest first. LIMIT 5 keeps the top five.",
        ] },
        { kind: "text", heading: "Aggregate functions", paragraphs: ["COUNT(*) counts rows, SUM adds, AVG averages, MIN and MAX find extremes. Every column in SELECT that isn’t aggregated must appear in GROUP BY."] },
      ],
      practice: [
        { id: "da5-order", kind: "rank", skill: "SQL", prompt: "Put the clauses in the order you write them.", items: [{ id: "order", label: "ORDER BY" }, { id: "where", label: "WHERE" }, { id: "select", label: "SELECT" }, { id: "having", label: "HAVING" }, { id: "from", label: "FROM" }, { id: "group", label: "GROUP BY" }], answer: ["select", "from", "where", "group", "having", "order"], correct: ok("SELECT, FROM, WHERE, GROUP BY, HAVING, ORDER BY."), retry: ok("Start with what you want and where it comes from; sorting comes last.") },
        { id: "da5-count", kind: "choice", skill: "SQL", prompt: "Which query counts the orders for each customer in a table called orders?", options: [{ id: "a", label: "SELECT customer_id, COUNT(*) FROM orders GROUP BY customer_id;" }, { id: "b", label: "SELECT COUNT(customer_id) FROM orders;", reply: ok("That counts all orders in total, not per customer.") }, { id: "c", label: "SELECT customer_id FROM orders ORDER BY customer_id;", reply: ok("That lists rows but doesn’t count them.") }], answer: "a", correct: ok("GROUP BY gives one row per customer, and COUNT(*) counts their orders."), retry: ok("You need one row per customer and a count.") },
        { id: "da5-sum", kind: "number", skill: "SQL", prompt: "Using the sales table, what does this return? SELECT SUM(transactions) FROM sales WHERE store = 'Station' AND day IN ('Sat','Sun');", answer: 870, tolerance: 0, hint: "Only Station’s Saturday and Sunday rows: 450 + 420.", correct: ok("870. The Friday row is filtered out."), retry: ok("Apply both conditions in WHERE before adding.") },
        { id: "da5-having", kind: "choice", skill: "SQL", prompt: "You want only stores whose total is over 1,000. Where does that condition go?", options: [{ id: "having", label: "HAVING SUM(transactions) > 1000" }, { id: "where", label: "WHERE transactions > 1000", reply: ok("WHERE checks single rows before grouping, and no single row is over 1,000.") }, { id: "order", label: "ORDER BY transactions > 1000", reply: ok("ORDER BY sorts; it doesn’t filter.") }], answer: "having", correct: ok("HAVING filters groups after the totals are calculated."), retry: ok("Is the condition about single rows or about totals?") },
      ],
      resources: [
        R({ title: "Intro to SQL (micro-course)", provider: "Kaggle Learn", url: "https://www.kaggle.com/learn/intro-to-sql", time: "A few hours", cost: "Free", use: "SELECT, FROM, WHERE, GROUP BY, HAVING and ORDER BY on real public datasets." }),
        R({ title: "SQLBolt: interactive SQL lessons", provider: "SQLBolt", url: "https://sqlbolt.com", time: "Self-paced; about 2–3 hours for lessons 1–12", cost: "Free", use: "Lessons 1–12: practise in the browser with instant feedback." }),
        R({ title: "CS50’s Introduction to Databases with SQL", provider: "Harvard University", url: "https://cs50.harvard.edu/sql/", time: "About 7 weeks (Harvard’s listing), self-paced", cost: "Free (paid certificate optional)", use: "Stretch goal after this pathway: a full university-level SQL course." }),
      ],
      project: {
        title: "Write the queries",
        brief: [
          "A transport company has a table journeys(id, route, date, passengers, minutes_late). Write SQL to answer each question, with a sentence explaining each query:",
          "1. Total passengers per route. 2. Routes where the average lateness is over 5 minutes. 3. The five days with the most passengers.",
        ],
        minWords: 50,
        checks: [
          { label: "Uses SELECT", pattern: "select", hint: "Each query starts with SELECT." },
          { label: "Groups by route", pattern: "group by", hint: "Questions 1 and 2 need GROUP BY." },
          { label: "Filters groups with HAVING", pattern: "having", hint: "Question 2 filters on an average, so it needs HAVING." },
          { label: "Sorts", pattern: "order by", hint: "Question 3 needs ORDER BY." },
          { label: "Limits to five", pattern: "limit", hint: "Use LIMIT 5 for the top five." },
        ],
        rubric: ["Queries would run and return the right rows", "AVG used for lateness; SUM for passengers", "Explanations show understanding"],
      },
    },
    {
      id: "da-6-visualisation",
      week: 6,
      title: "Charts that tell the truth",
      hours: 5,
      outcomes: ["Choose the chart for the job", "Spot misleading charts", "Make charts accessible"],
      lesson: [
        { kind: "table", heading: "Pick the chart for the job", columns: ["You want to show", "Use"], rows: [
          ["Compare categories", "Bar chart, sorted"], ["Change over time", "Line chart"], ["Relationship between two numbers", "Scatter plot"], ["How values are spread", "Histogram"], ["Parts of a whole (few parts)", "Stacked bar; pie only with very few slices"],
        ] },
        { kind: "points", heading: "Rules for honest charts", points: [
          "Bar charts start at zero. Starting at 90 makes small differences look huge.",
          "Label axes, with units (£ thousands, minutes).",
          "Make the title the finding (“Station is the most stretched store”), not “Sales data”.",
          "No 3D: it distorts sizes.",
          "Sort bars so the answer is obvious.",
          "Use colour to mean something. Highlight the one bar that matters.",
        ] },
        { kind: "points", heading: "Accessibility", points: ["Don’t rely on colour alone; add labels or patterns", "Use enough contrast", "Add alt text or a sentence that states the key finding", "Keep text readable at small sizes"] },
      ],
      practice: [
        { id: "da6-time", kind: "choice", skill: "Choosing a chart", prompt: "You need to show monthly library visitors over two years.", options: [{ id: "line", label: "Line chart" }, { id: "pie", label: "Pie chart", reply: ok("Pies can’t show change over time.") }, { id: "scatter", label: "Scatter plot", reply: ok("Scatter shows a relationship between two measures, not a trend over time.") }], answer: "line", correct: ok("Line charts show trends over time."), retry: ok("What chart shows change over time?") },
        { id: "da6-relationship", kind: "choice", skill: "Choosing a chart", prompt: "You want to see whether hours revised relates to exam score.", options: [{ id: "scatter", label: "Scatter plot" }, { id: "bar", label: "Bar chart of average score", reply: ok("That hides the individual pattern.") }, { id: "line", label: "Line chart", reply: ok("There’s no time order here.") }], answer: "scatter", correct: ok("One dot per student shows the relationship."), retry: ok("Two numeric measures per person: which chart?") },
        { id: "da6-problems", kind: "select", skill: "Choosing a chart", prompt: "Select every problem with this chart description.", source: { items: [
          { id: "axis", label: "The bar chart’s axis starts at 90, not 0" },
          { id: "title", label: "The title is “Sales data”" },
          { id: "3d", label: "The bars are drawn in 3D" },
          { id: "sorted", label: "Bars are sorted from largest to smallest" },
          { id: "units", label: "The axis is labelled “£ thousands”" },
        ] }, answer: ["3d", "axis", "title"], correct: ok("Fix those three and the chart becomes honest and clear."), retry: ok("Sorting and labelled units are good practice. Find the misleading parts.") },
      ],
      resources: [R({ title: "Data Visualization (micro-course)", provider: "Kaggle Learn", url: "https://www.kaggle.com/learn/data-visualization", time: "A few hours", cost: "Free", use: "Line, bar, scatter and distribution charts. Uses Python; read the lessons even if you don’t code." })],
      project: {
        title: "Design a chart and critique another",
        brief: [
          "Using your week 2 or week 3 data, design one chart. Say the chart type and why, what goes on each axis, how it’s sorted, the title (as a finding), how you use colour, and one accessibility choice.",
          "Then find a misleading chart online or in the news, link to it, and explain what’s wrong and how you would fix it.",
        ],
        minWords: 150,
        checks: [
          { label: "Chart type", pattern: "(bar|line|scatter|histogram)", hint: "Name the chart type." },
          { label: "Axes", pattern: "(axis|axes)", hint: "Describe the axes." },
          { label: "Title", pattern: "title", hint: "Give the title as a finding." },
          { label: "Colour", pattern: "(colour|color)", hint: "Explain your use of colour." },
          { label: "Accessibility", pattern: "(access|contrast|alt text|screen reader)", hint: "Include an accessibility choice." },
        ],
        rubric: ["Chart type fits the purpose", "Title states a finding", "The critique identifies a real problem and a fix"],
        evidenceLink: "Link to your chart, or to the misleading chart you critiqued",
      },
    },
    {
      id: "da-7-communicating",
      week: 7,
      title: "Turning findings into recommendations",
      hours: 5,
      outcomes: ["Lead with the answer", "Back it with two or three pieces of evidence", "State caveats honestly"],
      lesson: [
        { kind: "text", paragraphs: [
          "Busy people read the first two lines. Put the answer there. This is often called the pyramid principle: conclusion first, then the evidence that supports it, then the detail for anyone who wants it.",
        ] },
        { kind: "points", heading: "A structure that works", points: ["Headline: the answer or recommendation in one sentence", "Evidence: two or three numbers, each with a comparison", "Caveats: what the data can’t tell you, and what you removed", "Next step: what to do, and how you’ll check it worked"] },
        { kind: "example", heading: "Numbers people can use", paragraphs: [
          "Weak: “Station had 1,720 transactions.” That isn’t compared with anything.",
          "Strong: “Station handles 17.9 transactions per staff hour, 28% more than Riverside (14.0).” It gives a rate and a comparison, rounded sensibly.",
        ] },
        { kind: "text", heading: "Caveats build trust", paragraphs: ["Saying what your analysis can’t show (a short time period, missing data, correlation rather than cause) makes people trust the rest of it more. Hiding limitations is how analysts lose credibility."] },
      ],
      practice: [
        { id: "da7-headline", kind: "choice", skill: "Communicating", prompt: "Which is the strongest opening line for a report to the head of operations?", options: [{ id: "a", label: "“Recommendation: put the extra weekend staff at Station, where staff are the most stretched.”" }, { id: "b", label: "“This report analyses till data from November.”", reply: ok("That describes the report, not the answer.") }, { id: "c", label: "“There were 7,260 transactions across all stores.”", reply: ok("A number without a point.") }], answer: "a", correct: ok("Answer first."), retry: ok("Which line would let the reader act after reading only that?") },
        { id: "da7-structure", kind: "rank", skill: "Communicating", prompt: "Order the parts of a short recommendation.", items: [{ id: "caveats", label: "Caveats" }, { id: "next", label: "Next step" }, { id: "headline", label: "Headline recommendation" }, { id: "evidence", label: "Evidence" }], answer: ["headline", "evidence", "caveats", "next"], correct: ok("Headline, evidence, caveats, next step."), retry: ok("Lead with the answer; finish with what happens next.") },
        { id: "da7-percent", kind: "number", skill: "Communicating", prompt: "Station handles 17.9 transactions per staff hour and Riverside 14.0. How much higher is Station, to the nearest whole percent?", unit: "%", answer: 28, tolerance: 0.5, hint: "(17.9 − 14.0) ÷ 14.0 × 100.", correct: ok("About 28%."), retry: ok("Use percentage change: difference ÷ the value you compare against.") },
      ],
      resources: [openlearnData("Week 1 part 2 and week 2: “Writing up the analysis” and sharing your project notebook.")],
      project: {
        title: "Write an executive summary",
        brief: [
          "A council introduced a new bus route in June. Average journey time on the corridor was 34 minutes in the three months before and 29 minutes in the three months after. Two weeks of roadworks were excluded. A survey of 410 passengers found 62% satisfied.",
          "Write a 150–250 word executive summary for councillors: headline recommendation, evidence with comparisons, caveats and next step.",
        ],
        minWords: 150,
        checks: [
          { label: "Makes a recommendation", pattern: "recommend", hint: "State your recommendation." },
          { label: "Uses the evidence", pattern: "(15|29|34)", hint: "Include the journey-time figures or the 15% change." },
          { label: "States caveats", pattern: "(caveat|limitation|only|excluded|roadworks)", hint: "Mention the limitations." },
          { label: "Next step", pattern: "(next|monitor|review)", hint: "Say what should happen next." },
        ],
        rubric: ["Answer first", "Correct comparison: 5 minutes is about 15% faster", "Honest caveats: short period, roadworks excluded, survey isn’t a before-and-after measure", "Clear next step"],
      },
    },
    {
      id: "da-8-capstone",
      week: 8,
      title: "Data ethics, the live simulation and your capstone",
      hours: 7,
      outcomes: ["Apply UK GDPR principles to analysis", "Avoid identifying people from small numbers", "Complete a full analysis independently"],
      lesson: [
        { kind: "points", heading: "UK GDPR principles every analyst should know", points: [
          "Lawful, fair and transparent: people should know how their data is used.",
          "Purpose limitation: use data only for the purpose it was collected for.",
          "Data minimisation: use only what you need. Do you really need names?",
          "Accuracy: keep it correct.",
          "Storage limitation: don’t keep it longer than needed.",
          "Security: protect it from loss or misuse.",
          "Accountability: be able to show you followed the rules.",
        ] },
        { kind: "text", heading: "Personal data, pseudonymised and anonymised", paragraphs: [
          "Personal data is anything that identifies a living person, directly or indirectly: a name, an email, a customer ID your organisation can link to a name, a photo.",
          "Pseudonymised data replaces names with codes, but someone holds the key, so it is still personal data. Truly anonymised data cannot be linked back to anyone. Be careful with small groups: “the 2 pupils in Year 7 with a rare condition” can identify people even without names. Suppress or group small numbers.",
        ] },
        { kind: "text", heading: "Bias: who is missing?", paragraphs: ["Data only describes the people it includes. An online survey misses people without internet access; a customer database misses people who stopped coming. Always ask who isn’t in your data before drawing conclusions about everyone."] },
        { kind: "points", heading: "This week’s capstone", points: ["Complete the live Data Analyst simulation (about 31 minutes).", "Do a full analysis of an open dataset that interests you, from question to recommendation.", "Then claim your Career Pathway certificate."] },
      ],
      practice: [
        { id: "da8-personal", kind: "select", skill: "Data ethics", prompt: "Select every item that is personal data.", source: { items: [
          { id: "email", label: "An email address" },
          { id: "customer-id", label: "A customer ID your team can link to a name" },
          { id: "total", label: "The total number of visitors last month" },
          { id: "average", label: "The average age of 5,000 survey respondents" },
          { id: "photo", label: "A photo of a customer" },
        ] }, answer: ["customer-id", "email", "photo"], correct: ok("Right. Totals and averages over large groups don’t identify anyone."), retry: ok("Could the item identify a living person, directly or by linking?") },
        { id: "da8-pseudo", kind: "choice", skill: "Data ethics", prompt: "Names are replaced with codes, and IT keeps the lookup table. Under UK GDPR this data is:", options: [{ id: "personal", label: "Still personal data (pseudonymised)" }, { id: "anon", label: "Anonymous, so the rules don’t apply", reply: ok("The lookup table means people can be re-identified.") }], answer: "personal", correct: ok("Pseudonymisation reduces risk but the data is still personal."), retry: ok("Can anyone link the codes back to people?") },
        { id: "da8-small", kind: "choice", skill: "Data ethics", prompt: "Your table shows that 2 pupils in a small class have a rare medical condition. Before sharing it you should:", options: [{ id: "suppress", label: "Suppress or group the small number so pupils can’t be identified" }, { id: "share", label: "Share it, since there are no names", reply: ok("In a small class, classmates could work out who it is.") }, { id: "round", label: "Round it to 2.0", reply: ok("Rounding doesn’t remove the risk.") }], answer: "suppress", correct: ok("Exactly. Small numbers can identify people."), retry: ok("Think about whether people could be identified without names.") },
      ],
      resources: [
        R({ title: "UK GDPR guidance and resources", provider: "Information Commissioner’s Office (ICO)", url: "https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/", time: "Reference; about 1 hour for the data protection principles", cost: "Free", use: "Read “The principles” and the guidance on anonymisation." }),
        R({ title: "Find open data", provider: "data.gov.uk", url: "https://www.data.gov.uk", time: "Reference", cost: "Free", use: "Choose a dataset for your capstone." }),
      ],
      project: {
        title: "Capstone: a full analysis of your own",
        brief: [
          "Choose an open dataset that interests you (data.gov.uk, the ONS, your council or a sports league’s published stats).",
          "Write a report of at least 300 words: your question and why it matters; the data source; the cleaning you did; your findings with numbers and comparisons; the chart you made; caveats, including who might be missing; and your recommendation.",
          "Link to your spreadsheet, notebook or dashboard.",
        ],
        minWords: 300,
        checks: [
          { label: "States the question", pattern: "question", hint: "Start with your analysis question." },
          { label: "Names the source", pattern: "(source|data\\.gov|ons|dataset)", hint: "Say where the data came from." },
          { label: "Describes cleaning", pattern: "(clean|removed|duplicat|missing)", hint: "Describe your cleaning." },
          { label: "Includes a chart", pattern: "(chart|graph|visual)", hint: "Describe your chart." },
          { label: "States caveats", pattern: "(caveat|limitation|missing)", hint: "State the limitations." },
          { label: "Recommends", pattern: "recommend", hint: "End with a recommendation." },
        ],
        rubric: ["A clear question tied to a decision", "Cleaning is documented", "Findings use rates or comparisons, not just totals", "Chart is honest and accessible", "Caveats are thoughtful", "The recommendation follows from the evidence"],
        evidenceLink: "Link to your spreadsheet, notebook or dashboard",
      },
    },
  ],
};

/** Practice tasks never use the written kind: writing is assessed through the project. */
export type PracticeTask = Exclude<Task, { kind: "written" }>;
