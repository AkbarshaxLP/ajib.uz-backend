import { IsArray, IsBoolean, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { toInstance, boolTransform } from '../../common/transforms';

class MobileDto {
  @ApiPropertyOptional() @IsBoolean() @Transform(boolTransform) button_kategories: boolean;
  @ApiPropertyOptional() @IsOptional() @IsString() support_link?: string;
}

class ServicesCenterDto {
  @ApiPropertyOptional() @IsOptional() @IsString() city?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() responsible_person?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() phone_number?: string;
}

class AboutCompanyDto {
  @ApiPropertyOptional() @IsOptional() @IsString() history?: string;
  @ApiPropertyOptional({ type: ServicesCenterDto })
  @IsOptional() @ValidateNested()
  @Transform(toInstance(ServicesCenterDto))
  services_center?: ServicesCenterDto;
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
  @IsOptional() @IsArray() @ValidateNested({ each: true })
  @Transform(toInstance(MobileDto))
  mobiles?: MobileDto[];

  @ApiPropertyOptional({ type: [AboutCompanyDto] })
  @IsOptional() @IsArray() @ValidateNested({ each: true })
  @Transform(toInstance(AboutCompanyDto))
  about_company?: AboutCompanyDto[];

  @ApiPropertyOptional({ type: SocialNetworksDto })
  @IsOptional() @ValidateNested()
  @Transform(toInstance(SocialNetworksDto))
  social_networks?: SocialNetworksDto;

  @ApiPropertyOptional({ type: ContactsDto })
  @IsOptional() @ValidateNested()
  @Transform(toInstance(ContactsDto))
  contacts?: ContactsDto;
}
