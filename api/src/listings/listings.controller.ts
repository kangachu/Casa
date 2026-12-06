import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseBoolPipe,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { CreateListingDto } from './dto/create-listing.dto.js';
import { ListingsService } from './listings.service.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import type { AuthenticatedRequest } from '../auth/auth.types.js';

@Controller('listings')
export class ListingsController {
  constructor(private readonly service: ListingsService) {}

  @Get()
  findAll(
    @Query('town') town?: string,
    @Query('estate') estate?: string,
    @Query('minRent', new ParseIntPipe({ optional: true })) minRent?: number,
    @Query('maxRent', new ParseIntPipe({ optional: true })) maxRent?: number,
    @Query('propertyType') propertyType?: string,
    @Query('bedrooms', new ParseIntPipe({ optional: true })) bedrooms?: number,
    @Query('available', new ParseBoolPipe({ optional: true })) available?: boolean,
  ) {
    return this.service.findAll({
      town, estate, minRent, maxRent, propertyType, bedrooms, available,
    });
  }

  @Get("mine")
  @UseGuards(JwtAuthGuard)
  findMine(@Req() req: AuthenticatedRequest) {
    return this.service.findMine(req.user.sub);
  }

  @Get(":id")
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  create(
    @Body() body: CreateListingDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.service.create(body, req.user.sub);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  update(
    @Param('id') id: string,
    @Body() body: Partial<CreateListingDto>,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.service.update(id, body, req.user.sub);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  remove(
    @Param('id') id: string,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.service.remove(id, req.user.sub);
  }
}
