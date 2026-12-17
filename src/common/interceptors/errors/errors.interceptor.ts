import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  ConflictException,
  NotFoundException,
  BadRequestException,
  HttpException,
  InternalServerErrorException,
} from '@nestjs/common';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Prisma } from '../../../generated/prisma/client.js';

@Injectable()
export class ErrorsInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(
      catchError((error) => {
        if (error instanceof HttpException) {
          return throwError(() => error);
        }

        if (error instanceof Prisma.PrismaClientKnownRequestError) {
          switch (error.code) {
            case 'P2002':
              const target =
                (error.meta?.target as string[])?.join(', ') || 'campo';
              return throwError(
                () =>
                  new ConflictException(
                    `Ya existe un registro con ese ${target}`,
                  ),
              );

            case 'P2025':
              return throwError(
                () => new NotFoundException('El registro solicitado no existe'),
              );

            case 'P2003':
              return throwError(
                () =>
                  new BadRequestException(
                    'Referencia a un registro relacionado inválido',
                  ),
              );
          }
        }

        return throwError(
          () => new InternalServerErrorException('Error interno del servidor'),
        );
      }),
    );
  }
}
