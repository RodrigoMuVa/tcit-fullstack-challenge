import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';
import { MAX_POST_NAME_LENGTH, type Post } from '../domain/post';

export class CreatePostDto {
  @ApiProperty({
    minLength: 1,
    description: `Up to ${MAX_POST_NAME_LENGTH} Unicode code points after trimming.`,
  })
  @IsString()
  declare name: string;

  @ApiProperty({ minLength: 1, description: 'Trimmed before validation.' })
  @IsString()
  declare description: string;
}

export class PostResponseDto {
  @ApiProperty({ type: String, format: 'uuid' })
  declare id: string;

  @ApiProperty({ type: String, maxLength: MAX_POST_NAME_LENGTH })
  declare name: string;

  @ApiProperty({ type: String })
  declare description: string;

  @ApiProperty({ type: String, format: 'date-time' })
  declare createdAt: string;

  static fromDomain(
    this: void,
    { id, name, description, createdAt }: Post,
  ): PostResponseDto {
    return { id, name, description, createdAt: createdAt.toISOString() };
  }
}

export class ApiErrorDto {
  @ApiProperty({ type: Number })
  declare statusCode: number;

  @ApiProperty({ type: String })
  declare message: string;
}
