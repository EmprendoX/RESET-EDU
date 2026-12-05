import type { LessonQuiz } from '@/types/quiz';
import { MOCK_COURSE_ID } from '@/data/mockAdminCourses';

/** Examen de ejemplo del curso demo (solo modo demo). */
export const MOCK_QUIZZES: Record<string, LessonQuiz> = {
  lesson_5: {
    lesson_id: 'lesson_5',
    course_id: MOCK_COURSE_ID,
    pass_percent: 70,
    show_correct_answers: true,
    questions: [
      {
        id: 'q_demo_1',
        text: '¿Qué conviene definir antes de pedirle a la IA que escriba tus anuncios?',
        options: [
          { id: 'o_demo_1a', text: 'El color del logo' },
          { id: 'o_demo_1b', text: 'Tu oferta, tu cliente y tu promesa' },
          { id: 'o_demo_1c', text: 'Cuántos seguidores tiene la competencia' },
        ],
        correct_option_id: 'o_demo_1b',
        explanation:
          'Sin claridad en oferta, cliente y promesa, la IA solo produce texto genérico.',
      },
      {
        id: 'q_demo_2',
        text: 'En el plan de 30 días, ¿qué se hace en la primera semana?',
        options: [
          { id: 'o_demo_2a', text: 'Claridad' },
          { id: 'o_demo_2b', text: 'Distribución' },
          { id: 'o_demo_2c', text: 'Aprendizaje' },
        ],
        correct_option_id: 'o_demo_2a',
      },
      {
        id: 'q_demo_3',
        text: 'La IA reemplaza por completo la estrategia de marketing.',
        options: [
          { id: 'o_demo_3a', text: 'Verdadero' },
          { id: 'o_demo_3b', text: 'Falso' },
        ],
        correct_option_id: 'o_demo_3b',
        explanation: 'La IA acelera la ejecución; la estrategia la defines tú.',
      },
    ],
  },
};
