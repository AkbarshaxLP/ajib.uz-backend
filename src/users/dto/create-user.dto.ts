import { IsString, IsNotEmpty, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateUserDto {
  @ApiProperty() @IsString() @IsNotEmpty() login: string;
  @ApiProperty({ minLength: 4 }) @IsString() @MinLength(4) password: string;
}
