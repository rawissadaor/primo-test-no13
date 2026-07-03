import { ApiProperty } from '@nestjs/swagger';

export class EncryptDataDto {
  @ApiProperty({ description: 'AES key encrypted with RSA private key (base64)', example: '...' })
  data1: string;

  @ApiProperty({ description: 'Payload encrypted with AES key (base64)', example: '...' })
  data2: string;
}

export class EncryptResponseDto {
  @ApiProperty({ example: true })
  successful: boolean;

  @ApiProperty({ example: '', nullable: true })
  error_code: string | null;

  @ApiProperty({ type: EncryptDataDto, nullable: true })
  data: EncryptDataDto | null;
}
