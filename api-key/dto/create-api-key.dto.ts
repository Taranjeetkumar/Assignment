import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsDateString, IsOptional } from 'class-validator';

export class CreateApiKeyDto {
  @ApiProperty({
    description: 'Location ID for which the API key will be created',
    example: 1,
  })
  @IsNotEmpty()
  @IsNumber()
  locationId: number;

  @ApiProperty({
    description: 'Expiry time for the API key (ISO 8601 format)',
    example: '2025-12-31T23:59:59Z',
  })
  @IsNotEmpty()
  @IsDateString()
  expiryTime: string;

  @ApiProperty({
    description: 'Grace period for the API key (ISO 8601 format)',
    example: '2026-01-07T23:59:59Z',
    required: false,
  })
  @IsOptional()
  @IsDateString()
  gracePeriod?: string;
}
