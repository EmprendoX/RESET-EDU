import type { Dictionary } from './es';

/** Textos de la academia en inglés. Misma forma que `es.ts`. */
export const en: Dictionary = {
  common: {
    loading: 'Loading…',
    loadingSession: 'Loading your session…',
    retry: 'Try again',
    errorTitle: 'Something went wrong',
    errorDescription:
      "We couldn't load this content. Please try again in a moment.",
    noAccessTitle: "You don't have access",
    noAccessDescription: 'Sign in or request access to continue.',
    home: 'Home',
    courses: 'Courses',
    backHome: 'Back to home',
    free: 'Free',
    premium: 'Premium',
    paid: 'Paid',
    signedOut: 'You have signed out.',
    close: 'Close',
    untitled: 'Untitled',
    lessons: (n: number) => (n === 1 ? '1 lesson' : `${n} lessons`),
    quizzes: (n: number) => (n === 1 ? '1 quiz' : `${n} quizzes`),
  },

  language: {
    switcherLabel: 'Language',
    names: { es: 'Spanish', en: 'English' },
    courseIn: { es: 'Course in Spanish', en: 'Course in English' },
  },

  levels: {
    beginner: 'Beginner',
    intermediate: 'Intermediate',
    advanced: 'Advanced',
  },

  brand: {
    description:
      'Hands-on courses with quizzes, notes and an AI mentor that guides you through every lesson.',
    heroTitle: 'Reset the way you learn.',
    heroSubtitle:
      'Organize your ideas, focus your energy and turn every course into a real action plan.',
    heroBody:
      'Hands-on courses, simple tools and an AI mentor that helps you understand, apply and move forward step by step on your projects.',
  },

  header: {
    myClassroom: 'My classroom',
    admin: 'Admin',
    signOut: 'Sign out',
    signingOut: 'Signing out…',
    signIn: 'Sign in',
    demoEnter: 'Enter (demo)',
  },

  landing: {
    signedInAs: 'Signed in as',
    userFallback: 'user',
    catalog: 'Catalog',
    myClassroom: 'My classroom',
    signOut: 'Sign out',
    seeCourses: 'Browse courses',
    signIn: 'Sign in',
    createAccount: 'Create account',
    featuredTitle: 'Featured courses',
    featuredSubtitle: 'Hand-picked to get you started today.',
    seeAll: 'See all →',
    featuredError: "We couldn't load the featured courses",
    featuredEmptyTitle: 'No featured courses yet',
    featuredEmptyDescription:
      "We'll feature some courses soon. In the meantime, explore the full catalog.",
    goToCatalog: 'Go to catalog',
    viewCourse: 'View course',
    features: [
      {
        title: 'Hands-on courses',
        body: 'Video, PDF, slides and text, organized into chapters so you can learn at your own pace.',
      },
      {
        title: 'AI mentor',
        body: "Ask questions about the lesson you're watching and get answers right away.",
      },
      {
        title: 'Quizzes and progress',
        body: "Check what you've learned with quizzes, take notes and see how much is left to finish.",
      },
    ],
    buildingContent: 'Building content?',
    adminPanel: 'Admin panel',
  },

  catalog: {
    title: 'Course catalog',
    subtitle:
      "Explore what's published. With access you can continue in the classroom; paid courses require an active enrollment.",
    filtersLabel: 'Catalog filters',
    searchPlaceholder: 'Search courses or categories…',
    categoryLabel: 'Category',
    allCategories: 'All categories',
    levelLabel: 'Level',
    allLevels: 'All levels',
    priceLabel: 'Price',
    priceAll: 'Free and premium',
    priceFree: 'Free only',
    pricePremium: 'Premium only',
    sortLabel: 'Sort by',
    sortRecommended: 'Recommended',
    sortNewest: 'Newest',
    sortTitle: 'Title A→Z',
    languageLabel: 'Course language',
    languageOptions: {
      es: 'Courses in Spanish',
      en: 'Courses in English',
      all: 'All languages',
    },
    loadError: "We couldn't load the catalog",
    emptyTitle: 'No published courses',
    emptyDescription: 'Courses will show up here once they are published.',
    noResultsTitle: 'No results with those filters',
    noResultsDescription: 'Try removing a filter or using a different search.',
    noCoursesInLanguage: {
      es: 'No courses in Spanish yet',
      en: 'No courses in English yet',
    },
    noCoursesInLanguageDescription:
      'In the meantime, you can browse courses in other languages.',
    seeAllLanguages: 'See all languages',
  },

  courseCard: {
    noShortDescription: 'No short description.',
    lessonsProgress: (done: number, total: number) =>
      `${done}/${total} lessons`,
    start: 'Start',
    continue: 'Continue',
    lessonsFree: (n: number) =>
      n === 1 ? '1 lesson · Free' : `${n} lessons · Free`,
    startFree: 'Start for free',
    paidHint:
      'Paid course. Check the course page for the syllabus and how to get access.',
    seeDetails: 'See course details',
    yoursEyebrow: 'Your courses',
    yoursTitle: 'Keep learning',
    yoursBody:
      'Go to the classroom, track your progress and use the AI mentor with each lesson.',
    freeEyebrow: 'Free',
    freeTitle: 'Free courses',
    freeBody:
      'Create your free account and start today. Your progress and notes are saved in your classroom.',
    paidEyebrow: 'Premium',
    paidTitle: 'Paid courses',
    paidBody: 'Check the syllabus of each course and how to get access.',
  },

  courseDetail: {
    notSpecified: 'No course specified',
    notFoundTitle: 'Course not found',
    notFoundDescription: "It doesn't exist or isn't published.",
    coverAlt: (title: string) => `Cover of ${title}`,
    signupAndStart: 'Create a free account and start',
    haveAccount: 'I already have an account',
    goToClassroom: 'Go to classroom',
    requiresAccess: 'This course requires access.',
    requestIt: "Request it and we'll set you up.",
    askTeam: 'Ask the academy team for it.',
    alreadyHaveIt: 'If you already have it, sign in with the same account.',
    requestAccess: 'Request access',
    seeFreePreview: 'Watch a free preview lesson',
    signIn: 'Sign in',
    about: 'About this course',
    syllabus: 'Syllabus',
    syllabusSoon: 'The syllabus will be published soon.',
    otherLessons: 'Other lessons',
    freePreview: 'Free preview',
    requiresAccessAria: 'Requires access',
    lessonTypes: {
      pdf: 'PDF',
      video: 'Video',
      pptx: 'Slides',
      text: 'Reading',
      mixed: 'Lesson',
      unsupported: 'Resource',
      quiz: 'Quiz',
    },
  },

  access: {
    requestMessage: (title: string) =>
      `Hi, I'd like access to the course "${title}".`,
    requestSubject: (title: string) => `Course access: ${title}`,
  },

  notFound: {
    title: 'Page not found',
    description: "The page you're looking for doesn't exist or was moved.",
  },

  auth: {
    signInTitle: 'Sign in',
    signUpTitle: 'Create account',
    signInSubtitle: 'Use your email and password.',
    signUpSubtitle: 'Sign up with your email and a password.',
    signInTab: 'Sign in',
    signUpTab: 'Create account',
    email: 'Email',
    password: 'Password',
    signInButton: 'Sign in',
    signUpButton: 'Sign up',
    forgotLink: 'Forgot your password?',
    invalidEmail: 'Enter a valid email address.',
    passwordTooShort: (min: number) =>
      `Your password must be at least ${min} characters long.`,
    signedIn: 'You are signed in.',
    accountExists:
      'An account with that email already exists. Sign in or, if you forgot your password, use "Forgot your password?".',
    accountCreated: "Account created. Let's set up your business.",
    confirmEmail: 'Check your email to confirm your account before signing in.',
    forgotTitle: 'Reset your password',
    forgotSubtitle: "We'll email you a link to reset it.",
    forgotSent:
      "If an account exists with that email, we've sent you instructions to reset your password.",
    sendInstructions: 'Send instructions',
    cancel: 'Cancel',
    backToSignIn: 'Back to sign in',
    resetTitle: 'Reset password',
    resetDemoUnavailable: 'Password recovery is not available in demo mode.',
    verifyingLink: 'Checking your link…',
    newPasswordTitle: 'New password',
    linkInvalidSubtitle: "We couldn't validate your link.",
    choosePassword: 'Choose a new password for your account.',
    linkExpired:
      'The recovery link expired or was already used. Request a new one and open it on the same device.',
    requestNewLink: 'Request a new link',
    passwordUpdated: 'Password updated.',
    redirectingToPanel: 'Taking you to your dashboard…',
    goToPanel: 'Go to my dashboard',
    newPassword: 'New password',
    repeatPassword: 'Repeat your password',
    passwordsDontMatch: "The passwords don't match.",
    savePassword: 'Save password',
  },

  authErrors: {
    unexpected: 'An unexpected error occurred.',
    invalidCredentials: 'Incorrect email or password.',
    emailNotConfirmed: 'Please confirm your email before signing in.',
    alreadyRegistered:
      'That email is already registered. Sign in or use a different email.',
    samePassword: 'Your new password must be different from the old one.',
    linkExpired:
      'Your link expired. Request a new one from "Forgot your password?".',
    weakPassword:
      "Your password doesn't meet the security requirements. Try a longer one.",
    network: 'Network error. Check your connection and try again.',
    rateLimit: 'Too many attempts. Wait a moment and try again.',
    generic: "The operation couldn't be completed. Please try again.",
  },

  time: {
    justNow: 'a few seconds ago',
    minutesAgo: (n: number) => `${n} min ago`,
    hoursAgo: (n: number) => `${n} h ago`,
    daysAgo: (n: number) => `${n} d ago`,
  },

  classroom: {
    loading: 'Loading classroom…',
    loadError: "We couldn't load the classroom",
    loadErrorDescription: 'Check your connection and try again.',
    completeError:
      "We couldn't save your progress. Check your connection or sign in again and retry.",
    previewBefore: "You're viewing a ",
    previewStrong: 'preview lesson',
    previewAfter: '. You need access to see the full course.',
    seeSyllabus: 'See syllabus',
    lockedTitle: 'This lesson is part of the full course',
    lockedDescription:
      'You can watch the preview lessons for free. You need access for the rest of the course.',
    seePreviewLesson: 'See preview lesson',
    seeCourse: 'See the course',
    noLessonsTitle: "This course doesn't have any lessons yet",
    noLessonsDescription:
      "We're preparing the content. Come back soon or check other courses in the catalog.",
    seeCourseDetails: 'See course details',
    mentorTitle: 'AI mentor',
    mentorPreviewOnly:
      'The mentor is available once you have access to the full course.',
    myBusiness: 'My business',
    account: 'Account',
    syllabusAria: 'Course syllabus',
    syllabus: 'Syllabus',
    syllabusError: "We couldn't load the syllabus",
    noLessonsYetTitle: "This course doesn't have lessons yet",
    noLessonsYetDescription:
      'The instructor is putting the content together. Come back later.',
    sectionsAria: 'Classroom sections',
    tabs: {
      content: 'Content',
      syllabus: 'Syllabus',
      notes: 'Notes',
      mentor: 'Mentor',
    },
    rightPanelAria: 'Notes and mentor panel',
    rightTabsAria: 'Notes or AI mentor',
    rightTabs: { notes: 'Notes', mentor: 'AI mentor' },
    lessonStatus: {
      completed: 'Lesson completed',
      current: 'Current lesson',
      pending: 'Lesson pending',
      locked: 'Lesson locked',
    },
    progress: 'Progress',
    courseProgressAria: 'Course progress',
    lessonCompleted: 'Lesson completed',
    passQuiz: 'Pass the quiz',
    passQuizHint: 'This lesson is completed when you pass the quiz',
    markComplete: 'Mark as complete',
    lastLesson: 'Last lesson',
    next: 'Next',
    previous: 'Previous',
    goNext: (title: string) => `Go to next lesson: ${title}`,
    goPrevious: (title: string) => `Go to previous lesson: ${title}`,
  },

  viewers: {
    loadingContent: 'Loading content…',
    fileErrorTitle: "We couldn't load the file",
    fileErrorDescription: 'The file may be temporarily unavailable.',
    openInNewTab: 'Open in a new tab',
    loadingLesson: 'Loading lesson…',
    lessonUnavailable: 'Lesson unavailable',
    lessonUnavailableDescription:
      "We couldn't load this lesson. Try again or go back to the syllabus.",
    loadingPdf: 'Loading PDF…',
    loadingPresentation: 'Loading presentation…',
    preparingPdf: 'Preparing PDF…',
    loadingPage: 'Loading page…',
    pdfUnavailable: 'PDF unavailable',
    pdfMissing: "This lesson doesn't have a PDF.",
    pdfError: "We couldn't load the PDF",
    pdfLinkError: "We couldn't open the file. Please try again in a moment.",
    pdfErrorDescription: 'Check your connection or open the file in a new tab.',
    pdfDefaultName: 'Document.pdf',
    previousPage: 'Previous page',
    nextPage: 'Next page',
    zoomOut: 'Zoom out',
    zoomIn: 'Zoom in',
    fullscreen: 'Full screen',
    videoUnavailable: 'Video unavailable',
    videoMissing: "This lesson doesn't have a video.",
    videoUnsupported: 'Video not supported',
    videoUnsupportedDescription:
      "We don't recognize this video provider. Open it at the original source.",
    videoFrameTitle: (title: string) => `Lesson video: ${title}`,
    textEyebrow: 'Lesson · Reading',
    unsupportedTitle: "We can't show this file in the classroom",
    unsupportedDescription:
      "This format isn't supported yet. If you're the instructor, upload a PDF version or use a video URL.",
    openOriginal: 'Open the original file',
  },

  quiz: {
    loading: 'Loading quiz…',
    loadError: "We couldn't load the quiz",
    checkConnection: 'Check your connection and try again.',
    noQuestionsTitle: "This quiz doesn't have questions yet",
    noQuestionsDescription:
      'The instructor is preparing it. You can go on to the next lesson.',
    submitError:
      "We couldn't send your answers. Check your connection and try again.",
    eyebrow: (n: number) =>
      n === 1 ? 'Quiz · 1 question' : `Quiz · ${n} questions`,
    passRule: (pct: number) =>
      `You need ${pct}% correct answers to pass. You can try as many times as you like.`,
    retry: 'Try again',
    submit: 'Submit answers',
    answeredOf: (answered: number, total: number) =>
      `You answered ${answered} of ${total}. Answer them all to submit.`,
    readyToSubmit: 'All set, you can submit your answers.',
    passed: 'You passed!',
    notPassed: 'Not passed yet',
    score: (score: number, total: number) => `${score} of ${total} correct.`,
    passedNote: 'The lesson has been marked as completed.',
    needPercent: (pct: number) =>
      `You need ${pct}% to pass. Review your answers and try again.`,
    lastPassed: (pct: number) =>
      `You already passed this quiz (your last score: ${pct}%). You can retake it to practice.`,
    lastNotPassed: (pct: number) =>
      `Your last score was ${pct}%. Give it another try!`,
    correct: 'Correct',
    incorrect: 'Incorrect',
    correctAnswer: 'Correct answer',
    yourAnswer: 'Your answer',
    explanation: 'Explanation:',
    errors: {
      signInRequired: 'Sign in to take the quiz.',
      notFound: 'Quiz not found.',
      noAccess: "You don't have access to this quiz.",
      completeByPassing: 'This lesson is completed when you pass the quiz.',
    },
  },

  notes: {
    loadError: "We couldn't load your notes",
    loadErrorDescription:
      'There was a problem reading your notes. Please try again.',
    myNotes: 'My notes',
    newNote: 'New note',
    emptyTitle: 'No notes yet',
    emptyNoNotes:
      'Select text in the lesson to save it as a note, or create a new one.',
    emptyNoMatches: 'No notes match your search.',
    selectTitle: 'Select a note to edit',
    selectDescription: 'Or create a new one with the button above.',
    searchPlaceholder: 'Search my notes',
    searchAria: 'Search notes',
    clearSearch: 'Clear search',
    filtersAria: 'Note filters',
    filters: {
      all: 'All',
      pinned: 'Pinned',
      manual: 'Manual',
      selection: 'Selection',
      ai: 'AI',
    },
    sources: { manual: 'Manual', ai: 'AI', selection: 'Selection' },
    open: (title: string) => `Open note: ${title}`,
    pin: 'Pin note',
    unpin: 'Unpin',
    remove: 'Delete note',
    closeEditor: 'Close editor',
    titlePlaceholder: 'Note title',
    titleAria: 'Title',
    contentPlaceholder:
      'Write your note… You can paste text selected from the PDF, the lesson or the AI.',
    contentAria: 'Content',
    addTag: 'Add tag',
    removeTag: (tag: string) => `Remove tag ${tag}`,
    saveStatus: {
      saving: 'Saving…',
      pending: 'Unsaved changes',
      saved: 'Saved',
      error: 'Error saving',
      idle: 'Ready',
    },
    saveAsNote: 'Save as note',
    savedNote: 'Saved',
    selectionMenuAria: 'Selection actions',
    selectionHeader: (fromPdf: boolean) =>
      `Selection · ${fromPdf ? 'PDF' : 'Text'}`,
    copy: 'Copy',
    askAi: 'Ask the AI',
    summarize: 'Summarize',
    applyToBusiness: 'Apply to my business',
    askAiPrompt: 'Question about this text',
    summarizePrompt: 'Summarize this text',
    applyToBusinessPrompt: 'Apply this text to my business',
    selectionNoteTitle: (text: string) => `Selection · ${text}`,
    selectionTag: 'selection',
  },

  notesPage: {
    course: 'Course',
    notes: 'Notes',
    courseTitle: (title: string) => `Notes — ${title}`,
    subtitleCourse:
      "Notes you've saved in this course, written by you or from the AI mentor.",
    subtitleAll:
      'All your notes. Filter by course, search them or open one to go back to the lesson.',
    seeAll: 'See all',
    searchPlaceholder: 'Search title, content or tags…',
    sourceAll: 'All sources',
    sourceManual: 'Manual',
    sourceAi: 'From the AI mentor',
    sourceSelection: 'From a selection',
    pinnedOnly: 'Pinned only',
    all: 'All',
    byCourse: 'By course:',
    emptyTitle: "You don't have any notes yet",
    emptyDescription:
      'Open a lesson to create notes, or ask the AI mentor to explain something and save the answer as a note.',
    noResultsTitle: 'No results with those filters',
    noResultsDescription: 'Try removing filters or searching for something else.',
    pinned: 'Pinned',
    fromMentor: 'From the AI mentor',
    ai: 'AI',
    pin: 'Pin',
    unpin: 'Unpin',
    remove: 'Delete',
    confirmRemove: (title: string) => `Delete the note "${title}"?`,
  },

  dashboard: {
    loadError: "We couldn't load your classroom",
    hello: (name: string) => `Hi, ${name}`,
    studentFallback: 'there',
    subtitle:
      'Pick up where you left off and keep your profile ready for the mentor.',
    myCourses: 'My courses',
    myNotes: 'My notes',
    myBusiness: 'My business',
    profileIncompleteTitle: 'Complete your business profile',
    profileIncompleteBody:
      'This helps the AI mentor apply each lesson to your situation.',
    goToBusiness: 'Go to My business',
    noCoursesTitle: 'No published courses',
    noCoursesDescription:
      'When courses are published in the catalog, they will show up here.',
    recentNotes: 'Recent notes',
    seeAll: 'See all →',
    noNotesTitle: 'No notes yet',
    noNotesDescription:
      'Open a lesson and create notes from the right panel or from the AI mentor.',
    viewInCourse: 'View in the course',
  },

  mentor: {
    errorTitle: "We couldn't connect to the mentor",
    errorDescription:
      "Try again in a few seconds. Your previous messages won't be lost.",
    emptyTitle: 'Start a conversation with your mentor',
    emptyDescription: 'Use the quick buttons above or type your question.',
    thinking: 'The mentor is thinking',
    modes: {
      class: 'Class',
      qna: 'Questions',
      business_application: 'Business application',
      summary: 'Summary',
      action_plan: 'Action plan',
      exercise: 'Exercise',
      evaluation: 'Evaluation',
    },
    modesShort: {
      class: 'Class',
      qna: 'Questions',
      business_application: 'Business',
      summary: 'Summary',
      action_plan: 'Plan',
      exercise: 'Exercise',
      evaluation: 'Evaluation',
    },
    modeChip: (mode: string) => `Mode: ${mode}`,
    answersIn: { es: 'Answers in Spanish', en: 'Answers in English' },
    quickActions: {
      class: {
        label: 'Explain it',
        prompt: 'Explain this lesson to me as if you were my teacher.',
      },
      summary: {
        label: 'Summary',
        prompt: 'Summarize the most important points of this lesson.',
      },
      business_application: {
        label: 'Apply to my business',
        prompt: 'How do I apply this lesson to my business?',
      },
      exercise: {
        label: 'Exercise',
        prompt: 'Give me a hands-on exercise for this lesson.',
      },
      action_plan: {
        label: 'Action plan',
        prompt: 'Give me an action plan to put what I learned into practice.',
      },
      evaluation: {
        label: 'Quiz me',
        prompt: 'Ask me questions to check whether I understood.',
      },
    },
    selection: 'Selection:',
    clearSelection: 'Remove selection from context',
    placeholder: 'Type your question or use the quick buttons above…',
    inputAria: 'Message to the AI mentor',
    dictate: 'Dictate by voice',
    stopDictation: 'Stop voice dictation',
    send: 'Send to the AI mentor',
    hint: (mode: string) => `Enter to send · Active mode: ${mode}`,
    copy: 'Copy',
    copied: 'Copied',
    listen: 'Listen',
    listenAria: 'Listen to this message',
    stop: 'Stop',
    stopAria: 'Stop reading aloud',
    save: 'Save',
    saved: 'Saved',
    regenerate: 'Regenerate',
    noteTag: 'ai',
    errors: {
      unavailable:
        'The mentor is not available right now. Please try again in a few minutes.',
      connection:
        "Couldn't connect to the mentor. Check your internet connection.",
      sessionExpired:
        'Your session expired. Sign in again to use the mentor.',
      threadGone:
        'This conversation is no longer available. Reload the page and try again.',
      noAccess: "You don't have access to this course's mentor.",
      signInRequired: 'Sign in to use the mentor.',
      tooSlow:
        'The mentor took too long to answer. Try a shorter question or try again.',
      couldNotAnswer:
        "The mentor couldn't answer right now. Please try again in a few seconds.",
      sendFailed: "Couldn't send the message to the mentor.",
    },
  },

  myCourses: {
    loadError: "We couldn't load your courses",
    title: 'My courses',
    subtitle:
      'The courses you have access to: the ones assigned to you and the free ones. Looking for more?',
    exploreCatalog: 'Explore the catalog',
    emptyTitle: "You don't have any courses yet",
    emptyDescription:
      "Here you'll see the paid courses you're given access to and the published free courses.",
    seeCatalog: 'See catalog',
  },

  business: {
    loadError: "We couldn't load your profile",
    breadcrumb: 'My business',
    title: 'Business profile',
    subtitle:
      'Information the AI mentor uses to give you answers that fit your situation.',
    welcome: (name: string) => `Welcome to ${name}!`,
    onboardingBody:
      'Complete your business profile so the AI mentor can apply every lesson to your real situation. It only takes a couple of minutes.',
    skip: 'Skip for now',
    generalTitle: 'General',
    generalDescription: 'Who your project or company is.',
    customerTitle: 'Customers and market',
    customerDescription: 'Who you serve and how you stand out.',
    goalsTitle: 'Goals',
    goalsDescription: 'Current priorities and roadblocks.',
    notesTitle: 'Internal notes',
    notesDescription: 'Extra context for the mentor (optional).',
    businessName: 'Business name',
    industry: 'Industry / sector',
    country: 'Country / market',
    businessModel: 'Business model',
    targetCustomer: 'Target customer',
    mainGoal: 'Main goal',
    mainChallenge: 'Main challenge',
    stage: 'Business stage',
    stagePlaceholder: 'e.g. Idea, validation, growth…',
    notesPlaceholder: 'Team, tools, constraints…',
    saveError: "Couldn't save.",
    back: 'Back to my classroom',
    save: 'Save profile',
  },
};
