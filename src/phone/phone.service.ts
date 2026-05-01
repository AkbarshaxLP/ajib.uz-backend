import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, ParametrsType } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePhoneDto } from './dto/create-phone.dto';

type PhoneWithRelations = Prisma.PhoneGetPayload<{
  include: {
    hero: true;
    characteristics: { include: { items: true } };
    parametrs: { include: { items: true } };
    middle_banner: true;
  };
}>;

const phoneInclude = {
  hero: true,
  characteristics: { include: { items: true } },
  parametrs: { include: { items: true } },
  middle_banner: true,
} satisfies Prisma.PhoneInclude;

@Injectable()
export class PhoneService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    const phones = await this.prisma.phone.findMany({ include: phoneInclude });
    return phones.map((p) => this.format(p));
  }

  async findById(id: number) {
    const phone = await this.prisma.phone.findUnique({ where: { id }, include: phoneInclude });
    if (!phone) throw new NotFoundException(`Phone #${id} not found`);
    return this.format(phone);
  }

  async create(dto: CreatePhoneDto) {
    const isSimple = dto.parametrs.type === ParametrsType.simple;
    const phone = await this.prisma.phone.create({
      data: {
        category: dto.category,
        phone_type: dto.phone_type,
        slug: dto.slug,
        model_name: dto.model_name,
        description: dto.description,
        buy_button_link: dto.buy_button_link,
        uzum_button_link: dto.uzum_button_link,
        price: dto.price,
        video: dto.video,
        footer_banner_image: dto.footer_banner_image,
        is_new: dto.is_new,
        hero: { create: dto.hero },
        characteristics: {
          create: {
            photos: dto.characteristics.photos,
            items: { create: dto.characteristics.items },
          },
        },
        parametrs: {
          create: {
            type: dto.parametrs.type,
            color1: isSimple ? '' : (dto.parametrs.data.color1 ?? ''),
            color2: isSimple ? '' : (dto.parametrs.data.color2 ?? ''),
            photo: dto.parametrs.data.photo,
            items: { create: dto.parametrs.data.items },
          },
        },
        middle_banner: { create: dto.middle_banner },
      },
      include: phoneInclude,
    });
    return this.format(phone);
  }

  async update(id: number, dto: Partial<CreatePhoneDto>) {
    const existing = await this.prisma.phone.findUnique({ where: { id }, include: phoneInclude });
    if (!existing) throw new NotFoundException(`Phone #${id} not found`);

    const { hero, characteristics, parametrs, middle_banner, ...scalar } = dto;

    await this.prisma.phone.update({
      where: { id },
      data: {
        ...scalar,
        ...(hero && { hero: { update: hero } }),
        ...(characteristics && {
          characteristics: {
            update: {
              photos: characteristics.photos,
              ...(characteristics.items && {
                items: { deleteMany: {}, create: characteristics.items },
              }),
            },
          },
        }),
        ...(parametrs && {
          parametrs: {
            update: {
              type: parametrs.type,
              color1: parametrs.type === ParametrsType.simple ? '' : (parametrs.data?.color1 ?? existing.parametrs?.color1 ?? ''),
              color2: parametrs.type === ParametrsType.simple ? '' : (parametrs.data?.color2 ?? existing.parametrs?.color2 ?? ''),
              ...(parametrs.data?.photo && { photo: parametrs.data.photo }),
              ...(parametrs.data?.items && {
                items: { deleteMany: {}, create: parametrs.data.items },
              }),
            },
          },
        }),
        ...(middle_banner && { middle_banner: { update: middle_banner } }),
      },
    });

    return this.findById(id);
  }

  async remove(id: number) {
    const existing = await this.prisma.phone.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException(`Phone #${id} not found`);
    await this.prisma.phone.delete({ where: { id } });
    return { message: `Phone #${id} deleted` };
  }

  private format(phone: PhoneWithRelations) {
    const isSimple = phone.parametrs?.type === ParametrsType.simple;
    return {
      id: phone.id,
      category: phone.category,
      phone_type: phone.phone_type,
      slug: phone.slug,
      model_name: phone.model_name,
      description: phone.description,
      buy_button_link: phone.buy_button_link,
      uzum_button_link: phone.uzum_button_link,
      price: phone.price,
      hero: phone.hero
        ? { photo: phone.hero.photo, description: phone.hero.description }
        : null,
      characteristics: phone.characteristics
        ? {
            photos: phone.characteristics.photos,
            items: phone.characteristics.items.map(({ key, value }) => ({ key, value })),
          }
        : null,
      parametrs: phone.parametrs
        ? {
            type: phone.parametrs.type,
            data: {
              color1: isSimple ? '' : phone.parametrs.color1,
              color2: isSimple ? '' : phone.parametrs.color2,
              photo: phone.parametrs.photo,
              items: phone.parametrs.items.map(({ title, value }) => ({ title, value })),
            },
          }
        : null,
      video: phone.video,
      middle_banner: phone.middle_banner
        ? {
            image: phone.middle_banner.image,
            title: phone.middle_banner.title,
            buy_button: phone.middle_banner.buy_button,
          }
        : null,
      footer_banner_image: phone.footer_banner_image,
      is_new: phone.is_new,
    };
  }
}
