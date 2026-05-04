import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { PhoneModule } from './phone/phone.module';
import { MainPageModule } from './main-page/main-page.module';
import { FooterModule } from './footer/footer.module';
import { UploadModule } from './upload/upload.module';
import { DictionaryModule } from './dictionary/dictionary.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    PhoneModule,
    MainPageModule,
    FooterModule,
    UploadModule,
    DictionaryModule,
  ],
})
export class AppModule {}
