import {
  IsArray,
  IsBoolean,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

export class CreateListingDto {
  @IsString()
  title: string;

  @IsString()
  description: string;

  @IsString()
  town: string;

  @IsString()
  estate: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsString()
  propertyType: string;

  @IsInt()
  @Min(0)
  bedrooms: number;

  @IsInt()
  @Min(1)
  monthlyRent: number;

  @IsOptional()
  @IsNumber()
  distanceToTown?: number;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  security?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  amenities?: string[];

  @IsOptional()
  @IsString()
  imageUrl?: string;

  @IsString()
  contactName: string;

  @IsString()
  contactPhone: string;

  @IsOptional()
  @IsBoolean()
  available?: boolean;
}
