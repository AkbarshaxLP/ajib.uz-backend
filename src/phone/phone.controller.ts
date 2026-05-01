import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { PhoneService } from './phone.service';
import { CreatePhoneDto } from './dto/create-phone.dto';

@ApiTags('Phone')
@Controller('api/v1/phone')
export class PhoneController {
  constructor(private readonly phoneService: PhoneService) {}

  @Get()
  @ApiOperation({ summary: 'Get all phones' })
  findAll() {
    return this.phoneService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get phone by ID' })
  @ApiParam({ name: 'id', type: Number })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.phoneService.findById(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new phone' })
  create(@Body() dto: CreatePhoneDto) {
    return this.phoneService.create(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update phone by ID' })
  @ApiParam({ name: 'id', type: Number })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: Partial<CreatePhoneDto>) {
    return this.phoneService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete phone by ID' })
  @ApiParam({ name: 'id', type: Number })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.phoneService.remove(id);
  }
}
