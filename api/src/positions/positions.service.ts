import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { Position, PositionInput } from './position.schema';

@Injectable()
export class PositionsService {
  constructor(private readonly db: DatabaseService) {}

  async findAll(includeDeleted: boolean): Promise<Position[]> {
    const { rows } = await this.db.query<Position>(
      `SELECT id, name, deleted_at FROM positions
       WHERE $1 OR deleted_at IS NULL ORDER BY name, id`,
      [includeDeleted],
    );
    return rows;
  }

  async findOne(id: number): Promise<Position> {
    const { rows } = await this.db.query<Position>(
      'SELECT id, name, deleted_at FROM positions WHERE id = $1',
      [id],
    );
    if (!rows[0]) throw new NotFoundException('Должность не найдена');
    return rows[0];
  }

  async create(input: PositionInput): Promise<Position> {
    const { rows } = await this.db.query<Position>(
      'INSERT INTO positions (name) VALUES ($1) RETURNING id, name, deleted_at',
      [input.name],
    );
    return rows[0];
  }

  async update(id: number, input: PositionInput): Promise<Position> {
    const { rows } = await this.db.query<Position>(
      `UPDATE positions SET name = $2 WHERE id = $1 AND deleted_at IS NULL
       RETURNING id, name, deleted_at`,
      [id, input.name],
    );
    if (!rows[0]) throw new NotFoundException('Должность не найдена');
    return rows[0];
  }

  async remove(id: number): Promise<void> {
    const result = await this.db.query(
      'UPDATE positions SET deleted_at = now() WHERE id = $1 AND deleted_at IS NULL',
      [id],
    );
    if (result.rowCount === 0) throw new NotFoundException('Должность не найдена');
  }
}
