import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { Organization, OrganizationInput } from './organization.schema';

@Injectable()
export class OrganizationsService {
  constructor(private readonly db: DatabaseService) {}

  async findAll(includeDeleted: boolean): Promise<Organization[]> {
    const { rows } = await this.db.query<Organization>(
      `SELECT id, name, comment, deleted_at FROM organizations
       WHERE $1 OR deleted_at IS NULL ORDER BY name, id`,
      [includeDeleted],
    );
    return rows;
  }

  async findOne(id: number): Promise<Organization> {
    const { rows } = await this.db.query<Organization>(
      'SELECT id, name, comment, deleted_at FROM organizations WHERE id = $1',
      [id],
    );
    if (!rows[0]) throw new NotFoundException('Организация не найдена');
    return rows[0];
  }

  async create(input: OrganizationInput): Promise<Organization> {
    const { rows } = await this.db.query<Organization>(
      `INSERT INTO organizations (name, comment) VALUES ($1, $2)
       RETURNING id, name, comment, deleted_at`,
      [input.name, input.comment],
    );
    return rows[0];
  }

  async update(id: number, input: OrganizationInput): Promise<Organization> {
    const { rows } = await this.db.query<Organization>(
      `UPDATE organizations SET name = $2, comment = $3
       WHERE id = $1 AND deleted_at IS NULL
       RETURNING id, name, comment, deleted_at`,
      [id, input.name, input.comment],
    );
    if (!rows[0]) throw new NotFoundException('Организация не найдена');
    return rows[0];
  }

  async remove(id: number): Promise<void> {
    const { rows } = await this.db.query<{ count: string }>(
      'SELECT count(*) FROM departments WHERE organization_id = $1 AND deleted_at IS NULL',
      [id],
    );
    if (Number(rows[0].count) > 0) {
      throw new ConflictException('Нельзя удалить организацию, в которой есть отделы');
    }
    const result = await this.db.query(
      'UPDATE organizations SET deleted_at = now() WHERE id = $1 AND deleted_at IS NULL',
      [id],
    );
    if (result.rowCount === 0) throw new NotFoundException('Организация не найдена');
  }
}
