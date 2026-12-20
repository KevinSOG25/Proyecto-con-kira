import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

/** Carril de organización del backlog. */
export type Carril = 'PC' | 'SWITCH' | 'ROTACION';

/** Estado del juego dentro del backlog. */
export type GameEstado = 'PENDIENTE' | 'EN_CURSO' | 'FINALIZADO' | 'ABANDONADO';

/**
 * Juego del backlog / hoja de ruta del usuario. Organizado por carril
 * (PC, Switch, Rotación libre) y ordenado con `orden` dentro de cada carril.
 */
@Entity('backlog_games')
@Index('idx_backlog_game_user_carril_orden', ['userId', 'carril', 'orden'])
export class BacklogGame {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id', type: 'varchar', length: 255 })
  userId: string;

  @Column({ type: 'varchar', length: 200 })
  titulo: string;

  /** 'PC' | 'SWITCH' | 'ROTACION'. */
  @Column({ type: 'varchar', length: 20 })
  carril: string;

  @Column({ type: 'varchar', length: 40 })
  plataforma: string;

  @Column({ type: 'varchar', length: 60 })
  fase: string;

  @Column({ type: 'varchar', length: 20 })
  turno: string;

  @Column({ type: 'varchar', length: 80 })
  genero: string;

  @Column({ name: 'horas_texto', type: 'varchar', length: 30 })
  horasTexto: string;

  /** Valor numérico promedio para métricas (0 si es "Abierto"). */
  @Column({
    name: 'horas_estimadas',
    type: 'decimal',
    precision: 6,
    scale: 2,
    default: 0,
  })
  horasEstimadas: number;

  /** true si dura > 45h (se resalta en ámbar como "Coloso"). */
  @Column({ name: 'es_coloso', type: 'boolean', default: false })
  esColoso: boolean;

  @Column({ name: 'rol_ritmo', type: 'varchar', length: 200, default: '' })
  rolRitmo: string;

  /** 'PENDIENTE' | 'EN_CURSO' | 'FINALIZADO' | 'ABANDONADO'. */
  @Column({ type: 'varchar', length: 20, default: 'PENDIENTE' })
  estado: string;

  /** Posición dentro del carril (para reordenamiento). */
  @Column({ type: 'int', default: 0 })
  orden: number;

  /** Reseña breve o motivo por el que no se continuó. */
  @Column({ name: 'nota_cierre', type: 'text', nullable: true })
  notaCierre: string | null;

  /** Se asigna al pasar a FINALIZADO/ABANDONADO; null si vuelve a la cola. */
  @Column({ name: 'fecha_cierre', type: 'timestamptz', nullable: true })
  fechaCierre: Date | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
