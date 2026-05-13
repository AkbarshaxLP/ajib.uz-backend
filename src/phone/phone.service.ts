import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, ParametrsType } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePhoneDto } from './dto/create-phone.dto';
import { UpdatePhoneDto } from './dto/update-phone.dto';
import { removeUploadedFiles } from '../upload/multer.config';

type PhoneWithRelations = Prisma.PhoneGetPayload<{
  include: {
    category: true;
    hero: true;
    characteristics: { include: { items: true } };
    parametrs: { include: { items: true } };
    middle_banner: true;
  };
}>;

const phoneInclude = {
  category: true,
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
    const isSimple = dto.parametrs?.type === ParametrsType.simple;
    const hasValidParametrs = !!(dto.parametrs && dto.parametrs.type);
    const orphanedPhoto = !hasValidParametrs && dto.parametrs?.data?.photo;
    try {
      const phone = await this.prisma.phone.create({
        data: {
          category_id: dto.category_id,
          phone_type: dto.phone_type,
          model_name: dto.model_name,
          description: dto.description,
          buy_button_link: dto.buy_button_link,
          uzum_button_link: dto.uzum_button_link,
          price: dto.price,
          video: dto.video,
          footer_banner_image: dto.footer_banner_image,
          is_new: dto.is_new,
          ...(dto.hero && { hero: { create: dto.hero } }),
          ...(dto.characteristics && {
            characteristics: {
              create: {
                photos: dto.characteristics.photos ?? [],
                ...(dto.characteristics.items?.length && {
                  items: { create: dto.characteristics.items },
                }),
              },
            },
          }),
          ...(hasValidParametrs && {
            parametrs: {
              create: {
                type: dto.parametrs!.type,
                color1: isSimple ? '' : (dto.parametrs!.data?.color1 ?? ''),
                color2: isSimple ? '' : (dto.parametrs!.data?.color2 ?? ''),
                photo: dto.parametrs!.data?.photo ?? '',
                ...(dto.parametrs!.data?.items?.length && {
                  items: { create: dto.parametrs!.data.items },
                }),
              },
            },
          }),
          ...(dto.middle_banner && { middle_banner: { create: dto.middle_banner } }),
        },
        include: phoneInclude,
      });
      if (orphanedPhoto) await removeUploadedFiles([orphanedPhoto]);
      return this.format(phone);
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError) {
        if (e.code === 'P2003') throw new NotFoundException(`Category #${dto.category_id} not found`);
      }
      throw e;
    }
  }

  async update(id: number, dto: UpdatePhoneDto) {
    const existing = await this.prisma.phone.findUnique({ where: { id }, include: phoneInclude });
    if (!existing) throw new NotFoundException(`Phone #${id} not found`);

    const { hero, characteristics, parametrs, middle_banner, characteristics_items: _ci, ...rawScalar } = dto ?? {};
    const scalar = Object.fromEntries(
      Object.entries(rawScalar).filter(([, v]) => v !== undefined),
    );

    await this.prisma.phone.update({
      where: { id },
      data: {
        ...scalar,
        ...(hero && {
          hero: {
            upsert: {
              create: {
                photo: hero.photo ?? existing.hero?.photo ?? null,
                description: hero.description ?? existing.hero?.description ?? null,
              },
              update: {
                ...(hero.photo && { photo: hero.photo }),
                ...(hero.description && { description: hero.description }),
              },
            },
          },
        }),
        ...(characteristics && {
          characteristics: {
            upsert: {
              create: {
                photos: characteristics.photos ?? [],
                ...(characteristics.items?.length && {
                  items: { create: characteristics.items },
                }),
              },
              update: {
                ...(characteristics.photos?.length && { photos: characteristics.photos }),
                ...(characteristics.items?.length && {
                  items: { deleteMany: {}, create: characteristics.items },
                }),
              },
            },
          },
        }),
        ...(parametrs && (parametrs.type ?? existing.parametrs?.type) && {
          parametrs: {
            upsert: {
              create: {
                type: (parametrs.type ?? existing.parametrs?.type) as ParametrsType,
                color1: (parametrs.type ?? existing.parametrs?.type) === ParametrsType.simple ? '' : (parametrs.data?.color1 ?? ''),
                color2: (parametrs.type ?? existing.parametrs?.type) === ParametrsType.simple ? '' : (parametrs.data?.color2 ?? ''),
                photo: parametrs.data?.photo ?? '',
                ...(parametrs.data?.items?.length && {
                  items: { create: parametrs.data.items },
                }),
              },
              update: {
                ...(parametrs.type !== undefined && { type: parametrs.type }),
                ...((parametrs.type ?? existing.parametrs?.type) !== ParametrsType.simple && parametrs.data?.color1 !== undefined && { color1: parametrs.data.color1 }),
                ...((parametrs.type ?? existing.parametrs?.type) !== ParametrsType.simple && parametrs.data?.color2 !== undefined && { color2: parametrs.data.color2 }),
                ...(parametrs.data?.photo && { photo: parametrs.data.photo }),
                ...(parametrs.data?.items && {
                  items: { deleteMany: {}, create: parametrs.data.items },
                }),
              },
            },
          },
        }),
        ...(middle_banner && {
          middle_banner: {
            upsert: {
              create: {
                image: middle_banner.image ?? existing.middle_banner?.image ?? null,
                title: middle_banner.title ?? existing.middle_banner?.title ?? null,
                buy_button: middle_banner.buy_button ?? existing.middle_banner?.buy_button ?? false,
              },
              update: {
                ...(middle_banner.image !== undefined && { image: middle_banner.image }),
                ...(middle_banner.title !== undefined && { title: middle_banner.title }),
                ...(middle_banner.buy_button !== undefined && { buy_button: middle_banner.buy_button }),
              },
            },
          },
        }),
      },
    });

    const oldImages: Array<string | null | undefined> = [];

    if ('footer_banner_image' in scalar && scalar.footer_banner_image !== existing.footer_banner_image) {
      oldImages.push(existing.footer_banner_image);
    }
    if (hero?.photo && hero.photo !== existing.hero?.photo) {
      oldImages.push(existing.hero?.photo);
    }
    if (parametrs?.data?.photo && parametrs.data.photo !== existing.parametrs?.photo) {
      const effectiveType = parametrs.type ?? existing.parametrs?.type;
      if (effectiveType) {
        oldImages.push(existing.parametrs?.photo);
      } else {
        oldImages.push(parametrs.data.photo);
      }
    }
    if (middle_banner?.image && middle_banner.image !== existing.middle_banner?.image) {
      oldImages.push(existing.middle_banner?.image);
    }
    if (characteristics?.photos?.length) {
      const newSet = new Set(characteristics.photos);
      for (const old of existing.characteristics?.photos ?? []) {
        if (!newSet.has(old)) oldImages.push(old);
      }
    }

    await removeUploadedFiles(oldImages);

    return this.findById(id);
  }

  async remove(id: number) {
    const existing = await this.prisma.phone.findUnique({ where: { id }, include: phoneInclude });
    if (!existing) throw new NotFoundException(`Phone #${id} not found`);

    await this.prisma.phone.delete({ where: { id } });

    await removeUploadedFiles([
      existing.footer_banner_image,
      existing.hero?.photo,
      existing.parametrs?.photo,
      existing.middle_banner?.image,
      ...(existing.characteristics?.photos ?? []),
    ]);

    return { message: `Phone #${id} deleted` };
  }

  private format(phone: PhoneWithRelations) {
    const isSimple = phone.parametrs?.type === ParametrsType.simple;
    return {
      id: phone.id,
      category: phone.category,
      phone_type: phone.phone_type,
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
