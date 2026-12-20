/**
 * Semilla de los 97 juegos del backlog. Se inserta automáticamente la primera
 * vez que un usuario consulta GET /games sin registros (count === 0), o
 * manualmente vía POST /games/seed. El campo `orden` lo asigna el servicio por
 * carril en el orden de este arreglo.
 */
export interface BacklogSeedItem {
  carril: 'PC' | 'SWITCH' | 'ROTACION';
  turno: string;
  fase: string;
  titulo: string;
  plataforma: string;
  genero: string;
  horasTexto: string;
  horasEstimadas: number;
  esColoso: boolean;
  estado: 'PENDIENTE' | 'EN_CURSO' | 'FINALIZADO' | 'ABANDONADO';
  rolRitmo: string;
}

export const BACKLOG_SEED: BacklogSeedItem[] = [
  // ---- Fase 0 - En curso ----
  { carril: 'PC', turno: 'En curso', fase: 'Fase 0 - En curso', titulo: 'S.T.A.L.K.E.R. 2: Heart of Chornobyl', plataforma: 'Steam', genero: 'FPS Supervivencia', horasTexto: '50-70h', horasEstimadas: 60, esColoso: true, estado: 'EN_CURSO', rolRitmo: 'Campaña activa actual' },
  { carril: 'SWITCH', turno: 'En curso', fase: 'Fase 0 - En curso', titulo: 'Fire Emblem: Three Houses', plataforma: 'Switch', genero: 'RPG Táctico', horasTexto: '60-80h', horasEstimadas: 70, esColoso: true, estado: 'EN_CURSO', rolRitmo: 'Campaña activa actual' },

  // ---- Fase 1 - Prioridades inmediatas ----
  { carril: 'PC', turno: 'PC01', fase: 'Fase 1 - Prioridades', titulo: 'Before Your Eyes', plataforma: 'Steam', genero: 'Narrativa interactiva', horasTexto: '1.5h', horasEstimadas: 1.5, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Respiro emocional tras STALKER 2' },
  { carril: 'PC', turno: 'PC02', fase: 'Fase 1 - Prioridades', titulo: "Baldur's Gate", plataforma: 'GOG', genero: 'CRPG Fantasía', horasTexto: '50-90h', horasEstimadas: 70, esColoso: true, estado: 'PENDIENTE', rolRitmo: 'Prioridad #1 en PC' },
  { carril: 'PC', turno: 'PC03', fase: 'Fase 1 - Prioridades', titulo: 'DUSK', plataforma: 'Steam', genero: 'Boomer Shooter', horasTexto: '7h', horasEstimadas: 7, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Adrenalina lineal entre RPGs' },
  { carril: 'PC', turno: 'PC04', fase: 'Fase 1 - Prioridades', titulo: 'ELDEN RING', plataforma: 'Steam', genero: 'Action RPG / Soulslike', horasTexto: '80-110h', horasEstimadas: 95, esColoso: true, estado: 'PENDIENTE', rolRitmo: 'Prioridad #2 en PC' },
  { carril: 'PC', turno: 'PC05', fase: 'Fase 1 - Prioridades', titulo: 'Journey', plataforma: 'Steam', genero: 'Aventura contemplativa', horasTexto: '2h', horasEstimadas: 2, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Cierre zen tras Elden Ring' },
  { carril: 'SWITCH', turno: 'SW01', fase: 'Fase 1 - Prioridades', titulo: "The Legend of Zelda: Link's Awakening", plataforma: 'Switch', genero: 'Aventura / Mazmorras', horasTexto: '14h', horasEstimadas: 14, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Respiro colorido tras Fire Emblem' },
  { carril: 'SWITCH', turno: 'SW02', fase: 'Fase 1 - Prioridades', titulo: 'Xenoblade Chronicles', plataforma: 'Switch', genero: 'JRPG Épico', horasTexto: '65-80h', horasEstimadas: 72, esColoso: true, estado: 'PENDIENTE', rolRitmo: 'Prioridad #1 en Switch' },
  { carril: 'SWITCH', turno: 'SW03', fase: 'Fase 1 - Prioridades', titulo: 'Super Mario Odyssey', plataforma: 'Switch', genero: 'Plataformas 3D', horasTexto: '13h', horasEstimadas: 13, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Ritmo ágil antes de Hyrule' },
  { carril: 'SWITCH', turno: 'SW04', fase: 'Fase 1 - Prioridades', titulo: 'The Legend of Zelda: Breath of the Wild', plataforma: 'Switch', genero: 'Mundo Abierto', horasTexto: '60-90h', horasEstimadas: 75, esColoso: true, estado: 'PENDIENTE', rolRitmo: 'Prioridad #2 en Switch' },

  // ---- Fase 2 ----
  { carril: 'PC', turno: '06', fase: 'Fase 2', titulo: 'BioShock Remastered', plataforma: 'Steam', genero: 'FPS Narrativo', horasTexto: '12h', horasEstimadas: 12, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Cambio a inmersión sci-fi' },
  { carril: 'PC', turno: '07', fase: 'Fase 2', titulo: 'GRIS', plataforma: 'Steam', genero: 'Plataformas artístico', horasTexto: '4h', horasEstimadas: 4, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Respiro visual breve' },
  { carril: 'PC', turno: '08', fase: 'Fase 2', titulo: 'Disco Elysium', plataforma: 'Steam', genero: 'CRPG Narrativo', horasTexto: '25-30h', horasEstimadas: 27.5, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Lectura intensa sin combate' },
  { carril: 'PC', turno: '09', fase: 'Fase 2', titulo: 'Bayonetta', plataforma: 'Steam', genero: 'Hack & Slash', horasTexto: '11h', horasEstimadas: 11, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Combate puro tras tanta lectura' },
  { carril: 'PC', turno: '10', fase: 'Fase 2', titulo: 'SILENT HILL 2', plataforma: 'Steam', genero: 'Survival Horror', horasTexto: '16h', horasEstimadas: 16, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Tensión psicológica' },
  { carril: 'PC', turno: '11', fase: 'Fase 2', titulo: 'The Stanley Parable: Ultra Deluxe', plataforma: 'Steam', genero: 'Comedia interactiva', horasTexto: '4h', horasEstimadas: 4, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Humor para cortar el terror' },
  { carril: 'PC', turno: '12', fase: 'Fase 2', titulo: 'CHRONO TRIGGER', plataforma: 'Steam', genero: 'JRPG Clásico', horasTexto: '23h', horasEstimadas: 23, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'RPG ágil sin relleno' },
  { carril: 'PC', turno: '13', fase: 'Fase 2', titulo: 'Control Ultimate Edition', plataforma: 'Steam', genero: 'Acción Sci-Fi', horasTexto: '15h', horasEstimadas: 15, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Ritmo cinematográfico' },
  { carril: 'PC', turno: '14', fase: 'Fase 2', titulo: 'Celeste', plataforma: 'Steam', genero: 'Plataformas precisión', horasTexto: '8h', horasEstimadas: 8, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Reto corto y adictivo' },
  { carril: 'PC', turno: '15', fase: 'Fase 2', titulo: 'Mass Effect Legendary Edition', plataforma: 'Steam', genero: 'Trilogía Action RPG', horasTexto: '95h', horasEstimadas: 95, esColoso: true, estado: 'PENDIENTE', rolRitmo: 'Coloso. Ópera espacial' },
  { carril: 'PC', turno: '16', fase: 'Fase 2', titulo: 'To the Moon', plataforma: 'Steam', genero: 'Narrativa pixel art', horasTexto: '4.5h', horasEstimadas: 4.5, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Respiro emotivo de una tarde' },
  { carril: 'PC', turno: '17', fase: 'Fase 2', titulo: 'Sifu', plataforma: 'Epic', genero: 'Artes marciales', horasTexto: '10h', horasEstimadas: 10, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Precisión y combate cuerpo a cuerpo' },

  // ---- Fase 3 ----
  { carril: 'PC', turno: '18', fase: 'Fase 3', titulo: 'Half-Life 2', plataforma: 'Steam', genero: 'FPS Ciencia Ficción', horasTexto: '13h', horasEstimadas: 13, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Clásico lineal sin distracciones' },
  { carril: 'PC', turno: '19', fase: 'Fase 3', titulo: 'Outer Wilds', plataforma: 'Steam', genero: 'Exploración / Misterio', horasTexto: '17h', horasEstimadas: 17, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Curiosidad pura sin combate' },
  { carril: 'PC', turno: '20', fase: 'Fase 3', titulo: 'Mafia', plataforma: 'GOG', genero: 'Acción / Crimen', horasTexto: '12h', horasEstimadas: 12, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Historia cerrada estilo cine' },
  { carril: 'PC', turno: '21', fase: 'Fase 3', titulo: 'Persona 4 Golden', plataforma: 'Steam', genero: 'JRPG / Simulador social', horasTexto: '70h', horasEstimadas: 70, esColoso: true, estado: 'PENDIENTE', rolRitmo: 'Coloso. Misterio y vida diaria' },
  { carril: 'PC', turno: '22', fase: 'Fase 3', titulo: 'Flower', plataforma: 'Steam', genero: 'Contemplativo', horasTexto: '2h', horasEstimadas: 2, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Descompresión total' },
  { carril: 'PC', turno: '23', fase: 'Fase 3', titulo: 'Batman: Arkham Asylum GOTY Edition', plataforma: 'Steam', genero: 'Acción / Sigilo', horasTexto: '12h', horasEstimadas: 12, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Ritmo compacto tipo metroidvania' },
  { carril: 'PC', turno: '24', fase: 'Fase 3', titulo: 'Danganronpa: Trigger Happy Havoc', plataforma: 'Steam', genero: 'Novela Visual / Juicios', horasTexto: '25h', horasEstimadas: 25, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Intriga por capítulos' },
  { carril: 'PC', turno: '25', fase: 'Fase 3', titulo: 'ULTRAKILL', plataforma: 'Steam', genero: 'Boomer Shooter', horasTexto: '8h', horasEstimadas: 8, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Velocidad extrema tras lectura' },
  { carril: 'PC', turno: '26', fase: 'Fase 3', titulo: 'Fallout: New Vegas', plataforma: 'Steam', genero: 'Action RPG Abierto', horasTexto: '50h', horasEstimadas: 50, esColoso: true, estado: 'PENDIENTE', rolRitmo: 'Coloso. Rol y facciones' },
  { carril: 'PC', turno: '27', fase: 'Fase 3', titulo: 'Dispatch', plataforma: 'Steam', genero: 'Comedia / Decisiones', horasTexto: '10h', horasEstimadas: 10, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Ligero y ágil tipo serie' },
  { carril: 'PC', turno: '28', fase: 'Fase 3', titulo: 'Blasphemous', plataforma: 'Steam', genero: 'Metroidvania 2D', horasTexto: '14h', horasEstimadas: 14, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Exploración gótica en 2D' },
  { carril: 'PC', turno: '29', fase: 'Fase 3', titulo: 'Death Stranding', plataforma: 'Epic', genero: 'Aventura Sci-Fi', horasTexto: '40h', horasEstimadas: 40, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Viaje atmosférico único' },

  // ---- Fase 4 ----
  { carril: 'PC', turno: '30', fase: 'Fase 4', titulo: 'Far Cry 3 Blood Dragon', plataforma: 'Steam', genero: 'FPS Retro', horasTexto: '5h', horasEstimadas: 5, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Parodia corta y explosiva' },
  { carril: 'PC', turno: '31', fase: 'Fase 4', titulo: 'The Witcher 2: Assassins of Kings Enhanced Edition', plataforma: 'Steam', genero: 'Action RPG', horasTexto: '25h', horasEstimadas: 25, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Fantasía política contenida' },
  { carril: 'PC', turno: '32', fase: 'Fase 4', titulo: 'Life is Strange', plataforma: 'Steam', genero: 'Aventura narrativa', horasTexto: '14h', horasEstimadas: 14, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Drama episódico relajado' },
  { carril: 'PC', turno: '33', fase: 'Fase 4', titulo: 'Shovel Knight: Treasure Trove', plataforma: 'Steam', genero: 'Plataformas retro', horasTexto: '20h', horasEstimadas: 20, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Acción 2D clásica (4 campañas)' },
  { carril: 'PC', turno: '34', fase: 'Fase 4', titulo: 'F.E.A.R.', plataforma: 'Steam', genero: 'FPS Terror', horasTexto: '10h', horasEstimadas: 10, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Tiroteos tácticos y sustos' },
  { carril: 'PC', turno: '35', fase: 'Fase 4', titulo: 'FINAL FANTASY VII REBIRTH', plataforma: 'Steam', genero: 'JRPG Mundo Abierto', horasTexto: '75h', horasEstimadas: 75, esColoso: true, estado: 'PENDIENTE', rolRitmo: 'Coloso. Aventura masiva' },
  { carril: 'PC', turno: '36', fase: 'Fase 4', titulo: 'Database Detective: Minor Crimes Division', plataforma: 'Steam', genero: 'Puzzle SQL / Detective', horasTexto: '13h', horasEstimadas: 13, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Ingenio y humor tech para variar' },
  { carril: 'PC', turno: '37', fase: 'Fase 4', titulo: 'Tomb Raider', plataforma: 'Steam', genero: 'Acción / Aventura', horasTexto: '12h', horasEstimadas: 12, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Bloque cinematográfico ágil' },
  { carril: 'PC', turno: '38', fase: 'Fase 4', titulo: 'XCOM 2', plataforma: 'Steam', genero: 'Estrategia táctica', horasTexto: '33h', horasEstimadas: 33, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Táctica por turnos exigente' },
  { carril: 'PC', turno: '39', fase: 'Fase 4', titulo: 'The Song of Saya', plataforma: 'Steam', genero: 'Novela Visual Terror', horasTexto: '5h', horasEstimadas: 5, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Relato corto e intenso' },
  { carril: 'PC', turno: '40', fase: 'Fase 4', titulo: 'Nioh: The Complete Edition', plataforma: 'Epic', genero: 'Soulslike / Acción', horasTexto: '45h', horasEstimadas: 45, esColoso: true, estado: 'PENDIENTE', rolRitmo: 'Coloso. Combate técnico' },
  { carril: 'PC', turno: '41', fase: 'Fase 4', titulo: 'Bully: Scholarship Edition', plataforma: 'Steam', genero: 'Mundo abierto escolar', horasTexto: '15h', horasEstimadas: 15, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Ligero y divertido tras Nioh' },
  { carril: 'PC', turno: '42', fase: 'Fase 4', titulo: 'Crisol: Theater of Idols', plataforma: 'Steam', genero: 'Survival Horror FPS', horasTexto: '13h', horasEstimadas: 13, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Horror folclórico en primera persona' },

  // ---- Fase 5 ----
  { carril: 'PC', turno: '43', fase: 'Fase 5', titulo: 'Divinity: Original Sin 2', plataforma: 'Steam', genero: 'CRPG por turnos', horasTexto: '75h', horasEstimadas: 75, esColoso: true, estado: 'PENDIENTE', rolRitmo: 'Coloso. Rol táctico profundo' },
  { carril: 'PC', turno: '44', fase: 'Fase 5', titulo: 'Super Meat Boy', plataforma: 'Steam', genero: 'Plataformas precisión', horasTexto: '8h', horasEstimadas: 8, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Reflejos puros en niveles cortos' },
  { carril: 'PC', turno: '45', fase: 'Fase 5', titulo: 'UNCHARTED: Colección Legado de los Ladrones', plataforma: 'Steam', genero: 'Acción cinematográfica', horasTexto: '22h', horasEstimadas: 22, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Pura aventura palomitera' },
  { carril: 'PC', turno: '46', fase: 'Fase 5', titulo: 'STEINS;GATE', plataforma: 'Steam', genero: 'Novela Visual Sci-Fi', horasTexto: '30h', horasEstimadas: 30, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Thriller de viajes en el tiempo' },
  { carril: 'PC', turno: '47', fase: 'Fase 5', titulo: 'Darksiders Warmastered Edition', plataforma: 'Steam', genero: 'Hack & Slash / Aventura', horasTexto: '16h', horasEstimadas: 16, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Acción estilo Zelda clásico' },
  { carril: 'PC', turno: '48', fase: 'Fase 5', titulo: 'Tormented Souls', plataforma: 'Steam', genero: 'Survival Horror clásico', horasTexto: '10h', horasEstimadas: 10, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Cámara fija y puzzles tensos' },
  { carril: 'PC', turno: '49', fase: 'Fase 5', titulo: 'FINAL FANTASY X/X-2 HD Remaster', plataforma: 'Steam', genero: 'JRPG por turnos', horasTexto: '55h', horasEstimadas: 55, esColoso: true, estado: 'PENDIENTE', rolRitmo: 'Coloso. Clásico narrativo' },
  { carril: 'PC', turno: '50', fase: 'Fase 5', titulo: 'Batman - The Telltale Series', plataforma: 'Steam', genero: 'Aventura narrativa', horasTexto: '9h', horasEstimadas: 9, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Respiro ligero de decisiones' },
  { carril: 'PC', turno: '51', fase: 'Fase 5', titulo: 'Axiom Verge', plataforma: 'Steam', genero: 'Metroidvania Sci-Fi', horasTexto: '11h', horasEstimadas: 11, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Exploración retro inspirada en Metroid' },
  { carril: 'PC', turno: '52', fase: 'Fase 5', titulo: 'Kingdom Come: Deliverance', plataforma: 'Steam', genero: 'RPG Realista Medieval', horasTexto: '55h', horasEstimadas: 55, esColoso: true, estado: 'PENDIENTE', rolRitmo: 'Coloso. Inmersión histórica' },
  { carril: 'PC', turno: '53', fase: 'Fase 5', titulo: 'Killer is Dead', plataforma: 'Steam', genero: 'Hack & Slash surrealista', horasTexto: '7h', horasEstimadas: 7, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Breve y estilizado para cambiar' },
  { carril: 'PC', turno: '54', fase: 'Fase 5', titulo: 'Zero Escape: The Nonary Games', plataforma: 'Steam', genero: 'Novela Visual / Puzzles', horasTexto: '35h', horasEstimadas: 35, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Escape rooms y giros mentales' },
  { carril: 'PC', turno: '55', fase: 'Fase 5', titulo: 'Dying Light', plataforma: 'Steam', genero: 'Parkour / Zombies', horasTexto: '20h', horasEstimadas: 20, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Acción física y exploración urbana' },

  // ---- Fase 6 ----
  { carril: 'PC', turno: '56', fase: 'Fase 6', titulo: 'LISA', plataforma: 'Steam', genero: 'RPG Indie oscuro', horasTexto: '11h', horasEstimadas: 11, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Corto, raro y memorable' },
  { carril: 'PC', turno: '57', fase: 'Fase 6', titulo: 'DARK SOULS II: Scholar of the First Sin', plataforma: 'Steam', genero: 'Soulslike', horasTexto: '45h', horasEstimadas: 45, esColoso: true, estado: 'PENDIENTE', rolRitmo: 'Coloso. Exploración metódica' },
  { carril: 'PC', turno: '58', fase: 'Fase 6', titulo: 'Heavy Rain', plataforma: 'Steam', genero: 'Thriller interactivo', horasTexto: '10h', horasEstimadas: 10, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Cine interactivo sin estrés mecánico' },
  { carril: 'PC', turno: '59', fase: 'Fase 6', titulo: 'Bloodstained: Ritual of the Night', plataforma: 'Steam', genero: 'Metroidvania', horasTexto: '15h', horasEstimadas: 15, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Estilo Castlevania fluido' },
  { carril: 'PC', turno: '60', fase: 'Fase 6', titulo: 'The Legend of Heroes: Trails of Cold Steel', plataforma: 'Steam', genero: 'JRPG por turnos', horasTexto: '60h', horasEstimadas: 60, esColoso: true, estado: 'PENDIENTE', rolRitmo: 'Coloso. Construcción de mundo' },
  { carril: 'PC', turno: '61', fase: 'Fase 6', titulo: 'Cold Fear', plataforma: 'Steam', genero: 'Survival Horror', horasTexto: '7h', horasEstimadas: 7, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Terror breve en alta mar' },
  { carril: 'PC', turno: '62', fase: 'Fase 6', titulo: 'Valkyria Chronicles', plataforma: 'Steam', genero: 'RPG Táctico', horasTexto: '30h', horasEstimadas: 30, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Táctica híbrida con acuarela' },
  { carril: 'PC', turno: '63', fase: 'Fase 6', titulo: 'Gloomwood', plataforma: 'Steam', genero: 'Immersive Sim / Sigilo', horasTexto: '12h', horasEstimadas: 12, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Sigilo victoriano tenso' },
  { carril: 'PC', turno: '64', fase: 'Fase 6', titulo: 'Shin Megami Tensei III Nocturne HD Remaster', plataforma: 'Steam', genero: 'JRPG por turnos', horasTexto: '50h', horasEstimadas: 50, esColoso: true, estado: 'PENDIENTE', rolRitmo: 'Coloso. Combate desafiante' },
  { carril: 'PC', turno: '65', fase: 'Fase 6', titulo: 'This War of Mine', plataforma: 'Steam', genero: 'Supervivencia / Gestión', horasTexto: '12h', horasEstimadas: 12, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Gestión humana y sobria' },
  { carril: 'PC', turno: '66', fase: 'Fase 6', titulo: 'Ys Origin', plataforma: 'Steam', genero: 'Action RPG rápido', horasTexto: '10h', horasEstimadas: 10, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Acción arcade sin pausas' },
  { carril: 'PC', turno: '67', fase: 'Fase 6', titulo: 'The Forest', plataforma: 'Steam', genero: 'Supervivencia / Terror', horasTexto: '18h', horasEstimadas: 18, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Exploración y crafteo en isla' },
  { carril: 'PC', turno: '68', fase: 'Fase 6', titulo: 'Tyranny', plataforma: 'Steam', genero: 'CRPG de decisiones', horasTexto: '24h', horasEstimadas: 24, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Rol compacto donde eres el villano' },

  // ---- Fase 7 ----
  { carril: 'PC', turno: '69', fase: 'Fase 7', titulo: 'Beyond: Two Souls', plataforma: 'Steam', genero: 'Aventura interactiva', horasTexto: '11h', horasEstimadas: 11, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Respiro cinematográfico' },
  { carril: 'PC', turno: '70', fase: 'Fase 7', titulo: 'Pathfinder: Wrath of the Righteous - Enhanced', plataforma: 'Steam', genero: 'CRPG Épico', horasTexto: '85h', horasEstimadas: 85, esColoso: true, estado: 'PENDIENTE', rolRitmo: 'Coloso. Campaña mítica' },
  { carril: 'PC', turno: '71', fase: 'Fase 7', titulo: 'Dread Delusion', plataforma: 'Steam', genero: 'RPG Primera Persona', horasTexto: '18h', horasEstimadas: 18, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Fantasía retro extraña y ágil' },
  { carril: 'PC', turno: '72', fase: 'Fase 7', titulo: 'Rain World', plataforma: 'Steam', genero: 'Supervivencia 2D', horasTexto: '22h', horasEstimadas: 22, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Ecosistema hostil y único' },
  { carril: 'PC', turno: '73', fase: 'Fase 7', titulo: 'Tales of Berseria', plataforma: 'Steam', genero: 'JRPG de acción', horasTexto: '45h', horasEstimadas: 45, esColoso: true, estado: 'PENDIENTE', rolRitmo: 'Coloso. Historia de venganza' },
  { carril: 'PC', turno: '74', fase: 'Fase 7', titulo: 'S.T.A.L.K.E.R.: Call of Prypiat - Enhanced Edition', plataforma: 'Steam', genero: 'FPS Supervivencia', horasTexto: '18h', horasEstimadas: 18, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Regreso clásico a la Zona' },
  { carril: 'PC', turno: '75', fase: 'Fase 7', titulo: 'Thronebreaker: The Witcher Tales', plataforma: 'Steam', genero: 'RPG / Cartas narrativo', horasTexto: '28h', horasEstimadas: 28, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Estrategia con guion excelente' },
  { carril: 'PC', turno: '76', fase: 'Fase 7', titulo: "Queen's Domain", plataforma: 'Steam', genero: 'Dungeon Crawler 1ª pers.', horasTexto: '30h', horasEstimadas: 30, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Exploración retro-fantasía' },
  { carril: 'PC', turno: '77', fase: 'Fase 7', titulo: 'FINAL FANTASY VIII', plataforma: 'Steam', genero: 'JRPG Clásico', horasTexto: '40h', horasEstimadas: 40, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Clásico PS1 de ciencia ficción' },
  { carril: 'PC', turno: '78', fase: 'Fase 7', titulo: 'Titan Quest Anniversary Edition', plataforma: 'Steam', genero: 'ARPG Mitológico', horasTexto: '32h', horasEstimadas: 32, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Acción y botín relajado' },
  { carril: 'PC', turno: '79', fase: 'Fase 7', titulo: 'Ni no Kuni II: Revenant Kingdom', plataforma: 'Steam', genero: 'JRPG / Gestión reino', horasTexto: '40h', horasEstimadas: 40, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Aventura luminosa y amena' },
  { carril: 'PC', turno: '80', fase: 'Fase 7', titulo: 'Umineko When They Cry Question Arcs', plataforma: 'Steam', genero: 'Novela Visual / Misterio', horasTexto: '65h', horasEstimadas: 65, esColoso: true, estado: 'PENDIENTE', rolRitmo: 'Gran cierre literario del backlog' },

  // ---- Resto de Nintendo Switch ----
  { carril: 'SWITCH', turno: 'SW05', fase: 'Switch - Continuación', titulo: 'Metroid Prime Remastered', plataforma: 'Switch', genero: 'Aventura FPS / Metroidvania', horasTexto: '14h', horasEstimadas: 14, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Exploración compacta tras Zelda BotW' },
  { carril: 'SWITCH', turno: 'SW06', fase: 'Switch - Continuación', titulo: 'Astral Chain', plataforma: 'Switch', genero: 'Acción Hack & Slash', horasTexto: '18h', horasEstimadas: 18, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Combate frenético de PlatinumGames' },
  { carril: 'SWITCH', turno: 'SW07', fase: 'Switch - Continuación', titulo: 'Pokémon Púrpura', plataforma: 'Switch', genero: 'RPG Colección', horasTexto: '35h', horasEstimadas: 35, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Sesiones relajadas en portátil' },
  { carril: 'SWITCH', turno: 'SW08', fase: 'Switch - Continuación', titulo: 'Triangle Strategy', plataforma: 'Switch', genero: 'RPG Táctico', horasTexto: '40h', horasEstimadas: 40, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Retorno al táctico lejos de Fire Emblem' },

  // ---- Pool de rotación libre en PC ----
  { carril: 'ROTACION', turno: 'Libre', fase: 'Rotación libre', titulo: 'Hell Let Loose', plataforma: 'Epic', genero: 'Shooter táctico online', horasTexto: 'Abierto', horasEstimadas: 0, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Partidas sueltas en equipo' },
  { carril: 'ROTACION', turno: 'Libre', fase: 'Rotación libre', titulo: "Sid Meier's Civilization VI", plataforma: 'Steam', genero: 'Estrategia 4X', horasTexto: 'Abierto', horasEstimadas: 0, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Un turno más entre campañas' },
  { carril: 'ROTACION', turno: 'Libre', fase: 'Rotación libre', titulo: 'MONSTER HUNTER RISE', plataforma: 'Steam', genero: 'Acción / Cacería', horasTexto: 'Abierto', horasEstimadas: 0, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Cacerías cortas de 20-30 min' },
  { carril: 'ROTACION', turno: 'Libre', fase: 'Rotación libre', titulo: 'Hades', plataforma: 'Steam', genero: 'Roguelite de acción', horasTexto: '25h+', horasEstimadas: 25, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Runs rápidas entre RPGs largos' },
  { carril: 'ROTACION', turno: 'Libre', fase: 'Rotación libre', titulo: 'Shadows of Doubt', plataforma: 'Steam', genero: 'Detective sandbox', horasTexto: 'Abierto', horasEstimadas: 0, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Casos procedurales cuando quieras' },
  { carril: 'ROTACION', turno: 'Libre', fase: 'Rotación libre', titulo: 'The Farmer Was Replaced', plataforma: 'Steam', genero: 'Puzzle programación', horasTexto: '15h+', horasEstimadas: 15, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Desconexión relajada programando' },
  { carril: 'ROTACION', turno: 'Libre', fase: 'Rotación libre', titulo: 'Mortal Kombat Komplete Edition', plataforma: 'Steam', genero: 'Lucha / Arcade', horasTexto: '5h+', horasEstimadas: 5, esColoso: false, estado: 'PENDIENTE', rolRitmo: 'Historia corta o combates sueltos' },
];
