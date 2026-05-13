import { Body, Controller, Get, Put, UploadedFiles, UseInterceptors } from '@nestjs/common';
import { AnyFilesInterceptor } from '@nestjs/platform-express';
import { ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { MainPageService } from './main-page.service';
import { UpdateMainPageDto } from './dto/update-main-page.dto';
import { multerOptions, fileUrl } from '../upload/multer.config';
import { Auth } from '../auth/auth.decorator';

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
  @Auth()
  @ApiOperation({ summary: 'Update main page data' })
  @ApiConsumes('multipart/form-data', 'application/json')
  @UseInterceptors(AnyFilesInterceptor(multerOptions))
  update(@Body() dto: UpdateMainPageDto, @UploadedFiles() files: Express.Multer.File[]) {
    if (files?.length) {
      // hero_banner_images[0..n] → hero_banner[i].image по порядку
      const heroBannerFiles = files.filter((f) => f.fieldname === 'hero_banner_images');
      heroBannerFiles.forEach((file, i) => {
        if (!dto.hero_banner) dto.hero_banner = [];
        if (!dto.hero_banner[i]) dto.hero_banner[i] = {};
        dto.hero_banner[i].image = fileUrl(file);
      });

      // new_phone_images[0..n] → new_phones[i].image по порядку
      const newPhoneFiles = files.filter((f) => f.fieldname === 'new_phone_images');
      newPhoneFiles.forEach((file, i) => {
        if (!dto.new_phones) dto.new_phones = [];
        if (!dto.new_phones[i]) dto.new_phones[i] = {};
        dto.new_phones[i].image = fileUrl(file);
      });

      const middleFile = files.find((f) => f.fieldname === 'banners_middle');
      if (middleFile) {
        if (!dto.banners) dto.banners = {};
        dto.banners.middle = fileUrl(middleFile);
      }

      const footerFile = files.find((f) => f.fieldname === 'banners_footer');
      if (footerFile) {
        if (!dto.banners) dto.banners = {};
        dto.banners.footer = fileUrl(footerFile);
      }
    }

    return this.mainPageService.update(dto);
  }
}
