import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateNested,
  IsArray,
  Min,
} from 'class-validator';
import { Type, Transform } from 'class-transformer';
import { ApiHideProperty, ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PhoneType, ParametrsType } from '@prisma/client';
import { toInstance, boolTransform } from '../../common/transforms';

class HeroDto {
  @ApiProperty() @IsString() @IsNotEmpty() photo: string;
  @ApiProperty() @IsString() @IsNotEmpty() description: string;
}

class CharacteristicsItemDto {
  @ApiProperty() @IsString() @IsNotEmpty() key: string;
  @ApiProperty() @IsString() @IsNotEmpty() value: string;
}

class CharacteristicsDto {
  @IsOptional() @IsArray() @IsString({ each: true }) photos?: string[];
  @IsOptional() @IsArray() @ValidateNested({ each: true }) @Type(() => CharacteristicsItemDto)
  items?: CharacteristicsItemDto[];
}

class ParametrsItemDto {
  @ApiProperty() @IsString() @IsNotEmpty() title: string;
  @ApiProperty() @IsString() @IsNotEmpty() value: string;
}

class ParametrsDataDto {
  @ApiPropertyOptional() @IsOptional() @IsString() color1?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() color2?: string;
  @ApiProperty() @IsString() @IsNotEmpty() photo: string;
  @ApiProperty({ type: [ParametrsItemDto] })
  @IsArray() @ValidateNested({ each: true }) @Type(() => ParametrsItemDto)
  items: ParametrsItemDto[];
}

class ParametrsDto {
  @ApiProperty({ enum: ParametrsType }) @IsEnum(ParametrsType) type: ParametrsType;
  @ApiProperty({ type: ParametrsDataDto }) @ValidateNested() @Type(() => ParametrsDataDto) data: ParametrsDataDto;
}

class MiddleBannerDto {
  @ApiProperty() @IsString() @IsNotEmpty() image: string;
  @ApiProperty() @IsString() @IsNotEmpty() title: string;
  @ApiProperty() @IsBoolean()
  @Transform(({ value }) => {
    if (typeof value === 'boolean') return value;
    return value === 'true' || value === '1';
  })
  buy_button: boolean;
}


export class CreatePhoneDto {
  @ApiProperty({ description: 'Category ID' }) @IsInt() @Min(1) category_id: number;
  @ApiProperty({ enum: PhoneType }) @IsEnum(PhoneType) phone_type: PhoneType;
  @ApiProperty() @IsString() @IsNotEmpty() model_name: string;
  @ApiProperty() @IsString() @IsNotEmpty() description: string;
  @ApiPropertyOptional() @IsOptional() @IsString() buy_button_link?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() uzum_button_link?: string;
  @ApiProperty() @IsString() @IsNotEmpty() price: string;
  @ApiPropertyOptional() @IsOptional() @IsString() video?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() footer_banner_image?: string;
  @ApiProperty() @IsBoolean() @Transform(boolTransform) is_new: boolean;

  @ApiProperty({ type: HeroDto })
  @ValidateNested()
  @Transform(toInstance(HeroDto))
  hero: HeroDto;

  @ApiPropertyOptional({ description: 'JSON array: [{"key":"...","value":"..."}]' })
  @IsOptional()
  @Transform(({ value }) => {
    if (!value) return [];
    const parsed = typeof value === 'string' ? JSON.parse(value) : value;
    return Array.isArray(parsed) ? parsed : [];
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CharacteristicsItemDto)
  characteristics_items?: CharacteristicsItemDto[];

  @ApiHideProperty()
  @IsOptional()
  characteristics?: CharacteristicsDto;

  @ApiProperty({ type: ParametrsDto })
  @ValidateNested()
  @Transform(toInstance(ParametrsDto))
  parametrs: ParametrsDto;

  @ApiProperty({ type: MiddleBannerDto })
  @ValidateNested()
  @Transform(toInstance(MiddleBannerDto))
  middle_banner: MiddleBannerDto;
}
