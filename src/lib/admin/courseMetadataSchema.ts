import { z } from 'zod';
import { parsePriceInput } from '@/lib/admin/price';

export const courseMetadataSchema = z
  .object({
    title: z.string().trim().min(1, 'Título obligatorio').max(200, 'Máximo 200 caracteres'),
    slug: z
      .string()
      .trim()
      .min(1, 'Slug obligatorio')
      .regex(
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        'Solo minúsculas, números y guiones (usa "Generar desde título")',
      ),
    short_description: z.string().max(500, 'Máximo 500 caracteres'),
    description: z.string().max(20000, 'Máximo 20,000 caracteres'),
    category: z.string().max(100, 'Máximo 100 caracteres'),
    level: z.enum(['beginner', 'intermediate', 'advanced']),
    language: z.enum(['es', 'en']),
    cover_image_url: z
      .string()
      .max(2000)
      .refine(
        (v) => !v.trim() || /^https:\/\//i.test(v.trim()),
        'Pega una URL pública que empiece con https://',
      ),
    structure_type: z.enum(['linear', 'modular']),
    status: z.enum(['draft', 'published', 'archived']),
    is_featured: z.boolean(),
    is_free: z.boolean(),
    price: z.string(),
    ai_context: z.string().max(50000, 'Máximo 50,000 caracteres'),
  })
  .superRefine((v, ctx) => {
    if (!v.is_free && parsePriceInput(v.price) === undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['price'],
        message: 'Escribe un precio válido, por ejemplo 1500 o 1,500.00',
      });
    }
  });

export type CourseMetadataSchemaValues = z.infer<typeof courseMetadataSchema>;
