import * as JoiNamespace from 'joi';

const Joi = (JoiNamespace as any).default ?? JoiNamespace;

export const envValidationSchema = Joi.object({
  DATABASE_URL: Joi.string().required(),
});
