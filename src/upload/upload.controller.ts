import {
  BadRequestException,
  Controller,
  Delete,
  NotFoundException,
  Param,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiOperation, ApiParam, ApiBody, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { multerOptions, fileUrl } from './multer.config';
import { unlink } from 'fs/promises';
import { join, basename } from 'path';
import { existsSync } from 'fs';
import { Auth } from '../auth/auth.decorator';

@ApiTags('Upload')
@Controller('api/v1/upload')
export class UploadController {
  @Post()
  @Auth()
  @ApiOperation({ summary: 'Upload an image file' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: { file: { type: 'string', format: 'binary' } },
    },
  })
  @UseInterceptors(FileInterceptor('file', multerOptions))
  uploadFile(@UploadedFile() file: Express.Multer.File) {
    return { url: fileUrl(file) };
  }

  @Delete(':filename')
  @Auth()
  @ApiOperation({ summary: 'Delete an uploaded image by filename' })
  @ApiParam({ name: 'filename', example: 'uuid.jpg' })
  async deleteFile(@Param('filename') filename: string) {
    // защита от path traversal
    if (basename(filename) !== filename || filename.includes('/') || filename.includes('\\')) {
      throw new BadRequestException('Invalid filename');
    }

    const filePath = join(process.cwd(), 'uploads', filename);

    if (!existsSync(filePath)) {
      throw new NotFoundException(`File "${filename}" not found`);
    }

    await unlink(filePath);
    return { message: `File "${filename}" deleted` };
  }
}
