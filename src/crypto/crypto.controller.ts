import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  ValidationPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { CryptoService } from './crypto.service';
import { EncryptRequestDto } from './dto/encrypt-request.dto';
import { DecryptRequestDto } from './dto/decrypt-request.dto';
import { EncryptResponseDto } from './dto/encrypt-response.dto';
import { DecryptResponseDto } from './dto/decrypt-response.dto';

@ApiTags('Encryption')
@Controller()
export class CryptoController {
  constructor(private readonly cryptoService: CryptoService) {}

  @Post('get-encrypt-data')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Encrypt data',
    description:
      'Generates random AES key, encrypts payload with AES (data2), encrypts AES key with RSA private key (data1).',
  })
  @ApiBody({ type: EncryptRequestDto })
  @ApiResponse({
    status: 200,
    description: 'Encryption successful',
    type: EncryptResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Validation error' })
  encrypt(@Body(new ValidationPipe({ whitelist: true })) body: EncryptRequestDto): EncryptResponseDto {
    try {
      const { data1, data2 } = this.cryptoService.encryptData(body.payload);
      return {
        successful: true,
        error_code: null,
        data: { data1, data2 },
      };
    } catch (error) {
      return {
        successful: false,
        error_code: error instanceof Error ? error.message : 'ENCRYPTION_FAILED',
        data: null,
      };
    }
  }

  @Post('get-decrypt-data')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Decrypt data',
    description:
      'Decrypts data1 using RSA public key to recover AES key, then decrypts data2 with the AES key to return original payload.',
  })
  @ApiBody({ type: DecryptRequestDto })
  @ApiResponse({
    status: 200,
    description: 'Decryption successful',
    type: DecryptResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Validation error' })
  decrypt(@Body(new ValidationPipe({ whitelist: true })) body: DecryptRequestDto): DecryptResponseDto {
    try {
      if (!body.data1 || !body.data2) {
        return {
          successful: false,
          error_code: 'DATA1_AND_DATA2_REQUIRED',
          data: null,
        };
      }

      const { payload } = this.cryptoService.decryptData(body.data1, body.data2);
      return {
        successful: true,
        error_code: null,
        data: { payload },
      };
    } catch (error) {
      return {
        successful: false,
        error_code: error instanceof Error ? error.message : 'DECRYPTION_FAILED',
        data: null,
      };
    }
  }
}
