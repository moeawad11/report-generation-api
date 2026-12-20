import { z } from 'zod';

export const createReportSchema = z.object({
  title: z.string().trim().min(1).max(120),
});
