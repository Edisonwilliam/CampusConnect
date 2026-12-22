import { jest } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { ForbiddenException } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { MarketplaceService } from './marketplace.service';
import { Listing } from './listing.entity';
import { User } from '../users/user.entity';
import { CloudinaryService } from '../cloudinary/cloudinary.service';

describe('MarketplaceService', () => {
  let service: MarketplaceService;
  const listingRepo = {
    findOneBy: jest.fn(),
    find: jest.fn(),
    save: jest.fn(),
    delete: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MarketplaceService,
        { provide: getRepositoryToken(Listing), useValue: listingRepo },
        { provide: getRepositoryToken(User), useValue: {} },
        { provide: CloudinaryService, useValue: { deleteImage: jest.fn() } },
      ],
    }).compile();

    service = module.get<MarketplaceService>(MarketplaceService);
  });

  it('strips sellerEmail from public listing responses', async () => {
    listingRepo.find.mockResolvedValue([
      {
        id: 1,
        title: 'Desk Lamp',
        price: 15000,
        sellerId: 2,
        sellerEmail: 'private@uniben.edu',
        imagePublicId: 'pub_1',
      },
    ]);

    const res = await service.findAll();
    expect((res[0] as any).sellerEmail).toBeUndefined();
    expect((res[0] as any).imagePublicId).toBeUndefined();
  });

  it('prevents non-owners from updating another seller listing', async () => {
    listingRepo.findOneBy.mockResolvedValue({ id: 1, sellerId: 2 });

    await expect(
      service.update(1, { title: 'Hacked' }, 999, 'user'),
    ).rejects.toThrow(ForbiddenException);
  });
});
