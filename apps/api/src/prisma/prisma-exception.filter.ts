import { ArgumentsHost, Catch, ExceptionFilter, HttpStatus, Logger } from '@nestjs/common';
import {
  PrismaClientKnownRequestError,
  PrismaClientValidationError,
} from '@prisma/client/runtime/library';
import { Response } from 'express';

@Catch(PrismaClientKnownRequestError)
export class PrismaExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(PrismaExceptionFilter.name);

  catch(exception: PrismaClientKnownRequestError, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    const statusMap: Record<string, number> = {
      P2002: HttpStatus.CONFLICT,
      P2025: HttpStatus.NOT_FOUND,
      P2003: HttpStatus.CONFLICT,
    };

    const messageMap: Record<string, string> = {
      P2002: 'Такая запись уже есть.',
      P2025: 'Запись не найдена.',
      P2003: 'Нельзя сохранить запись: связанные данные отсутствуют или ещё используются.',
    };

    const status = statusMap[exception.code] ?? HttpStatus.INTERNAL_SERVER_ERROR;
    if (!statusMap[exception.code]) {
      this.logger.error(`${exception.code}: ${exception.message}`);
    }

    response.status(status).json({
      statusCode: status,
      message: messageMap[exception.code] ?? 'Не удалось сохранить данные.',
    });
  }
}

@Catch(PrismaClientValidationError)
export class PrismaValidationExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(PrismaValidationExceptionFilter.name);

  catch(exception: PrismaClientValidationError, host: ArgumentsHost) {
    this.logger.error(exception.message);
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    response.status(HttpStatus.BAD_REQUEST).json({
      statusCode: HttpStatus.BAD_REQUEST,
      message: 'Некорректные данные запроса.',
    });
  }
}
