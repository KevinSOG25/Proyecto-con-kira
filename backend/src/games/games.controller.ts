import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { GamesService } from './games.service';
import {
  CreateGameDto,
  ReorderGamesDto,
  UpdateGameDto,
} from './dto/game.dto';

@Controller('games')
export class GamesController {
  constructor(private readonly gamesService: GamesService) {}

  /** Lista los juegos del usuario (siembra los 97 si está vacío). */
  @Get()
  findAll() {
    return this.gamesService.findAll();
  }

  /** Siembra manual de los 97 juegos (solo si el usuario tiene 0). */
  @Post('seed')
  seed() {
    return this.gamesService.seed();
  }

  @Post()
  create(@Body() dto: CreateGameDto) {
    return this.gamesService.create(dto);
  }

  /**
   * Reordena en lote dentro de un carril. Declarado antes de :id para que la
   * ruta "reorder" no sea capturada como un parámetro id.
   */
  @Patch('reorder')
  reorder(@Body() dto: ReorderGamesDto) {
    return this.gamesService.reorder(dto);
  }

  @Patch(':id')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateGameDto) {
    return this.gamesService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.gamesService.remove(id);
  }
}
