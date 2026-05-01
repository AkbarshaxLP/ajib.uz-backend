import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateMainPageDto } from './dto/update-main-page.dto';

type ConfigWithRelations = Prisma.MainPageConfigGetPayload<{
  include: { hero_banners: true; new_phones: true };
}>;

const configInclude = {
  hero_banners: true,
  new_phones: true,
} satisfies Prisma.MainPageConfigInclude;

@Injectable()
export class MainPageService {
  constructor(private readonly prisma: PrismaService) {}

  async get() {
    let config = await this.prisma.mainPageConfig.findFirst({ include: configInclude });
    if (!config) {
      config = await this.prisma.mainPageConfig.create({ data: {}, include: configInclude });
    }
    return this.format(config);
  }

  async update(dto: UpdateMainPageDto) {
    let config = await this.prisma.mainPageConfig.findFirst({ include: configInclude });
    if (!config) {
      config = await this.prisma.mainPageConfig.create({ data: {}, include: configInclude });
    }

    const updated = await this.prisma.mainPageConfig.update({
      where: { id: config.id },
      data: {
        ...(dto.banners?.middle !== undefined && { banners_middle: dto.banners.middle }),
        ...(dto.banners?.footer !== undefined && { banners_footer: dto.banners.footer }),
        ...(dto.hero_banner && {
          hero_banners: {
            deleteMany: {},
            create: dto.hero_banner.map((b) => ({
              image: b.image,
              model_id: b.model_id,
              model_slug: b.model_slug,
            })),
          },
        }),
        ...(dto.new_phones && {
          new_phones: {
            deleteMany: {},
            create: dto.new_phones.map((p) => ({
              image: p.image,
              phone_id: p.phone_id,
              slug: p.slug,
              model_name: p.model_name,
            })),
          },
        }),
      },
      include: configInclude,
    });

    return this.format(updated);
  }

  private format(config: ConfigWithRelations) {
    return {
      hero_banner: config.hero_banners.map((b) => ({
        image: b.image,
        model: { id: b.model_id, slug: b.model_slug },
      })),
      new_phones: config.new_phones.map((p) => ({
        image: p.image,
        id: p.phone_id,
        slug: p.slug,
        model_name: p.model_name,
      })),
      banners: {
        middle: config.banners_middle ?? '',
        footer: config.banners_footer ?? '',
      },
    };
  }
}
