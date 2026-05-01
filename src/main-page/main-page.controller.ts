import { Body, Controller, Get, Put } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { MainPageService } from './main-page.service';
import { UpdateMainPageDto } from './dto/update-main-page.dto';

@ApiTags('Main Page')
@Controller('api/v1/main-page')
export class MainPageController {
  constructor(private readonly mainPageService: MainPageService) {}

  @Get()
  @ApiOperation({ summary: 'Get main page data' })
  get() {
    return this.mainPageService.get();
  }

  @Put()
  @ApiOperation({ summary: 'Update main page data' })
  update(@Body() dto: UpdateMainPageDto) {
    return this.mainPageService.update(dto);
  }
}
