import { IsArray, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { toInstance } from '../../common/transforms';

class HeroBannerDto {
  @ApiPropertyOptional() @IsOptional() @IsString() image?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() model_id?: string;
}

class NewPhoneDto {
  @ApiPropertyOptional() @IsOptional() @IsString() image?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() phone_id?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() model_name?: string;
}

class BannersDto {
  @ApiPropertyOptional() @IsOptional() @IsString() middle?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() footer?: string;
}

export class UpdateMainPageDto {
  @ApiPropertyOptional({ type: [HeroBannerDto] })
  @IsOptional() @IsArray() @ValidateNested({ each: true })
  @Transform(toInstance(HeroBannerDto))
  hero_banner?: HeroBannerDto[];

  @ApiPropertyOptional({ type: [NewPhoneDto] })
  @IsOptional() @IsArray() @ValidateNested({ each: true })
  @Transform(toInstance(NewPhoneDto))
  new_phones?: NewPhoneDto[];

  @ApiPropertyOptional({ type: BannersDto })
  @IsOptional() @ValidateNested()
  @Transform(toInstance(BannersDto))
  banners?: BannersDto;
}

export { HeroBannerDto, NewPhoneDto, BannersDto };
