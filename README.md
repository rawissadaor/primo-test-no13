# NestJS Encryption API

HTTP Server built with NestJS Framework that provides AES + RSA encryption and decryption endpoints.

## Features

- **POST** `/get-encrypt-data` – Encrypts payload using a random AES key + RSA private key
- **POST** `/get-decrypt-data` – Decrypts using RSA public key + AES key
- Swagger documentation available at `/api-docs`
- Input validation using class-validator
- Unit tests with Jest

## API Specification

### POST /get-encrypt-data

**Request Body**
```json
{
  "payload": "string (required, 0-2000 characters)"
}
```

**Success Response (200)**
```json
{
  "successful": true,
  "error_code": null,
  "data": {
    "data1": "string",   // AES key encrypted with RSA private key (base64)
    "data2": "string"    // Payload encrypted with AES key (base64)
  }
}
```

### POST /get-decrypt-data

**Request Body**
```json
{
  "data1": "string (required)",
  "data2": "string (required)"
}
```

**Success Response (200)**
```json
{
  "successful": true,
  "error_code": null,
  "data": {
    "payload": "string"
  }
}
```

## How the Encryption Works

**`/get-encrypt-data`:**
1. Validate `payload` (required, max 2000 chars)
2. Generate random 32-byte AES-256 key
3. Encrypt payload with AES-256-CBC → produces `data2` (format: `iv:encrypted`)
4. Encrypt the AES key using the **RSA private key** → produces `data1`
5. Return `{ data1, data2 }`

**`/get-decrypt-data`:**
1. Validate `data1` and `data2` are provided
2. Decrypt `data1` using the **RSA public key** to recover AES key
3. Decrypt `data2` using recovered AES key to get original payload
4. Return `{ payload }`

## Project Structure

```
src/
├── crypto/
│   ├── crypto.controller.ts
│   ├── crypto.service.ts
│   ├── crypto.controller.spec.ts
│   ├── crypto.service.spec.ts
│   └── dto/
│       ├── encrypt-request.dto.ts
│       ├── decrypt-request.dto.ts
│       ├── encrypt-response.dto.ts
│       └── decrypt-response.dto.ts
├── app.module.ts
└── main.ts
keys/
├── private.pem   # RSA Private Key (used for encryption)
└── public.pem    # RSA Public Key (used for decryption)
```

## Getting Started

### Prerequisites

- Node.js 18+
- npm

### Installation

```bash
cd nest-encryption-api
npm install
```

### Generate Keys (if needed)

Keys are already generated in the `keys/` folder.

To regenerate:

```bash
# Generate private key
openssl genrsa -out keys/private.pem 2048

# Extract public key
openssl rsa -in keys/private.pem -pubout -out keys/public.pem
```

### Start the Service

```bash
# Development (with watch)
npm run start:dev

# Production build + start
npm run build
npm run start:prod

# Or simply
npm start
```

The server starts on **http://localhost:3000** by default.

### Access Swagger Documentation

Open in browser:

```
http://localhost:3000/api-docs
```

You will see full interactive documentation for both endpoints.

## Running Tests

```bash
# Unit tests
npm test

# Watch mode
npm run test:watch

# Coverage
npm run test:cov
```

## Environment Variables

| Variable | Default | Description         |
|----------|---------|---------------------|
| PORT     | 3000    | Server listen port  |

## Notes

- Uses Node.js built-in `crypto` module (no external crypto libs).
- AES-256-CBC + RSA PKCS#1 padding.
- All binary data returned as Base64 strings.
- This is a demonstration service. For production use, consider:
  - Storing keys securely (env vars, KMS, Vault)
  - Using authenticated encryption (AES-GCM)
  - Rate limiting / auth on endpoints
