import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsDateString, IsEnum, IsOptional } from 'class-validator';
import { ApiKeyStatus } from '../../constants/api-key';

export class RotateApiKeyDto {
  @ApiProperty({
    description: 'New expiry time for the rotated API key (ISO 8601 format)',
    example: '2025-12-31T23:59:59Z',
  })
  @IsNotEmpty()
  @IsDateString()
  expiryTime: string;

  @ApiProperty({
    description: 'Status of the API key',
    enum: ApiKeyStatus,
    example: ApiKeyStatus.ACTIVE,
  })
  @IsNotEmpty()
  @IsEnum(ApiKeyStatus)
  status: ApiKeyStatus;

  @ApiProperty({
    description: 'Grace period for the API key (ISO 8601 format)',
    example: '2026-01-07T23:59:59Z',
    required: false,
  })
  @IsOptional()
  @IsDateString()
  gracePeriod?: string;
}
