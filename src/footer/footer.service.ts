import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateFooterDto } from './dto/update-footer.dto';

type FooterWithRelations = Prisma.FooterConfigGetPayload<{
  include: { mobiles: true; about_company: true };
}>;

const configInclude = {
  mobiles: true,
  about_company: true,
} satisfies Prisma.FooterConfigInclude;

@Injectable()
export class FooterService {
  constructor(private readonly prisma: PrismaService) {}

  async get() {
    let config = await this.prisma.footerConfig.findFirst({ include: configInclude });
    if (!config) {
      config = await this.prisma.footerConfig.create({ data: {}, include: configInclude });
    }
    return this.format(config);
  }

  async update(dto: UpdateFooterDto) {
    let config = await this.prisma.footerConfig.findFirst({ include: configInclude });
    if (!config) {
      config = await this.prisma.footerConfig.create({ data: {}, include: configInclude });
    }

    const updated = await this.prisma.footerConfig.update({
      where: { id: config.id },
      data: {
        ...(dto.title !== undefined && { title: dto.title }),
        ...(dto.phone_number !== undefined && { phone_number: dto.phone_number }),
        ...(dto.email !== undefined && { email: dto.email }),
        ...(dto.social_networks?.network_link !== undefined && { social_network_link: dto.social_networks.network_link }),
        ...(dto.contacts?.name !== undefined && { contact_name: dto.contacts.name }),
        ...(dto.contacts?.phone !== undefined && { contact_phone: dto.contacts.phone }),
        ...(dto.mobiles && {
          mobiles: {
            deleteMany: {},
            create: dto.mobiles.map((m) => ({
              button_kategories: m.button_kategories,
              support_link: m.support_link,
            })),
          },
        }),
        ...(dto.about_company && {
          about_company: {
            deleteMany: {},
            create: dto.about_company.map((a) => ({
              history: a.history,
              blog: a.blog,
              service_center_city: a.services_center?.city,
              service_center_responsible_person: a.services_center?.responsible_person,
              service_center_phone_number: a.services_center?.phone_number,
            })),
          },
        }),
      },
      include: configInclude,
    });

    return this.format(updated);
  }

  private format(config: FooterWithRelations) {
    return {
      title: config.title ?? '',
      phone_number: config.phone_number ?? '',
      email: config.email ?? '',
      mobiles: config.mobiles.map((m) => ({
        button_kategories: m.button_kategories,
        support_link: m.support_link ?? '',
      })),
      about_company: config.about_company.map((a) => ({
        history: a.history ?? '',
        services_center: {
          city: a.service_center_city ?? '',
          responsible_person: a.service_center_responsible_person ?? '',
          phone_number: a.service_center_phone_number ?? '',
        },
        blog: a.blog ?? '',
      })),
      social_networks: { network_link: config.social_network_link ?? '' },
      contacts: { name: config.contact_name ?? '', phone: config.contact_phone ?? '' },
    };
  }
}
