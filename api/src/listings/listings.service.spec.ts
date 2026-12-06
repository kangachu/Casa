import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ListingsService } from './listings.service.js';

describe('ListingsService', () => {
  let service: ListingsService;

  let prisma: {
    rentalListing: {
      findMany: ReturnType<typeof vi.fn>;
      findUnique: ReturnType<typeof vi.fn>;
      create: ReturnType<typeof vi.fn>;
      update: ReturnType<typeof vi.fn>;
      delete: ReturnType<typeof vi.fn>;
    };
  };

  const sampleListing = {
    id: 'listing-1',
    title: 'Nyali Breeze Two-Bedroom',
    description: 'Spacious apartment near main road with water backup.',
    town: 'Mombasa',
    estate: 'Nyali',
    address: 'Links Road',
    propertyType: 'Apartment',
    bedrooms: 2,
    monthlyRent: 35000,
    distanceToTown: 4,
    security: ['Gated compound', 'Security guard'],
    amenities: ['Water', 'Electricity', 'Parking'],
    imageUrl: null,
    contactName: 'Demo Landlord',
    contactPhone: '0700000000',
    available: true,
    ownerId: 'landlord-a',
  };

  beforeEach(() => {
    prisma = {
      rentalListing: {
        findMany: vi.fn().mockResolvedValue([sampleListing]),
        findUnique: vi.fn().mockResolvedValue(sampleListing),
        create: vi.fn().mockResolvedValue(sampleListing),
        update: vi.fn().mockResolvedValue({
          ...sampleListing,
          available: false,
        }),
        delete: vi.fn().mockResolvedValue(sampleListing),
      },
    };

    service = new ListingsService(prisma as never);
  });

  it('creates a listing assigned to the authenticated owner', async () => {
    const listingData = {
      title: sampleListing.title,
      description: sampleListing.description,
      town: sampleListing.town,
      estate: sampleListing.estate,
      propertyType: sampleListing.propertyType,
      bedrooms: sampleListing.bedrooms,
      monthlyRent: sampleListing.monthlyRent,
      contactName: sampleListing.contactName,
      contactPhone: sampleListing.contactPhone,
    };

    await service.create(listingData, 'landlord-a');

    expect(prisma.rentalListing.create).toHaveBeenCalledWith({
      data: {
        ...listingData,
        ownerId: 'landlord-a',
      },
    });
  });

  it('returns only listings belonging to the signed-in landlord', async () => {
    await service.findMine('landlord-a');

    expect(prisma.rentalListing.findMany).toHaveBeenCalledWith({
      where: { ownerId: 'landlord-a' },
      orderBy: { createdAt: 'desc' },
    });
  });

  it('throws NotFoundException when a listing does not exist', async () => {
    prisma.rentalListing.findUnique.mockResolvedValueOnce(null);

    await expect(service.findOne('missing-id')).rejects.toThrow(
      NotFoundException,
    );
  });

  it('prevents another landlord from updating a listing', async () => {
    await expect(
      service.update('listing-1', { monthlyRent: 40000 }, 'landlord-b'),
    ).rejects.toThrow(ForbiddenException);

    expect(prisma.rentalListing.update).not.toHaveBeenCalled();
  });

  it('prevents another landlord from deleting a listing', async () => {
    await expect(
      service.remove('listing-1', 'landlord-b'),
    ).rejects.toThrow(ForbiddenException);

    expect(prisma.rentalListing.delete).not.toHaveBeenCalled();
  });

  it('allows the owner to update availability and delete their listing', async () => {
    const updated = await service.update(
      'listing-1',
      { available: false },
      'landlord-a',
    );

    expect(updated.available).toBe(false);
    expect(prisma.rentalListing.update).toHaveBeenCalledWith({
      where: { id: 'listing-1' },
      data: { available: false },
    });

    await service.remove('listing-1', 'landlord-a');

    expect(prisma.rentalListing.delete).toHaveBeenCalledWith({
      where: { id: 'listing-1' },
    });
  });
});
