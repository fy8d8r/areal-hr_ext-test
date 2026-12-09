import {
  Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Post, Put, Query,
} from '@nestjs/common';
import { JoiValidationPipe } from '../common/joi-validation.pipe';
import {
  DepartmentInput, DepartmentListQuery, departmentListSchema, departmentSchema,
} from './department.schema';
import { DepartmentsService } from './departments.service';

@Controller('departments')
export class DepartmentsController {
  constructor(private readonly service: DepartmentsService) {}

  @Get()
  findAll(@Query(new JoiValidationPipe(departmentListSchema)) query: DepartmentListQuery) {
    return this.service.findAll(query.include_deleted, query.organization_id);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Post()
  create(@Body(new JoiValidationPipe(departmentSchema)) body: DepartmentInput) {
    return this.service.create(body);
  }

  @Put(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body(new JoiValidationPipe(departmentSchema)) body: DepartmentInput,
  ) {
    return this.service.update(id, body);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
