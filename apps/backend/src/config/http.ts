import {
  type ArgumentsHost,
  type ArgumentMetadata,
  BadRequestException,
  Catch,
  type ExceptionFilter,
  HttpException,
  HttpStatus,
  ValidationPipe,
} from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import type { Response } from 'express';
import { InvalidPostError, PostNotFoundError } from '../posts/domain/post';
import { CreatePostDto } from '../posts/presentation/post.dto';

class RequestValidationPipe extends ValidationPipe {
  override async transform(
    value: unknown,
    metadata: ArgumentMetadata,
  ): Promise<unknown> {
    if (
      metadata.metatype === CreatePostDto &&
      (typeof value !== 'object' ||
        value === null ||
        Array.isArray(value) ||
        Object.keys(value).some(
          (key) => key !== 'name' && key !== 'description',
        ))
    ) {
      throw new BadRequestException();
    }
    return super.transform(value, metadata);
  }
}

@Catch()
class ApiExceptionFilter implements ExceptionFilter {
  catch(error: unknown, host: ArgumentsHost): void {
    const statusCode = this.statusFor(error);
    const messages: Partial<Record<number, string>> = {
      [HttpStatus.BAD_REQUEST]: 'Invalid request',
      [HttpStatus.NOT_FOUND]: 'Resource not found',
      [HttpStatus.PAYLOAD_TOO_LARGE]: 'Request body is too large',
      [HttpStatus.UNSUPPORTED_MEDIA_TYPE]: 'Unsupported request encoding',
    };
    host
      .switchToHttp()
      .getResponse<Response>()
      .status(statusCode)
      .json({
        statusCode,
        message:
          messages[statusCode] ??
          (statusCode >= 500 ? 'Internal server error' : 'Request failed'),
      });
  }

  private statusFor(error: unknown): number {
    if (error instanceof InvalidPostError) return HttpStatus.BAD_REQUEST;
    if (error instanceof PostNotFoundError) return HttpStatus.NOT_FOUND;
    if (error instanceof HttpException) return error.getStatus();
    if (error instanceof Error && 'type' in error) {
      switch (error.type) {
        case 'entity.parse.failed':
          return HttpStatus.BAD_REQUEST;
        case 'entity.too.large':
          return HttpStatus.PAYLOAD_TOO_LARGE;
        case 'charset.unsupported':
        case 'encoding.unsupported':
          return HttpStatus.UNSUPPORTED_MEDIA_TYPE;
      }
    }
    return HttpStatus.INTERNAL_SERVER_ERROR;
  }
}

export function configureHttp(
  app: NestExpressApplication,
  settings: { frontendOrigin: string; swaggerEnabled: boolean },
): void {
  app.setGlobalPrefix('api');
  app.enableCors({
    origin: [settings.frontendOrigin],
    methods: ['GET', 'POST', 'DELETE'],
  });
  app.useBodyParser('json');
  app.useGlobalPipes(
    new RequestValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );
  app.useGlobalFilters(new ApiExceptionFilter());

  if (settings.swaggerEnabled) {
    const config = new DocumentBuilder()
      .setTitle('TCIT Posts API')
      .setVersion('1.0')
      .build();
    SwaggerModule.setup(
      'docs',
      app,
      () => SwaggerModule.createDocument(app, config),
      {
        useGlobalPrefix: true,
        jsonDocumentUrl: 'docs/openapi.json',
        raw: ['json'],
      },
    );
  }
}
