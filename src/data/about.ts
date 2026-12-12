// The top of About, for a reader with a minute. The summary joins sentences from the home page and the
// story below; every date is from the résumé (public/documents/omprakash-sahani-resume.pdf).
export const aboutSummary = "I work on machine learning systems: robot-learning data tools, evaluation and search. I did not start with computers; I came to them through a diploma and then a B.Tech. I like building something, measuring it, finding where it breaks, and making it better.";

export const aboutPath: { when: string; what: string; where: string; focus?: boolean }[] = [
  { when: "First", what: "Nanoscience and Nanotechnology", where: "Shivaji University · not the direction I was curious about" },
  { when: "2017 – 2020", what: "Diploma in Computer Engineering", where: "Dr. D. Y. Patil Polytechnic" },
  { when: "2020 – 2023", what: "B.Tech in Computer Science and Engineering", where: "Sanjay Ghodawat University" },
  { when: "Dec 2021 – Jan 2022", what: "Web Developer and Designer Intern", where: "Wolfox" },
  { when: "Jan – Apr 2023", what: "Software Developer Intern", where: "Malleable Software" },
  { when: "2023 – 2024", what: "Admitted to 11 MSc Data Science programmes (UK and US)", where: "did not enrol" },
  { when: "Jul 2026 – now", what: "LeRobot State Atlas", where: "Independent open-source project · idea suggested by Dream Machines (Zurich)" },
  // The paper: the timeline's one purple dot, like the purple cards on Now and Research.
  { when: "Dec 2026 – now", what: "First research paper", where: "Workspace coverage in open robot-learning datasets", focus: true },
];

