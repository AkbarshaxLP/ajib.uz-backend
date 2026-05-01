import { Module, OnModuleInit } from '@nestjs/common';
import { UploadController } from './upload.controller';
import { mkdirSync } from 'fs';

@Module({ controllers: [UploadController] })
export class UploadModule implements OnModuleInit {
  onModuleInit() {
    mkdirSync('./uploads', { recursive: true });
  }
}
