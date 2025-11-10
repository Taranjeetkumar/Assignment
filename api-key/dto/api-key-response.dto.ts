import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';
import { ApiKeyStatus } from '../../constants/api-key';

export class ApiKeyResponseDto {
  @ApiProperty()
  @Expose()
  id: number;

  @ApiProperty()
  @Expose()
  locationId: number;

  @ApiProperty()
  @Expose()
  apiKey: string;

  @ApiProperty({ enum: ApiKeyStatus })
  @Expose()
  status: ApiKeyStatus;

  @ApiProperty()
  @Expose()
  expiresAt: Date;

  @ApiProperty()
  @Expose()
  gracePeriod: Date;

  @ApiProperty()
  @Expose()
  createdAt: Date;

  @ApiProperty()
  @Expose()
  updatedAt: Date;
}