export const aboutStories = [
  {
    "id": "introduction",
    "title": "I did not start with computers",
    "paragraphs": [
      {
        "text": "I did not grow up knowing much about computers, software, or technology.",
        "kind": "body"
      }
    ]
  },
  {
    "id": "background",
    "title": "Background",
    "paragraphs": [
      {
        "text": "After school, I first enrolled in Nanoscience and Nanotechnology at Shivaji University. But after some time, I realised it was not the direction I was curious about, so I changed my path and joined a Diploma in Computer Engineering.",
        "kind": "body"
      },
      {
        "text": "When I started, I knew almost nothing about computers. I did not properly know C or C++, or even how programs were written and executed using software. I had to study hard, struggle through many things, make mistakes, and slowly understand them.",
        "kind": "body"
      },
      {
        "text": "Later, I continued with B.Tech in Computer Science and Engineering.",
        "kind": "body"
      },
      {
        "text": "During B.Tech, I was mostly focused on academics and marks. I was learning, but I was not really thinking about building something independently yet.",
        "kind": "body"
      },
      {
        "text": "That curiosity came later.",
        "kind": "body"
      }
    ]
  },
  {
    "id": "underneath",
    "title": "From building models to understanding what is underneath them",
    "paragraphs": [
      {
        "text": "After B.Tech, I was considering graduate study in Data Science, Machine Learning, AI, or Computer Science abroad.",
        "kind": "body"
      },
      {
        "text": "While preparing for that, I realised that academic knowledge alone was not enough. I needed practical experience. I needed to build things.",
        "kind": "body"
      },
      {
        "text": "So I started with applied machine-learning projects—brain-tumor prediction using CNNs, diabetes prediction, and projects related to environment and energy.",
        "kind": "body"
      },
      {
        "text": "At first, I was building them mainly to strengthen my portfolio.",
        "kind": "body"
      },
      {
        "text": "But as I continued learning and building, the question in my mind started changing.",
        "kind": "body"
      },
      {
        "text": "Can I build a model?",
        "kind": "question"
      },
      {
        "text": "became:",
        "kind": "question"
      },
      {
        "text": "What is underneath the model?",
        "kind": "question"
      },
      {
        "text": "How is it trained? How is it evaluated? What happens when it becomes larger? Where does performance go? How do machines communicate with each other? How do we benchmark a system properly? How do we understand why something failed?",
        "kind": "body"
      },
      {
        "text": "That curiosity gradually pulled me toward ML systems, infrastructure, evaluation, benchmarking, distributed systems, performance, and software engineering.",
        "kind": "body"
      },
      {
        "text": "That is how I came to build SearchEval Lab to measure search changes, EvidencePatch to keep generated code tied to its evidence, and LeRobot State Atlas to see where robot demonstrations actually go.",
        "kind": "body"
      },
      {
        "text": "I am also inspired by Andrej Karpathy: his curiosity, the way he builds things from first principles, and the way he explains difficult ideas as if they can be understood simply.",
        "kind": "body"
      },
      {
        "text": "Today that curiosity has become research. I’m writing my first paper, on how much of the workspace robot-learning datasets actually cover, using LeRobot State Atlas as the measuring tool.",
        "kind": "body"
      }
    ]
  },
  {
    "id": "learning",
    "title": "How I learn and build",
    "paragraphs": [
      {
        "text": "I do not think there is one way to learn everything.",
        "kind": "body"
      },
      {
        "text": "Depending on what I am trying to understand, I read documentation, watch lectures, read papers, ask questions, build a smaller version myself, experiment, and inspect how existing implementations work.",
        "kind": "body"
      },
      {
        "text": "The part I enjoy most is understanding the problem deeply.",
        "kind": "body"
      },
      {
        "text": "Then I like building the first working version, finding what is not working, trying another method, comparing different approaches, debugging, and making the implementation cleaner.",
        "kind": "body"
      },
      {
        "text": "When I get stuck, I usually keep pushing, but not always in the same direction. Sometimes another approach works better. Sometimes I take a break and come back with a clearer mind.",
        "kind": "body"
      },
      {
        "text": "The first thing I want after building something is to understand what I actually built.",
        "kind": "body"
      },
      {
        "text": "I do not want to build something that I cannot explain to myself.",
        "kind": "emphasis"
      },
      {
        "text": "A developer should know what the system is doing, how it works, and how the whole process fits together.",
        "kind": "body"
      }
    ]
  },
  {
    "id": "always",
    "title": "Always learning",
    "paragraphs": [
      {
        "text": "I do not think an engineer ever finishes learning.",
        "kind": "body"
      },
      {
        "text": "There will always be something I do not know and something I can improve.",
        "kind": "body"
      },
      {
        "text": "For me, engineering is a continuous process:",
        "kind": "body"
      },
      {
        "text": "learn → build → test → understand → improve → repeat",
        "kind": "process"
      },
      {
        "text": "I want to keep getting deeper into ML infrastructure, model-training systems, distributed systems, developer tools for ML, research engineering, and software engineering.",
        "kind": "body"
      },
      {
        "text": "But I do not want to build technology only because it is technically interesting.",
        "kind": "body"
      },
      {
        "text": "I want the things I build to be useful to someone.",
        "kind": "body"
      },
      {
        "text": "That could mean making useful technology accessible to more people, helping developers or researchers work more effectively, making a complex system easier to use, applying technology in healthcare or education, or solving a real everyday problem.",
        "kind": "body"
      },
      {
        "text": "For me, simply knowing that someone genuinely benefited from something I built would mean a lot.",
        "kind": "body"
      }
    ]
  },
  {
    "id": "beyond",
    "title": "Beyond engineering",
    "paragraphs": [
      {
        "text": "I am naturally quiet and introverted, and I like simplicity and being comfortable with myself.",
        "kind": "body"
      },
      {
        "text": "But with the people I am close to—my family and friends—I can be completely different.",
        "kind": "body"
      },
      {
        "text": "I can also be impatient. At the same time, I have learned that some situations need patience, and sometimes stepping away and coming back is better than forcing an answer.",
        "kind": "body"
      },
      {
        "text": "I am ambitious, but I would like that ambition to lead toward something useful—to help other people, to be part of someone's happiness, and to keep improving without losing balance.",
        "kind": "body"
      }
    ]
  }
] as const;
