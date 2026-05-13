import { ConflictException, Injectable, NotFoundException, OnModuleInit, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';

@Injectable()
export class UsersService implements OnModuleInit {
  private readonly logger = new Logger(UsersService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  async onModuleInit() {
    const count = await this.prisma.user.count();
    if (count === 0) {
      const login = this.config.get<string>('ADMIN_LOGIN') ?? 'admin';
      const password = this.config.get<string>('ADMIN_PASSWORD') ?? 'admin';
      await this.create({ login, password });
      this.logger.log(`Seeded initial admin user "${login}"`);
    }
  }

  async findAll() {
    const users = await this.prisma.user.findMany({ orderBy: { id: 'asc' } });
    return users.map(({ password_hash: _p, ...u }) => u);
  }

  async findByLogin(login: string) {
    return this.prisma.user.findUnique({ where: { login } });
  }

  async create(dto: CreateUserDto) {
    const existing = await this.prisma.user.findUnique({ where: { login: dto.login } });
    if (existing) throw new ConflictException(`User "${dto.login}" already exists`);
    const password_hash = await bcrypt.hash(dto.password, 10);
    const user = await this.prisma.user.create({
      data: { login: dto.login, password_hash },
    });
    const { password_hash: _p, ...safe } = user;
    return safe;
  }

  async remove(id: number) {
    const existing = await this.prisma.user.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException(`User #${id} not found`);
    await this.prisma.user.delete({ where: { id } });
    return { message: `User #${id} deleted` };
  }
}
