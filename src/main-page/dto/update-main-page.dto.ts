import { IsArray, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

class HeroBannerDto {
  @ApiPropertyOptional() @IsString() image: string;
  @ApiPropertyOptional() @IsString() model_id: string;
  @ApiPropertyOptional() @IsString() model_slug: string;
}

class NewPhoneDto {
  @ApiPropertyOptional() @IsString() image: string;
  @ApiPropertyOptional() @IsString() phone_id: string;
  @ApiPropertyOptional() @IsString() slug: string;
  @ApiPropertyOptional() @IsString() model_name: string;
}

class BannersDto {
  @ApiPropertyOptional() @IsOptional() @IsString() middle?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() footer?: string;
}

export class UpdateMainPageDto {
  @ApiPropertyOptional({ type: [HeroBannerDto] })
  @IsOptional() @IsArray() @ValidateNested({ each: true }) @Type(() => HeroBannerDto)
  hero_banner?: HeroBannerDto[];

  @ApiPropertyOptional({ type: [NewPhoneDto] })
  @IsOptional() @IsArray() @ValidateNested({ each: true }) @Type(() => NewPhoneDto)
  new_phones?: NewPhoneDto[];

  @ApiPropertyOptional({ type: BannersDto })
  @IsOptional() @ValidateNested() @Type(() => BannersDto)
  banners?: BannersDto;
}
