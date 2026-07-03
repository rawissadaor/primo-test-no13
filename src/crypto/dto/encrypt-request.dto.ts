import { IsString, MaxLength, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class EncryptRequestDto {
  @ApiProperty({
    description: 'Payload to encrypt. Must be between 0 and 2000 characters.',
    example: 'Hello secret world',
    minLength: 0,
    maxLength: 2000,
  })
  @IsString()
  @MinLength(0)
  @MaxLength(2000, { message: 'payload must be 0-2000 characters' })
  payload: string;
}
