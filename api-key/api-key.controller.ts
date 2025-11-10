import {
  Controller,
  Post,
  Patch,
  Get,
  Delete,
  Param,
  Body,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiKeyService } from './api-key.service';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from 'src/guards/roles.guard';
import { Roles } from 'src/guards/roles.decorator';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiTags,
  ApiResponse,
} from '@nestjs/swagger';
import { plainToInstance } from 'class-transformer';
import { ApiKeyResponseDto } from './dto/api-key-response.dto';
import { CreateApiKeyDto } from './dto/create-api-key.dto';
import { RotateApiKeyDto } from './dto/rotate-api-key.dto';
import { Role } from 'src/guards/role.enum';
import {
  CheckResourceAccess,
  ResourceType,
} from 'src/common/decorators/resource-access.decorator';
import { ResourceAccessGuard } from 'src/guards/resource-access.guard';

@Controller('api-keys')
@ApiTags('Api Keys')
export class ApiKeyController {
  constructor(private readonly apiKeyService: ApiKeyService) {}

  @Post()
  @ApiOperation({ description: 'Create new API key for a location' })
  @ApiResponse({
    status: 201,
    description: 'API key created successfully',
    type: ApiKeyResponseDto,
  })
  @ApiBearerAuth()
  @UseGuards(AuthGuard('oauth-bearer'), RolesGuard, ResourceAccessGuard)
  @Roles(Role.Admin)
  @CheckResourceAccess(ResourceType.LOCATION)
  async createApiKey(@Body() createApiKeyDto: CreateApiKeyDto) {
    const result = await this.apiKeyService.createApiKey(createApiKeyDto);
    return plainToInstance(ApiKeyResponseDto, result, {
      excludeExtraneousValues: true,
    });
  }

  @Patch(':id/rotate')
  @ApiOperation({ description: 'Rotate an API key by ID' })
  @ApiResponse({
    status: 200,
    description: 'API key rotated successfully',
    type: ApiKeyResponseDto,
  })
  @ApiBearerAuth()
  @UseGuards(AuthGuard('oauth-bearer'), RolesGuard)
  @Roles(Role.SuperUser, Role.Admin)
  async rotateApiKey(
    @Param('id', ParseIntPipe) id: number,
    @Body() rotateApiKeyDto: RotateApiKeyDto,
  ) {
    const result = await this.apiKeyService.rotateApiKey(id, rotateApiKeyDto);
    return plainToInstance(ApiKeyResponseDto, result, {
      excludeExtraneousValues: true,
    });
  }

  @Get('location/:locationId')
  @ApiOperation({ description: 'Get all API keys for a location' })
  @ApiResponse({
    status: 200,
    description: 'API keys retrieved successfully',
    type: [ApiKeyResponseDto],
  })
  @ApiBearerAuth()
  @UseGuards(AuthGuard('oauth-bearer'), RolesGuard, ResourceAccessGuard)
  @Roles(Role.Admin)
  @CheckResourceAccess(ResourceType.LOCATION)
  async getApiKeysByLocation(
    @Param('locationId', ParseIntPipe) locationId: number,
  ) {
    const results = await this.apiKeyService.getApiKeysByLocationId(locationId);
    return plainToInstance(ApiKeyResponseDto, results, {
      excludeExtraneousValues: true,
    });
  }

  @Delete(':id')
  @ApiOperation({ description: 'Delete an API key by ID' })
  @ApiResponse({
    status: 200,
    description: 'API key deleted successfully',
  })
  @ApiBearerAuth()
  @UseGuards(AuthGuard('oauth-bearer'), RolesGuard)
  @Roles(Role.SuperUser, Role.Admin)
  async deleteApiKey(@Param('id', ParseIntPipe) id: number) {
    await this.apiKeyService.deleteApiKey(id);
    return {
      success: true,
      message: 'API key deleted successfully',
    };
  }

  // Legacy endpoints - kept for backward compatibility
  @Patch('/rotate/:key')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('oauth-bearer'), RolesGuard)
  @Roles(Role.SuperUser)
  @ApiOperation({ description: '[DEPRECATED] Rotate an API key by key string' })
  async rotateApiKeyByKey(@Param('key') key: string) {
    const result = await this.apiKeyService.rotateApiKeyByKey(key);
    return plainToInstance(ApiKeyResponseDto, result, {
      excludeExtraneousValues: true,
    });
  }

  @Patch('/revoke/:key')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('oauth-bearer'), RolesGuard)
  @Roles(Role.SuperUser)
  @ApiOperation({ description: '[DEPRECATED] Revoke an API key by key string' })
  async revokeApiKey(@Param('key') key: string) {
    return this.apiKeyService.revokeApiKey(key);
  }
}
