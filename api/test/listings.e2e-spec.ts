import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppModule } from '../src/app.module.js';
import { PrismaService } from '../src/prisma/prisma.service.js';

describe('CASA Listings API (E2E)', () => {
  let app: INestApplication | undefined;

  const sampleListing = {
    id: 'listing-1',
    title: 'Nyali Breeze Two-Bedroom',
    description: 'A test apartment in Nyali.',
    town: 'Mombasa',
    estate: 'Nyali',
    address: 'Links Road',
    propertyType: 'Apartment',
    bedrooms: 2,
    monthlyRent: 35000,
    distanceToTown: 4,
    security: ['Gated compound'],
    amenities: ['Water', 'Parking'],
    imageUrl: null,
    contactName: 'Demo Landlord',
    contactPhone: '0700000000',
    available: true,
    ownerId: 'landlord-a',
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    updatedAt: new Date('2026-01-01T00:00:00.000Z'),
  };

  const prismaMock = {
    rentalListing: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(prismaMock)
      .compile();

    app = moduleRef.createNestApplication();

    app.setGlobalPrefix('api');
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true,
      }),
    );

    await app.init();
  });

  beforeEach(() => {
    vi.clearAllMocks();
    prismaMock.rentalListing.findMany.mockResolvedValue([sampleListing]);
  });

  afterAll(async () => {
    if (app) {
      await app.close();
    }
  });

  it('returns public rental listings', async () => {
    await request(app!.getHttpServer())
      .get('/api/listings')
      .expect(200)
      .expect((response) => {
        expect(Array.isArray(response.body)).toBe(true);
        expect(response.body).toHaveLength(1);
        expect(response.body[0].title).toBe('Nyali Breeze Two-Bedroom');
      });

    expect(prismaMock.rentalListing.findMany).toHaveBeenCalledTimes(1);
  });

  it('passes town and maximum-rent filters to the database query', async () => {
    await request(app!.getHttpServer())
      .get('/api/listings?town=Mombasa&maxRent=60000')
      .expect(200);

    expect(prismaMock.rentalListing.findMany).toHaveBeenCalledWith({
      where: {
        town: { contains: 'Mombasa', mode: 'insensitive' },
        monthlyRent: { lte: 60000 },
      },
      orderBy: { createdAt: 'desc' },
    });
  });

  it('rejects unauthenticated access to the landlord dashboard endpoint', async () => {
    await request(app!.getHttpServer())
      .get('/api/listings/mine')
      .expect(401);
  });

  it('rejects unauthenticated rental creation', async () => {
    await request(app!.getHttpServer())
      .post('/api/listings')
      .send({ title: 'Unauthorized Test' })
      .expect(401);
  });
});
