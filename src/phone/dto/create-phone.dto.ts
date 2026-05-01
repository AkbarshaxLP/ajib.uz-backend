import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateNested,
  IsArray,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PhoneType, ParametrsType } from '@prisma/client';

class HeroDto {
  @ApiProperty() @IsString() @IsNotEmpty() photo: string;
  @ApiProperty() @IsString() @IsNotEmpty() description: string;
}

class CharacteristicsItemDto {
  @ApiProperty() @IsString() @IsNotEmpty() key: string;
  @ApiProperty() @IsString() @IsNotEmpty() value: string;
}

class CharacteristicsDto {
  @ApiProperty({ type: [String] }) @IsArray() @IsString({ each: true }) photos: string[];
  @ApiProperty({ type: [CharacteristicsItemDto] })
  @IsArray() @ValidateNested({ each: true }) @Type(() => CharacteristicsItemDto)
  items: CharacteristicsItemDto[];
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
  @ApiProperty() @IsBoolean() buy_button: boolean;
}

export class CreatePhoneDto {
  @ApiProperty() @IsInt() category: number;
  @ApiProperty({ enum: PhoneType }) @IsEnum(PhoneType) phone_type: PhoneType;
  @ApiProperty() @IsString() @IsNotEmpty() slug: string;
  @ApiProperty() @IsString() @IsNotEmpty() model_name: string;
  @ApiProperty() @IsString() @IsNotEmpty() description: string;
  @ApiPropertyOptional() @IsOptional() @IsString() buy_button_link?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() uzum_button_link?: string;
  @ApiProperty() @IsString() @IsNotEmpty() price: string;
  @ApiPropertyOptional() @IsOptional() @IsString() video?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() footer_banner_image?: string;
  @ApiProperty() @IsBoolean() is_new: boolean;
  @ApiProperty({ type: HeroDto }) @ValidateNested() @Type(() => HeroDto) hero: HeroDto;
  @ApiProperty({ type: CharacteristicsDto }) @ValidateNested() @Type(() => CharacteristicsDto) characteristics: CharacteristicsDto;
  @ApiProperty({ type: ParametrsDto }) @ValidateNested() @Type(() => ParametrsDto) parametrs: ParametrsDto;
  @ApiProperty({ type: MiddleBannerDto }) @ValidateNested() @Type(() => MiddleBannerDto) middle_banner: MiddleBannerDto;
}
