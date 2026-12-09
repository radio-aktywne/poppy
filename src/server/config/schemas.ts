import "server-only";
import * as z from "zod";

import { commonLocalizationConstants } from "../../common/localization/constants";

export const ConfigSchemas = {
  Config: z
    .object({
      apis: z
        .object({
          beaver: z
            .object({
              host: z.string().default("localhost"),
              path: z.string().nullish(),
              port: z.coerce
                .number()
                .min(0)
                .max(65535)
                .nullish()
                .default(10500),
              scheme: z.string().default("http"),
            })
            .prefault({}),
          icanhazdadjoke: z
            .object({
              host: z.string().default("icanhazdadjoke.com"),
              path: z.string().nullish(),
              port: z.coerce.number().min(0).max(65535).nullish(),
              scheme: z.string().default("https"),
            })
            .prefault({}),
          loris: z
            .object({
              host: z.string().default("localhost"),
              path: z.string().nullish(),
              port: z.coerce
                .number()
                .min(0)
                .max(65535)
                .nullish()
                .default(10400),
              scheme: z.string().default("http"),
            })
            .prefault({}),
          octopus: z
            .object({
              host: z.string().default("localhost"),
              path: z.string().nullish(),
              port: z.coerce
                .number()
                .min(0)
                .max(65535)
                .nullish()
                .default(10300),
              scheme: z.string().default("http"),
            })
            .prefault({}),
          whip: z
            .object({
              host: z.string().default("localhost"),
              path: z.string().nullish(),
              port: z.coerce
                .number()
                .min(0)
                .max(65535)
                .nullish()
                .default(10401),
              scheme: z.string().default("http"),
            })
            .prefault({}),
        })
        .prefault({}),
      debug: z.stringbool().default(true),
      identity: z
        .object({
          users: z
            .object({
              debug: z
                .object({
                  id: z.string().default("debug"),
                  traits: z
                    .object({
                      locales: z
                        .object({
                          preferred: z
                            .string()
                            .nullish()
                            .transform((value) => value ?? undefined),
                        })
                        .optional(),
                      names: z
                        .object({
                          display: z.string().default("Debug User"),
                        })
                        .prefault({}),
                      pictures: z
                        .object({
                          profile: z
                            .object({
                              url: z
                                .url()
                                .nullish()
                                .transform((value) => value ?? undefined),
                            })
                            .optional(),
                        })
                        .optional(),
                    })
                    .prefault({}),
                })
                .prefault({}),
            })
            .prefault({}),
        })
        .prefault({}),
      localization: z
        .object({
          locales: z
            .object({
              default: z
                .enum(commonLocalizationConstants.locales.supported)
                .default("pl"),
            })
            .prefault({}),
        })
        .prefault({}),
      server: z
        .object({
          host: z.string().default("0.0.0.0"),
          port: z.coerce.number().min(0).max(65535).default(10410),
        })
        .prefault({}),
      srt: z
        .object({
          octopus: z
            .object({
              host: z.string().default("localhost"),
              latency: z.iso.duration().default("PT0.2S"),
              port: z.coerce.number().min(0).max(65535).default(10300),
            })
            .prefault({}),
        })
        .prefault({}),
      urls: z
        .object({
          orchid: z
            .object({
              host: z.string().default("localhost"),
              path: z.string().nullish(),
              port: z.coerce
                .number()
                .min(0)
                .max(65535)
                .nullish()
                .default(20120),
              scheme: z.string().default("http"),
            })
            .prefault({}),
          sunflower: z
            .object({
              host: z.string().default("localhost"),
              path: z.string().nullish(),
              port: z.coerce
                .number()
                .min(0)
                .max(65535)
                .nullish()
                .default(30000),
              scheme: z.string().default("http"),
            })
            .prefault({}),
        })
        .prefault({}),
    })
    .prefault({}),
};
