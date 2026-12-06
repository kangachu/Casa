import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateListingDto } from './dto/create-listing.dto.js';

@Injectable()
export class ListingsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(filters: {
    town?: string;
    estate?: string;
    minRent?: number;
    maxRent?: number;
    propertyType?: string;
    bedrooms?: number;
    available?: boolean;
  }) {
    return this.prisma.rentalListing.findMany({
      where: {
        ...(filters.town && {
          town: { contains: filters.town, mode: 'insensitive' },
        }),
        ...(filters.estate && {
          estate: { contains: filters.estate, mode: 'insensitive' },
        }),
        ...(filters.minRent !== undefined && {
          monthlyRent: { gte: filters.minRent },
        }),
        ...(filters.maxRent !== undefined && {
          monthlyRent: { lte: filters.maxRent },
        }),
        ...(filters.propertyType && {
          propertyType: { equals: filters.propertyType, mode: 'insensitive' },
        }),
        ...(filters.bedrooms !== undefined && {
          bedrooms: filters.bedrooms,
        }),
        ...(filters.available !== undefined && {
          available: filters.available,
        }),
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  findMine(ownerId: string) {
    return this.prisma.rentalListing.findMany({
      where: { ownerId },
      orderBy: { createdAt: "desc" },
    });
  }

  async findOne(id: string) {
    const listing = await this.prisma.rentalListing.findUnique({
      where: { id },
    });

    if (!listing) {
      throw new NotFoundException('Rental listing not found');
    }

    return listing;
  }

  create(data: CreateListingDto, ownerId: string) {
    return this.prisma.rentalListing.create({
      data: {
        ...data,
        ownerId,
      },
    });
  }

  async update(
    id: string,
    data: Partial<CreateListingDto>,
    ownerId: string,
  ) {
    const listing = await this.findOne(id);

    if (listing.ownerId !== ownerId) {
      throw new ForbiddenException('You can only edit your own listings.');
    }

    return this.prisma.rentalListing.update({
      where: { id },
      data,
    });
  }

  async remove(id: string, ownerId: string) {
    const listing = await this.findOne(id);

    if (listing.ownerId !== ownerId) {
      throw new ForbiddenException('You can only delete your own listings.');
    }

    return this.prisma.rentalListing.delete({
      where: { id },
    });
  }
}
