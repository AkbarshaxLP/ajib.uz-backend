import { Body, Controller, Get, Put, UseInterceptors } from '@nestjs/common';
import { AnyFilesInterceptor } from '@nestjs/platform-express';
import { ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { FooterService } from './footer.service';
import { UpdateFooterDto } from './dto/update-footer.dto';
import { multerOptions } from '../upload/multer.config';
import { Auth } from '../auth/auth.decorator';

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
  @Auth()
  @ApiOperation({ summary: 'Update footer data' })
  @ApiConsumes('multipart/form-data', 'application/json')
  @UseInterceptors(AnyFilesInterceptor(multerOptions))
  update(@Body() dto: UpdateFooterDto) {
    return this.footerService.update(dto);
  }
}
