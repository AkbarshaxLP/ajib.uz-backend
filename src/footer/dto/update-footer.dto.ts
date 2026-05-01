import { IsArray, IsBoolean, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

class MobileDto {
  @ApiPropertyOptional() @IsBoolean() button_kategories: boolean;
  @ApiPropertyOptional() @IsOptional() @IsString() support_link?: string;
}

class ServicesCenterDto {
  @ApiPropertyOptional() @IsOptional() @IsString() city?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() responsible_person?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() phone_number?: string;
}

class AboutCompanyDto {
  @ApiPropertyOptional() @IsOptional() @IsString() history?: string;
  @ApiPropertyOptional({ type: ServicesCenterDto }) @IsOptional() @ValidateNested() @Type(() => ServicesCenterDto) services_center?: ServicesCenterDto;
  @ApiPropertyOptional() @IsOptional() @IsString() blog?: string;
}

class SocialNetworksDto {
  @ApiPropertyOptional() @IsOptional() @IsString() network_link?: string;
}

class ContactsDto {
  @ApiPropertyOptional() @IsOptional() @IsString() name?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() phone?: string;
}

export class UpdateFooterDto {
  @ApiPropertyOptional() @IsOptional() @IsString() title?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() phone_number?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() email?: string;

  @ApiPropertyOptional({ type: [MobileDto] })
  @IsOptional() @IsArray() @ValidateNested({ each: true }) @Type(() => MobileDto)
  mobiles?: MobileDto[];

  @ApiPropertyOptional({ type: [AboutCompanyDto] })
  @IsOptional() @IsArray() @ValidateNested({ each: true }) @Type(() => AboutCompanyDto)
  about_company?: AboutCompanyDto[];

  @ApiPropertyOptional({ type: SocialNetworksDto })
  @IsOptional() @ValidateNested() @Type(() => SocialNetworksDto)
  social_networks?: SocialNetworksDto;

  @ApiPropertyOptional({ type: ContactsDto })
  @IsOptional() @ValidateNested() @Type(() => ContactsDto)
  contacts?: ContactsDto;
}
