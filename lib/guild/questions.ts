export type Answer = string | string[];
export type Answers = Record<string, Answer>;
export type Question = {
  name: string;
  label: string;
  kind?: "textarea" | "multiple" | "radio" | "scale" | "select";
  options?: string[];
  required?: boolean;
  other?: boolean;
  help?: string;
  placeholder?: string;
  limit?: number;
  ends?: [string, string];
};
export type Step = { title: string; intro?: string; questions: Question[] };
const discord: Question = {
  name: "discord",
  label: "Discord username",
  help: "We plan meetups on Discord and announce events on Instagram.",
  limit: 100,
};
const upi: Question = {
  name: "upi",
  label: "UoA UPI",
  placeholder: "bbus864",
  limit: 30,
};
const comments: Question = {
  name: "comments",
  label: "Any other comments or questions?",
  kind: "textarea",
};
const yesNo = ["Yes", "No"];

export const about: Step = {
  title: "About you",
  intro:
    "Everyone is welcome. Graduates and non-UoA members can skip the university details.",
  questions: [
    { name: "first_name", label: "First name", required: true, limit: 80 },
    { name: "last_name", label: "Last name", required: true, limit: 80 },
    discord,
    upi,
    {
      name: "student_id",
      label: "UoA student ID",
      placeholder: "12345678",
      limit: 20,
    },
  ],
};
const study: Step = {
  title: "Your studies",
  intro:
    "If you’re studying, pick the closest match. Select more than one for a conjoint degree. You can skip this step.",
  questions: [
    {
      name: "study",
      label: "What are you studying?",
      kind: "multiple",
      other: true,
      options: [
        "Arts (Philosophy, Media, etc.)",
        "Architecture",
        "Commerce",
        "Design",
        "Drama",
        "Engineering",
        "Education and Social Work",
        "Fine Arts",
        "Science (all except Medical and Health)",
        "Medical and Health Sciences",
        "Music",
        "Law",
        "High School",
      ],
    },
    {
      name: "year_of_study",
      label: "Which year of your current degree are you in?",
      kind: "select",
      options: [
        "1st year",
        "2nd year",
        "3rd year",
        "4th year",
        "5th year or above",
        "Postgraduate",
      ],
      other: true,
    },
  ],
};
const games: Step = {
  title: "Making games",
  intro:
    "It’s fine if you’ve never made a game. These answers help us plan workshops for everyone.",
  questions: [
    {
      name: "interests",
      label: "Which areas of game development interest you?",
      kind: "multiple",
      required: true,
      other: true,
      options: [
        "Administration (including producing and QA)",
        "Artwork (including animation and 3D modelling)",
        "Design and Layout (including UI and HUDs)",
        "Music and Sound Effects",
        "Programming",
        "Writing (including dialogue and world-building)",
        "I'm unsure right now...",
      ],
    },
    {
      name: "experience",
      label: "Have you made games before?",
      kind: "radio",
      options: yesNo,
      required: true,
    },
    {
      name: "experience_detail",
      label: "What was your experience?",
      kind: "textarea",
    },
    {
      name: "engines",
      label: "Which game engines are you familiar with?",
      kind: "multiple",
      required: true,
      other: true,
      options: ["I'm new!", "Unity Engine", "Godot Engine", "Unreal Engine"],
    },
    {
      name: "familiarity",
      label:
        "How well do you know those engines, regardless of coding ability?",
      kind: "scale",
      required: true,
      ends: ["I know nothing", "I know everything"],
    },
  ],
};
const preferences: Step = {
  title: "Your membership",
  intro:
    "Choose how long you’d like to join for. This saves your preference. Council confirms your membership dates separately.",
  questions: [
    {
      name: "duration",
      label: "Membership length",
      kind: "radio",
      options: ["semester", "year"],
      other: true,
      required: true,
      help: "Online payments are coming later. You won’t be charged here.",
    },
    {
      name: "studying_next_year",
      label: "If you’re studying, do you expect to study next year?",
      kind: "select",
      options: ["Yes", "No", "Maybe"],
    },
    comments,
  ],
};
export function profileSteps(returning: boolean) {
  return returning ? [about, preferences] : [about, study, games, preferences];
}

