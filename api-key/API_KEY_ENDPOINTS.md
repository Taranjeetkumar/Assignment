# API Key Management Endpoints

## Overview
Updated API Key controller with full CRUD operations for managing API keys by location.

## Endpoints

### 1. Create API Key
**POST** `/api-keys`

Creates a new API key for a specific location.

**Request Body:**
```json
{
  "locationId": 1,
  "expiryTime": "2025-12-31T23:59:59Z",
  "gracePeriod": "2026-01-07T23:59:59Z" // optional
}
```

**Response:**
```json
{
  "id": 1,
  "locationId": 1,
  "apiKey": "sk_a1b2c3d4e5f6...",
  "status": "ACTIVE",
  "expiresAt": "2025-12-31T23:59:59.000Z",
  "gracePeriod": "2026-01-07T23:59:59.000Z",
  "createdAt": "2025-11-10T10:00:00.000Z",
  "updatedAt": "2025-11-10T10:00:00.000Z"
}
```

**Guards:** AuthGuard, RolesGuard, ResourceAccessGuard  
**Roles:** Admin  
**Resource Access:** LOCATION

---

### 2. Rotate API Key
**PATCH** `/api-keys/:id/rotate`

Rotates an existing API key by generating a new key string while maintaining the same record.

**Path Parameters:**
- `id` (number): The API key ID

**Request Body:**
```json
{
  "expiryTime": "2026-12-31T23:59:59Z",
  "status": "ACTIVE",
  "gracePeriod": "2027-01-07T23:59:59Z" // optional
}
```

**Response:**
```json
{
  "id": 1,
  "locationId": 1,
  "apiKey": "sk_newkey123...",
  "status": "ACTIVE",
  "expiresAt": "2026-12-31T23:59:59.000Z",
  "gracePeriod": "2027-01-07T23:59:59.000Z",
  "createdAt": "2025-11-10T10:00:00.000Z",
  "updatedAt": "2025-11-10T11:00:00.000Z"
}
```

**Guards:** AuthGuard, RolesGuard  
**Roles:** SuperUser, Admin

---

### 3. Get API Keys by Location
**GET** `/api-keys/location/:locationId`

Retrieves all API keys associated with a specific location.

**Path Parameters:**
- `locationId` (number): The location ID

**Response:**
```json
[
  {
    "id": 1,
    "locationId": 1,
    "apiKey": "sk_a1b2c3d4e5f6...",
    "status": "ACTIVE",
    "expiresAt": "2025-12-31T23:59:59.000Z",
    "gracePeriod": "2026-01-07T23:59:59.000Z",
    "createdAt": "2025-11-10T10:00:00.000Z",
    "updatedAt": "2025-11-10T10:00:00.000Z"
  },
  {
    "id": 2,
    "locationId": 1,
    "apiKey": "sk_oldkey789...",
    "status": "REVOKED",
    "expiresAt": "2025-06-30T23:59:59.000Z",
    "gracePeriod": null,
    "createdAt": "2025-01-01T10:00:00.000Z",
    "updatedAt": "2025-06-01T10:00:00.000Z"
  }
]
```

**Guards:** AuthGuard, RolesGuard, ResourceAccessGuard  
**Roles:** Admin  
**Resource Access:** LOCATION

---

### 4. Delete API Key
**DELETE** `/api-keys/:id`

Permanently deletes an API key from the database.

**Path Parameters:**
- `id` (number): The API key ID

**Response:**
```json
{
  "success": true,
  "message": "API key deleted successfully"
}
```

**Guards:** AuthGuard, RolesGuard  
**Roles:** SuperUser, Admin

---

## Legacy Endpoints (Deprecated)

### Rotate by Key String
**PATCH** `/api-keys/rotate/:key`

Rotates an API key using the key string instead of ID.

### Revoke by Key String
**PATCH** `/api-keys/revoke/:key`

Revokes an API key using the key string instead of ID.

---

## API Key Status Enum

```typescript
enum ApiKeyStatus {
  ACTIVE = 'ACTIVE',
  EXPIRED = 'EXPIRED',
  REVOKED = 'REVOKED',
  SUSPENDED = 'SUSPENDED',
}
```

---

## Security Features

1. **Secure Key Generation**: Uses crypto.randomBytes for cryptographically secure random keys
2. **Role-Based Access Control**: Different endpoints require different roles (Admin, SuperUser)
3. **Resource Access Control**: Location-based endpoints check resource access permissions
4. **OAuth Bearer Authentication**: All endpoints require valid OAuth bearer tokens
5. **Validation**: Request DTOs use class-validator for input validation
6. **Duplicate Prevention**: Prevents creating multiple active keys for the same location

---

## Testing Examples

### Using cURL

**Create API Key:**
```bash
curl -X POST http://localhost:3000/api-keys \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "locationId": 1,
    "expiryTime": "2025-12-31T23:59:59Z"
  }'
```

**Rotate API Key:**
```bash
curl -X PATCH http://localhost:3000/api-keys/1/rotate \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "expiryTime": "2026-12-31T23:59:59Z",
    "status": "ACTIVE"
  }'
```

**Get Keys by Location:**
```bash
curl -X GET http://localhost:3000/api-keys/location/1 \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Delete API Key:**
```bash
curl -X DELETE http://localhost:3000/api-keys/1 \
  -H "Authorization: Bearer YOUR_TOKEN"
```
