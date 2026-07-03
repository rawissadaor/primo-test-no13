import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class DecryptRequestDto {
  @ApiProperty({
    description: 'Encrypted AES key (base64 encoded), encrypted with private key',
    example: 'base64-encoded-data1',
  })
  @IsString()
  data1: string;

  @ApiProperty({
    description: 'AES encrypted payload (base64 encoded)',
    example: 'base64-encoded-data2',
  })
  @IsString()
  data2: string;
}
