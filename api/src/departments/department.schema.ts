import * as Joi from 'joi';

export const departmentSchema = Joi.object({
  organization_id: Joi.number().integer().positive().required(),
  parent_id: Joi.number().integer().positive().allow(null).default(null),
  name: Joi.string().trim().min(1).max(255).required(),
  comment: Joi.string().trim().allow('', null).max(2000).default(null),
});

export const departmentListSchema = Joi.object({
  include_deleted: Joi.boolean().default(false),
  organization_id: Joi.number().integer().positive(),
});

export interface DepartmentInput {
  organization_id: number;
  parent_id: number | null;
  name: string;
  comment: string | null;
}

export interface DepartmentListQuery {
  include_deleted: boolean;
  organization_id?: number;
}

export interface Department extends DepartmentInput {
  id: number;
  organization_name: string;
  parent_name: string | null;
  deleted_at: Date | null;
}
