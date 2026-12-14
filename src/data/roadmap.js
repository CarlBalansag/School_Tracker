export const STATUSES = {
  done: { bg: "#064e3b", border: "#34d399", text: "#d1fae5", badge: "#22c55e", label: "Completed" },
  ip: { bg: "#1e3a5f", border: "#60a5fa", text: "#dbeafe", badge: "#3b82f6", label: "In Progress" },
  signup: { bg: "#3b0764", border: "#c084fc", text: "#f3e8ff", badge: "#a855f7", label: "Sign Up" },
  next: { bg: "#451a03", border: "#fbbf24", text: "#fef3c7", badge: "#f59e0b", label: "Next" },
  retake: { bg: "#4c0519", border: "#f87171", text: "#fee2e2", badge: "#ef4444", label: "Need to Retake" },
  todo: { bg: "#0c1a2e", border: "#38bdf8", text: "#bae6fd", badge: "#0ea5e9", label: "To Take" },
};

export const COURSE_DEFAULTS = {
  CSC15: { label: "CSC 15", name: "Programming Concepts I", units: "3", status: "done", via: "CISP 400 or CISP 401" },
  CSC20: { label: "CSC 20", name: "Programming Concepts II", units: "3", status: "done", via: "CISP 430" },
  CSC28: { label: "CSC 28", name: "Discrete Structures", units: "3", status: "done", via: "CISP 440" },
  CSC35: { label: "CSC 35", name: "Intro Computer Architecture", units: "3", status: "done", via: "CISP 310" },
  CSC60: { label: "CSC 60", name: "Systems Programming (UNIX)", units: "3", status: "ip", via: "Not Articulated" },
  CSC130: { label: "CSC 130", name: "Data Structures & Algorithms", units: "3", status: "todo", via: "Not Articulated at CRC" },
  MATH30: { label: "MATH 30", name: "Calculus I", units: "4", status: "done", via: "Math 400" },
  MATH31: { label: "MATH 31", name: "Calculus II", units: "4", status: "done", via: "Math 401" },
  PHYS11A: { label: "PHYS 11A", name: "General Physics: Mechanics", units: "4", status: "retake", via: "PHYS 411" },
  STAT50: { label: "STAT 50", name: "Probability & Statistics", units: "4", status: "ip", via: "No Comparable Course" },
  MATHELEC: { label: "Math Elec", name: "MATH 35/100/101/102/150", units: "3", status: "todo", via: "MATH 410 for MATH 35" },
  SCIELEC: { label: "Sci Elec", name: "BIO/CHEM/PHYS 11B-C", units: "4", status: "ip", via: "See ASSIST science options" },
  CSC131: { label: "CSC 131", name: "Software Engineering", units: "3", status: "todo" },
  CSC133: { label: "CSC 133", name: "OO Graphics Programming", units: "3", status: "todo" },
  CSC134: { label: "CSC 134", name: "Database Management", units: "3", status: "todo" },
  CSC135: { label: "CSC 135", name: "Computability & Formal Lang", units: "3", status: "todo" },
  CSC137: { label: "CSC 137", name: "Computer Organization", units: "3", status: "todo" },
  CSC138: { label: "CSC 138", name: "Networking Fundamentals", units: "3", status: "todo" },
  CSC139: { label: "CSC 139", name: "Operating System Principles", units: "3", status: "todo" },
  CSC190: { label: "CSC 190", name: "Senior Project I", units: "2", status: "todo" },
  CSC191: { label: "CSC 191", name: "Senior Project II", units: "2", status: "todo" },
  PHIL103: { label: "PHIL 103", name: "Business & Computer Ethics", units: "3", status: "todo" },
  UDGE1: { label: "UD GE #1", name: "Upper-Div GE Area 3", units: "3", status: "todo" },
  UDGE2: { label: "UD GE #2", name: "Upper-Div GE Area 5 or 2", units: "3", status: "todo" },
  CSELECTIVE1: { label: "CS Elective", name: "e.g. CSC 180 Intelligent Systems", units: "3", status: "todo" },
  CSELECTIVE2: { label: "CS Elective", name: "e.g. CSC 177 Data Analytics", units: "3", status: "todo" },
  CSELECTIVE3: { label: "CS Elective", name: "e.g. CSC 174 Advanced DBMS", units: "3", status: "todo" },
  SEMINAR: { label: "Seminar", name: "e.g. CSC 193A Web Programming", units: "2", status: "todo" },
};

