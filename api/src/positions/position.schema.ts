import * as Joi from 'joi';

export const positionSchema = Joi.object({
  name: Joi.string().trim().min(1).max(255).required(),
});

export interface PositionInput {
  name: string;
}

export interface Position extends PositionInput {
  id: number;
  deleted_at: Date | null;
}
