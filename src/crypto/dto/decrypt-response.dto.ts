import { ApiProperty } from '@nestjs/swagger';

export class DecryptDataDto {
  @ApiProperty({ description: 'Decrypted original payload', example: 'Hello secret world' })
  payload: string;
}

export class DecryptResponseDto {
  @ApiProperty({ example: true })
  successful: boolean;

  @ApiProperty({ example: '', nullable: true })
  error_code: string | null;

  @ApiProperty({ type: DecryptDataDto, nullable: true })
  data: DecryptDataDto | null;
}
