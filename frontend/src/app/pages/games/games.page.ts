import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  CdkDragDrop,
  DragDropModule,
  moveItemInArray,
} from '@angular/cdk/drag-drop';
import { finalize } from 'rxjs';
import {
  BacklogGame,
  Carril,
  CreateGame,
  GameEstado,
  GamesService,
} from '../../services/games.service';

type TabPrincipal = 'cola' | 'completados';
type CarrilFiltro = 'TODOS' | Carril;
type CompletadoFiltro = 'TODOS' | 'FINALIZADO' | 'ABANDONADO';

const CARRIL_LABEL: Record<string, string> = {
  PC: 'Carril PC',
  SWITCH: 'Carril Nintendo Switch',
  ROTACION: 'Rotación Libre',
};

@Component({
  selector: 'app-games-page',
  imports: [CommonModule, FormsModule, DragDropModule],
  templateUrl: './games.page.html',
  styleUrl: './games.page.scss',
})
export class GamesPage implements OnInit {
  private gamesService = inject(GamesService);

  games = signal<BacklogGame[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);

  tab = signal<TabPrincipal>('cola');
  carrilFiltro = signal<CarrilFiltro>('TODOS');
  busqueda = signal('');
  faseFiltro = signal<string>('');
  plataformaFiltro = signal<string>('');
  completadoFiltro = signal<CompletadoFiltro>('TODOS');

  readonly carrilLabel = CARRIL_LABEL;

  // ---- KPIs ----
  readonly activos = computed(() =>
    this.games().filter(
      (g) => g.estado === 'PENDIENTE' || g.estado === 'EN_CURSO',
    ),
  );
  readonly activosPC = computed(
    () => this.activos().filter((g) => g.carril === 'PC').length,
  );
  readonly activosSwitch = computed(
    () => this.activos().filter((g) => g.carril === 'SWITCH').length,
  );
  readonly activosRotacion = computed(
    () => this.activos().filter((g) => g.carril === 'ROTACION').length,
  );
  readonly horasRestantes = computed(() =>
    Math.round(
      this.activos().reduce((acc, g) => acc + Number(g.horasEstimadas || 0), 0),
    ),
  );
  readonly finalizados = computed(
    () => this.games().filter((g) => g.estado === 'FINALIZADO').length,
  );
  readonly abandonados = computed(
    () => this.games().filter((g) => g.estado === 'ABANDONADO').length,
  );
  readonly totalJuegos = computed(() => this.games().length);
  readonly porcentajeAvance = computed(() => {
    const t = this.totalJuegos();
    return t > 0 ? Math.round((this.finalizados() / t) * 100) : 0;
  });

  /** Juegos EN_CURSO (bloque "En curso ahora"). */
  readonly enCurso = computed(() =>
    this.games().filter((g) => g.estado === 'EN_CURSO'),
  );

  /** Opciones de fase y plataforma para los filtros rápidos. */
  readonly fasesDisponibles = computed(() =>
    Array.from(new Set(this.games().map((g) => g.fase).filter(Boolean))).sort(),
  );
  readonly plataformasDisponibles = computed(() =>
    Array.from(
      new Set(this.games().map((g) => g.plataforma).filter(Boolean)),
    ).sort(),
  );

  /**
   * Cola activa filtrada y ordenada. El drag & drop solo tiene sentido cuando
   * se ve un único carril; con "Todos" se muestran agrupados por carril.
   */
  readonly colaFiltrada = computed(() => {
    const q = this.busqueda().trim().toLowerCase();
    const fase = this.faseFiltro();
    const plat = this.plataformaFiltro();
    const carril = this.carrilFiltro();
    return this.activos()
      .filter((g) => (carril === 'TODOS' ? true : g.carril === carril))
      .filter((g) =>
        q
          ? g.titulo.toLowerCase().includes(q) ||
            g.genero.toLowerCase().includes(q)
          : true,
      )
      .filter((g) => (fase ? g.fase === fase : true))
      .filter((g) => (plat ? g.plataforma === plat : true))
      .sort((a, b) => a.orden - b.orden);
  });

  /** Carriles a renderizar en la cola (uno si hay filtro; los tres si "Todos"). */
  readonly carrilesEnCola = computed<Carril[]>(() => {
    const c = this.carrilFiltro();
    if (c !== 'TODOS') return [c];
    return ['PC', 'SWITCH', 'ROTACION'];
  });

