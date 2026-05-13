import { Body, Controller, Delete, Get, Logger, Param, ParseIntPipe, Patch, Post, UploadedFiles, UseInterceptors } from '@nestjs/common';
import { AnyFilesInterceptor } from '@nestjs/platform-express';
import { ApiConsumes, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { PhoneService } from './phone.service';
import { CreatePhoneDto } from './dto/create-phone.dto';
import { UpdatePhoneDto } from './dto/update-phone.dto';
import { multerOptions, fileUrl } from '../upload/multer.config';
import { Auth } from '../auth/auth.decorator';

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
  @Auth()
  @ApiOperation({ summary: 'Create a new phone' })
  @ApiConsumes('multipart/form-data', 'application/json')
  @UseInterceptors(AnyFilesInterceptor(multerOptions))
  create(@Body() dto: CreatePhoneDto, @UploadedFiles() files: Express.Multer.File[]) {
    this.applyFiles(dto, files);
    return this.phoneService.create(dto);
  }

  @Patch(':id')
  @Auth()
  @ApiOperation({ summary: 'Update phone by ID' })
  @ApiParam({ name: 'id', type: Number })
  @ApiConsumes('multipart/form-data', 'application/json')
  @UseInterceptors(AnyFilesInterceptor(multerOptions))
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdatePhoneDto,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    this.applyFiles(dto, files);
    return this.phoneService.update(id, dto);
  }

  @Delete(':id')
  @Auth()
  @ApiOperation({ summary: 'Delete phone by ID' })
  @ApiParam({ name: 'id', type: Number })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.phoneService.remove(id);
  }

  private readonly logger = new Logger(PhoneController.name);

  private applyFiles(dto: CreatePhoneDto | UpdatePhoneDto, files: Express.Multer.File[]) {
    files = files ?? [];

    this.logger.debug(`Uploaded fields: ${files.map(f => f.fieldname).join(', ')}`);

    const get = (name: string) => files.find(f => f.fieldname === name);

    const heroPhoto = get('hero_photo');
    if (heroPhoto) {
      if (!dto.hero) dto.hero = {} as any;
      (dto.hero as any).photo = fileUrl(heroPhoto);
    }

    const parametrsPhoto = get('parametrs_photo');
    if (parametrsPhoto) {
      if (!dto.parametrs) dto.parametrs = {} as any;
      if (!(dto.parametrs as any).data) (dto.parametrs as any).data = {};
      (dto.parametrs as any).data.photo = fileUrl(parametrsPhoto);
    }

    const footerBannerImage = get('footer_banner_image');
    if (footerBannerImage) {
      dto.footer_banner_image = fileUrl(footerBannerImage);
    }

    const middleBannerImage = get('middle_banner_image');
    if (middleBannerImage) {
      if (!dto.middle_banner) dto.middle_banner = {} as any;
      (dto.middle_banner as any).image = fileUrl(middleBannerImage);
    }

    const reserved = new Set(['hero_photo', 'parametrs_photo', 'footer_banner_image', 'middle_banner_image']);
    const charPhotos = files.filter(f => !reserved.has(f.fieldname));
    const charItems = (dto as any).characteristics_items ?? [];

    if (charPhotos.length || charItems.length) {
      dto.characteristics = {
        photos: charPhotos.map(fileUrl),
        items: charItems,
      } as any;
    }

    this.logger.debug(`dto.characteristics.photos: ${JSON.stringify((dto.characteristics as any)?.photos)}`);
  }
}
