import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiCreatedResponse,
  ApiInternalServerErrorResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiParam,
  ApiPayloadTooLargeResponse,
  ApiTags,
  ApiUnsupportedMediaTypeResponse,
} from '@nestjs/swagger';
import { CreatePostUseCase } from '../application/create-post.use-case';
import { DeletePostUseCase } from '../application/delete-post.use-case';
import { ListPostsUseCase } from '../application/list-posts.use-case';
import { ApiErrorDto, CreatePostDto, PostResponseDto } from './post.dto';

@ApiTags('posts')
@ApiInternalServerErrorResponse({ type: ApiErrorDto })
@Controller('posts')
export class PostsController {
  constructor(
    private readonly createPost: CreatePostUseCase,
    private readonly deletePost: DeletePostUseCase,
    private readonly listPosts: ListPostsUseCase,
  ) {}

  @Get()
  @ApiOkResponse({ type: PostResponseDto, isArray: true })
  async list(): Promise<PostResponseDto[]> {
    return (await this.listPosts.execute()).map(PostResponseDto.fromDomain);
  }

  @Post()
  @ApiCreatedResponse({ type: PostResponseDto })
  @ApiBadRequestResponse({ type: ApiErrorDto })
  @ApiPayloadTooLargeResponse({ type: ApiErrorDto })
  @ApiUnsupportedMediaTypeResponse({ type: ApiErrorDto })
  async create(@Body() input: CreatePostDto): Promise<PostResponseDto> {
    return PostResponseDto.fromDomain(await this.createPost.execute(input));
  }

  @Delete(':id')
  @ApiParam({ name: 'id', schema: { type: 'string', format: 'uuid' } })
  @ApiOkResponse({ type: PostResponseDto })
  @ApiBadRequestResponse({ type: ApiErrorDto })
  @ApiNotFoundResponse({ type: ApiErrorDto })
  async delete(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<PostResponseDto> {
    return PostResponseDto.fromDomain(await this.deletePost.execute(id));
  }
}