  colaDeCarril(carril: Carril): BacklogGame[] {
    return this.colaFiltrada().filter((g) => g.carril === carril);
  }

  /** Zona de completados filtrada. */
  readonly completadosFiltrados = computed(() => {
    const f = this.completadoFiltro();
    const q = this.busqueda().trim().toLowerCase();
    return this.games()
      .filter((g) => g.estado === 'FINALIZADO' || g.estado === 'ABANDONADO')
      .filter((g) => (f === 'TODOS' ? true : g.estado === f))
      .filter((g) =>
        q
          ? g.titulo.toLowerCase().includes(q) ||
            g.genero.toLowerCase().includes(q)
          : true,
      )
      .sort((a, b) => {
        const fa = a.fechaCierre ? new Date(a.fechaCierre).getTime() : 0;
        const fb = b.fechaCierre ? new Date(b.fechaCierre).getTime() : 0;
        return fb - fa;
      });
  });

  // ---- Modal de completar ----
  completarModal = signal<BacklogGame | null>(null);
  completarEstado = signal<GameEstado>('FINALIZADO');
  completarNota = signal('');

  // ---- Modal agregar/editar ----
  editModal = signal(false);
  editId = signal<string | null>(null);
  saving = signal(false);
  form = signal<CreateGame & { horasEstimadas: number }>(this.blankForm());

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.gamesService
      .findAll()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (data) => this.games.set(data),
        error: () =>
          this.error.set(
            'No se pudieron cargar los juegos. Verifica la conexión con el backend.',
          ),
      });
  }

  setTab(t: TabPrincipal): void {
    this.tab.set(t);
  }
  setCarril(c: CarrilFiltro): void {
    this.carrilFiltro.set(c);
  }
  setCompletadoFiltro(f: CompletadoFiltro): void {
    this.completadoFiltro.set(f);
  }

  // ---- Reordenamiento ----
  /** Drag & drop (CDK) dentro de un carril: optimista + persistir. */
  drop(carril: Carril, event: CdkDragDrop<BacklogGame[]>): void {
    if (event.previousIndex === event.currentIndex) return;
    const lista = [...this.colaDeCarril(carril)];
    moveItemInArray(lista, event.previousIndex, event.currentIndex);
    this.persistirOrden(carril, lista);
  }

  /** Botón ↑ / ↓: mueve una posición dentro del carril. */
  mover(carril: Carril, game: BacklogGame, dir: -1 | 1): void {
    const lista = [...this.colaDeCarril(carril)];
    const i = lista.findIndex((g) => g.id === game.id);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= lista.length) return;
    [lista[i], lista[j]] = [lista[j], lista[i]];
    this.persistirOrden(carril, lista);
  }

  /** Aplica el nuevo orden optimistamente y lo persiste. */
  private persistirOrden(carril: Carril, listaOrdenada: BacklogGame[]): void {
    const idToOrden = new Map(listaOrdenada.map((g, idx) => [g.id, idx]));
    this.games.update((all) =>
      all.map((g) =>
        idToOrden.has(g.id) ? { ...g, orden: idToOrden.get(g.id)! } : g,
      ),
    );
    this.gamesService
      .reorder(
        carril,
        listaOrdenada.map((g) => g.id),
      )
      .subscribe({
        error: () => {
          this.error.set('No se pudo guardar el nuevo orden. Recargando…');
          this.load();
        },
      });
  }

  // ---- Cambios de estado ----
  /** Alterna EN_CURSO <-> PENDIENTE. */
  toggleEnCurso(game: BacklogGame): void {
    const nuevo: GameEstado = game.estado === 'EN_CURSO' ? 'PENDIENTE' : 'EN_CURSO';
    this.aplicarEstado(game, nuevo);
  }

  /** Devuelve un completado a la cola (PENDIENTE). */
  devolverACola(game: BacklogGame): void {
    this.aplicarEstado(game, 'PENDIENTE');
  }

  /** Alterna FINALIZADO <-> ABANDONADO en la zona de completados. */
  alternarCierre(game: BacklogGame): void {
    const nuevo: GameEstado =
      game.estado === 'FINALIZADO' ? 'ABANDONADO' : 'FINALIZADO';
    this.aplicarEstado(game, nuevo);
  }

  private aplicarEstado(game: BacklogGame, estado: GameEstado): void {
    this.gamesService.update(game.id, { estado }).subscribe({
      next: (actualizado) => this.reemplazar(actualizado),
      error: () => this.error.set('No se pudo actualizar el estado.'),
    });
  }

  private reemplazar(g: BacklogGame): void {
    this.games.update((all) => all.map((x) => (x.id === g.id ? g : x)));
  }

  // ---- Modal completar ----
  abrirCompletar(game: BacklogGame, estado: GameEstado = 'FINALIZADO'): void {
    this.completarModal.set(game);
    this.completarEstado.set(estado);
    this.completarNota.set(game.notaCierre ?? '');
  }
  cerrarCompletar(): void {
    this.completarModal.set(null);
  }
  confirmarCompletar(): void {
    const game = this.completarModal();
    if (!game) return;
    this.gamesService
      .update(game.id, {
        estado: this.completarEstado(),
        notaCierre: this.completarNota().trim() || null,
      })
      .subscribe({
        next: (actualizado) => {
          this.reemplazar(actualizado);
          this.cerrarCompletar();
        },
        error: () => this.error.set('No se pudo completar el juego.'),
      });
  }

  // ---- Modal agregar / editar ----
  private blankForm(): CreateGame & { horasEstimadas: number } {
    return {
      titulo: '',
      carril: 'PC',
      plataforma: 'Steam',
      fase: '',
      genero: '',
      horasTexto: '',
      horasEstimadas: 0,
      esColoso: false,
      rolRitmo: '',
      estado: 'PENDIENTE',
    };
  }

  abrirAgregar(): void {
    this.editId.set(null);
    this.form.set(this.blankForm());
    this.editModal.set(true);
  }

  abrirEditar(game: BacklogGame): void {
    this.editId.set(game.id);
    this.form.set({
      titulo: game.titulo,
      carril: game.carril as Carril,
      plataforma: game.plataforma,
      fase: game.fase,
      genero: game.genero,
      horasTexto: game.horasTexto,
      horasEstimadas: Number(game.horasEstimadas) || 0,
      esColoso: game.esColoso,
      rolRitmo: game.rolRitmo,
      estado: game.estado as GameEstado,
    });
    this.editModal.set(true);
  }

  cerrarEdit(): void {
    this.editModal.set(false);
    this.saving.set(false);
  }

  setFormField<K extends keyof (CreateGame & { horasEstimadas: number })>(
    key: K,
    value: (CreateGame & { horasEstimadas: number })[K],
  ): void {
    this.form.update((f) => ({ ...f, [key]: value }));
  }

  formValido(): boolean {
    const f = this.form();
    return !!f.titulo.trim() && !!f.plataforma.trim();
  }

  guardar(): void {
    if (!this.formValido()) return;
    const f = this.form();
    const dto: CreateGame = {
      titulo: f.titulo.trim(),
      carril: f.carril,
      plataforma: f.plataforma,
      fase: f.fase,
      genero: f.genero,
      horasTexto: f.horasTexto,
      horasEstimadas: Number(f.horasEstimadas) || 0,
      esColoso: f.esColoso,
      rolRitmo: f.rolRitmo,
      estado: f.estado,
    };
    this.saving.set(true);
    const editId = this.editId();
    const obs = editId
      ? this.gamesService.update(editId, dto)
      : this.gamesService.create(dto);
    obs.pipe(finalize(() => this.saving.set(false))).subscribe({
      next: (g) => {
        if (editId) this.reemplazar(g);
        else this.games.update((all) => [...all, g]);
        this.cerrarEdit();
      },
      error: () => this.error.set('No se pudo guardar el juego.'),
    });
  }

  eliminar(game: BacklogGame): void {
    if (!confirm(`¿Eliminar "${game.titulo}" del backlog?`)) return;
    this.gamesService.remove(game.id).subscribe({
      next: () =>
        this.games.update((all) => all.filter((g) => g.id !== game.id)),
      error: () => this.error.set('No se pudo eliminar el juego.'),
    });
  }

  // ---- Helpers de presentación ----
  fechaCierreLabel(g: BacklogGame): string {
    if (!g.fechaCierre) return '';
    return new Date(g.fechaCierre).toLocaleDateString('es-CO', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }

  trackGame(_: number, g: BacklogGame): string {
    return g.id;
  }
}
