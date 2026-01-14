import { z } from 'zod';
import { insertCalloutSchema, insertBoxListingSchema, callouts, boxListings } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  callouts: {
    list: {
      method: 'GET' as const,
      path: '/api/callouts',
      input: z.object({
        type: z.enum(['swarm', 'alpha', 'pheno']).optional(),
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof callouts.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/callouts',
      input: insertCalloutSchema,
      responses: {
        201: z.custom<typeof callouts.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
  boxListings: {
    list: {
      method: 'GET' as const,
      path: '/api/box-listings',
      responses: {
        200: z.array(z.custom<typeof boxListings.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/box-listings',
      input: insertBoxListingSchema,
      responses: {
        201: z.custom<typeof boxListings.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}

export type CalloutInput = z.infer<typeof api.callouts.create.input>;
export type BoxListingInput = z.infer<typeof api.boxListings.create.input>;
