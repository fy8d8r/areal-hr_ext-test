import {
  Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Post, Put, Query,
} from '@nestjs/common';
import { JoiValidationPipe } from '../common/joi-validation.pipe';
import { ListQuery, listQuerySchema } from '../common/list-query.schema';
import { OrganizationInput, organizationSchema } from './organization.schema';
import { OrganizationsService } from './organizations.service';

@Controller('organizations')
export class OrganizationsController {
  constructor(private readonly service: OrganizationsService) {}

  @Get()
  findAll(@Query(new JoiValidationPipe(listQuerySchema)) query: ListQuery) {
    return this.service.findAll(query.include_deleted);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Post()
  create(@Body(new JoiValidationPipe(organizationSchema)) body: OrganizationInput) {
    return this.service.create(body);
  }

  @Put(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body(new JoiValidationPipe(organizationSchema)) body: OrganizationInput,
  ) {
    return this.service.update(id, body);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
