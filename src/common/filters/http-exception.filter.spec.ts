import { describe, it, expect, vi } from 'vitest';
import { ArgumentsHost } from '@nestjs/common';
import { HttpExceptionFilter } from './http-exception.filter.js';

describe('HttpExceptionFilter', () => {
  it('debe ocultar los detalles de un error interno', () => {
    const json = vi.fn();
    const status = vi.fn().mockReturnValue({ json });

    const response = { status };
    const request = { url: '/test' };

    const host = {
      switchToHttp: () => ({
        getResponse: () => response,
        getRequest: () => request,
      }),
    } as unknown as ArgumentsHost;

    const filter = new HttpExceptionFilter();

    const internalError = new Error(
      'Database password: SECRET_PASSWORD',
    );

    filter.catch(internalError, host);

    expect(status).toHaveBeenCalledWith(500);

    const result = json.mock.calls[0][0];

    expect(result.statusCode).toBe(500);
    expect(result.message).toBe('Error interno del servidor');
    expect(JSON.stringify(result)).not.toContain('SECRET_PASSWORD');
    expect(JSON.stringify(result)).not.toContain('Database password');
  });
});
