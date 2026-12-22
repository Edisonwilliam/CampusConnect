import {
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Accommodation } from './accommodation.entity';
import { User } from '../users/user.entity';
import { CreateAccommodationDto } from './dto/create-accommodation.dto';
import { UpdateAccommodationDto } from './dto/update-accommodation.dto';
import { CloudinaryService } from '../cloudinary/cloudinary.service';

@Injectable()
export class AccommodationService {
  constructor(
    @InjectRepository(Accommodation)
    private readonly accommodationRepository: Repository<Accommodation>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  private toPublicAccommodation(item: Accommodation) {
    const { imagePublicId: _imagePublicId, ...rest } = item;
    return rest;
  }

  async create(
    createAccommodationDto: CreateAccommodationDto,
    userId: number,
    file?: Express.Multer.File,
  ) {
    const user = await this.userRepository.findOneBy({ id: userId });
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    let imageUrl: string | undefined;
    let imagePublicId: string | undefined;

    if (file) {
      const uploaded = await this.cloudinaryService.uploadImage(
        file,
        'campusconnect/accommodation',
      );
      imageUrl = uploaded.url;
      imagePublicId = uploaded.publicId;
    }

    const accommodation = this.accommodationRepository.create({
      title: createAccommodationDto.title.trim(),
      description: createAccommodationDto.description.trim(),
      price: String(createAccommodationDto.price),
      type: createAccommodationDto.type.trim(),
      location: createAccommodationDto.location.trim(),
      contact: createAccommodationDto.contact.trim(),
      image: imageUrl,
      ...(imagePublicId ? { imagePublicId } : {}),
      ownerId: user.id,
      ownerName: `${user.firstName} ${user.lastName}`,
    });

    const saved = await this.accommodationRepository.save(accommodation);
    return this.toPublicAccommodation(saved);
  }

  async findAll() {
    const items = await this.accommodationRepository.find({
      order: { createdAt: 'DESC' },
    });
    return items.map((item) => this.toPublicAccommodation(item));
  }

  async findOne(id: number) {
    const accommodation = await this.accommodationRepository.findOneBy({ id });
    if (!accommodation) {
      throw new NotFoundException('Accommodation not found');
    }
    return this.toPublicAccommodation(accommodation);
  }

  async update(
    id: number,
    updateAccommodationDto: UpdateAccommodationDto,
    userId: number,
    role: string,
    file?: Express.Multer.File,
  ) {
    const accommodation = await this.accommodationRepository.findOneBy({ id });
    if (!accommodation) {
      throw new NotFoundException('Accommodation not found');
    }

    if (role !== 'admin' && accommodation.ownerId !== userId) {
      throw new ForbiddenException(
        'You do not have permission to update this listing',
      );
    }

    if (file) {
      const uploaded = await this.cloudinaryService.uploadImage(
        file,
        'campusconnect/accommodation',
      );
      await this.cloudinaryService.deleteImage(accommodation.imagePublicId);
      accommodation.image = uploaded.url;
      accommodation.imagePublicId = uploaded.publicId;
    }

    if (updateAccommodationDto.title !== undefined) {
      accommodation.title = updateAccommodationDto.title.trim();
    }
    if (updateAccommodationDto.description !== undefined) {
      accommodation.description = updateAccommodationDto.description.trim();
    }
    if (updateAccommodationDto.price !== undefined) {
      accommodation.price = String(updateAccommodationDto.price);
    }
    if (updateAccommodationDto.type !== undefined) {
      accommodation.type = updateAccommodationDto.type.trim();
    }
    if (updateAccommodationDto.location !== undefined) {
      accommodation.location = updateAccommodationDto.location.trim();
    }
    if (updateAccommodationDto.contact !== undefined) {
      accommodation.contact = updateAccommodationDto.contact.trim();
    }

    const saved = await this.accommodationRepository.save(accommodation);
    return this.toPublicAccommodation(saved);
  }

  async remove(id: number, userId: number, role: string) {
    const accommodation = await this.accommodationRepository.findOneBy({ id });
    if (!accommodation) {
      throw new NotFoundException('Accommodation not found');
    }

    if (role !== 'admin' && accommodation.ownerId !== userId) {
      throw new ForbiddenException(
        'You do not have permission to delete this listing',
      );
    }

    await this.cloudinaryService.deleteImage(accommodation.imagePublicId);
    await this.accommodationRepository.delete(id);

    return {
      message: 'Accommodation deleted successfully',
    };
  }
}