export const SEMESTERS = [
  {
    id: "transfer",
    title: "Completed (Transfer from CRC)",
    courses: ["CSC15", "CSC20", "CSC28", "CSC35", "MATH30", "MATH31"],
  },
  {
    id: "current",
    title: "In Progress (Current Semester)",
    courses: ["CSC60", "STAT50", "SCIELEC"],
  },
  {
    id: "f1",
    title: "Fall - Semester 1 at Sac State",
    tag: "10 units",
    note: "Take CSC 130 first because it unlocks most upper-division CS courses",
    courses: ["CSC130", "PHYS11A", "MATHELEC"],
  },
  {
    id: "s1",
    title: "Spring - Semester 2",
    tag: "15 units",
    note: "CSC 130 unlocks the main upper-division sequence",
    courses: ["CSC131", "CSC134", "CSC135", "CSC137", "PHIL103"],
  },
  {
    id: "su",
    title: "Summer",
    tag: "6 units",
    note: "Light load - get GE out of the way before senior year",
    courses: ["UDGE1", "UDGE2"],
  },
  {
    id: "f2",
    title: "Fall - Semester 3 (Senior Year)",
    tag: "17 units",
    note: "CSC 133 and CSC 139 unlock after CSC 131 and CSC 137",
    courses: ["CSC133", "CSC138", "CSC139", "CSELECTIVE1", "CSELECTIVE2", "SEMINAR"],
  },
  {
    id: "s2",
    title: "Spring - Semester 4 (Final)",
    tag: "7 units",
    note: "Senior project sequence starts after enough upper-division CS coursework is complete",
    courses: ["CSC190", "CSC191", "CSELECTIVE3"],
  },
];

export const MPOS = {
  CSC15: [150, 40],
  MATH30: [660, 40],
  CSC20: [50, 136],
  CSC35: [240, 136],
  MATH31: [570, 136],
  PHYS11A: [760, 136],
  CSC28: [100, 232],
  CSC60: [320, 232],
  STAT50: [660, 232],
  CSC130: [210, 338],
  MATHELEC: [530, 338],
  SCIELEC: [720, 338],
  CSC131: [10, 448],
  CSC134: [186, 448],
  CSC135: [362, 448],
  CSC137: [538, 448],
  CSC138: [714, 448],
  CSC133: [70, 554],
  CSC139: [570, 554],
  CSC190: [310, 650],
  CSC191: [310, 740],
};

export const EDGES = [
  ["CSC15", "CSC20"],
  ["CSC15", "CSC35"],
  ["MATH30", "MATH31"],
  ["MATH30", "PHYS11A"],
  ["MATH30", "CSC28"],
  ["MATH30", "STAT50"],
  ["CSC20", "CSC28"],
  ["CSC20", "CSC60"],
  ["CSC35", "CSC60"],
  ["CSC20", "CSC130"],
  ["CSC28", "CSC130"],
  ["CSC130", "CSC131"],
  ["CSC130", "CSC134"],
  ["CSC130", "CSC135"],
  ["CSC130", "CSC137"],
  ["CSC130", "CSC138"],
  ["CSC28", "CSC135"],
  ["CSC35", "CSC135"],
  ["CSC28", "CSC137"],
  ["CSC60", "CSC137"],
  ["CSC60", "CSC138"],
  ["CSC130", "CSC133"],
  ["CSC131", "CSC133"],
  ["CSC60", "CSC139"],
  ["CSC130", "CSC139"],
  ["CSC137", "CSC139"],
  ["CSC131", "CSC190"],
  ["CSC190", "CSC191"],
];

