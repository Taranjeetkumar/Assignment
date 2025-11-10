import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ApiKey } from './api-key.entity';
import { CreateApiKeyDto } from './dto/create-api-key.dto';
import { RotateApiKeyDto } from './dto/rotate-api-key.dto';
import { ApiKeyStatus } from '../constants/api-key';
import * as crypto from 'crypto';

@Injectable()
export class ApiKeyService {
  constructor(
    @InjectRepository(ApiKey)
    private readonly apiKeyRepository: Repository<ApiKey>,
  ) {}

  /**
   * Generate a secure random API key
   */
  private generateApiKey(): string {
    return `sk_${crypto.randomBytes(32).toString('hex')}`;
  }

  /**
   * Create a new API key for a location
   */
  async createApiKey(createApiKeyDto: CreateApiKeyDto): Promise<ApiKey> {
    const { locationId, expiryTime, gracePeriod } = createApiKeyDto;

    // Check if location already has an active API key
    const existingKey = await this.apiKeyRepository.findOne({
      where: {
        locationId,
        status: ApiKeyStatus.ACTIVE,
      },
    });

    if (existingKey) {
      throw new BadRequestException(
        'Location already has an active API key. Please rotate or revoke the existing key first.',
      );
    }

    const apiKey = this.apiKeyRepository.create({
      locationId,
      apiKey: this.generateApiKey(),
      status: ApiKeyStatus.ACTIVE,
      expiresAt: new Date(expiryTime),
      gracePeriod: gracePeriod ? new Date(gracePeriod) : null,
    });

    return await this.apiKeyRepository.save(apiKey);
  }

  /**
   * Rotate an API key by ID
   */
  async rotateApiKey(
    id: number,
    rotateApiKeyDto: RotateApiKeyDto,
  ): Promise<ApiKey> {
    const { expiryTime, status, gracePeriod } = rotateApiKeyDto;

    const existingKey = await this.apiKeyRepository.findOne({
      where: { id },
    });

    if (!existingKey) {
      throw new NotFoundException(`API key with ID ${id} not found`);
    }

    // Generate new API key
    existingKey.apiKey = this.generateApiKey();
    existingKey.status = status;
    existingKey.expiresAt = new Date(expiryTime);
    existingKey.gracePeriod = gracePeriod ? new Date(gracePeriod) : null;

    return await this.apiKeyRepository.save(existingKey);
  }

  /**
   * Get all API keys for a location
   */
  async getApiKeysByLocationId(locationId: number): Promise<ApiKey[]> {
    const apiKeys = await this.apiKeyRepository.find({
      where: { locationId },
      order: { createdAt: 'DESC' },
    });

    return apiKeys;
  }

  /**
   * Delete an API key by ID
   */
  async deleteApiKey(id: number): Promise<void> {
    const result = await this.apiKeyRepository.delete(id);

    if (result.affected === 0) {
      throw new NotFoundException(`API key with ID ${id} not found`);
    }
  }

  // Legacy methods - kept for backward compatibility
  async rotateApiKeyByKey(key: string): Promise<ApiKey> {
    const existingKey = await this.apiKeyRepository.findOne({
      where: { apiKey: key },
    });

    if (!existingKey) {
      throw new NotFoundException(`API key not found`);
    }

    existingKey.apiKey = this.generateApiKey();
    return await this.apiKeyRepository.save(existingKey);
  }

  async revokeApiKey(key: string): Promise<ApiKey> {
    const existingKey = await this.apiKeyRepository.findOne({
      where: { apiKey: key },
    });

    if (!existingKey) {
      throw new NotFoundException(`API key not found`);
    }

    existingKey.status = ApiKeyStatus.REVOKED;
    return await this.apiKeyRepository.save(existingKey);
  }

  async getApiKeyByLocationId(locationId: number): Promise<ApiKey> {
    const apiKey = await this.apiKeyRepository.findOne({
      where: {
        locationId,
        status: ApiKeyStatus.ACTIVE,
      },
    });

    if (!apiKey) {
      throw new NotFoundException(
        `No active API key found for location ${locationId}`,
      );
    }

    return apiKey;
  }
}
