import * as Joi from 'joi';

export const organizationSchema = Joi.object({
  name: Joi.string().trim().min(1).max(255).required(),
  comment: Joi.string().trim().allow('', null).max(2000).default(null),
});

export interface OrganizationInput {
  name: string;
  comment: string | null;
}

export interface Organization extends OrganizationInput {
  id: number;
  deleted_at: Date | null;
}
