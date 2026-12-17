import { Body, Controller, Post } from '@nestjs/common';
import {
    ApiTags,
    ApiOperation,
    ApiResponse,
    ApiCreatedResponse,
    ApiBadRequestResponse,
    ApiConflictResponse,
    ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { AuthService } from './auth.service.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';

@ApiTags('Autenticación')
@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) { }

    @Post('register')
    @ApiOperation({
        summary: 'Registrar un nuevo empleado',
        description:
            'Registra un usuario nuevo con el rol EMPLEADO. La contraseña se almacena cifrada.',
    })
    @ApiCreatedResponse({
        description: 'Usuario registrado correctamente.',
    })
    @ApiBadRequestResponse({
        description: 'Los datos enviados no cumplen las validaciones.',
    })
    @ApiConflictResponse({
        description: 'El correo electrónico ya está registrado.',
    })
    register(@Body() registerDto: RegisterDto) {
        return this.authService.register(registerDto);
    }

    @Post('login')
    @ApiOperation({
        summary: 'Iniciar sesión',
        description:
            'Verifica las credenciales y devuelve un token JWT para acceder a las rutas protegidas.',
    })
    @ApiResponse({
        status: 200,
        description: 'Inicio de sesión correcto. Devuelve el token de acceso y los datos del usuario.',
    })
    @ApiBadRequestResponse({
        description: 'Los datos enviados no cumplen las validaciones.',
    })
    @ApiUnauthorizedResponse({
        description: 'Correo electrónico o contraseña incorrectos.',
    })
    login(@Body() loginDto: LoginDto) {
        return this.authService.login(loginDto);
    }
}
