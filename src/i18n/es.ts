/**
 * Textos de la academia en español (idioma base).
 *
 * Cada texto nuevo se agrega aquí y en `en.ts`: TypeScript marca error si a
 * la versión en inglés le falta alguno. Los textos que llevan números o
 * nombres son funciones, p. ej. `t.common.lessons(3)` → "3 lecciones".
 *
 * El panel de administración se queda solo en español a propósito y no usa
 * estos textos.
 */
export const es = {
  common: {
    loading: 'Cargando…',
    loadingSession: 'Cargando sesión…',
    retry: 'Reintentar',
    errorTitle: 'Algo salió mal',
    errorDescription:
      'No pudimos cargar el contenido. Intenta de nuevo en un momento.',
    noAccessTitle: 'No tienes acceso',
    noAccessDescription: 'Inicia sesión o solicita acceso para continuar.',
    home: 'Inicio',
    courses: 'Cursos',
    backHome: 'Volver al inicio',
    free: 'Gratis',
    premium: 'Premium',
    paid: 'De pago',
    signedOut: 'Sesión cerrada.',
    close: 'Cerrar',
    untitled: 'Sin título',
    lessons: (n: number) => (n === 1 ? '1 lección' : `${n} lecciones`),
    quizzes: (n: number) => (n === 1 ? '1 examen' : `${n} exámenes`),
  },

  language: {
    switcherLabel: 'Idioma',
    /** Nombre del idioma de un curso, dicho en el idioma de la página. */
    names: { es: 'Español', en: 'Inglés' },
    courseIn: { es: 'Curso en español', en: 'Curso en inglés' },
  },

  levels: {
    beginner: 'Principiante',
    intermediate: 'Intermedio',
    advanced: 'Avanzado',
  },

  /** Textos de portada por defecto (si la academia no define los suyos). */
  brand: {
    description:
      'Cursos gratis de marketing inmobiliario de RexSite: la estrategia paso a paso, guías prácticas y un mentor con IA.',
    heroTitle: 'Convierte tu marketing inmobiliario en clientes.',
    heroSubtitle:
      'Aprende paso a paso la estrategia que usamos en RexSite para atraer compradores y vendedores.',
    heroBody:
      'Cursos gratis con guías prácticas, exámenes cortos y un mentor con IA que aplica cada lección a tu mercado y a tu negocio.',
  },

  header: {
    myClassroom: 'Mi aula',
    admin: 'Admin',
    signOut: 'Salir',
    signingOut: 'Saliendo…',
    signIn: 'Iniciar sesión',
    demoEnter: 'Entrar (demo)',
  },

  landing: {
    signedInAs: 'Conectado como',
    userFallback: 'usuario',
    catalog: 'Catálogo',
    myClassroom: 'Mi aula',
    signOut: 'Cerrar sesión',
    seeCourses: 'Ver cursos',
    signIn: 'Entrar',
    createAccount: 'Crear cuenta',
    featuredTitle: 'Cursos destacados',
    featuredSubtitle: 'Selección curada para empezar hoy mismo.',
    seeAll: 'Ver todos →',
    featuredError: 'No pudimos cargar los cursos destacados',
    featuredEmptyTitle: 'Aún no hay cursos destacados',
    featuredEmptyDescription:
      'Pronto destacaremos algunos cursos. Mientras tanto, explora el catálogo completo.',
    goToCatalog: 'Ir al catálogo',
    viewCourse: 'Ver curso',
    features: [
      {
        title: 'Cursos prácticos',
        body: 'Clases claras, presentaciones en PDF y guías paso a paso para aplicarlo en tu mercado, a tu ritmo.',
      },
      {
        title: 'Mentor IA',
        body: 'Pregunta tus dudas sobre la lección que estás viendo y recibe respuesta al momento.',
      },
      {
        title: 'Exámenes y progreso',
        body: 'Comprueba lo aprendido con exámenes, toma apuntes y ve cuánto te falta para terminar.',
      },
    ],
    buildingContent: '¿Construyendo contenido?',
    adminPanel: 'Panel admin',
  },

  catalog: {
    title: 'Catálogo de cursos',
    subtitle:
      'Explora lo publicado. Con acceso podrás continuar en el aula; si un curso es de pago, necesitas matrícula activa.',
    filtersLabel: 'Filtros de catálogo',
    searchPlaceholder: 'Buscar curso o categoría…',
    categoryLabel: 'Categoría',
    allCategories: 'Todas las categorías',
    levelLabel: 'Nivel',
    allLevels: 'Todos los niveles',
    priceLabel: 'Precio',
    priceAll: 'Gratis y premium',
    priceFree: 'Solo gratis',
    pricePremium: 'Solo premium',
    sortLabel: 'Ordenar',
    sortRecommended: 'Recomendado',
    sortNewest: 'Más nuevos',
    sortTitle: 'Título A→Z',
    languageLabel: 'Idioma del curso',
    languageOptions: {
      es: 'Cursos en español',
      en: 'Cursos en inglés',
      all: 'Todos los idiomas',
    },
    loadError: 'No pudimos cargar el catálogo',
    emptyTitle: 'Sin cursos publicados',
    emptyDescription: 'Cuando se publiquen cursos aparecerán aquí.',
    noResultsTitle: 'Sin resultados con esos filtros',
    noResultsDescription: 'Prueba a quitar algún filtro o usar otra búsqueda.',
    noCoursesInLanguage: {
      es: 'Todavía no hay cursos en español',
      en: 'Todavía no hay cursos en inglés',
    },
    noCoursesInLanguageDescription:
      'Mientras tanto, puedes ver los cursos en otros idiomas.',
    seeAllLanguages: 'Ver todos los idiomas',
  },

  courseCard: {
    noShortDescription: 'Sin descripción corta.',
    lessonsProgress: (done: number, total: number) =>
      `${done}/${total} lecciones`,
    start: 'Empezar',
    continue: 'Continuar',
    lessonsFree: (n: number) =>
      n === 1 ? '1 lección · Gratis' : `${n} lecciones · Gratis`,
    startFree: 'Empezar gratis',
    paidHint:
      'Curso de pago. Revisa la ficha para ver el temario y cómo obtener acceso.',
    seeDetails: 'Ver detalles del curso',
    yoursEyebrow: 'Tus cursos',
    yoursTitle: 'Sigue aprendiendo',
    yoursBody:
      'Entra al aula, marca tu progreso y usa el mentor IA con el contenido de cada lección.',
    freeEyebrow: 'Gratis',
    freeTitle: 'Cursos gratuitos',
    freeBody:
      'Crea tu cuenta gratis y empieza hoy. Tu progreso y tus notas se guardan en tu aula.',
    paidEyebrow: 'Premium',
    paidTitle: 'Cursos de pago',
    paidBody: 'Revisa el temario de cada curso y cómo obtener acceso.',
  },

  courseDetail: {
    notSpecified: 'Curso no especificado',
    notFoundTitle: 'Curso no encontrado',
    notFoundDescription: 'No existe o no está publicado.',
    coverAlt: (title: string) => `Portada de ${title}`,
    signupAndStart: 'Crear cuenta gratis y empezar',
    haveAccount: 'Ya tengo cuenta',
    goToClassroom: 'Ir al aula',
    requiresAccess: 'Este curso requiere acceso.',
    requestIt: 'Solicítalo y te damos de alta.',
    askTeam: 'Pídelo al equipo de la academia.',
    alreadyHaveIt: 'Si ya lo tienes, inicia sesión con la misma cuenta.',
    requestAccess: 'Solicitar acceso',
    seeFreePreview: 'Ver lección de muestra gratis',
    signIn: 'Iniciar sesión',
    about: 'Acerca del curso',
    syllabus: 'Temario',
    syllabusSoon: 'El temario se publicará pronto.',
    otherLessons: 'Otras lecciones',
    freePreview: 'Muestra gratis',
    requiresAccessAria: 'Requiere acceso',
    lessonTypes: {
      pdf: 'PDF',
      video: 'Video',
      pptx: 'Presentación',
      text: 'Lectura',
      mixed: 'Lección',
      unsupported: 'Recurso',
      quiz: 'Examen',
    },
  },

  /** Mensaje que el alumno manda (WhatsApp o correo) para pedir acceso. */
  access: {
    requestMessage: (title: string) => `Hola, quiero acceso al curso "${title}".`,
    requestSubject: (title: string) => `Acceso al curso: ${title}`,
  },

  notFound: {
    title: 'Página no encontrada',
    description: 'La ruta que buscas no existe o fue movida.',
  },

  auth: {
    signInTitle: 'Iniciar sesión',
    signUpTitle: 'Crear cuenta',
    signInSubtitle: 'Accede con tu correo y contraseña.',
    signUpSubtitle: 'Crea tu cuenta gratis para entrar a los cursos.',
    signInTab: 'Entrar',
    signUpTab: 'Crear cuenta',
    fullName: 'Nombre completo',
    nameRequired: 'Escribe tu nombre.',
    email: 'Correo',
    password: 'Contraseña',
    signInButton: 'Entrar',
    signUpButton: 'Registrarse',
    forgotLink: '¿Olvidaste tu contraseña?',
    invalidEmail: 'Introduce un correo electrónico válido.',
    passwordTooShort: (min: number) =>
      `La contraseña debe tener al menos ${min} caracteres.`,
    signedIn: 'Sesión iniciada.',
    accountExists:
      'Ya existe una cuenta con ese correo. Inicia sesión o, si no recuerdas tu contraseña, usa "¿Olvidaste tu contraseña?".',
    accountCreated: 'Cuenta creada. Vamos a configurar tu negocio.',
    confirmEmail:
      'Revisa tu correo para confirmar tu cuenta antes de iniciar sesión.',
    forgotTitle: 'Recuperar contraseña',
    forgotSubtitle: 'Te enviaremos un correo con un enlace para restablecerla.',
    forgotSent:
      'Si existe una cuenta con ese correo, te enviamos instrucciones para recuperar tu contraseña.',
    sendInstructions: 'Enviar instrucciones',
    cancel: 'Cancelar',
    backToSignIn: 'Volver a iniciar sesión',
    resetTitle: 'Restablecer contraseña',
    resetDemoUnavailable:
      'La recuperación de contraseña no está disponible en modo demo.',
    verifyingLink: 'Verificando enlace…',
    newPasswordTitle: 'Nueva contraseña',
    linkInvalidSubtitle: 'No pudimos validar tu enlace.',
    choosePassword: 'Elige una contraseña nueva para tu cuenta.',
    linkExpired:
      'El enlace de recuperación venció o ya se usó. Pide uno nuevo y ábrelo desde el mismo dispositivo.',
    requestNewLink: 'Pedir un enlace nuevo',
    passwordUpdated: 'Contraseña actualizada.',
    redirectingToPanel: 'Te llevamos a tu panel…',
    goToPanel: 'Ir a mi panel',
    newPassword: 'Nueva contraseña',
    repeatPassword: 'Repite la contraseña',
    passwordsDontMatch: 'Las contraseñas no coinciden.',
    savePassword: 'Guardar contraseña',
  },

  /** Errores de inicio de sesión, explicados para el alumno. */
  authErrors: {
    unexpected: 'Ocurrió un error inesperado.',
    invalidCredentials: 'Correo o contraseña incorrectos.',
    emailNotConfirmed: 'Confirma tu correo antes de iniciar sesión.',
    alreadyRegistered:
      'Ese correo ya está registrado. Inicia sesión o usa otro correo.',
    samePassword: 'La nueva contraseña debe ser distinta de la anterior.',
    linkExpired:
      'Tu enlace venció. Pide uno nuevo desde "¿Olvidaste tu contraseña?".',
    weakPassword:
      'La contraseña no cumple los requisitos de seguridad. Usa una más larga.',
    network: 'Error de red. Revisa tu conexión e inténtalo de nuevo.',
    rateLimit: 'Demasiados intentos. Espera un momento e inténtalo de nuevo.',
    generic: 'No se pudo completar la operación. Inténtalo de nuevo.',
  },

  /** "Hace 5 min", etc. (fecha de las notas). */
  time: {
    justNow: 'hace unos segundos',
    minutesAgo: (n: number) => `hace ${n} min`,
    hoursAgo: (n: number) => `hace ${n} h`,
    daysAgo: (n: number) => `hace ${n} d`,
  },

  classroom: {
    loading: 'Cargando aula…',
    loadError: 'No pudimos cargar el aula',
    loadErrorDescription: 'Revisa tu conexión y vuelve a intentar.',
    completeError:
      'No pudimos guardar tu avance. Revisa tu conexión o vuelve a iniciar sesión e inténtalo de nuevo.',
    previewBefore: 'Estás viendo una ',
    previewStrong: 'lección de muestra',
    previewAfter: '. Para ver el curso completo necesitas acceso.',
    seeSyllabus: 'Ver temario',
    lockedTitle: 'Esta lección es parte del curso completo',
    lockedDescription:
      'Puedes ver las lecciones de muestra gratis. Para el resto del curso necesitas acceso.',
    seePreviewLesson: 'Ver lección de muestra',
    seeCourse: 'Ver el curso',
    noLessonsTitle: 'Este curso aún no tiene lecciones disponibles',
    noLessonsDescription:
      'Estamos preparando el contenido. Vuelve pronto o revisa otros cursos del catálogo.',
    seeCourseDetails: 'Ver ficha del curso',
    mentorTitle: 'Mentor IA',
    mentorPreviewOnly:
      'El mentor está disponible cuando tienes acceso al curso completo.',
    myBusiness: 'Mi negocio',
    account: 'Cuenta',
    syllabusAria: 'Temario del curso',
    syllabus: 'Temario',
    syllabusError: 'No pudimos cargar el temario',
    noLessonsYetTitle: 'Este curso aún no tiene lecciones',
    noLessonsYetDescription:
      'El instructor está armando el contenido. Vuelve más tarde.',
    sectionsAria: 'Secciones del aula',
    tabs: {
      content: 'Contenido',
      syllabus: 'Temario',
      notes: 'Notas',
      mentor: 'Mentor',
    },
    rightPanelAria: 'Panel de notas y mentor',
    rightTabsAria: 'Notas o Mentor IA',
    rightTabs: { notes: 'Notas', mentor: 'Mentor IA' },
    lessonStatus: {
      completed: 'Lección completada',
      current: 'Lección actual',
      pending: 'Lección pendiente',
      locked: 'Lección bloqueada',
    },
    progress: 'Progreso',
    courseProgressAria: 'Progreso del curso',
    lessonCompleted: 'Lección completada',
    passQuiz: 'Aprueba el examen',
    passQuizHint: 'Esta lección se completa al aprobar el examen',
    markComplete: 'Marcar completada',
    lastLesson: 'Última lección',
    next: 'Siguiente',
    previous: 'Anterior',
    goNext: (title: string) => `Ir a siguiente lección: ${title}`,
    goPrevious: (title: string) => `Ir a lección anterior: ${title}`,
  },

  viewers: {
    loadingContent: 'Cargando contenido…',
    fileErrorTitle: 'No pudimos cargar el archivo',
    fileErrorDescription: 'El archivo puede no estar disponible temporalmente.',
    openInNewTab: 'Abrir en nueva pestaña',
    loadingLesson: 'Cargando lección…',
    lessonUnavailable: 'Lección no disponible',
    lessonUnavailableDescription:
      'No pudimos cargar esta lección. Intenta de nuevo o vuelve al temario.',
    loadingPdf: 'Cargando PDF…',
    loadingPresentation: 'Cargando presentación…',
    preparingPdf: 'Preparando PDF…',
    loadingPage: 'Cargando página…',
    pdfUnavailable: 'PDF no disponible',
    pdfMissing: 'Esta lección no tiene un PDF configurado.',
    pdfError: 'No pudimos cargar el PDF',
    pdfLinkError: 'No pudimos abrir el archivo. Intenta de nuevo en un momento.',
    pdfErrorDescription:
      'Verifica tu conexión o abre el archivo en una pestaña nueva.',
    pdfDefaultName: 'Documento.pdf',
    previousPage: 'Página anterior',
    nextPage: 'Página siguiente',
    zoomOut: 'Reducir zoom',
    zoomIn: 'Aumentar zoom',
    fullscreen: 'Pantalla completa',
    videoUnavailable: 'Video no disponible',
    videoMissing: 'Esta lección no tiene un video configurado.',
    videoUnsupported: 'Video no soportado',
    videoUnsupportedDescription:
      'No reconocemos el proveedor del video. Ábrelo en la fuente original.',
    videoFrameTitle: (title: string) => `Video de la lección: ${title}`,
    textEyebrow: 'Lección · Texto',
    unsupportedTitle: 'No podemos mostrar este archivo en el aula',
    unsupportedDescription:
      'El formato no es soportado en esta versión. Si eres el instructor, sube una versión en PDF o usa una URL de video.',
    openOriginal: 'Abrir el archivo original',
  },

  quiz: {
    loading: 'Cargando examen…',
    loadError: 'No pudimos cargar el examen',
    checkConnection: 'Revisa tu conexión e inténtalo de nuevo.',
    noQuestionsTitle: 'Este examen todavía no tiene preguntas',
    noQuestionsDescription:
      'El instructor lo está preparando. Puedes seguir con la siguiente lección.',
    submitError:
      'No pudimos enviar tus respuestas. Revisa tu conexión e inténtalo de nuevo.',
    eyebrow: (n: number) =>
      n === 1 ? 'Examen · 1 pregunta' : `Examen · ${n} preguntas`,
    passRule: (pct: number) =>
      `Para aprobar necesitas ${pct}% de respuestas correctas. Puedes intentarlo las veces que quieras.`,
    retry: 'Intentar de nuevo',
    submit: 'Enviar respuestas',
    answeredOf: (answered: number, total: number) =>
      `Contestaste ${answered} de ${total}. Responde todas para enviar.`,
    readyToSubmit: 'Listo, ya puedes enviar tus respuestas.',
    passed: '¡Aprobaste!',
    notPassed: 'Todavía no apruebas',
    score: (score: number, total: number) => `${score} de ${total} correctas.`,
    passedNote: 'La lección quedó marcada como completada.',
    needPercent: (pct: number) =>
      `Necesitas ${pct}% para aprobar. Revisa tus respuestas e inténtalo otra vez.`,
    lastPassed: (pct: number) =>
      `Ya aprobaste este examen (tu último resultado: ${pct}%). Puedes repetirlo para practicar.`,
    lastNotPassed: (pct: number) =>
      `Tu último resultado fue ${pct}%. ¡Inténtalo de nuevo!`,
    correct: 'Correcta',
    incorrect: 'Incorrecta',
    correctAnswer: 'Respuesta correcta',
    yourAnswer: 'Tu respuesta',
    explanation: 'Explicación:',
    /** Avisos que manda la base de datos, dichos para el alumno. */
    errors: {
      signInRequired: 'Inicia sesión para hacer el examen.',
      notFound: 'Examen no encontrado.',
      noAccess: 'No tienes acceso a este examen.',
      completeByPassing: 'Esta lección se completa al aprobar el examen.',
    },
  },

  notes: {
    loadError: 'No pudimos cargar tus notas',
    loadErrorDescription: 'Hubo un problema leyendo tus notas. Intenta de nuevo.',
    myNotes: 'Mis notas',
    newNote: 'Nueva nota',
    emptyTitle: 'Sin notas todavía',
    emptyNoNotes:
      'Selecciona texto en la lección para guardarlo como nota, o crea una nueva.',
    emptyNoMatches: 'No hay notas que coincidan con tu búsqueda.',
    selectTitle: 'Selecciona una nota para editar',
    selectDescription: 'O crea una nueva con el botón de arriba.',
    searchPlaceholder: 'Buscar en mis notas',
    searchAria: 'Buscar notas',
    clearSearch: 'Limpiar búsqueda',
    filtersAria: 'Filtros de notas',
    filters: {
      all: 'Todas',
      pinned: 'Fijadas',
      manual: 'Manuales',
      selection: 'Selección',
      ai: 'IA',
    },
    sources: { manual: 'Manual', ai: 'IA', selection: 'Selección' },
    open: (title: string) => `Abrir nota: ${title}`,
    pin: 'Fijar nota',
    unpin: 'Quitar pin',
    remove: 'Eliminar nota',
    closeEditor: 'Cerrar editor',
    titlePlaceholder: 'Título de la nota',
    titleAria: 'Título',
    contentPlaceholder:
      'Escribe tu nota… Puedes pegar texto seleccionado del PDF, lección o IA.',
    contentAria: 'Contenido',
    addTag: 'Agregar tag',
    removeTag: (tag: string) => `Quitar tag ${tag}`,
    saveStatus: {
      saving: 'Guardando…',
      pending: 'Cambios sin guardar',
      saved: 'Guardado',
      error: 'Error al guardar',
      idle: 'Listo',
    },
    saveAsNote: 'Guardar como nota',
    savedNote: 'Guardada',
    selectionMenuAria: 'Acciones de selección',
    selectionHeader: (fromPdf: boolean) =>
      `Selección · ${fromPdf ? 'PDF' : 'Texto'}`,
    copy: 'Copiar',
    askAi: 'Preguntar a la IA',
    summarize: 'Resumir',
    applyToBusiness: 'Aplicar a mi negocio',
    /** Lo que se le manda al mentor con el texto seleccionado. */
    askAiPrompt: 'Pregunta sobre este texto',
    summarizePrompt: 'Resume este texto',
    applyToBusinessPrompt: 'Aplica este texto a mi negocio',
    selectionNoteTitle: (text: string) => `Selección · ${text}`,
    selectionTag: 'selección',
  },

  notesPage: {
    course: 'Curso',
    notes: 'Notas',
    courseTitle: (title: string) => `Notas — ${title}`,
    subtitleCourse:
      'Notas que has guardado en este curso, manuales o desde el mentor IA.',
    subtitleAll:
      'Todas tus notas. Filtra por curso, búscalas o ábrelas para volver a la lección.',
    seeAll: 'Ver todas',
    searchPlaceholder: 'Buscar en título, contenido o tags…',
    sourceAll: 'Todas las fuentes',
    sourceManual: 'Manuales',
    sourceAi: 'Del mentor IA',
    sourceSelection: 'De selección',
    pinnedOnly: 'Solo fijadas',
    all: 'Todas',
    byCourse: 'Por curso:',
    emptyTitle: 'Aún no tienes notas',
    emptyDescription:
      'Abre una lección para crear notas, o pídele al mentor IA que te explique algo y guarda la respuesta como nota.',
    noResultsTitle: 'Sin resultados con esos filtros',
    noResultsDescription: 'Prueba a quitar filtros o usar otra búsqueda.',
    pinned: 'Fijada',
    fromMentor: 'Del mentor IA',
    ai: 'IA',
    pin: 'Fijar',
    unpin: 'Desfijar',
    remove: 'Eliminar',
    confirmRemove: (title: string) => `¿Eliminar la nota "${title}"?`,
  },

  dashboard: {
    loadError: 'No pudimos cargar tu aula',
    hello: (name: string) => `Hola, ${name}`,
    studentFallback: 'alumno',
    subtitle: 'Continúa donde lo dejaste y mantén tu perfil listo para el mentor.',
    myCourses: 'Mis cursos',
    myNotes: 'Mis notas',
    myBusiness: 'Mi negocio',
    profileIncompleteTitle: 'Completa tu perfil de negocio',
    profileIncompleteBody:
      'Así el mentor IA puede aplicar mejor las lecciones a tu caso.',
    goToBusiness: 'Ir a Mi negocio',
    noCoursesTitle: 'Sin cursos publicados',
    noCoursesDescription:
      'Cuando haya cursos publicados en el catálogo aparecerán aquí.',
    recentNotes: 'Notas recientes',
    seeAll: 'Ver todas →',
    noNotesTitle: 'Sin notas aún',
    noNotesDescription:
      'Abre una lección y crea notas desde el panel derecho o desde el mentor IA.',
    viewInCourse: 'Ver en el curso',
  },

  mentor: {
    errorTitle: 'No pudimos conectar con el mentor',
    errorDescription:
      'Vuelve a intentar en unos segundos. Tus mensajes anteriores no se pierden.',
    emptyTitle: 'Empieza a conversar con tu mentor',
    emptyDescription: 'Usa los botones rápidos arriba o escribe tu pregunta.',
    thinking: 'El mentor está pensando',
    modes: {
      class: 'Clase',
      qna: 'Preguntas',
      business_application: 'Aplicación al negocio',
      summary: 'Resumen',
      action_plan: 'Plan de acción',
      exercise: 'Ejercicio',
      evaluation: 'Evaluación',
    },
    modesShort: {
      class: 'Clase',
      qna: 'Preguntas',
      business_application: 'Aplicación',
      summary: 'Resumen',
      action_plan: 'Plan',
      exercise: 'Ejercicio',
      evaluation: 'Evaluación',
    },
    modeChip: (mode: string) => `Modo: ${mode}`,
    /** Aviso cuando el curso está en otro idioma que la página. */
    answersIn: { es: 'Contesta en español', en: 'Contesta en inglés' },
    quickActions: {
      class: {
        label: 'Explícame',
        prompt: 'Explícame esta lección como si fueras mi profesor.',
      },
      summary: {
        label: 'Resumen',
        prompt: 'Resúmeme lo más importante de esta lección.',
      },
      business_application: {
        label: 'Aplicar a mi negocio',
        prompt: '¿Cómo aplico esta lección a mi negocio?',
      },
      exercise: {
        label: 'Ejercicio',
        prompt: 'Dame un ejercicio práctico de esta lección.',
      },
      action_plan: {
        label: 'Plan de acción',
        prompt: 'Dame un plan de acción para implementar lo aprendido.',
      },
      evaluation: {
        label: 'Evalúame',
        prompt: 'Hazme preguntas para evaluar si entendí.',
      },
    },
    selection: 'Selección:',
    clearSelection: 'Quitar selección del contexto',
    placeholder: 'Escribe tu pregunta o usa los botones rápidos arriba…',
    inputAria: 'Mensaje al mentor IA',
    dictate: 'Dictar por voz',
    stopDictation: 'Detener dictado por voz',
    send: 'Enviar al mentor IA',
    hint: (mode: string) => `Enter para enviar · Modo activo: ${mode}`,
    copy: 'Copiar',
    copied: 'Copiado',
    listen: 'Escuchar',
    listenAria: 'Escuchar mensaje en voz alta',
    stop: 'Detener',
    stopAria: 'Detener lectura en voz alta',
    save: 'Guardar',
    saved: 'Guardada',
    regenerate: 'Regenerar',
    /** Etiqueta de las notas que vienen del mentor. */
    noteTag: 'ia',
    errors: {
      unavailable:
        'El mentor no está disponible en este momento. Inténtalo de nuevo en unos minutos.',
      connection:
        'No se pudo conectar con el mentor. Revisa tu conexión a internet.',
      sessionExpired:
        'Tu sesión expiró. Vuelve a iniciar sesión para usar al mentor.',
      threadGone:
        'Esta conversación ya no está disponible. Recarga la página e inténtalo de nuevo.',
      noAccess: 'No tienes acceso al mentor de este curso.',
      signInRequired: 'Inicia sesión para usar al mentor.',
      tooSlow:
        'El mentor tardó demasiado en responder. Prueba con una pregunta más corta o inténtalo de nuevo.',
      couldNotAnswer:
        'El mentor no pudo responder en este momento. Inténtalo de nuevo en unos segundos.',
      sendFailed: 'No se pudo enviar el mensaje al mentor.',
    },
  },

  myCourses: {
    loadError: 'No pudimos cargar tus cursos',
    title: 'Mis cursos',
    subtitle:
      'Los cursos a los que tienes acceso: los que te asignaron y los gratuitos. ¿Buscas más?',
    exploreCatalog: 'Explora el catálogo',
    emptyTitle: 'Aún no tienes cursos disponibles',
    emptyDescription:
      'Aquí verás los cursos de pago a los que te den acceso y los cursos gratuitos publicados.',
    seeCatalog: 'Ver catálogo',
  },

  business: {
    loadError: 'No pudimos cargar tu perfil',
    breadcrumb: 'Mi negocio',
    title: 'Perfil de negocio',
    subtitle: 'Datos que usa el mentor IA para darte respuestas aplicadas a tu caso.',
    welcome: (name: string) => `¡Bienvenido a ${name}!`,
    onboardingBody:
      'Completa tu perfil de negocio para que el mentor IA aplique cada lección a tu caso real. Solo te tomará un par de minutos.',
    skip: 'Saltar por ahora',
    generalTitle: 'General',
    generalDescription: 'Identidad de tu proyecto o empresa.',
    customerTitle: 'Cliente y mercado',
    customerDescription: 'A quién sirves y cómo te diferencias.',
    goalsTitle: 'Objetivos',
    goalsDescription: 'Prioridades y fricciones actuales.',
    notesTitle: 'Notas internas',
    notesDescription: 'Contexto extra para el mentor (opcional).',
    businessName: 'Nombre del negocio',
    industry: 'Industria / sector',
    country: 'País / mercado',
    businessModel: 'Modelo de negocio',
    targetCustomer: 'Cliente objetivo',
    mainGoal: 'Objetivo principal',
    mainChallenge: 'Reto principal',
    stage: 'Etapa del negocio',
    stagePlaceholder: 'p. ej. Idea, validación, crecimiento…',
    notesPlaceholder: 'Equipo, herramientas, restricciones…',
    saveError: 'No se pudo guardar.',
    back: 'Volver a mi aula',
    save: 'Guardar perfil',
  },
};

export type Dictionary = typeof es;
