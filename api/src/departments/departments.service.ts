import {
  BadRequestException, ConflictException, Injectable, NotFoundException,
} from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { Department, DepartmentInput } from './department.schema';

const SELECT_DEPARTMENT = `
  SELECT d.id, d.organization_id, o.name AS organization_name,
         d.parent_id, p.name AS parent_name, d.name, d.comment, d.deleted_at
  FROM departments d
  JOIN organizations o ON o.id = d.organization_id
  LEFT JOIN departments p ON p.id = d.parent_id`;

@Injectable()
export class DepartmentsService {
  constructor(private readonly db: DatabaseService) {}

  async findAll(includeDeleted: boolean, organizationId?: number): Promise<Department[]> {
    const { rows } = await this.db.query<Department>(
      `${SELECT_DEPARTMENT}
       WHERE ($1 OR d.deleted_at IS NULL)
         AND ($2::int IS NULL OR d.organization_id = $2)
       ORDER BY o.name, d.name, d.id`,
      [includeDeleted, organizationId ?? null],
    );
    return rows;
  }

  async findOne(id: number): Promise<Department> {
    const { rows } = await this.db.query<Department>(`${SELECT_DEPARTMENT} WHERE d.id = $1`, [id]);
    if (!rows[0]) throw new NotFoundException('Отдел не найден');
    return rows[0];
  }

  async create(input: DepartmentInput): Promise<Department> {
    await this.validateRelations(input, null);
    const { rows } = await this.db.query<{ id: number }>(
      `INSERT INTO departments (organization_id, parent_id, name, comment)
       VALUES ($1, $2, $3, $4) RETURNING id`,
      [input.organization_id, input.parent_id, input.name, input.comment],
    );
    return this.findOne(rows[0].id);
  }

  async update(id: number, input: DepartmentInput): Promise<Department> {
    const current = await this.findOne(id);
    if (current.deleted_at) throw new NotFoundException('Отдел не найден');
    await this.validateRelations(input, id);
    await this.db.query(
      `UPDATE departments SET organization_id = $2, parent_id = $3, name = $4, comment = $5
       WHERE id = $1`,
      [id, input.organization_id, input.parent_id, input.name, input.comment],
    );
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    const { rows } = await this.db.query<{ count: string }>(
      'SELECT count(*) FROM departments WHERE parent_id = $1 AND deleted_at IS NULL',
      [id],
    );
    if (Number(rows[0].count) > 0) {
      throw new ConflictException('Нельзя удалить отдел, в котором есть вложенные отделы');
    }
    const result = await this.db.query(
      'UPDATE departments SET deleted_at = now() WHERE id = $1 AND deleted_at IS NULL',
      [id],
    );
    if (result.rowCount === 0) throw new NotFoundException('Отдел не найден');
  }

  private async validateRelations(input: DepartmentInput, selfId: number | null): Promise<void> {
    const organization = await this.db.query(
      'SELECT 1 FROM organizations WHERE id = $1 AND deleted_at IS NULL',
      [input.organization_id],
    );
    if (organization.rowCount === 0) throw new BadRequestException('Организация не найдена');
    if (input.parent_id === null) return;
    if (input.parent_id === selfId) {
      throw new BadRequestException('Отдел не может быть родителем самого себя');
    }
    const parent = await this.db.query(
      `SELECT 1 FROM departments
       WHERE id = $1 AND organization_id = $2 AND deleted_at IS NULL`,
      [input.parent_id, input.organization_id],
    );
    if (parent.rowCount === 0) {
      throw new BadRequestException('Родительский отдел не найден в выбранной организации');
    }
    if (selfId !== null) {
      const cycle = await this.db.query(
        `WITH RECURSIVE ancestors AS (
           SELECT id, parent_id FROM departments WHERE id = $1
           UNION
           SELECT d.id, d.parent_id FROM departments d JOIN ancestors a ON d.id = a.parent_id
         )
         SELECT 1 FROM ancestors WHERE id = $2`,
        [input.parent_id, selfId],
      );
      if (cycle.rowCount !== 0) {
        throw new BadRequestException('Родителем нельзя назначить вложенный отдел');
      }
    }
  }
}
