import {
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Service } from './service.entity';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';
import { User } from '../users/user.entity';
import { CloudinaryService } from '../cloudinary/cloudinary.service';

@Injectable()
export class ServicesService {
  constructor(
    @InjectRepository(Service)
    private readonly serviceRepository: Repository<Service>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  private toPublicService(service: Service) {
    return {
      id: service.id,
      title: service.title,
      category: service.category,
      description: service.description,
      phone: service.phone,
      location: service.location,
      price: service.price,
      image: service.image,
      userId: service.userId,
      createdAt: service.createdAt,
      user: service.user
        ? {
            id: service.user.id,
            firstName: service.user.firstName,
            lastName: service.user.lastName,
          }
        : undefined,
    };
  }

  async create(
    createServiceDto: CreateServiceDto,
    userId: number,
    file?: Express.Multer.File,
  ) {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    let imageUrl: string | undefined;
    let imagePublicId: string | undefined;

    if (file) {
      const uploaded = await this.cloudinaryService.uploadImage(
        file,
        'campusconnect/services',
      );
      imageUrl = uploaded.url;
      imagePublicId = uploaded.publicId;
    }

    const service = this.serviceRepository.create({
      title: createServiceDto.title.trim(),
      category: createServiceDto.category.trim(),
      description: createServiceDto.description.trim(),
      phone: createServiceDto.phone.trim(),
      location: createServiceDto.location.trim(),
      price: createServiceDto.price.trim(),
      image: imageUrl,
      imagePublicId: imagePublicId ?? null,
      userId,
      user,
    });

    const saved = await this.serviceRepository.save(service);
    return this.toPublicService(saved);
  }

  async findOne(id: number) {
    const service = await this.serviceRepository.findOne({
      where: { id },
      relations: { user: true },
      select: {
        user: {
          id: true,
          firstName: true,
          lastName: true,
        },
      },
    });

    if (!service) {
      throw new NotFoundException('Service not found');
    }

    return this.toPublicService(service);
  }

  async findAll() {
    const services = await this.serviceRepository.find({
      relations: { user: true },
      select: {
        user: {
          id: true,
          firstName: true,
          lastName: true,
        },
      },
      order: { createdAt: 'DESC' },
    });

    return services.map((service) => this.toPublicService(service));
  }

  async update(
    id: number,
    updateData: UpdateServiceDto,
    userId: number,
    role: string,
    file?: Express.Multer.File,
  ) {
    const service = await this.serviceRepository.findOne({
      where: { id },
      relations: { user: true },
    });

    if (!service) {
      throw new NotFoundException('Service not found');
    }

    if (service.userId !== userId && role !== 'admin') {
      throw new ForbiddenException(
        'You can only edit your own service listings',
      );
    }

    if (file) {
      const uploaded = await this.cloudinaryService.uploadImage(
        file,
        'campusconnect/services',
      );
      await this.cloudinaryService.deleteImage(service.imagePublicId);
      service.image = uploaded.url;
      service.imagePublicId = uploaded.publicId;
    }

    if (updateData.title !== undefined) service.title = updateData.title.trim();
    if (updateData.category !== undefined) {
      service.category = updateData.category.trim();
    }
    if (updateData.description !== undefined) {
      service.description = updateData.description.trim();
    }
    if (updateData.phone !== undefined) service.phone = updateData.phone.trim();
    if (updateData.location !== undefined) {
      service.location = updateData.location.trim();
    }
    if (updateData.price !== undefined) service.price = updateData.price.trim();

    const saved = await this.serviceRepository.save(service);
    return this.toPublicService(saved);
  }

  async remove(
    id: number,
    userId: number,
    role: string,
  ): Promise<{ message: string }> {
    const service = await this.serviceRepository.findOne({ where: { id } });

    if (!service) {
      throw new NotFoundException('Service not found');
    }

    if (service.userId !== userId && role !== 'admin') {
      throw new ForbiddenException(
        'You can only delete your own service listings',
      );
    }

    await this.cloudinaryService.deleteImage(service.imagePublicId);
    await this.serviceRepository.remove(service);

    return {
      message: 'Service deleted successfully',
    };
  }
}
