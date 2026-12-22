import {
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Listing } from './listing.entity';
import { User } from '../users/user.entity';
import { CreateListingDto } from './dto/create-listing.dto';
import { UpdateListingDto } from './dto/update-listing.dto';
import { CloudinaryService } from '../cloudinary/cloudinary.service';

@Injectable()
export class MarketplaceService {
  constructor(
    @InjectRepository(Listing)
    private readonly listingRepository: Repository<Listing>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  private toPublicListing(listing: Listing) {
    const { sellerEmail: _sellerEmail, imagePublicId: _imagePublicId, ...rest } =
      listing;
    return rest;
  }

  async create(
    createListingDto: CreateListingDto,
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
        'campusconnect/marketplace',
      );
      imageUrl = uploaded.url;
      imagePublicId = uploaded.publicId;
    }

    const listing = this.listingRepository.create({
      title: createListingDto.title.trim(),
      description: createListingDto.description.trim(),
      price: createListingDto.price,
      category: createListingDto.category.trim(),
      condition: createListingDto.condition.trim(),
      location: createListingDto.location.trim(),
      image: imageUrl,
      imagePublicId: imagePublicId ?? null,
      sellerId: user.id,
      sellerName: `${user.firstName} ${user.lastName}`,
      sellerEmail: user.email,
    });

    const saved = await this.listingRepository.save(listing);
    return this.toPublicListing(saved);
  }

  async findAll() {
    const listings = await this.listingRepository.find({
      order: { createdAt: 'DESC' },
    });
    return listings.map((item) => this.toPublicListing(item));
  }

  async findOne(id: number) {
    const listing = await this.listingRepository.findOneBy({ id });
    if (!listing) {
      throw new NotFoundException('Listing not found');
    }
    return this.toPublicListing(listing);
  }

  async update(
    id: number,
    updateListingDto: UpdateListingDto,
    userId: number,
    role: string,
    file?: Express.Multer.File,
  ) {
    const listing = await this.listingRepository.findOneBy({ id });
    if (!listing) {
      throw new NotFoundException('Listing not found');
    }

    if (role !== 'admin' && listing.sellerId !== userId) {
      throw new ForbiddenException(
        'You do not have permission to edit this listing',
      );
    }

    if (file) {
      const uploaded = await this.cloudinaryService.uploadImage(
        file,
        'campusconnect/marketplace',
      );
      await this.cloudinaryService.deleteImage(listing.imagePublicId);
      listing.image = uploaded.url;
      listing.imagePublicId = uploaded.publicId;
    }

    if (updateListingDto.title !== undefined) {
      listing.title = updateListingDto.title.trim();
    }
    if (updateListingDto.description !== undefined) {
      listing.description = updateListingDto.description.trim();
    }
    if (updateListingDto.price !== undefined) {
      listing.price = updateListingDto.price;
    }
    if (updateListingDto.category !== undefined) {
      listing.category = updateListingDto.category.trim();
    }
    if (updateListingDto.condition !== undefined) {
      listing.condition = updateListingDto.condition.trim();
    }
    if (updateListingDto.location !== undefined) {
      listing.location = updateListingDto.location.trim();
    }

    const saved = await this.listingRepository.save(listing);
    return this.toPublicListing(saved);
  }

  async remove(id: number, userId: number, role: string) {
    const listing = await this.listingRepository.findOneBy({ id });
    if (!listing) {
      throw new NotFoundException('Listing not found');
    }

    if (role !== 'admin' && listing.sellerId !== userId) {
      throw new ForbiddenException(
        'You do not have permission to delete this listing',
      );
    }

    await this.cloudinaryService.deleteImage(listing.imagePublicId);
    await this.listingRepository.delete(id);

    return {
      message: 'Listing deleted successfully',
    };
  }
}
