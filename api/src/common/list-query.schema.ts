import * as Joi from 'joi';

export const listQuerySchema = Joi.object({
  include_deleted: Joi.boolean().default(false),
});

export interface ListQuery {
  include_deleted: boolean;
}
