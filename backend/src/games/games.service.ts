import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { BacklogGame } from './entities/backlog-game.entity';
import { UserTokens } from '../auth/entities/user-tokens.entity';
import { BACKLOG_SEED } from './backlog-seed.data';
import {
  CreateGameDto,
  ReorderGamesDto,
  UpdateGameDto,
} from './dto/game.dto';

const ESTADOS_CERRADOS = new Set(['FINALIZADO', 'ABANDONADO']);

@Injectable()
export class GamesService {
  private readonly logger = new Logger(GamesService.name);

  constructor(
    @InjectRepository(BacklogGame)
    private readonly repo: Repository<BacklogGame>,
    @InjectRepository(UserTokens)
    private readonly tokensRepo: Repository<UserTokens>,
    private readonly dataSource: DataSource,
  ) {}

  /** Usuario autenticado (monousuario: primer token) o 'local-user'. */
  private async resolveUser(): Promise<string> {
    const record = await this.tokensRepo.findOne({
      where: {},
      order: { createdAt: 'ASC' },
    });
    return record?.googleUserId ?? 'local-user';
  }

  /**
   * Lista todos los juegos del usuario ordenados por `orden ASC`. Si el usuario
   * no tiene ningún registro, siembra automáticamente los 97 juegos iniciales.
   */
  async findAll(): Promise<BacklogGame[]> {
    const userId = await this.resolveUser();
    const count = await this.repo.count({ where: { userId } });
    if (count === 0) {
      await this.seedFor(userId);
    }
    return this.repo.find({ where: { userId }, order: { orden: 'ASC' } });
  }

  /** Siembra manual (POST /games/seed): solo actúa si el usuario tiene 0. */
  async seed(): Promise<{ sembrados: number; mensaje: string }> {
    const userId = await this.resolveUser();
    const count = await this.repo.count({ where: { userId } });
    if (count > 0) {
      return {
        sembrados: 0,
        mensaje: `El usuario ya tiene ${count} juegos; no se sembró nada.`,
      };
    }
    const n = await this.seedFor(userId);
    return { sembrados: n, mensaje: `Se sembraron ${n} juegos iniciales.` };
  }

  /** Inserta la semilla asignando `orden` secuencial por carril. */
  private async seedFor(userId: string): Promise<number> {
    const contadorPorCarril: Record<string, number> = {};
    const rows = BACKLOG_SEED.map((s) => {
      const orden = contadorPorCarril[s.carril] ?? 0;
      contadorPorCarril[s.carril] = orden + 1;
      return this.repo.create({
        userId,
        titulo: s.titulo,
        carril: s.carril,
        plataforma: s.plataforma,
        fase: s.fase,
        turno: s.turno,
        genero: s.genero,
        horasTexto: s.horasTexto,
        horasEstimadas: s.horasEstimadas,
        esColoso: s.esColoso,
        rolRitmo: s.rolRitmo,
        estado: s.estado,
        orden,
        notaCierre: null,
        fechaCierre: null,
      });
    });
    await this.repo.save(rows);
    this.logger.log(`Backlog sembrado para ${userId}: ${rows.length} juegos.`);
    return rows.length;
  }

  async create(dto: CreateGameDto): Promise<BacklogGame> {
    const userId = await this.resolveUser();

    // orden = max(orden)+1 dentro del carril si no se especifica.
    let orden = dto.orden;
    if (orden === undefined || orden === null) {
      const raw = await this.repo
        .createQueryBuilder('g')
        .select('MAX(g.orden)', 'max')
        .where('g.userId = :userId AND g.carril = :carril', {
          userId,
          carril: dto.carril,
        })
        .getRawOne<{ max: number | null }>();
      orden = (raw?.max ?? -1) + 1;
    }

    const game = this.repo.create({
      userId,
      titulo: dto.titulo,
      carril: dto.carril,
      plataforma: dto.plataforma,
      fase: dto.fase ?? '',
      turno: dto.turno ?? '',
      genero: dto.genero ?? '',
      horasTexto: dto.horasTexto ?? '',
      horasEstimadas: dto.horasEstimadas ?? 0,
      esColoso: dto.esColoso ?? false,
      rolRitmo: dto.rolRitmo ?? '',
      estado: dto.estado ?? 'PENDIENTE',
      orden,
      notaCierre: null,
      fechaCierre: ESTADOS_CERRADOS.has(dto.estado ?? '') ? new Date() : null,
    });
    return this.repo.save(game);
  }

  async update(id: string, dto: UpdateGameDto): Promise<BacklogGame> {
    const userId = await this.resolveUser();
    const game = await this.repo.findOne({ where: { id, userId } });
    if (!game) throw new NotFoundException(`No existe el juego ${id}.`);

    const estadoAnterior = game.estado;

    if (dto.titulo !== undefined) game.titulo = dto.titulo;
    if (dto.carril !== undefined) game.carril = dto.carril;
    if (dto.plataforma !== undefined) game.plataforma = dto.plataforma;
    if (dto.fase !== undefined) game.fase = dto.fase;
    if (dto.turno !== undefined) game.turno = dto.turno;
    if (dto.genero !== undefined) game.genero = dto.genero;
    if (dto.horasTexto !== undefined) game.horasTexto = dto.horasTexto;
    if (dto.horasEstimadas !== undefined)
      game.horasEstimadas = dto.horasEstimadas;
    if (dto.esColoso !== undefined) game.esColoso = dto.esColoso;
    if (dto.rolRitmo !== undefined) game.rolRitmo = dto.rolRitmo;
    if (dto.notaCierre !== undefined) game.notaCierre = dto.notaCierre;

    if (dto.estado !== undefined) {
      game.estado = dto.estado;
      const eraCerrado = ESTADOS_CERRADOS.has(estadoAnterior);
      const esCerrado = ESTADOS_CERRADOS.has(dto.estado);
      if (esCerrado && !eraCerrado) {
        // Pasó a FINALIZADO/ABANDONADO: sella la fecha de cierre.
        game.fechaCierre = new Date();
      } else if (!esCerrado) {
        // Volvió a PENDIENTE/EN_CURSO: limpia la fecha de cierre.
        game.fechaCierre = null;
      }
    }

    return this.repo.save(game);
  }

  /** Reordena en lote dentro de un carril (transacción). */
  async reorder(dto: ReorderGamesDto): Promise<{ actualizados: number }> {
    const userId = await this.resolveUser();

    await this.dataSource.transaction(async (manager) => {
      for (let i = 0; i < dto.orderedIds.length; i++) {
        await manager.update(
          BacklogGame,
          { id: dto.orderedIds[i], userId, carril: dto.carril },
          { orden: i },
        );
      }
    });

    return { actualizados: dto.orderedIds.length };
  }

  async remove(id: string): Promise<void> {
    const userId = await this.resolveUser();
    const result = await this.repo.delete({ id, userId });
    if (!result.affected) {
      throw new NotFoundException(`No existe el juego ${id}.`);
    }
  }
}