export const ELECTIVES = [
  { id: "E140", label: "CSC 140", name: "Adv Algorithm Design", prereq: "CSC 130" },
  { id: "E142", label: "CSC 142", name: "Adv Computer Org", prereq: "CSC 137" },
  { id: "E146", label: "CSC 146", name: "Blockchain", prereq: "CSC 138" },
  { id: "E148", label: "CSC 148", name: "Modeling & Experiment", prereq: "MATH 31, STAT 50" },
  { id: "E151", label: "CSC 151", name: "Compiler Construction", prereq: "CSC 135" },
  { id: "E152", label: "CSC 152", name: "Cryptography", prereq: "CSC 60, 130, STAT" },
  { id: "E153", label: "CSC 153", name: "Computer Forensics", prereq: "CSC 138" },
  { id: "E159", label: "CSC 159", name: "OS Pragmatics", prereq: "CSC 139" },
  { id: "E163", label: "CSC 163", name: "GPU Parallel Prog", prereq: "CSC 60, 130, 137" },
  { id: "E165", label: "CSC 165", name: "Game Architecture", prereq: "CSC 130, 133" },
  { id: "E170", label: "CSC 170", name: "Software Requirements", prereq: "CSC 131" },
  { id: "E173", label: "CSC 173", name: "Data Visualization", prereq: "CSC 130, 134, STAT" },
  { id: "E174", label: "CSC 174", name: "Advanced DBMS", prereq: "CSC 131, 134" },
  { id: "E177", label: "CSC 177", name: "Data Analytics & Mining", prereq: "CSC 134, STAT" },
  { id: "E179", label: "CSC 179", name: "Software Testing & QA", prereq: "CSC 131" },
  { id: "E180", label: "CSC 180", name: "Intelligent Systems", prereq: "MATH 31, STAT, 130, 135" },
];

export const SEMINARS = [
  { id: "S192", label: "CSC 192", name: "Career Planning" },
  { id: "S193A", label: "CSC 193A", name: "Web Programming" },
  { id: "S194", label: "CSC 194", name: "CS Seminar" },
  { id: "S195", label: "CSC 195", name: "Fieldwork" },
  { id: "S195A", label: "CSC 195A", name: "Professional Practice" },
  { id: "S198", label: "CSC 198", name: "Co-Curricular" },
  { id: "S199", label: "CSC 199", name: "Special Problems" },
  { id: "SE197", label: "ENGR 197", name: "Peer-Assisted Learning" },
];

export const OTHER_REQS = [
  { id: "PHIL103", label: "PHIL 103", name: "Business & Computer Ethics", units: "3", note: "Also counts as UD GE Area 4" },
  { id: "UDGE1", label: "Upper-Div GE", name: "Choose 2 more UD GE courses", units: "6", note: "9 total UD GE (PHIL 103 = 3)" },
];

export const EDITABLE_GROUPS = [
  {
    title: "Required CS, Math, and Science",
    ids: [
      "CSC15",
      "CSC20",
      "CSC28",
      "CSC35",
      "CSC60",
      "CSC130",
      "MATH30",
      "MATH31",
      "PHYS11A",
      "STAT50",
      "MATHELEC",
      "SCIELEC",
      "CSC131",
      "CSC133",
      "CSC134",
      "CSC135",
      "CSC137",
      "CSC138",
      "CSC139",
      "CSC190",
      "CSC191",
    ],
  },
  {
    title: "Roadmap Placeholders",
    ids: ["PHIL103", "UDGE1", "UDGE2", "CSELECTIVE1", "CSELECTIVE2", "CSELECTIVE3", "SEMINAR"],
  },
  {
    title: "CS Elective Options",
    ids: ELECTIVES.map((item) => item.id),
  },
  {
    title: "Seminar / Career Options",
    ids: SEMINARS.map((item) => item.id),
  },
  {
    title: "Other Requirements",
    ids: OTHER_REQS.map((item) => item.id),
  },
];

export const EDITABLE_DEFAULTS = {
  ...COURSE_DEFAULTS,
  ...Object.fromEntries(
    ELECTIVES.map((item) => [
      item.id,
      { label: item.label, name: item.name, units: "3", status: "todo", note: item.prereq ? "Prereqs: " + item.prereq : "" },
    ]),
  ),
  ...Object.fromEntries(
    SEMINARS.map((item) => [
      item.id,
      { label: item.label, name: item.name, units: "2", status: "todo" },
    ]),
  ),
  ...Object.fromEntries(
    OTHER_REQS.filter((item) => !COURSE_DEFAULTS[item.id]).map((item) => [
      item.id,
      { label: item.label, name: item.name, units: item.units, status: "todo", note: item.note },
    ]),
  ),
};
