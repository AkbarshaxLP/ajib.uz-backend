import { Body, Controller, Get, Put } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { FooterService } from './footer.service';
import { UpdateFooterDto } from './dto/update-footer.dto';

@ApiTags('Footer')
@Controller('api/v1/footer')
export class FooterController {
  constructor(private readonly footerService: FooterService) {}

  @Get()
  @ApiOperation({ summary: 'Get footer data' })
  get() {
    return this.footerService.get();
  }

  @Put()
  @ApiOperation({ summary: 'Update footer data' })
  update(@Body() dto: UpdateFooterDto) {
    return this.footerService.update(dto);
  }
}