export const executiveSteps: Step[] = [
  {
    title: "Executive application",
    intro:
      "Help run GDG in 2027. Apply after registering as a member. New members pay the usual fee and long-term executives can have it waived by council.",
    questions: [
      { name: "full_name", label: "Full name", required: true },
      upi,
      {
        ...discord,
        required: true,
        help: "Council uses Discord for discussions, resources and online meetings.",
      },
      {
        name: "contact",
        label: "Extra contact methods",
        placeholder: "Mobile, Instagram or email",
        limit: 200,
      },
      {
        name: "last_semesters",
        label: "When do you expect your final semester helping GDG to be?",
        kind: "multiple",
        options: ["S1 2027", "S2 2027", "S1 2028", "S2 2028"],
        other: true,
        required: true,
      },
    ],
  },
  {
    title: "Skills and roles",
    intro:
      "You don’t need prior experience. Tell us when you’re free and what you’d enjoy doing.",
    questions: [
      {
        name: "availability",
        label: "How often can you help with tasks or attend events?",
        kind: "scale",
        ends: ["Never (too busy)", "Always available"],
        required: true,
      },
      {
        name: "mondays",
        label: "Are you free on Monday evenings?",
        help: "This helps with workshops, jams and event setup. There are other ways to help if Mondays don’t work.",
        kind: "radio",
        required: true,
        options: yesNo,
        other: true,
      },
      {
        name: "skills",
        label: "What are you skilled in?",
        help: "Pick as many as you like. Professional experience isn’t required.",
        kind: "multiple",
        other: true,
        options: [
          "Accounting / Commerce",
          "Sales / Marketing",
          "Community Engagement",
          "Event Management",
          "Streaming / Video Editing",
          "Music / SFX",
          "Writing / Narration",
          "2D Art / Animation",
          "3D Art / Animation",
          "Programming",
          "UI / UX Design",
          "VR / AR",
          "Game Design",
          "Web Development",
        ],
      },
      {
        name: "roles",
        label: "Which roles interest you?",
        kind: "multiple",
        other: true,
        required: true,
        help: "Most roles involve regular tasks, but commitments are flexible. Asterisks mark one-off tasks or events. Casual Execs help when free, even once a semester. Specialist Helpers answer questions in workshops or on Discord without leading a tutorial. Ask the President on Discord about any role.",
        options: [
          "President",
          "Vice President",
          "Secretary",
          "Treasurer",
          "GDG Jam Officer",
          "Social Media Manager",
          "Collabs Manager",
          "Photographer/Recorder",
          "Video/Recordings Editor",
          "Art/Music Creator*",
          "Workshop/Tutorial Lead*",
          "Awards Maker*",
          "Merch/Cool Stuff Maker*",
          "Casual Exec",
          "Specialist Helper",
        ],
      },
    ],
  },
  {
    title: "A little more",
    intro:
      "Thanks for making time for GDG. Be kind, include others and bring your interest in making games. Every bit of help counts.",
    questions: [
      {
        name: "motivation",
        label: "What interests you about the guild?",
        kind: "textarea",
      },
      {
        name: "clubs",
        label: "Are you part of any other clubs?",
        help: "Include any leadership or executive positions.",
        kind: "textarea",
      },
      {
        ...comments,
        help: "Ask us about roles or workload, or share anything else about your availability.",
      },
    ],
  },
];

export function displayChoice(question: Question, value: string) {
  if (value === "other") return "Other";
  if (question.name === "duration")
    return value === "semester"
      ? "One semester · NZ$5"
      : "Two semesters · NZ$9";
  return value;
}

export function initialAnswers(
  steps: Step[],
  source: Record<string, unknown>,
): Answers {
  const answers: Answers = {};
  for (const q of steps.flatMap((step) => step.questions)) {
    const raw = source[q.name];
    if (raw === null || raw === undefined) continue;
    if (q.kind === "multiple" && Array.isArray(raw)) {
      const selected = raw.filter((item) => q.options?.includes(item));
      answers[q.name] = selected;
      const other = raw.filter((item) => !q.options?.includes(item)).join(", ");
      if (other) {
        selected.push("other");
        answers[q.name + "_other"] = other;
      }
    } else if (
      q.other &&
      raw &&
      q.options &&
      !q.options.includes(String(raw))
    ) {
      answers[q.name] = "other";
      answers[q.name + "_other"] = String(
        q.name === "duration" ? source.duration_other : raw,
      );
    } else answers[q.name] = String(raw);
  }
  return answers;
}

export function validateStep(step: Step, answers: Answers) {
  for (const q of step.questions) {
    const raw = answers[q.name] ?? (q.kind === "multiple" ? [] : "");
    if (Array.isArray(raw) !== (q.kind === "multiple"))
      return "Please check your answers.";
    const values = Array.isArray(raw) ? raw : raw.trim() ? [raw.trim()] : [];
    if (q.required && !values.length) return "Please answer “" + q.label + "”.";
    if (
      q.options &&
      values.some((v) => !(q.other && v === "other") && !q.options!.includes(v))
    )
      return "Please choose one of the listed options.";
    if (q.kind === "scale" && !/^(?:[0-9]|10)$/.test(String(raw)))
      return "Choose a number from 0 to 10.";
    if (q.name === "student_id" && !/^\d*$/.test(String(raw).trim()))
      return "Use only numbers for your UoA student ID.";
    if (
      q.other &&
      values.includes("other") &&
      !String(answers[q.name + "_other"] ?? "").trim()
    )
      return "Please fill in the Other field.";
    if (
      values.some(
        (v) => v.length > (q.limit ?? (q.kind === "textarea" ? 2000 : 160)),
      )
    )
      return "Please shorten your answer to “" + q.label + "”.";
  }
  return "";
}

export function cleanAnswers(steps: Step[], answers: Answers) {
  const result: Record<string, string | string[] | number | null> = {};
  for (const q of steps.flatMap((step) => step.questions)) {
    const raw = answers[q.name];
    const other = String(answers[q.name + "_other"] ?? "").trim();
    if (q.kind === "multiple")
      result[q.name] = Array.isArray(raw)
        ? [...new Set(raw.map((item) => (item === "other" ? other : item)))]
        : [];
    else if (q.kind === "scale") result[q.name] = Number(raw);
    else if (q.name === "duration") {
      result.duration = String(raw);
      result.duration_other = raw === "other" ? other : "";
    } else if (q.name === "studying_next_year")
      result[q.name] = raw ? String(raw) : null;
    else
      result[q.name] =
        q.other && raw === "other" ? other : String(raw ?? "").trim();
  }
  return result;
}
