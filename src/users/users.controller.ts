import {
    Controller,
    Get,
    Post,
    Patch,
    Delete,
    Param,
    Body,
    Req,
    ParseIntPipe,
    UseGuards,
    Query,
} from '@nestjs/common';
import {
    ApiBearerAuth,
    ApiTags,
    ApiOperation,
    ApiParam,
    ApiQuery,
    ApiResponse,
    ApiCreatedResponse,
    ApiOkResponse,
    ApiBadRequestResponse,
    ApiUnauthorizedResponse,
    ApiForbiddenResponse,
    ApiNotFoundResponse,
    ApiConflictResponse,
} from '@nestjs/swagger';
import { UsersService } from './users.service.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { UserRole } from '../generated/prisma/enums.js';

@ApiTags('Usuarios')
@ApiBearerAuth('access-token')
@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
    constructor(private readonly usersService: UsersService) { }

    @Get()
    @Roles('ADMIN', 'AGENTE')
    @ApiOperation({
        summary: 'Listar usuarios',
        description: 'Permite consultar los usuarios registrados. Se puede filtrar por rol.',
    })
    @ApiQuery({
        name: 'role',
        required: false,
        enum: UserRole,
        description: 'Filtrar usuarios por su rol.',
    })
    @ApiOkResponse({ description: 'Lista de usuarios obtenida correctamente.' })
    @ApiUnauthorizedResponse({ description: 'No se proporcionó un token válido.' })
    @ApiForbiddenResponse({ description: 'El usuario no tiene permisos suficientes.' })
    findAll(@Query('role') role?: UserRole) {
        return this.usersService.findAll(role);
    }

    @Get('me')
    @ApiOperation({
        summary: 'Consultar mi perfil',
        description: 'Devuelve los datos del usuario autenticado mediante el token JWT.',
    })
    @ApiOkResponse({ description: 'Perfil obtenido correctamente.' })
    @ApiUnauthorizedResponse({ description: 'No se proporcionó un token válido.' })
    findMe(@Req() req: { user: { userId: number } }) {
        return this.usersService.findOne(req.user.userId);
    }

    @Get(':id')
    @Roles('ADMIN', 'AGENTE')
    @ApiOperation({
        summary: 'Consultar usuario por ID',
        description: 'Busca un usuario específico utilizando su identificador.',
    })
    @ApiParam({ name: 'id', description: 'Identificador del usuario', example: 1 })
    @ApiOkResponse({ description: 'Usuario encontrado correctamente.' })
    @ApiBadRequestResponse({ description: 'El ID proporcionado no es válido.' })
    @ApiUnauthorizedResponse({ description: 'No se proporcionó un token válido.' })
    @ApiForbiddenResponse({ description: 'El usuario no tiene permisos suficientes.' })
    @ApiNotFoundResponse({ description: 'No se encontró el usuario solicitado.' })
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.usersService.findOne(id);
    }

    @Post()
    @Roles('ADMIN')
    @ApiOperation({
        summary: 'Crear usuario',
        description: 'Permite al administrador registrar usuarios y asignarles un rol.',
    })
    @ApiCreatedResponse({ description: 'Usuario creado correctamente.' })
    @ApiBadRequestResponse({ description: 'Los datos enviados no cumplen las validaciones.' })
    @ApiUnauthorizedResponse({ description: 'No se proporcionó un token válido.' })
    @ApiForbiddenResponse({ description: 'Solo ADMIN puede crear usuarios.' })
    @ApiConflictResponse({ description: 'El correo electrónico ya está registrado.' })
    create(@Body() body: CreateUserDto) {
        return this.usersService.create(body);
    }

    @Patch(':id')
    @Roles('ADMIN')
    @ApiOperation({
        summary: 'Actualizar usuario',
        description: 'Permite modificar los datos, rol o estado de actividad de un usuario.',
    })
    @ApiParam({ name: 'id', description: 'Identificador del usuario', example: 1 })
    @ApiOkResponse({ description: 'Usuario actualizado correctamente.' })
    @ApiBadRequestResponse({ description: 'Los datos enviados no son válidos.' })
    @ApiUnauthorizedResponse({ description: 'No se proporcionó un token válido.' })
    @ApiForbiddenResponse({ description: 'Solo ADMIN puede actualizar usuarios.' })
    @ApiNotFoundResponse({ description: 'No se encontró el usuario solicitado.' })
    @ApiConflictResponse({ description: 'El correo electrónico ya está registrado.' })
    update(
        @Param('id', ParseIntPipe) id: number,
        @Body() body: UpdateUserDto,
    ) {
        return this.usersService.update(id, body);
    }

    @Delete(':id')
    @Roles('ADMIN')
    @ApiOperation({
        summary: 'Desactivar usuario',
        description: 'Realiza una eliminación lógica. El usuario permanece en la base de datos, pero queda inactivo.',
    })
    @ApiParam({ name: 'id', description: 'Identificador del usuario', example: 2 })
    @ApiOkResponse({ description: 'Usuario desactivado correctamente.' })
    @ApiBadRequestResponse({ description: 'El ID proporcionado no es válido.' })
    @ApiUnauthorizedResponse({ description: 'No se proporcionó un token válido.' })
    @ApiForbiddenResponse({ description: 'Solo ADMIN puede desactivar usuarios.' })
    @ApiNotFoundResponse({ description: 'No se encontró el usuario solicitado.' })
    softDelete(@Param('id', ParseIntPipe) id: number) {
        return this.usersService.softDelete(id);
    }
}
