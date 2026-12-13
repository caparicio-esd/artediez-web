import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."_locales" AS ENUM('es', 'en');
  CREATE TYPE "public"."enum_prog_reg_turnos" AS ENUM('manana', 'tarde');
  CREATE TYPE "public"."enum_prog_reg_tipo_estudio" AS ENUM('cfgs', 'cfgm', 'curso-especializacion', 'eeaass');
  CREATE TYPE "public"."enum_prog_reg_plan" AS ENUM('LOE', 'LOGSE');
  CREATE TYPE "public"."enum_prog_reg_regimen_normativo" AS ENUM('loe', 'logse-proyecto-propio', 'logse', 'eeaass');
  CREATE TYPE "public"."enum_prog_reg_culminacion_modalidad_proyecto" AS ENUM('proyecto-integrado-2o', 'pfc-tercer-curso');
  CREATE TYPE "public"."enum_prog_reg_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__prog_reg_v_version_turnos" AS ENUM('manana', 'tarde');
  CREATE TYPE "public"."enum__prog_reg_v_version_tipo_estudio" AS ENUM('cfgs', 'cfgm', 'curso-especializacion', 'eeaass');
  CREATE TYPE "public"."enum__prog_reg_v_version_plan" AS ENUM('LOE', 'LOGSE');
  CREATE TYPE "public"."enum__prog_reg_v_version_regimen_normativo" AS ENUM('loe', 'logse-proyecto-propio', 'logse', 'eeaass');
  CREATE TYPE "public"."enum__prog_reg_v_version_culminacion_modalidad_proyecto" AS ENUM('proyecto-integrado-2o', 'pfc-tercer-curso');
  CREATE TYPE "public"."enum__prog_reg_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__prog_reg_v_published_locale" AS ENUM('es', 'en');
  CREATE TYPE "public"."enum_modulos_curso" AS ENUM('1', '2', 'pfc');
  CREATE TYPE "public"."enum_modulos_caracter" AS ENUM('troncal-obligatorio', 'taller', 'transversal-fol-empresa', 'idioma', 'proyecto', 'fct');
  CREATE TYPE "public"."enum_guias_bibliografia_tipo" AS ENUM('basica', 'complementaria', 'web');
  CREATE TYPE "public"."enum_guias_estado_flujo" AS ENUM('borrador', 'en-revision-departamento', 'devuelta-correccion', 'validada-jefatura-publicada');
  CREATE TYPE "public"."enum_guias_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__guias_v_version_bibliografia_tipo" AS ENUM('basica', 'complementaria', 'web');
  CREATE TYPE "public"."enum__guias_v_version_estado_flujo" AS ENUM('borrador', 'en-revision-departamento', 'devuelta-correccion', 'validada-jefatura-publicada');
  CREATE TYPE "public"."enum__guias_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__guias_v_published_locale" AS ENUM('es', 'en');
  CREATE TYPE "public"."enum_cursos_cortos_modalidad_curso" AS ENUM('escuela-invierno', 'escuela-verano', 'monografico', 'taller-abierto');
  CREATE TYPE "public"."enum_cursos_cortos_estado_inscripcion" AS ENUM('proximo', 'abierta', 'completo', 'finalizado');
  CREATE TYPE "public"."enum_cursos_cortos_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__cursos_cortos_v_version_modalidad_curso" AS ENUM('escuela-invierno', 'escuela-verano', 'monografico', 'taller-abierto');
  CREATE TYPE "public"."enum__cursos_cortos_v_version_estado_inscripcion" AS ENUM('proximo', 'abierta', 'completo', 'finalizado');
  CREATE TYPE "public"."enum__cursos_cortos_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__cursos_cortos_v_published_locale" AS ENUM('es', 'en');
  CREATE TYPE "public"."enum_grp_hor_celdas_dia" AS ENUM('L', 'M', 'X', 'J', 'V');
  CREATE TYPE "public"."enum_grp_hor_celdas_subgrupo" AS ENUM('completo', 'G1', 'G2');
  CREATE TYPE "public"."enum_grp_hor_curso" AS ENUM('1', '2');
  CREATE TYPE "public"."enum_grp_hor_letra_grupo" AS ENUM('A', 'B', 'C', 'Unico');
  CREATE TYPE "public"."enum_grp_hor_turno" AS ENUM('manana', 'tarde');
  CREATE TYPE "public"."enum_grp_hor_estado_publicacion" AS ENUM('provisional', 'definitivo');
  CREATE TYPE "public"."enum_grp_hor_mostrar_profesor_publico" AS ENUM('heredar', 'mostrar', 'ocultar');
  CREATE TYPE "public"."enum_grp_hor_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__grp_hor_v_version_celdas_dia" AS ENUM('L', 'M', 'X', 'J', 'V');
  CREATE TYPE "public"."enum__grp_hor_v_version_celdas_subgrupo" AS ENUM('completo', 'G1', 'G2');
  CREATE TYPE "public"."enum__grp_hor_v_version_curso" AS ENUM('1', '2');
  CREATE TYPE "public"."enum__grp_hor_v_version_letra_grupo" AS ENUM('A', 'B', 'C', 'Unico');
  CREATE TYPE "public"."enum__grp_hor_v_version_turno" AS ENUM('manana', 'tarde');
  CREATE TYPE "public"."enum__grp_hor_v_version_estado_publicacion" AS ENUM('provisional', 'definitivo');
  CREATE TYPE "public"."enum__grp_hor_v_version_mostrar_profesor_publico" AS ENUM('heredar', 'mostrar', 'ocultar');
  CREATE TYPE "public"."enum__grp_hor_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__grp_hor_v_published_locale" AS ENUM('es', 'en');
  CREATE TYPE "public"."enum_hitos_cal_categoria_hito" AS ENUM('inicio-lectivo', 'fin-lectivo', 'festivo-no-lectivo', 'evaluacion-1a-ordinaria', 'evaluacion-2a-ordinaria', 'defensa-pfc', 'pruebas-acceso', 'jornada-institucional');
  CREATE TYPE "public"."enum_hitos_cal_alcance_regimen" AS ENUM('todos', 'solo-loe-2o', 'solo-logse-pfc', 'solo-1o', 'solo-2o');
  CREATE TYPE "public"."enum_personal_cargos_cargo" AS ENUM('direccion', 'vicedireccion', 'jefatura-estudios', 'jefatura-estudios-adjunta', 'secretaria-academica', 'jefatura-departamento', 'coordinacion-erasmus', 'coordinacion-fct', 'coordinacion-tic', 'coordinacion-igualdad');
  CREATE TYPE "public"."enum_personal_cuerpo_docente" AS ENUM('profesores-apd', 'maestros-taller-apd', 'catedraticos-apd', 'pas');
  CREATE TYPE "public"."enum_personal_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__personal_v_version_cargos_cargo" AS ENUM('direccion', 'vicedireccion', 'jefatura-estudios', 'jefatura-estudios-adjunta', 'secretaria-academica', 'jefatura-departamento', 'coordinacion-erasmus', 'coordinacion-fct', 'coordinacion-tic', 'coordinacion-igualdad');
  CREATE TYPE "public"."enum__personal_v_version_cuerpo_docente" AS ENUM('profesores-apd', 'maestros-taller-apd', 'catedraticos-apd', 'pas');
  CREATE TYPE "public"."enum__personal_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__personal_v_published_locale" AS ENUM('es', 'en');
  CREATE TYPE "public"."enum_espacios_tipo" AS ENUM('taller', 'plato', 'aula-informatica', 'biblioteca', 'salon-exposicion', 'aula');
  CREATE TYPE "public"."enum_espacios_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__espacios_v_version_tipo" AS ENUM('taller', 'plato', 'aula-informatica', 'biblioteca', 'salon-exposicion', 'aula');
  CREATE TYPE "public"."enum__espacios_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__espacios_v_published_locale" AS ENUM('es', 'en');
  CREATE TYPE "public"."enum_tram_momento" AS ENUM('antes-de-entrar', 'admision', 'matricula-y-pagos', 'durante-el-curso', 'al-terminar');
  CREATE TYPE "public"."enum_tramites_regimen_aplicable" AS ENUM('todos', 'solo-loe', 'solo-logse');
  CREATE TYPE "public"."enum_tram_canal" AS ENUM('correo', 'secretaria-presencial', 'raices', 'sede-cam', 'sede-mec');
  CREATE TYPE "public"."enum_tramites_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__tramites_v_version_regimen_aplicable" AS ENUM('todos', 'solo-loe', 'solo-logse');
  CREATE TYPE "public"."enum__tramites_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__tramites_v_published_locale" AS ENUM('es', 'en');
  CREATE TYPE "public"."enum_avisos_tipo" AS ENUM('secretaria', 'jefatura', 'proyecto-final');
  CREATE TYPE "public"."enum_avisos_curso_dirigido" AS ENUM('todos', 'primero', 'segundo', 'proyecto-final', 'egresados');
  CREATE TYPE "public"."enum_avisos_token_color" AS ENUM('orange', 'sky', 'sand', 'garnet', 'mauve');
  CREATE TYPE "public"."enum_avisos_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__avisos_v_version_tipo" AS ENUM('secretaria', 'jefatura', 'proyecto-final');
  CREATE TYPE "public"."enum__avisos_v_version_curso_dirigido" AS ENUM('todos', 'primero', 'segundo', 'proyecto-final', 'egresados');
  CREATE TYPE "public"."enum__avisos_v_version_token_color" AS ENUM('orange', 'sky', 'sand', 'garnet', 'mauve');
  CREATE TYPE "public"."enum__avisos_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__avisos_v_published_locale" AS ENUM('es', 'en');
  CREATE TYPE "public"."enum_act_prem_perfil" AS ENUM('estudiante', 'antiguo-estudiante', 'profesorado', 'centro');
  CREATE TYPE "public"."enum_act_tipo" AS ENUM('noticias', 'actividades', 'exposiciones', 'convocatorias-y-premios');
  CREATE TYPE "public"."enum_act_ambito" AS ENUM('familias', 'escuela', 'internacional', 'antiguos-estudiantes');
  CREATE TYPE "public"."enum_actualidad_token_color" AS ENUM('orange', 'sky', 'sand', 'garnet', 'mauve');
  CREATE TYPE "public"."enum_actualidad_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__actualidad_v_version_token_color" AS ENUM('orange', 'sky', 'sand', 'garnet', 'mauve');
  CREATE TYPE "public"."enum__actualidad_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__actualidad_v_published_locale" AS ENUM('es', 'en');
  CREATE TYPE "public"."enum_proyectos_tipo_proyecto" AS ENUM('pfc', 'proyecto-integrado', 'trabajo-aula', 'colaboracion-externa');
  CREATE TYPE "public"."enum_proyectos_origen_envio" AS ENUM('admin', 'formulario-estudiantes');
  CREATE TYPE "public"."enum_proyectos_orientacion_imagen" AS ENUM('3:2', '2:3');
  CREATE TYPE "public"."enum_proyectos_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__proyectos_v_version_tipo_proyecto" AS ENUM('pfc', 'proyecto-integrado', 'trabajo-aula', 'colaboracion-externa');
  CREATE TYPE "public"."enum__proyectos_v_version_origen_envio" AS ENUM('admin', 'formulario-estudiantes');
  CREATE TYPE "public"."enum__proyectos_v_version_orientacion_imagen" AS ENUM('3:2', '2:3');
  CREATE TYPE "public"."enum__proyectos_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__proyectos_v_published_locale" AS ENUM('es', 'en');
  CREATE TYPE "public"."enum_candidaturas_situacion" AS ENUM('alumno-2o', 'alumno-pfc', 'titulado');
  CREATE TYPE "public"."enum_ofertas_bolsa_tipo_oferta" AS ENUM('convenio-fct', 'empleo', 'extracurricular');
  CREATE TYPE "public"."enum_ofertas_bolsa_estado_moderacion" AS ENUM('pendiente', 'difundida', 'cerrada', 'descartada');
  CREATE TYPE "public"."enum_pages_blocks_lista_documentos_modo" AS ENUM('filtro', 'manual');
  CREATE TYPE "public"."enum_pages_blocks_lista_documentos_tipo" AS ENUM('institucional-centro', 'normativa-oficial', 'impreso-secretaria', 'guia-docente', 'guia-pfc', 'horario', 'calendario', 'resolucion-listado', 'folleto', 'publicacion');
  CREATE TYPE "public"."enum_blk_act_fuente" AS ENUM('actualidad', 'avisos');
  CREATE TYPE "public"."enum_blk_act_tipo" AS ENUM('noticias', 'actividades', 'exposiciones', 'convocatorias-y-premios');
  CREATE TYPE "public"."enum_blk_act_tablon" AS ENUM('secretaria', 'jefatura', 'proyecto-final');
  CREATE TYPE "public"."enum_blk_tram_mom" AS ENUM('antes-de-entrar', 'admision', 'matricula-y-pagos', 'durante-el-curso', 'al-terminar');
  CREATE TYPE "public"."enum_link_tipo" AS ENUM('interno', 'externo');
  CREATE TYPE "public"."enum_pages_seccion_menu" AS ENUM('escuela', 'estudiantes', 'internacional', 'empresas', 'legal', 'otra');
  CREATE TYPE "public"."enum_page_cierre_var" AS ENUM('acceso', 'secretaria', 'tramites', 'contacto', 'oculto');
  CREATE TYPE "public"."enum_pages_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__pages_v_blocks_lista_documentos_modo" AS ENUM('filtro', 'manual');
  CREATE TYPE "public"."enum__pages_v_blocks_lista_documentos_tipo" AS ENUM('institucional-centro', 'normativa-oficial', 'impreso-secretaria', 'guia-docente', 'guia-pfc', 'horario', 'calendario', 'resolucion-listado', 'folleto', 'publicacion');
  CREATE TYPE "public"."enum__pages_v_version_seccion_menu" AS ENUM('escuela', 'estudiantes', 'internacional', 'empresas', 'legal', 'otra');
  CREATE TYPE "public"."enum__pages_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__pages_v_published_locale" AS ENUM('es', 'en');
  CREATE TYPE "public"."enum_cap_placa" AS ENUM('Calle del Pacífico, 25', 'Av. de la Ciudad de Barcelona, 25');
  CREATE TYPE "public"."enum_cap_epoca" AS ENUM('paper', 'tint', 'sand', 'sky', 'garnet', 'mauve', 'orange');
  CREATE TYPE "public"."enum_cap_hist_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__cap_hist_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__cap_hist_v_published_locale" AS ENUM('es', 'en');
  CREATE TYPE "public"."enum_publicaciones_coleccion_editorial" AS ENUM('paperback', 'grapadiez', 'catalogo', 'monografia');
  CREATE TYPE "public"."enum_publicaciones_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__publicaciones_v_version_coleccion_editorial" AS ENUM('paperback', 'grapadiez', 'catalogo', 'monografia');
  CREATE TYPE "public"."enum__publicaciones_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__publicaciones_v_published_locale" AS ENUM('es', 'en');
  CREATE TYPE "public"."enum_documentos_tipo" AS ENUM('institucional-centro', 'normativa-oficial', 'impreso-secretaria', 'guia-docente', 'guia-pfc', 'horario', 'calendario', 'resolucion-listado', 'folleto', 'publicacion');
  CREATE TYPE "public"."enum_familias_token_color" AS ENUM('orange', 'sky', 'sand', 'garnet', 'mauve');
  CREATE TYPE "public"."enum_departamentos_tipo" AS ENUM('especialidad-artistica', 'transversal-troncal', 'coordinacion');
  CREATE TYPE "public"."enum_cursos_acad_estado" AS ENUM('en-preparacion', 'vigente', 'historico');
  CREATE TYPE "public"."enum_etiquetas_grupo_etiqueta" AS ENUM('disciplina-tecnica', 'serie-festival', 'tematica');
  CREATE TYPE "public"."enum_suscriptores_estado" AS ENUM('pendiente', 'confirmado', 'baja');
  CREATE TYPE "public"."enum_users_roles" AS ENUM('admin', 'jefatura', 'secretaria', 'editor', 'jefe-departamento', 'docente', 'integracion');
  CREATE TYPE "public"."enum_redirects_to_type" AS ENUM('reference', 'custom');
  CREATE TYPE "public"."enum_forms_confirmation_type" AS ENUM('message', 'redirect');
  CREATE TYPE "public"."enum_forms_redirect_type" AS ENUM('reference', 'custom');
  CREATE TYPE "public"."enum_payload_jobs_log_task_slug" AS ENUM('inline', 'schedulePublish');
  CREATE TYPE "public"."enum_payload_jobs_log_state" AS ENUM('failed', 'succeeded');
  CREATE TYPE "public"."enum_payload_jobs_task_slug" AS ENUM('inline', 'schedulePublish');
  CREATE TYPE "public"."enum_header_nav_token_color" AS ENUM('orange', 'sky', 'sand', 'garnet', 'mauve');
  CREATE TYPE "public"."enum_footer_redes_red" AS ENUM('instagram', 'youtube', 'facebook', 'linkedin', 'x');
  CREATE TABLE "prog_reg_turnos" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_prog_reg_turnos",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "prog_reg_ficha_filas_extra" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"etiqueta" varchar,
  	"valor" varchar
  );
  
  CREATE TABLE "prog_reg_salidas_profesionales" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"clave" varchar,
  	"nombre" varchar,
  	"filtrable_en_proyectos" boolean DEFAULT true
  );
  
  CREATE TABLE "prog_reg" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"slug" varchar,
  	"activo_en_oferta" boolean DEFAULT true,
  	"familia_id" integer,
  	"tipo_estudio" "enum_prog_reg_tipo_estudio" DEFAULT 'cfgs',
  	"plan" "enum_prog_reg_plan" DEFAULT 'LOE',
  	"regimen_normativo" "enum_prog_reg_regimen_normativo" DEFAULT 'loe',
  	"duracion_horas" numeric,
  	"cursos_lectivos" numeric DEFAULT 2,
  	"ects_totales" numeric,
  	"codigo_titulo" varchar,
  	"culminacion_modalidad_proyecto" "enum_prog_reg_culminacion_modalidad_proyecto" DEFAULT 'proyecto-integrado-2o',
  	"culminacion_horas_proyecto" numeric,
  	"culminacion_horas_fct" numeric,
  	"imagen_id" integer,
  	"hero_display_imagen_inline_id" integer,
  	"decreto_bocm_id" integer,
  	"folleto_id" integer,
  	"guia_anteproyecto_pfc_id" integer,
  	"guia_pfc_id" integer,
  	"origen_migracion_source_key" varchar,
  	"origen_migracion_wp_site" varchar,
  	"origen_migracion_wp_id" numeric,
  	"origen_migracion_wp_original_url" varchar,
  	"origen_migracion_regla_aplicada" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_prog_reg_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "prog_reg_locales" (
  	"nombre" varchar,
  	"titulacion_oficial" varchar,
  	"duracion_texto" varchar,
  	"turno_etiqueta" varchar,
  	"turno_texto" varchar,
  	"culminacion_texto_practicas" varchar,
  	"culminacion_texto_proyecto" varchar,
  	"hero_display_linea_principal" varchar,
  	"hero_display_palabra_craft" varchar,
  	"que_se_aprende" varchar,
  	"intro_plan_estudios" varchar,
  	"resumen" varchar,
  	"descripcion" jsonb,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_prog_reg_v_version_turnos" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum__prog_reg_v_version_turnos",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "_prog_reg_v_version_ficha_filas_extra" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"etiqueta" varchar,
  	"valor" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_prog_reg_v_version_salidas_profesionales" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"clave" varchar,
  	"nombre" varchar,
  	"filtrable_en_proyectos" boolean DEFAULT true,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_prog_reg_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_slug" varchar,
  	"version_activo_en_oferta" boolean DEFAULT true,
  	"version_familia_id" integer,
  	"version_tipo_estudio" "enum__prog_reg_v_version_tipo_estudio" DEFAULT 'cfgs',
  	"version_plan" "enum__prog_reg_v_version_plan" DEFAULT 'LOE',
  	"version_regimen_normativo" "enum__prog_reg_v_version_regimen_normativo" DEFAULT 'loe',
  	"version_duracion_horas" numeric,
  	"version_cursos_lectivos" numeric DEFAULT 2,
  	"version_ects_totales" numeric,
  	"version_codigo_titulo" varchar,
  	"version_culminacion_modalidad_proyecto" "enum__prog_reg_v_version_culminacion_modalidad_proyecto" DEFAULT 'proyecto-integrado-2o',
  	"version_culminacion_horas_proyecto" numeric,
  	"version_culminacion_horas_fct" numeric,
  	"version_imagen_id" integer,
  	"version_hero_display_imagen_inline_id" integer,
  	"version_decreto_bocm_id" integer,
  	"version_folleto_id" integer,
  	"version_guia_anteproyecto_pfc_id" integer,
  	"version_guia_pfc_id" integer,
  	"version_origen_migracion_source_key" varchar,
  	"version_origen_migracion_wp_site" varchar,
  	"version_origen_migracion_wp_id" numeric,
  	"version_origen_migracion_wp_original_url" varchar,
  	"version_origen_migracion_regla_aplicada" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__prog_reg_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__prog_reg_v_published_locale",
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "_prog_reg_v_locales" (
  	"version_nombre" varchar,
  	"version_titulacion_oficial" varchar,
  	"version_duracion_texto" varchar,
  	"version_turno_etiqueta" varchar,
  	"version_turno_texto" varchar,
  	"version_culminacion_texto_practicas" varchar,
  	"version_culminacion_texto_proyecto" varchar,
  	"version_hero_display_linea_principal" varchar,
  	"version_hero_display_palabra_craft" varchar,
  	"version_que_se_aprende" varchar,
  	"version_intro_plan_estudios" varchar,
  	"version_resumen" varchar,
  	"version_descripcion" jsonb,
  	"version_meta_title" varchar,
  	"version_meta_description" varchar,
  	"version_meta_image_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "modulos_resultados_aprendizaje_oficiales" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"codigo" varchar NOT NULL,
  	"descripcion" varchar NOT NULL
  );
  
  CREATE TABLE "modulos" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"slug" varchar NOT NULL,
  	"programa_id" integer NOT NULL,
  	"departamento_id" integer,
  	"curso" "enum_modulos_curso" DEFAULT '1' NOT NULL,
  	"codigo_oficial" varchar,
  	"horas_semanales" numeric,
  	"horas_totales" numeric,
  	"ects" numeric,
  	"orden" numeric DEFAULT 10,
  	"caracter" "enum_modulos_caracter" DEFAULT 'troncal-obligatorio',
  	"es_modulo_principal_lead" boolean DEFAULT false,
  	"fuera_de_mosaico_semanal" boolean DEFAULT false,
  	"origen_migracion_source_key" varchar,
  	"origen_migracion_wp_site" varchar,
  	"origen_migracion_wp_id" numeric,
  	"origen_migracion_wp_original_url" varchar,
  	"origen_migracion_regla_aplicada" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "modulos_locales" (
  	"nombre" varchar NOT NULL,
  	"descripcion_erasmus" varchar,
  	"contenidos_minimos_bocm" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "guias_docentes_asignados" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"docente_id" integer,
  	"grupos_texto" varchar
  );
  
  CREATE TABLE "guias_unidades_didacticas" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"numero" numeric,
  	"titulo" varchar,
  	"temporalizacion" varchar,
  	"contenidos_y_actividades" jsonb
  );
  
  CREATE TABLE "guias_instrumentos_ordinaria" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"instrumento" varchar,
  	"porcentaje" numeric,
  	"nota_minima" numeric
  );
  
  CREATE TABLE "guias_bibliografia" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"referencia" varchar,
  	"tipo" "enum_guias_bibliografia_tipo" DEFAULT 'basica',
  	"enlace_isbn" varchar
  );
  
  CREATE TABLE "guias" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"titulo_guia" varchar,
  	"modulo_id" integer,
  	"curso_academico_id" integer,
  	"estado_flujo" "enum_guias_estado_flujo" DEFAULT 'borrador',
  	"programa_id" integer,
  	"departamento_id" integer,
  	"resumen_ingles_erasmus" varchar,
  	"metodologia" jsonb,
  	"condiciones_perdida_continua" varchar,
  	"evaluacion_extraordinaria" jsonb,
  	"materiales_y_software" jsonb,
  	"pdf_oficial_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_guias_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "guias_locales" (
  	"presentacion" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_guias_v_version_docentes_asignados" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"docente_id" integer,
  	"grupos_texto" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_guias_v_version_unidades_didacticas" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"numero" numeric,
  	"titulo" varchar,
  	"temporalizacion" varchar,
  	"contenidos_y_actividades" jsonb,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_guias_v_version_instrumentos_ordinaria" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"instrumento" varchar,
  	"porcentaje" numeric,
  	"nota_minima" numeric,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_guias_v_version_bibliografia" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"referencia" varchar,
  	"tipo" "enum__guias_v_version_bibliografia_tipo" DEFAULT 'basica',
  	"enlace_isbn" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_guias_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_titulo_guia" varchar,
  	"version_modulo_id" integer,
  	"version_curso_academico_id" integer,
  	"version_estado_flujo" "enum__guias_v_version_estado_flujo" DEFAULT 'borrador',
  	"version_programa_id" integer,
  	"version_departamento_id" integer,
  	"version_resumen_ingles_erasmus" varchar,
  	"version_metodologia" jsonb,
  	"version_condiciones_perdida_continua" varchar,
  	"version_evaluacion_extraordinaria" jsonb,
  	"version_materiales_y_software" jsonb,
  	"version_pdf_oficial_id" integer,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__guias_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__guias_v_published_locale",
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "_guias_v_locales" (
  	"version_presentacion" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "cursos_cortos" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"slug" varchar,
  	"modalidad_curso" "enum_cursos_cortos_modalidad_curso" DEFAULT 'escuela-invierno',
  	"curso_academico_id" integer,
  	"estado_inscripcion" "enum_cursos_cortos_estado_inscripcion" DEFAULT 'finalizado',
  	"fecha_inicio" timestamp(3) with time zone,
  	"fecha_fin" timestamp(3) with time zone,
  	"duracion_horas" numeric,
  	"imagen_id" integer,
  	"inscripcion_url" varchar,
  	"folleto_id" integer,
  	"origen_migracion_source_key" varchar,
  	"origen_migracion_wp_site" varchar,
  	"origen_migracion_wp_id" numeric,
  	"origen_migracion_wp_original_url" varchar,
  	"origen_migracion_regla_aplicada" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_cursos_cortos_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "cursos_cortos_locales" (
  	"titulo" varchar,
  	"precio_texto" varchar,
  	"resumen" varchar,
  	"descripcion" jsonb,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "cursos_cortos_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"familias_id" integer
  );
  
  CREATE TABLE "_cursos_cortos_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_slug" varchar,
  	"version_modalidad_curso" "enum__cursos_cortos_v_version_modalidad_curso" DEFAULT 'escuela-invierno',
  	"version_curso_academico_id" integer,
  	"version_estado_inscripcion" "enum__cursos_cortos_v_version_estado_inscripcion" DEFAULT 'finalizado',
  	"version_fecha_inicio" timestamp(3) with time zone,
  	"version_fecha_fin" timestamp(3) with time zone,
  	"version_duracion_horas" numeric,
  	"version_imagen_id" integer,
  	"version_inscripcion_url" varchar,
  	"version_folleto_id" integer,
  	"version_origen_migracion_source_key" varchar,
  	"version_origen_migracion_wp_site" varchar,
  	"version_origen_migracion_wp_id" numeric,
  	"version_origen_migracion_wp_original_url" varchar,
  	"version_origen_migracion_regla_aplicada" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__cursos_cortos_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__cursos_cortos_v_published_locale",
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "_cursos_cortos_v_locales" (
  	"version_titulo" varchar,
  	"version_precio_texto" varchar,
  	"version_resumen" varchar,
  	"version_descripcion" jsonb,
  	"version_meta_title" varchar,
  	"version_meta_description" varchar,
  	"version_meta_image_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_cursos_cortos_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"familias_id" integer
  );
  
  CREATE TABLE "grp_hor_celdas" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"dia" "enum_grp_hor_celdas_dia",
  	"codigo_tramo" varchar,
  	"subgrupo" "enum_grp_hor_celdas_subgrupo" DEFAULT 'completo',
  	"modulo_nombre" varchar,
  	"modulo_id" integer,
  	"profesor_id" integer,
  	"aula" varchar
  );
  
  CREATE TABLE "grp_hor" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"etiqueta_grupo" varchar,
  	"curso_academico_id" integer,
  	"programa_id" integer,
  	"curso" "enum_grp_hor_curso" DEFAULT '1',
  	"letra_grupo" "enum_grp_hor_letra_grupo" DEFAULT 'A',
  	"turno" "enum_grp_hor_turno" DEFAULT 'manana',
  	"tutor_id" integer,
  	"aula_referencia" varchar,
  	"estado_publicacion" "enum_grp_hor_estado_publicacion" DEFAULT 'provisional',
  	"mostrar_profesor_publico" "enum_grp_hor_mostrar_profesor_publico" DEFAULT 'heredar',
  	"pdf_respaldo_id" integer,
  	"enlace_externo_legacy" varchar,
  	"observaciones" varchar,
  	"origen_migracion_source_key" varchar,
  	"origen_migracion_wp_site" varchar,
  	"origen_migracion_wp_id" numeric,
  	"origen_migracion_wp_original_url" varchar,
  	"origen_migracion_regla_aplicada" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_grp_hor_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_grp_hor_v_version_celdas" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"dia" "enum__grp_hor_v_version_celdas_dia",
  	"codigo_tramo" varchar,
  	"subgrupo" "enum__grp_hor_v_version_celdas_subgrupo" DEFAULT 'completo',
  	"modulo_nombre" varchar,
  	"modulo_id" integer,
  	"profesor_id" integer,
  	"aula" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_grp_hor_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_etiqueta_grupo" varchar,
  	"version_curso_academico_id" integer,
  	"version_programa_id" integer,
  	"version_curso" "enum__grp_hor_v_version_curso" DEFAULT '1',
  	"version_letra_grupo" "enum__grp_hor_v_version_letra_grupo" DEFAULT 'A',
  	"version_turno" "enum__grp_hor_v_version_turno" DEFAULT 'manana',
  	"version_tutor_id" integer,
  	"version_aula_referencia" varchar,
  	"version_estado_publicacion" "enum__grp_hor_v_version_estado_publicacion" DEFAULT 'provisional',
  	"version_mostrar_profesor_publico" "enum__grp_hor_v_version_mostrar_profesor_publico" DEFAULT 'heredar',
  	"version_pdf_respaldo_id" integer,
  	"version_enlace_externo_legacy" varchar,
  	"version_observaciones" varchar,
  	"version_origen_migracion_source_key" varchar,
  	"version_origen_migracion_wp_site" varchar,
  	"version_origen_migracion_wp_id" numeric,
  	"version_origen_migracion_wp_original_url" varchar,
  	"version_origen_migracion_regla_aplicada" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__grp_hor_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__grp_hor_v_published_locale",
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "hitos_cal" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"curso_academico_id" integer NOT NULL,
  	"categoria_hito" "enum_hitos_cal_categoria_hito" DEFAULT 'evaluacion-1a-ordinaria' NOT NULL,
  	"alcance_regimen" "enum_hitos_cal_alcance_regimen" DEFAULT 'todos',
  	"fecha_inicio" timestamp(3) with time zone NOT NULL,
  	"fecha_fin" timestamp(3) with time zone,
  	"ventana_reclamaciones_inicio" timestamp(3) with time zone,
  	"ventana_reclamaciones_fin" timestamp(3) with time zone,
  	"origen_migracion_source_key" varchar,
  	"origen_migracion_wp_site" varchar,
  	"origen_migracion_wp_id" numeric,
  	"origen_migracion_wp_original_url" varchar,
  	"origen_migracion_regla_aplicada" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "hitos_cal_locales" (
  	"titulo" varchar NOT NULL,
  	"ventana_reclamaciones_notas_plazo" varchar,
  	"descripcion" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "hitos_cal_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"prog_reg_id" integer
  );
  
  CREATE TABLE "personal_cargos" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"cargo" "enum_personal_cargos_cargo",
  	"orden_organigrama" numeric DEFAULT 50
  );
  
  CREATE TABLE "personal_tutorias" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"dia" varchar,
  	"franja" varchar,
  	"despacho_modalidad" varchar
  );
  
  CREATE TABLE "personal" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nombre_completo" varchar,
  	"nombre" varchar,
  	"apellidos" varchar,
  	"slug" varchar,
  	"activo" boolean DEFAULT true,
  	"cuerpo_docente" "enum_personal_cuerpo_docente" DEFAULT 'profesores-apd',
  	"especialidad_docente" varchar,
  	"foto_id" integer,
  	"web_portfolio" varchar,
  	"email_institucional" varchar,
  	"mostrar_email" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_personal_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "personal_locales" (
  	"biografia" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "personal_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"departamentos_id" integer
  );
  
  CREATE TABLE "_personal_v_version_cargos" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"cargo" "enum__personal_v_version_cargos_cargo",
  	"orden_organigrama" numeric DEFAULT 50,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_personal_v_version_tutorias" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"dia" varchar,
  	"franja" varchar,
  	"despacho_modalidad" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_personal_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_nombre_completo" varchar,
  	"version_nombre" varchar,
  	"version_apellidos" varchar,
  	"version_slug" varchar,
  	"version_activo" boolean DEFAULT true,
  	"version_cuerpo_docente" "enum__personal_v_version_cuerpo_docente" DEFAULT 'profesores-apd',
  	"version_especialidad_docente" varchar,
  	"version_foto_id" integer,
  	"version_web_portfolio" varchar,
  	"version_email_institucional" varchar,
  	"version_mostrar_email" boolean DEFAULT false,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__personal_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__personal_v_published_locale",
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "_personal_v_locales" (
  	"version_biografia" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_personal_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"departamentos_id" integer
  );
  
  CREATE TABLE "espacios_equipamiento" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"item" varchar
  );
  
  CREATE TABLE "espacios" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"slug" varchar,
  	"tipo" "enum_espacios_tipo" DEFAULT 'taller',
  	"codigo_aula" varchar,
  	"planta" varchar,
  	"normativa_uso_id" integer,
  	"origen_migracion_source_key" varchar,
  	"origen_migracion_wp_site" varchar,
  	"origen_migracion_wp_id" numeric,
  	"origen_migracion_wp_original_url" varchar,
  	"origen_migracion_regla_aplicada" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_espacios_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "espacios_locales" (
  	"nombre" varchar,
  	"horario_servicio" varchar,
  	"descripcion" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "espacios_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"familias_id" integer,
  	"media_id" integer
  );
  
  CREATE TABLE "_espacios_v_version_equipamiento" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"item" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_espacios_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_slug" varchar,
  	"version_tipo" "enum__espacios_v_version_tipo" DEFAULT 'taller',
  	"version_codigo_aula" varchar,
  	"version_planta" varchar,
  	"version_normativa_uso_id" integer,
  	"version_origen_migracion_source_key" varchar,
  	"version_origen_migracion_wp_site" varchar,
  	"version_origen_migracion_wp_id" numeric,
  	"version_origen_migracion_wp_original_url" varchar,
  	"version_origen_migracion_regla_aplicada" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__espacios_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__espacios_v_published_locale",
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "_espacios_v_locales" (
  	"version_nombre" varchar,
  	"version_horario_servicio" varchar,
  	"version_descripcion" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_espacios_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"familias_id" integer,
  	"media_id" integer
  );
  
  CREATE TABLE "tramites_datos_clave" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"etiqueta" varchar,
  	"valor" varchar
  );
  
  CREATE TABLE "tramites_casuisticas" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"titulo" varchar,
  	"instrucciones" jsonb
  );
  
  CREATE TABLE "tramites_plazos" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"supuesto" varchar,
  	"texto_plazo" varchar,
  	"inicio" timestamp(3) with time zone,
  	"fin" timestamp(3) with time zone
  );
  
  CREATE TABLE "tramites_costes_conceptos" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"concepto" varchar,
  	"importe" varchar
  );
  
  CREATE TABLE "doc_pres" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"documento_texto" varchar
  );
  
  CREATE TABLE "tramites" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"slug" varchar,
  	"momento_curso" "enum_tram_momento" DEFAULT 'durante-el-curso',
  	"regimen_aplicable" "enum_tramites_regimen_aplicable" DEFAULT 'todos',
  	"orden" numeric DEFAULT 50,
  	"extracto_ingles" varchar,
  	"como_presentarlo_canal_principal" "enum_tram_canal" DEFAULT 'correo',
  	"como_presentarlo_email_destino" varchar DEFAULT 'escuela@artediez.es',
  	"como_presentarlo_asunto_correo" varchar,
  	"como_presentarlo_enlace_externo" varchar,
  	"origen_migracion_source_key" varchar,
  	"origen_migracion_wp_site" varchar,
  	"origen_migracion_wp_id" numeric,
  	"origen_migracion_wp_original_url" varchar,
  	"origen_migracion_regla_aplicada" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_tramites_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "tramites_locales" (
  	"titulo" varchar,
  	"resumen" varchar,
  	"para_quien" varchar,
  	"aviso" varchar,
  	"requisitos" jsonb,
  	"costes_forma_pago" varchar,
  	"costes_bonificaciones" jsonb,
  	"como_presentarlo_canal_alternativo_texto" varchar,
  	"como_presentarlo_instrucciones" jsonb,
  	"que_pasa_despues" jsonb,
  	"normativa_texto" varchar,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "tramites_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"locale" "_locales",
  	"documentos_id" integer,
  	"tramites_id" integer
  );
  
  CREATE TABLE "_tramites_v_version_datos_clave" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"etiqueta" varchar,
  	"valor" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_tramites_v_version_casuisticas" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"titulo" varchar,
  	"instrucciones" jsonb,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_tramites_v_version_plazos" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"supuesto" varchar,
  	"texto_plazo" varchar,
  	"inicio" timestamp(3) with time zone,
  	"fin" timestamp(3) with time zone,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_tramites_v_version_costes_conceptos" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"concepto" varchar,
  	"importe" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_doc_pres_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"documento_texto" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_tramites_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_slug" varchar,
  	"version_momento_curso" "enum_tram_momento" DEFAULT 'durante-el-curso',
  	"version_regimen_aplicable" "enum__tramites_v_version_regimen_aplicable" DEFAULT 'todos',
  	"version_orden" numeric DEFAULT 50,
  	"version_extracto_ingles" varchar,
  	"version_como_presentarlo_canal_principal" "enum_tram_canal" DEFAULT 'correo',
  	"version_como_presentarlo_email_destino" varchar DEFAULT 'escuela@artediez.es',
  	"version_como_presentarlo_asunto_correo" varchar,
  	"version_como_presentarlo_enlace_externo" varchar,
  	"version_origen_migracion_source_key" varchar,
  	"version_origen_migracion_wp_site" varchar,
  	"version_origen_migracion_wp_id" numeric,
  	"version_origen_migracion_wp_original_url" varchar,
  	"version_origen_migracion_regla_aplicada" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__tramites_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__tramites_v_published_locale",
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "_tramites_v_locales" (
  	"version_titulo" varchar,
  	"version_resumen" varchar,
  	"version_para_quien" varchar,
  	"version_aviso" varchar,
  	"version_requisitos" jsonb,
  	"version_costes_forma_pago" varchar,
  	"version_costes_bonificaciones" jsonb,
  	"version_como_presentarlo_canal_alternativo_texto" varchar,
  	"version_como_presentarlo_instrucciones" jsonb,
  	"version_que_pasa_despues" jsonb,
  	"version_normativa_texto" varchar,
  	"version_meta_title" varchar,
  	"version_meta_description" varchar,
  	"version_meta_image_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_tramites_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"locale" "_locales",
  	"documentos_id" integer,
  	"tramites_id" integer
  );
  
  CREATE TABLE "avisos_enlaces_relacionados" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"url" varchar
  );
  
  CREATE TABLE "avisos" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"slug" varchar,
  	"tipo" "enum_avisos_tipo" DEFAULT 'secretaria',
  	"curso_dirigido" "enum_avisos_curso_dirigido" DEFAULT 'todos',
  	"token_color" "enum_avisos_token_color" DEFAULT 'orange',
  	"todos_los_ciclos" boolean DEFAULT true,
  	"curso_academico_id" integer,
  	"tramite_relacionado_id" integer,
  	"destacado" boolean DEFAULT false,
  	"published_at" timestamp(3) with time zone,
  	"caduca_at" timestamp(3) with time zone,
  	"origen_migracion_source_key" varchar,
  	"origen_migracion_wp_site" varchar,
  	"origen_migracion_wp_id" numeric,
  	"origen_migracion_wp_original_url" varchar,
  	"origen_migracion_regla_aplicada" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_avisos_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "avisos_locales" (
  	"titulo" varchar,
  	"nota" varchar,
  	"resumen" varchar,
  	"contenido" jsonb,
  	"titulo_adjuntos" varchar,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "avisos_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"familias_id" integer,
  	"prog_reg_id" integer,
  	"documentos_id" integer
  );
  
  CREATE TABLE "_avisos_v_version_enlaces_relacionados" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"url" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_avisos_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_slug" varchar,
  	"version_tipo" "enum__avisos_v_version_tipo" DEFAULT 'secretaria',
  	"version_curso_dirigido" "enum__avisos_v_version_curso_dirigido" DEFAULT 'todos',
  	"version_token_color" "enum__avisos_v_version_token_color" DEFAULT 'orange',
  	"version_todos_los_ciclos" boolean DEFAULT true,
  	"version_curso_academico_id" integer,
  	"version_tramite_relacionado_id" integer,
  	"version_destacado" boolean DEFAULT false,
  	"version_published_at" timestamp(3) with time zone,
  	"version_caduca_at" timestamp(3) with time zone,
  	"version_origen_migracion_source_key" varchar,
  	"version_origen_migracion_wp_site" varchar,
  	"version_origen_migracion_wp_id" numeric,
  	"version_origen_migracion_wp_original_url" varchar,
  	"version_origen_migracion_regla_aplicada" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__avisos_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__avisos_v_published_locale",
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "_avisos_v_locales" (
  	"version_titulo" varchar,
  	"version_nota" varchar,
  	"version_resumen" varchar,
  	"version_contenido" jsonb,
  	"version_titulo_adjuntos" varchar,
  	"version_meta_title" varchar,
  	"version_meta_description" varchar,
  	"version_meta_image_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_avisos_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"familias_id" integer,
  	"prog_reg_id" integer,
  	"documentos_id" integer
  );
  
  CREATE TABLE "act_premiados" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"nombre" varchar,
  	"perfil" "enum_act_prem_perfil" DEFAULT 'estudiante'
  );
  
  CREATE TABLE "actualidad" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"slug" varchar,
  	"tipo" "enum_act_tipo" DEFAULT 'noticias',
  	"ambito" "enum_act_ambito" DEFAULT 'familias',
  	"imagen_id" integer,
  	"video_url" varchar,
  	"enlace_externo_url" varchar,
  	"datos_actividad_fecha_inicio" timestamp(3) with time zone,
  	"datos_actividad_fecha_fin" timestamp(3) with time zone,
  	"datos_actividad_espacio_escuela_id" integer,
  	"datos_premio_convocatoria_certamen" varchar,
  	"datos_premio_convocatoria_anio" numeric,
  	"datos_premio_convocatoria_fecha_limite" timestamp(3) with time zone,
  	"datos_premio_convocatoria_proyecto_vinculado_id" integer,
  	"partner_relacionado_id" integer,
  	"curso_academico_id" integer,
  	"token_color" "enum_actualidad_token_color" DEFAULT 'orange',
  	"destacado_portada" boolean DEFAULT false,
  	"published_at" timestamp(3) with time zone,
  	"firma" varchar,
  	"origen_migracion_source_key" varchar,
  	"origen_migracion_wp_site" varchar,
  	"origen_migracion_wp_id" numeric,
  	"origen_migracion_wp_original_url" varchar,
  	"origen_migracion_regla_aplicada" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_actualidad_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "actualidad_locales" (
  	"titulo" varchar,
  	"etiqueta_tipo" varchar,
  	"extracto" varchar,
  	"contenido" jsonb,
  	"video_pie" varchar,
  	"enlace_externo_texto" varchar DEFAULT 'Ver el proyecto completo',
  	"datos_actividad_horario_texto" varchar,
  	"datos_actividad_lugar" varchar,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "actualidad_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer,
  	"documentos_id" integer,
  	"familias_id" integer,
  	"prog_reg_id" integer,
  	"etiquetas_id" integer
  );
  
  CREATE TABLE "_act_premiados_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"nombre" varchar,
  	"perfil" "enum_act_prem_perfil" DEFAULT 'estudiante',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_actualidad_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_slug" varchar,
  	"version_tipo" "enum_act_tipo" DEFAULT 'noticias',
  	"version_ambito" "enum_act_ambito" DEFAULT 'familias',
  	"version_imagen_id" integer,
  	"version_video_url" varchar,
  	"version_enlace_externo_url" varchar,
  	"version_datos_actividad_fecha_inicio" timestamp(3) with time zone,
  	"version_datos_actividad_fecha_fin" timestamp(3) with time zone,
  	"version_datos_actividad_espacio_escuela_id" integer,
  	"version_datos_premio_convocatoria_certamen" varchar,
  	"version_datos_premio_convocatoria_anio" numeric,
  	"version_datos_premio_convocatoria_fecha_limite" timestamp(3) with time zone,
  	"version_datos_premio_convocatoria_proyecto_vinculado_id" integer,
  	"version_partner_relacionado_id" integer,
  	"version_curso_academico_id" integer,
  	"version_token_color" "enum__actualidad_v_version_token_color" DEFAULT 'orange',
  	"version_destacado_portada" boolean DEFAULT false,
  	"version_published_at" timestamp(3) with time zone,
  	"version_firma" varchar,
  	"version_origen_migracion_source_key" varchar,
  	"version_origen_migracion_wp_site" varchar,
  	"version_origen_migracion_wp_id" numeric,
  	"version_origen_migracion_wp_original_url" varchar,
  	"version_origen_migracion_regla_aplicada" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__actualidad_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__actualidad_v_published_locale",
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "_actualidad_v_locales" (
  	"version_titulo" varchar,
  	"version_etiqueta_tipo" varchar,
  	"version_extracto" varchar,
  	"version_contenido" jsonb,
  	"version_video_pie" varchar,
  	"version_enlace_externo_texto" varchar DEFAULT 'Ver el proyecto completo',
  	"version_datos_actividad_horario_texto" varchar,
  	"version_datos_actividad_lugar" varchar,
  	"version_meta_title" varchar,
  	"version_meta_description" varchar,
  	"version_meta_image_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_actualidad_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer,
  	"documentos_id" integer,
  	"familias_id" integer,
  	"prog_reg_id" integer,
  	"etiquetas_id" integer
  );
  
  CREATE TABLE "proyectos_autores" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"nombre" varchar,
  	"portfolio_url" varchar,
  	"email_interno" varchar
  );
  
  CREATE TABLE "proyectos" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"slug" varchar,
  	"tipo_proyecto" "enum_proyectos_tipo_proyecto" DEFAULT 'pfc',
  	"programa_id" integer,
  	"curso_academico_id" integer,
  	"salida_profesional_clave" varchar,
  	"modulo_id" integer,
  	"familia_id" integer,
  	"origen_envio" "enum_proyectos_origen_envio" DEFAULT 'admin',
  	"creditos_texto" varchar,
  	"fotografo" varchar,
  	"imagen_principal_id" integer,
  	"orientacion_imagen" "enum_proyectos_orientacion_imagen" DEFAULT '3:2',
  	"memoria_id" integer,
  	"video" varchar,
  	"published_at" timestamp(3) with time zone,
  	"destacado" boolean,
  	"consentimiento_registrado" boolean DEFAULT false,
  	"incluye_menores" boolean DEFAULT false,
  	"autorizacion_familia_menores" boolean DEFAULT false,
  	"origen_migracion_source_key" varchar,
  	"origen_migracion_wp_site" varchar,
  	"origen_migracion_wp_id" numeric,
  	"origen_migracion_wp_original_url" varchar,
  	"origen_migracion_regla_aplicada" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_proyectos_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "proyectos_locales" (
  	"titulo" varchar,
  	"resumen" varchar,
  	"descripcion" jsonb,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "proyectos_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"personal_id" integer,
  	"media_id" integer,
  	"etiquetas_id" integer
  );
  
  CREATE TABLE "_proyectos_v_version_autores" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"nombre" varchar,
  	"portfolio_url" varchar,
  	"email_interno" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_proyectos_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_slug" varchar,
  	"version_tipo_proyecto" "enum__proyectos_v_version_tipo_proyecto" DEFAULT 'pfc',
  	"version_programa_id" integer,
  	"version_curso_academico_id" integer,
  	"version_salida_profesional_clave" varchar,
  	"version_modulo_id" integer,
  	"version_familia_id" integer,
  	"version_origen_envio" "enum__proyectos_v_version_origen_envio" DEFAULT 'admin',
  	"version_creditos_texto" varchar,
  	"version_fotografo" varchar,
  	"version_imagen_principal_id" integer,
  	"version_orientacion_imagen" "enum__proyectos_v_version_orientacion_imagen" DEFAULT '3:2',
  	"version_memoria_id" integer,
  	"version_video" varchar,
  	"version_published_at" timestamp(3) with time zone,
  	"version_destacado" boolean,
  	"version_consentimiento_registrado" boolean DEFAULT false,
  	"version_incluye_menores" boolean DEFAULT false,
  	"version_autorizacion_familia_menores" boolean DEFAULT false,
  	"version_origen_migracion_source_key" varchar,
  	"version_origen_migracion_wp_site" varchar,
  	"version_origen_migracion_wp_id" numeric,
  	"version_origen_migracion_wp_original_url" varchar,
  	"version_origen_migracion_regla_aplicada" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__proyectos_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__proyectos_v_published_locale",
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "_proyectos_v_locales" (
  	"version_titulo" varchar,
  	"version_resumen" varchar,
  	"version_descripcion" jsonb,
  	"version_meta_title" varchar,
  	"version_meta_description" varchar,
  	"version_meta_image_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_proyectos_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"personal_id" integer,
  	"media_id" integer,
  	"etiquetas_id" integer
  );
  
  CREATE TABLE "partners" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nombre" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"codigo_erasmus" varchar,
  	"web" varchar,
  	"logo_id" integer,
  	"fact_sheet_id" integer,
  	"activo" boolean DEFAULT true,
  	"origen_migracion_source_key" varchar,
  	"origen_migracion_wp_site" varchar,
  	"origen_migracion_wp_id" numeric,
  	"origen_migracion_wp_original_url" varchar,
  	"origen_migracion_regla_aplicada" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "partners_locales" (
  	"pais" varchar NOT NULL,
  	"ciudad" varchar,
  	"requisitos_idioma" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "partners_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"familias_id" integer,
  	"prog_reg_id" integer
  );
  
  CREATE TABLE "candidaturas" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nombre" varchar NOT NULL,
  	"email" varchar NOT NULL,
  	"telefono" varchar,
  	"programa_id" integer,
  	"situacion" "enum_candidaturas_situacion" DEFAULT 'titulado',
  	"portfolio_url" varchar,
  	"promocion_anio" numeric,
  	"mensaje" varchar,
  	"consentimiento" boolean DEFAULT false NOT NULL,
  	"prefix" varchar DEFAULT 'candidaturas',
  	"_objectkey" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric
  );
  
  CREATE TABLE "ofertas_bolsa" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"titulo_puesto" varchar NOT NULL,
  	"tipo_oferta" "enum_ofertas_bolsa_tipo_oferta" DEFAULT 'empleo' NOT NULL,
  	"empresa" varchar NOT NULL,
  	"web_empresa" varchar,
  	"cif" varchar,
  	"contacto_nombre" varchar NOT NULL,
  	"contacto_email" varchar NOT NULL,
  	"contacto_telefono" varchar,
  	"descripcion" varchar NOT NULL,
  	"consentimiento" boolean DEFAULT false NOT NULL,
  	"estado_moderacion" "enum_ofertas_bolsa_estado_moderacion" DEFAULT 'pendiente',
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "ofertas_bolsa_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"prog_reg_id" integer
  );
  
  CREATE TABLE "pages_blocks_hero" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"titulo" varchar,
  	"subtitulo" varchar,
  	"imagen_id" integer,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_texto_rico" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"contenido" jsonb,
  	"block_name" varchar
  );
  
  CREATE TABLE "blk_ficha_filas" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"etiqueta" varchar,
  	"valor" varchar
  );
  
  CREATE TABLE "blk_ficha" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"titulo" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_lista_documentos" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"titulo" varchar,
  	"modo" "enum_pages_blocks_lista_documentos_modo" DEFAULT 'filtro',
  	"tipo" "enum_pages_blocks_lista_documentos_tipo",
  	"solo_vigentes" boolean DEFAULT true,
  	"block_name" varchar
  );
  
  CREATE TABLE "blk_act" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"titulo" varchar,
  	"fuente" "enum_blk_act_fuente" DEFAULT 'actualidad',
  	"tipo_actualidad" "enum_blk_act_tipo",
  	"tipo_tablon" "enum_blk_act_tablon",
  	"limite" numeric DEFAULT 6,
  	"familia_id" integer,
  	"solo_internacional" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_lista_programas" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"titulo" varchar,
  	"familia_id" integer,
  	"block_name" varchar
  );
  
  CREATE TABLE "blk_tram" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"titulo" varchar,
  	"momento_curso" "enum_blk_tram_mom",
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_galeria" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_acordeon_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"pregunta" varchar,
  	"respuesta" jsonb
  );
  
  CREATE TABLE "pages_blocks_acordeon" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_enlaces_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"tipo" "enum_link_tipo" DEFAULT 'interno',
  	"url" varchar,
  	"descripcion" varchar
  );
  
  CREATE TABLE "pages_blocks_enlaces" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"titulo" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_lista_partners" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"titulo" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "cierre_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"tipo" "enum_link_tipo" DEFAULT 'interno',
  	"url" varchar
  );
  
  CREATE TABLE "pages_breadcrumbs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"doc_id" integer,
  	"url" varchar,
  	"label" varchar
  );
  
  CREATE TABLE "pages" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"slug" varchar,
  	"seccion_menu" "enum_pages_seccion_menu" DEFAULT 'escuela',
  	"bloque_cierre_variante" "enum_page_cierre_var" DEFAULT 'secretaria',
  	"origen_migracion_source_key" varchar,
  	"origen_migracion_wp_site" varchar,
  	"origen_migracion_wp_id" numeric,
  	"origen_migracion_wp_original_url" varchar,
  	"origen_migracion_regla_aplicada" varchar,
  	"parent_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_pages_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "pages_locales" (
  	"titulo" varchar,
  	"entradilla" varchar,
  	"bloque_cierre_titulo_personalizado" varchar,
  	"bloque_cierre_texto_personalizado" varchar,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "pages_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"locale" "_locales",
  	"documentos_id" integer,
  	"media_id" integer,
  	"pages_id" integer,
  	"prog_reg_id" integer,
  	"tramites_id" integer,
  	"avisos_id" integer,
  	"actualidad_id" integer,
  	"proyectos_id" integer,
  	"espacios_id" integer,
  	"cursos_cortos_id" integer
  );
  
  CREATE TABLE "_pages_v_blocks_hero" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"titulo" varchar,
  	"subtitulo" varchar,
  	"imagen_id" integer,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_texto_rico" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"contenido" jsonb,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_blk_ficha_v_filas" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"etiqueta" varchar,
  	"valor" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_blk_ficha_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"titulo" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_lista_documentos" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"titulo" varchar,
  	"modo" "enum__pages_v_blocks_lista_documentos_modo" DEFAULT 'filtro',
  	"tipo" "enum__pages_v_blocks_lista_documentos_tipo",
  	"solo_vigentes" boolean DEFAULT true,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_blk_act_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"titulo" varchar,
  	"fuente" "enum_blk_act_fuente" DEFAULT 'actualidad',
  	"tipo_actualidad" "enum_blk_act_tipo",
  	"tipo_tablon" "enum_blk_act_tablon",
  	"limite" numeric DEFAULT 6,
  	"familia_id" integer,
  	"solo_internacional" boolean DEFAULT false,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_lista_programas" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"titulo" varchar,
  	"familia_id" integer,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_blk_tram_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"titulo" varchar,
  	"momento_curso" "enum_blk_tram_mom",
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_galeria" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_acordeon_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"pregunta" varchar,
  	"respuesta" jsonb,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_acordeon" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_enlaces_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"tipo" "enum_link_tipo" DEFAULT 'interno',
  	"url" varchar,
  	"descripcion" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_enlaces" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"titulo" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_lista_partners" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"titulo" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_cierre_links_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"tipo" "enum_link_tipo" DEFAULT 'interno',
  	"url" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_version_breadcrumbs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"doc_id" integer,
  	"url" varchar,
  	"label" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_slug" varchar,
  	"version_seccion_menu" "enum__pages_v_version_seccion_menu" DEFAULT 'escuela',
  	"version_bloque_cierre_variante" "enum_page_cierre_var" DEFAULT 'secretaria',
  	"version_origen_migracion_source_key" varchar,
  	"version_origen_migracion_wp_site" varchar,
  	"version_origen_migracion_wp_id" numeric,
  	"version_origen_migracion_wp_original_url" varchar,
  	"version_origen_migracion_regla_aplicada" varchar,
  	"version_parent_id" integer,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__pages_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__pages_v_published_locale",
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "_pages_v_locales" (
  	"version_titulo" varchar,
  	"version_entradilla" varchar,
  	"version_bloque_cierre_titulo_personalizado" varchar,
  	"version_bloque_cierre_texto_personalizado" varchar,
  	"version_meta_title" varchar,
  	"version_meta_description" varchar,
  	"version_meta_image_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"locale" "_locales",
  	"documentos_id" integer,
  	"media_id" integer,
  	"pages_id" integer,
  	"prog_reg_id" integer,
  	"tramites_id" integer,
  	"avisos_id" integer,
  	"actualidad_id" integer,
  	"proyectos_id" integer,
  	"espacios_id" integer,
  	"cursos_cortos_id" integer
  );
  
  CREATE TABLE "cap_hist" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"orden" numeric DEFAULT 1,
  	"slug" varchar,
  	"placa_calle" "enum_cap_placa" DEFAULT 'Calle del Pacífico, 25',
  	"token_color_epoca" "enum_cap_epoca" DEFAULT 'paper',
  	"imagen_destacada_id" integer,
  	"origen_migracion_source_key" varchar,
  	"origen_migracion_wp_site" varchar,
  	"origen_migracion_wp_id" numeric,
  	"origen_migracion_wp_original_url" varchar,
  	"origen_migracion_regla_aplicada" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_cap_hist_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "cap_hist_locales" (
  	"anio_etiqueta" varchar,
  	"capitulo_etiqueta" varchar,
  	"titulo" varchar,
  	"palabra_redaction" varchar,
  	"periodo" varchar,
  	"pie_imagen" varchar,
  	"resumen" varchar,
  	"contenido" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_cap_hist_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_orden" numeric DEFAULT 1,
  	"version_slug" varchar,
  	"version_placa_calle" "enum_cap_placa" DEFAULT 'Calle del Pacífico, 25',
  	"version_token_color_epoca" "enum_cap_epoca" DEFAULT 'paper',
  	"version_imagen_destacada_id" integer,
  	"version_origen_migracion_source_key" varchar,
  	"version_origen_migracion_wp_site" varchar,
  	"version_origen_migracion_wp_id" numeric,
  	"version_origen_migracion_wp_original_url" varchar,
  	"version_origen_migracion_regla_aplicada" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__cap_hist_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__cap_hist_v_published_locale",
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "_cap_hist_v_locales" (
  	"version_anio_etiqueta" varchar,
  	"version_capitulo_etiqueta" varchar,
  	"version_titulo" varchar,
  	"version_palabra_redaction" varchar,
  	"version_periodo" varchar,
  	"version_pie_imagen" varchar,
  	"version_resumen" varchar,
  	"version_contenido" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "publicaciones" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"slug" varchar,
  	"coleccion_editorial" "enum_publicaciones_coleccion_editorial" DEFAULT 'paperback',
  	"numero_edicion" varchar,
  	"fecha_publicacion" timestamp(3) with time zone,
  	"issn_isbn" varchar,
  	"url_externa" varchar,
  	"portada_id" integer,
  	"documento_pdf_id" integer,
  	"origen_migracion_source_key" varchar,
  	"origen_migracion_wp_site" varchar,
  	"origen_migracion_wp_id" numeric,
  	"origen_migracion_wp_original_url" varchar,
  	"origen_migracion_regla_aplicada" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_publicaciones_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "publicaciones_locales" (
  	"titulo" varchar,
  	"sumario" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_publicaciones_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_slug" varchar,
  	"version_coleccion_editorial" "enum__publicaciones_v_version_coleccion_editorial" DEFAULT 'paperback',
  	"version_numero_edicion" varchar,
  	"version_fecha_publicacion" timestamp(3) with time zone,
  	"version_issn_isbn" varchar,
  	"version_url_externa" varchar,
  	"version_portada_id" integer,
  	"version_documento_pdf_id" integer,
  	"version_origen_migracion_source_key" varchar,
  	"version_origen_migracion_wp_site" varchar,
  	"version_origen_migracion_wp_id" numeric,
  	"version_origen_migracion_wp_original_url" varchar,
  	"version_origen_migracion_regla_aplicada" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__publicaciones_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__publicaciones_v_published_locale",
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "_publicaciones_v_locales" (
  	"version_titulo" varchar,
  	"version_sumario" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "documentos" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"tipo" "enum_documentos_tipo" DEFAULT 'institucional-centro' NOT NULL,
  	"numero_impreso" varchar,
  	"codigo_permanente" varchar,
  	"curso_academico_id" integer,
  	"es_vigente" boolean DEFAULT true,
  	"es_tablon_rgpd" boolean DEFAULT false,
  	"caduca_publicacion_at" timestamp(3) with time zone,
  	"origen_migracion_source_key" varchar,
  	"origen_migracion_wp_site" varchar,
  	"origen_migracion_wp_id" numeric,
  	"origen_migracion_wp_original_url" varchar,
  	"origen_migracion_regla_aplicada" varchar,
  	"prefix" varchar DEFAULT 'documentos',
  	"_objectkey" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric
  );
  
  CREATE TABLE "documentos_locales" (
  	"titulo" varchar NOT NULL,
  	"descripcion" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "documentos_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"familias_id" integer,
  	"prog_reg_id" integer
  );
  
  CREATE TABLE "media" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"origen_migracion_source_key" varchar,
  	"origen_migracion_wp_site" varchar,
  	"origen_migracion_wp_id" numeric,
  	"origen_migracion_wp_original_url" varchar,
  	"origen_migracion_regla_aplicada" varchar,
  	"prefix" varchar DEFAULT 'media',
  	"_objectkey" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric,
  	"sizes_thumbnail_url" varchar,
  	"sizes_thumbnail_width" numeric,
  	"sizes_thumbnail_height" numeric,
  	"sizes_thumbnail_mime_type" varchar,
  	"sizes_thumbnail_filesize" numeric,
  	"sizes_thumbnail_filename" varchar,
  	"sizes_card_url" varchar,
  	"sizes_card_width" numeric,
  	"sizes_card_height" numeric,
  	"sizes_card_mime_type" varchar,
  	"sizes_card_filesize" numeric,
  	"sizes_card_filename" varchar,
  	"sizes_hero_url" varchar,
  	"sizes_hero_width" numeric,
  	"sizes_hero_height" numeric,
  	"sizes_hero_mime_type" varchar,
  	"sizes_hero_filesize" numeric,
  	"sizes_hero_filename" varchar
  );
  
  CREATE TABLE "media_locales" (
  	"alt" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "familias" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"slug" varchar NOT NULL,
  	"orden" numeric DEFAULT 1 NOT NULL,
  	"codigo_oficial" varchar,
  	"token_color" "enum_familias_token_color" DEFAULT 'orange' NOT NULL,
  	"color" varchar,
  	"imagen_portada_id" integer,
  	"folleto_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "familias_locales" (
  	"nombre" varchar NOT NULL,
  	"resumen" varchar,
  	"descripcion" jsonb,
  	"credito_imagen_portada" varchar,
  	"prueba_especifica_descripcion_ejercicios" jsonb,
  	"prueba_especifica_materiales_habituales" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "familias_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"documentos_id" integer
  );
  
  CREATE TABLE "departamentos" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"slug" varchar NOT NULL,
  	"tipo" "enum_departamentos_tipo" DEFAULT 'especialidad-artistica' NOT NULL,
  	"familia_vinculada_id" integer,
  	"jefatura_departamento_id" integer,
  	"email_contacto" varchar,
  	"orden" numeric DEFAULT 50,
  	"ubicacion_despacho" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "departamentos_locales" (
  	"nombre" varchar NOT NULL,
  	"descripcion" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "cursos_acad" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nombre" varchar NOT NULL,
  	"estado" "enum_cursos_acad_estado" DEFAULT 'historico' NOT NULL,
  	"inicio" timestamp(3) with time zone NOT NULL,
  	"fin" timestamp(3) with time zone NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "etiquetas" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"slug" varchar NOT NULL,
  	"grupo_etiqueta" "enum_etiquetas_grupo_etiqueta" DEFAULT 'disciplina-tecnica' NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "etiquetas_locales" (
  	"nombre" varchar NOT NULL,
  	"descripcion" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "suscriptores" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"email" varchar NOT NULL,
  	"nombre" varchar,
  	"consentimiento" boolean DEFAULT false NOT NULL,
  	"estado" "enum_suscriptores_estado" DEFAULT 'pendiente',
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "users_roles" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_users_roles",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "users_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "users" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nombre" varchar,
  	"perfil_personal_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"enable_a_p_i_key" boolean,
  	"api_key" varchar,
  	"api_key_index" varchar,
  	"email" varchar NOT NULL,
  	"reset_password_token" varchar,
  	"reset_password_expiration" timestamp(3) with time zone,
  	"salt" varchar,
  	"hash" varchar,
  	"reset_password_requested_at" timestamp(3) with time zone,
  	"login_attempts" numeric DEFAULT 0,
  	"lock_until" timestamp(3) with time zone
  );
  
  CREATE TABLE "users_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"departamentos_id" integer,
  	"familias_id" integer
  );
  
  CREATE TABLE "redirects" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"from" varchar NOT NULL,
  	"to_type" "enum_redirects_to_type" DEFAULT 'reference',
  	"to_url" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "redirects_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"pages_id" integer,
  	"prog_reg_id" integer,
  	"cursos_cortos_id" integer,
  	"tramites_id" integer,
  	"avisos_id" integer,
  	"actualidad_id" integer,
  	"publicaciones_id" integer,
  	"proyectos_id" integer,
  	"espacios_id" integer
  );
  
  CREATE TABLE "forms_blocks_checkbox" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"width" numeric,
  	"required" boolean,
  	"default_value" boolean,
  	"block_name" varchar
  );
  
  CREATE TABLE "forms_blocks_checkbox_locales" (
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "forms_blocks_email" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"width" numeric,
  	"required" boolean,
  	"block_name" varchar
  );
  
  CREATE TABLE "forms_blocks_email_locales" (
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "forms_blocks_message" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "forms_blocks_message_locales" (
  	"message" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "forms_blocks_number" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"width" numeric,
  	"default_value" numeric,
  	"required" boolean,
  	"block_name" varchar
  );
  
  CREATE TABLE "forms_blocks_number_locales" (
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "forms_blocks_select_options" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar NOT NULL
  );
  
  CREATE TABLE "forms_blocks_select_options_locales" (
  	"label" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "forms_blocks_select" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"width" numeric,
  	"placeholder" varchar,
  	"required" boolean,
  	"block_name" varchar
  );
  
  CREATE TABLE "forms_blocks_select_locales" (
  	"label" varchar,
  	"default_value" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "forms_blocks_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"width" numeric,
  	"required" boolean,
  	"block_name" varchar
  );
  
  CREATE TABLE "forms_blocks_text_locales" (
  	"label" varchar,
  	"default_value" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "forms_blocks_textarea" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"width" numeric,
  	"required" boolean,
  	"block_name" varchar
  );
  
  CREATE TABLE "forms_blocks_textarea_locales" (
  	"label" varchar,
  	"default_value" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "forms_emails" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"email_to" varchar,
  	"cc" varchar,
  	"bcc" varchar,
  	"reply_to" varchar,
  	"email_from" varchar
  );
  
  CREATE TABLE "forms_emails_locales" (
  	"subject" varchar DEFAULT 'You''ve received a new message.' NOT NULL,
  	"message" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "forms" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"confirmation_type" "enum_forms_confirmation_type" DEFAULT 'message',
  	"redirect_type" "enum_forms_redirect_type" DEFAULT 'reference',
  	"redirect_url" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "forms_locales" (
  	"submit_button_label" varchar,
  	"confirmation_message" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "forms_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"pages_id" integer
  );
  
  CREATE TABLE "form_submissions_submission_data" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"field" varchar NOT NULL,
  	"value" varchar NOT NULL
  );
  
  CREATE TABLE "form_submissions" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"form_id" integer NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_kv" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"data" jsonb NOT NULL
  );
  
  CREATE TABLE "payload_jobs_log" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"executed_at" timestamp(3) with time zone NOT NULL,
  	"completed_at" timestamp(3) with time zone NOT NULL,
  	"task_slug" "enum_payload_jobs_log_task_slug" NOT NULL,
  	"task_i_d" varchar NOT NULL,
  	"input" jsonb,
  	"output" jsonb,
  	"state" "enum_payload_jobs_log_state" NOT NULL,
  	"error" jsonb
  );
  
  CREATE TABLE "payload_jobs" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"input" jsonb,
  	"completed_at" timestamp(3) with time zone,
  	"total_tried" numeric DEFAULT 0,
  	"has_error" boolean DEFAULT false,
  	"error" jsonb,
  	"task_slug" "enum_payload_jobs_task_slug",
  	"queue" varchar DEFAULT 'default',
  	"wait_until" timestamp(3) with time zone,
  	"processing" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"global_slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"prog_reg_id" integer,
  	"modulos_id" integer,
  	"guias_id" integer,
  	"cursos_cortos_id" integer,
  	"grp_hor_id" integer,
  	"hitos_cal_id" integer,
  	"personal_id" integer,
  	"espacios_id" integer,
  	"tramites_id" integer,
  	"avisos_id" integer,
  	"actualidad_id" integer,
  	"proyectos_id" integer,
  	"partners_id" integer,
  	"candidaturas_id" integer,
  	"ofertas_bolsa_id" integer,
  	"pages_id" integer,
  	"cap_hist_id" integer,
  	"publicaciones_id" integer,
  	"documentos_id" integer,
  	"media_id" integer,
  	"familias_id" integer,
  	"departamentos_id" integer,
  	"cursos_acad_id" integer,
  	"etiquetas_id" integer,
  	"suscriptores_id" integer,
  	"users_id" integer,
  	"redirects_id" integer,
  	"forms_id" integer,
  	"form_submissions_id" integer
  );
  
  CREATE TABLE "payload_preferences" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"value" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_preferences_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer
  );
  
  CREATE TABLE "payload_migrations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"batch" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "portada_datos_clave" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"etiqueta" varchar NOT NULL,
  	"valor" varchar NOT NULL
  );
  
  CREATE TABLE "portada" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hero_anio_origen" varchar DEFAULT '1907',
  	"hero_imagen_inline_id" integer,
  	"video_mp4_url" varchar DEFAULT '/video/artediez.mp4',
  	"video_youtube_id" varchar DEFAULT 'mxXMr9ep6Vg',
  	"video_poster_id" integer,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "portada_locales" (
  	"hero_linea1" varchar DEFAULT 'Aquí se aprende',
  	"hero_linea2" varchar DEFAULT 'el oficio de diseñar',
  	"manifiesto" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "portada_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"avisos_id" integer,
  	"actualidad_id" integer
  );
  
  CREATE TABLE "escuela_fotos_apertura" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"anio" varchar NOT NULL,
  	"imagen_id" integer
  );
  
  CREATE TABLE "escuela_fotos_apertura_locales" (
  	"leyenda" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "escuela_datos_institucionales" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"etiqueta" varchar NOT NULL,
  	"valor" varchar NOT NULL
  );
  
  CREATE TABLE "escuela" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "escuela_locales" (
  	"frase_apertura" varchar DEFAULT 'La Escuela Artediez es un centro público en Madrid donde se enseñan Artes Plásticas y Diseño desde 1871.',
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "escuela_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"documentos_id" integer
  );
  
  CREATE TABLE "header_nav_children" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"tipo" "enum_link_tipo" DEFAULT 'interno',
  	"url" varchar
  );
  
  CREATE TABLE "header_nav" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"url" varchar NOT NULL,
  	"token_color" "enum_header_nav_token_color" DEFAULT 'orange',
  	"es_provisional_archive" boolean DEFAULT false
  );
  
  CREATE TABLE "header_nav_locales" (
  	"label" varchar NOT NULL,
  	"subtitulo" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "header" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"archive_url" varchar DEFAULT 'https://archive.artediez.es/',
  	"archive_activo" boolean DEFAULT false,
  	"ingles_activo" boolean DEFAULT false,
  	"aula_virtual_url" varchar DEFAULT 'https://aulavirtual36.educa.madrid.org/ea.numerodiez.madrid/',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "header_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"pages_id" integer,
  	"prog_reg_id" integer,
  	"tramites_id" integer,
  	"avisos_id" integer,
  	"actualidad_id" integer,
  	"proyectos_id" integer,
  	"espacios_id" integer,
  	"cursos_cortos_id" integer
  );
  
  CREATE TABLE "footer_telefonos" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"numero" varchar NOT NULL
  );
  
  CREATE TABLE "footer_redes" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"red" "enum_footer_redes_red" NOT NULL,
  	"url" varchar NOT NULL
  );
  
  CREATE TABLE "footer_columnas_enlaces" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"tipo" "enum_link_tipo" DEFAULT 'interno',
  	"url" varchar
  );
  
  CREATE TABLE "footer_columnas" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"url" varchar
  );
  
  CREATE TABLE "footer_columnas_locales" (
  	"titulo" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "footer_enlaces_pie_legal" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"tipo" "enum_link_tipo" DEFAULT 'interno',
  	"url" varchar
  );
  
  CREATE TABLE "footer" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"direccion" varchar DEFAULT 'Av. de la Ciudad de Barcelona, 25
  28007 Madrid',
  	"mapa_url" varchar DEFAULT 'https://www.google.com/maps/search/?api=1&query=Escuela+de+Arte+n%C2%BA+10+Madrid',
  	"email_contacto" varchar DEFAULT 'escuela@artediez.es',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "footer_locales" (
  	"horario_centro" varchar DEFAULT 'Lunes a viernes, 08:15 a 21:15 h',
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "footer_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"pages_id" integer,
  	"prog_reg_id" integer,
  	"tramites_id" integer,
  	"avisos_id" integer,
  	"actualidad_id" integer,
  	"proyectos_id" integer,
  	"espacios_id" integer,
  	"cursos_cortos_id" integer
  );
  
  CREATE TABLE "est_hor_tramos_manana" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"codigo" varchar NOT NULL,
  	"etiqueta" varchar NOT NULL,
  	"inicio" varchar NOT NULL,
  	"fin" varchar NOT NULL,
  	"es_lectivo" boolean DEFAULT true
  );
  
  CREATE TABLE "est_hor_tramos_tarde" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"codigo" varchar NOT NULL,
  	"etiqueta" varchar NOT NULL,
  	"inicio" varchar NOT NULL,
  	"fin" varchar NOT NULL,
  	"es_lectivo" boolean DEFAULT true
  );
  
  CREATE TABLE "est_hor" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"mostrar_profesor_por_defecto" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "ajustes_bloque_cierre_defecto" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"tipo" "enum_link_tipo" DEFAULT 'interno',
  	"url" varchar
  );
  
  CREATE TABLE "ajustes" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"curso_vigente_id" integer,
  	"servicios_digitales_roble_raices_url" varchar DEFAULT 'https://raices.madrid.org/',
  	"servicios_digitales_aula_virtual_url" varchar DEFAULT 'https://aulavirtual36.educa.madrid.org/ea.numerodiez.madrid/',
  	"emails_secretaria" varchar DEFAULT 'escuela@artediez.es',
  	"emails_jefatura" varchar DEFAULT 'jefaturadeestudios@artediez.es',
  	"emails_erasmus" varchar DEFAULT 'erasmus@artediez.es',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "ajustes_locales" (
  	"horario_secretaria" varchar DEFAULT 'Lunes a viernes, de 08:15 a 21:15 h',
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "ajustes_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"pages_id" integer,
  	"prog_reg_id" integer,
  	"tramites_id" integer,
  	"avisos_id" integer,
  	"actualidad_id" integer,
  	"proyectos_id" integer,
  	"espacios_id" integer,
  	"cursos_cortos_id" integer
  );
  
  ALTER TABLE "prog_reg_turnos" ADD CONSTRAINT "prog_reg_turnos_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."prog_reg"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "prog_reg_ficha_filas_extra" ADD CONSTRAINT "prog_reg_ficha_filas_extra_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."prog_reg"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "prog_reg_salidas_profesionales" ADD CONSTRAINT "prog_reg_salidas_profesionales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."prog_reg"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "prog_reg" ADD CONSTRAINT "prog_reg_familia_id_familias_id_fk" FOREIGN KEY ("familia_id") REFERENCES "public"."familias"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "prog_reg" ADD CONSTRAINT "prog_reg_imagen_id_media_id_fk" FOREIGN KEY ("imagen_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "prog_reg" ADD CONSTRAINT "prog_reg_hero_display_imagen_inline_id_media_id_fk" FOREIGN KEY ("hero_display_imagen_inline_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "prog_reg" ADD CONSTRAINT "prog_reg_decreto_bocm_id_documentos_id_fk" FOREIGN KEY ("decreto_bocm_id") REFERENCES "public"."documentos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "prog_reg" ADD CONSTRAINT "prog_reg_folleto_id_documentos_id_fk" FOREIGN KEY ("folleto_id") REFERENCES "public"."documentos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "prog_reg" ADD CONSTRAINT "prog_reg_guia_anteproyecto_pfc_id_documentos_id_fk" FOREIGN KEY ("guia_anteproyecto_pfc_id") REFERENCES "public"."documentos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "prog_reg" ADD CONSTRAINT "prog_reg_guia_pfc_id_documentos_id_fk" FOREIGN KEY ("guia_pfc_id") REFERENCES "public"."documentos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "prog_reg_locales" ADD CONSTRAINT "prog_reg_locales_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "prog_reg_locales" ADD CONSTRAINT "prog_reg_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."prog_reg"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_prog_reg_v_version_turnos" ADD CONSTRAINT "_prog_reg_v_version_turnos_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_prog_reg_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_prog_reg_v_version_ficha_filas_extra" ADD CONSTRAINT "_prog_reg_v_version_ficha_filas_extra_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_prog_reg_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_prog_reg_v_version_salidas_profesionales" ADD CONSTRAINT "_prog_reg_v_version_salidas_profesionales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_prog_reg_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_prog_reg_v" ADD CONSTRAINT "_prog_reg_v_parent_id_prog_reg_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."prog_reg"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_prog_reg_v" ADD CONSTRAINT "_prog_reg_v_version_familia_id_familias_id_fk" FOREIGN KEY ("version_familia_id") REFERENCES "public"."familias"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_prog_reg_v" ADD CONSTRAINT "_prog_reg_v_version_imagen_id_media_id_fk" FOREIGN KEY ("version_imagen_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_prog_reg_v" ADD CONSTRAINT "_prog_reg_v_version_hero_display_imagen_inline_id_media_id_fk" FOREIGN KEY ("version_hero_display_imagen_inline_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_prog_reg_v" ADD CONSTRAINT "_prog_reg_v_version_decreto_bocm_id_documentos_id_fk" FOREIGN KEY ("version_decreto_bocm_id") REFERENCES "public"."documentos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_prog_reg_v" ADD CONSTRAINT "_prog_reg_v_version_folleto_id_documentos_id_fk" FOREIGN KEY ("version_folleto_id") REFERENCES "public"."documentos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_prog_reg_v" ADD CONSTRAINT "_prog_reg_v_version_guia_anteproyecto_pfc_id_documentos_id_fk" FOREIGN KEY ("version_guia_anteproyecto_pfc_id") REFERENCES "public"."documentos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_prog_reg_v" ADD CONSTRAINT "_prog_reg_v_version_guia_pfc_id_documentos_id_fk" FOREIGN KEY ("version_guia_pfc_id") REFERENCES "public"."documentos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_prog_reg_v_locales" ADD CONSTRAINT "_prog_reg_v_locales_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_prog_reg_v_locales" ADD CONSTRAINT "_prog_reg_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_prog_reg_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "modulos_resultados_aprendizaje_oficiales" ADD CONSTRAINT "modulos_resultados_aprendizaje_oficiales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."modulos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "modulos" ADD CONSTRAINT "modulos_programa_id_prog_reg_id_fk" FOREIGN KEY ("programa_id") REFERENCES "public"."prog_reg"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "modulos" ADD CONSTRAINT "modulos_departamento_id_departamentos_id_fk" FOREIGN KEY ("departamento_id") REFERENCES "public"."departamentos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "modulos_locales" ADD CONSTRAINT "modulos_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."modulos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "guias_docentes_asignados" ADD CONSTRAINT "guias_docentes_asignados_docente_id_personal_id_fk" FOREIGN KEY ("docente_id") REFERENCES "public"."personal"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "guias_docentes_asignados" ADD CONSTRAINT "guias_docentes_asignados_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."guias"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "guias_unidades_didacticas" ADD CONSTRAINT "guias_unidades_didacticas_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."guias"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "guias_instrumentos_ordinaria" ADD CONSTRAINT "guias_instrumentos_ordinaria_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."guias"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "guias_bibliografia" ADD CONSTRAINT "guias_bibliografia_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."guias"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "guias" ADD CONSTRAINT "guias_modulo_id_modulos_id_fk" FOREIGN KEY ("modulo_id") REFERENCES "public"."modulos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "guias" ADD CONSTRAINT "guias_curso_academico_id_cursos_acad_id_fk" FOREIGN KEY ("curso_academico_id") REFERENCES "public"."cursos_acad"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "guias" ADD CONSTRAINT "guias_programa_id_prog_reg_id_fk" FOREIGN KEY ("programa_id") REFERENCES "public"."prog_reg"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "guias" ADD CONSTRAINT "guias_departamento_id_departamentos_id_fk" FOREIGN KEY ("departamento_id") REFERENCES "public"."departamentos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "guias" ADD CONSTRAINT "guias_pdf_oficial_id_documentos_id_fk" FOREIGN KEY ("pdf_oficial_id") REFERENCES "public"."documentos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "guias_locales" ADD CONSTRAINT "guias_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."guias"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_guias_v_version_docentes_asignados" ADD CONSTRAINT "_guias_v_version_docentes_asignados_docente_id_personal_id_fk" FOREIGN KEY ("docente_id") REFERENCES "public"."personal"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_guias_v_version_docentes_asignados" ADD CONSTRAINT "_guias_v_version_docentes_asignados_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_guias_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_guias_v_version_unidades_didacticas" ADD CONSTRAINT "_guias_v_version_unidades_didacticas_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_guias_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_guias_v_version_instrumentos_ordinaria" ADD CONSTRAINT "_guias_v_version_instrumentos_ordinaria_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_guias_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_guias_v_version_bibliografia" ADD CONSTRAINT "_guias_v_version_bibliografia_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_guias_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_guias_v" ADD CONSTRAINT "_guias_v_parent_id_guias_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."guias"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_guias_v" ADD CONSTRAINT "_guias_v_version_modulo_id_modulos_id_fk" FOREIGN KEY ("version_modulo_id") REFERENCES "public"."modulos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_guias_v" ADD CONSTRAINT "_guias_v_version_curso_academico_id_cursos_acad_id_fk" FOREIGN KEY ("version_curso_academico_id") REFERENCES "public"."cursos_acad"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_guias_v" ADD CONSTRAINT "_guias_v_version_programa_id_prog_reg_id_fk" FOREIGN KEY ("version_programa_id") REFERENCES "public"."prog_reg"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_guias_v" ADD CONSTRAINT "_guias_v_version_departamento_id_departamentos_id_fk" FOREIGN KEY ("version_departamento_id") REFERENCES "public"."departamentos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_guias_v" ADD CONSTRAINT "_guias_v_version_pdf_oficial_id_documentos_id_fk" FOREIGN KEY ("version_pdf_oficial_id") REFERENCES "public"."documentos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_guias_v_locales" ADD CONSTRAINT "_guias_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_guias_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cursos_cortos" ADD CONSTRAINT "cursos_cortos_curso_academico_id_cursos_acad_id_fk" FOREIGN KEY ("curso_academico_id") REFERENCES "public"."cursos_acad"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cursos_cortos" ADD CONSTRAINT "cursos_cortos_imagen_id_media_id_fk" FOREIGN KEY ("imagen_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cursos_cortos" ADD CONSTRAINT "cursos_cortos_folleto_id_documentos_id_fk" FOREIGN KEY ("folleto_id") REFERENCES "public"."documentos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cursos_cortos_locales" ADD CONSTRAINT "cursos_cortos_locales_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cursos_cortos_locales" ADD CONSTRAINT "cursos_cortos_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."cursos_cortos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cursos_cortos_rels" ADD CONSTRAINT "cursos_cortos_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."cursos_cortos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cursos_cortos_rels" ADD CONSTRAINT "cursos_cortos_rels_familias_fk" FOREIGN KEY ("familias_id") REFERENCES "public"."familias"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_cursos_cortos_v" ADD CONSTRAINT "_cursos_cortos_v_parent_id_cursos_cortos_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."cursos_cortos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_cursos_cortos_v" ADD CONSTRAINT "_cursos_cortos_v_version_curso_academico_id_cursos_acad_id_fk" FOREIGN KEY ("version_curso_academico_id") REFERENCES "public"."cursos_acad"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_cursos_cortos_v" ADD CONSTRAINT "_cursos_cortos_v_version_imagen_id_media_id_fk" FOREIGN KEY ("version_imagen_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_cursos_cortos_v" ADD CONSTRAINT "_cursos_cortos_v_version_folleto_id_documentos_id_fk" FOREIGN KEY ("version_folleto_id") REFERENCES "public"."documentos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_cursos_cortos_v_locales" ADD CONSTRAINT "_cursos_cortos_v_locales_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_cursos_cortos_v_locales" ADD CONSTRAINT "_cursos_cortos_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_cursos_cortos_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_cursos_cortos_v_rels" ADD CONSTRAINT "_cursos_cortos_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_cursos_cortos_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_cursos_cortos_v_rels" ADD CONSTRAINT "_cursos_cortos_v_rels_familias_fk" FOREIGN KEY ("familias_id") REFERENCES "public"."familias"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "grp_hor_celdas" ADD CONSTRAINT "grp_hor_celdas_modulo_id_modulos_id_fk" FOREIGN KEY ("modulo_id") REFERENCES "public"."modulos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "grp_hor_celdas" ADD CONSTRAINT "grp_hor_celdas_profesor_id_personal_id_fk" FOREIGN KEY ("profesor_id") REFERENCES "public"."personal"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "grp_hor_celdas" ADD CONSTRAINT "grp_hor_celdas_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."grp_hor"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "grp_hor" ADD CONSTRAINT "grp_hor_curso_academico_id_cursos_acad_id_fk" FOREIGN KEY ("curso_academico_id") REFERENCES "public"."cursos_acad"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "grp_hor" ADD CONSTRAINT "grp_hor_programa_id_prog_reg_id_fk" FOREIGN KEY ("programa_id") REFERENCES "public"."prog_reg"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "grp_hor" ADD CONSTRAINT "grp_hor_tutor_id_personal_id_fk" FOREIGN KEY ("tutor_id") REFERENCES "public"."personal"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "grp_hor" ADD CONSTRAINT "grp_hor_pdf_respaldo_id_documentos_id_fk" FOREIGN KEY ("pdf_respaldo_id") REFERENCES "public"."documentos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_grp_hor_v_version_celdas" ADD CONSTRAINT "_grp_hor_v_version_celdas_modulo_id_modulos_id_fk" FOREIGN KEY ("modulo_id") REFERENCES "public"."modulos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_grp_hor_v_version_celdas" ADD CONSTRAINT "_grp_hor_v_version_celdas_profesor_id_personal_id_fk" FOREIGN KEY ("profesor_id") REFERENCES "public"."personal"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_grp_hor_v_version_celdas" ADD CONSTRAINT "_grp_hor_v_version_celdas_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_grp_hor_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_grp_hor_v" ADD CONSTRAINT "_grp_hor_v_parent_id_grp_hor_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."grp_hor"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_grp_hor_v" ADD CONSTRAINT "_grp_hor_v_version_curso_academico_id_cursos_acad_id_fk" FOREIGN KEY ("version_curso_academico_id") REFERENCES "public"."cursos_acad"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_grp_hor_v" ADD CONSTRAINT "_grp_hor_v_version_programa_id_prog_reg_id_fk" FOREIGN KEY ("version_programa_id") REFERENCES "public"."prog_reg"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_grp_hor_v" ADD CONSTRAINT "_grp_hor_v_version_tutor_id_personal_id_fk" FOREIGN KEY ("version_tutor_id") REFERENCES "public"."personal"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_grp_hor_v" ADD CONSTRAINT "_grp_hor_v_version_pdf_respaldo_id_documentos_id_fk" FOREIGN KEY ("version_pdf_respaldo_id") REFERENCES "public"."documentos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "hitos_cal" ADD CONSTRAINT "hitos_cal_curso_academico_id_cursos_acad_id_fk" FOREIGN KEY ("curso_academico_id") REFERENCES "public"."cursos_acad"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "hitos_cal_locales" ADD CONSTRAINT "hitos_cal_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."hitos_cal"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "hitos_cal_rels" ADD CONSTRAINT "hitos_cal_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."hitos_cal"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "hitos_cal_rels" ADD CONSTRAINT "hitos_cal_rels_programas_reglados_fk" FOREIGN KEY ("prog_reg_id") REFERENCES "public"."prog_reg"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "personal_cargos" ADD CONSTRAINT "personal_cargos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."personal"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "personal_tutorias" ADD CONSTRAINT "personal_tutorias_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."personal"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "personal" ADD CONSTRAINT "personal_foto_id_media_id_fk" FOREIGN KEY ("foto_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "personal_locales" ADD CONSTRAINT "personal_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."personal"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "personal_rels" ADD CONSTRAINT "personal_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."personal"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "personal_rels" ADD CONSTRAINT "personal_rels_departamentos_fk" FOREIGN KEY ("departamentos_id") REFERENCES "public"."departamentos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_personal_v_version_cargos" ADD CONSTRAINT "_personal_v_version_cargos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_personal_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_personal_v_version_tutorias" ADD CONSTRAINT "_personal_v_version_tutorias_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_personal_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_personal_v" ADD CONSTRAINT "_personal_v_parent_id_personal_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."personal"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_personal_v" ADD CONSTRAINT "_personal_v_version_foto_id_media_id_fk" FOREIGN KEY ("version_foto_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_personal_v_locales" ADD CONSTRAINT "_personal_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_personal_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_personal_v_rels" ADD CONSTRAINT "_personal_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_personal_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_personal_v_rels" ADD CONSTRAINT "_personal_v_rels_departamentos_fk" FOREIGN KEY ("departamentos_id") REFERENCES "public"."departamentos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "espacios_equipamiento" ADD CONSTRAINT "espacios_equipamiento_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."espacios"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "espacios" ADD CONSTRAINT "espacios_normativa_uso_id_documentos_id_fk" FOREIGN KEY ("normativa_uso_id") REFERENCES "public"."documentos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "espacios_locales" ADD CONSTRAINT "espacios_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."espacios"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "espacios_rels" ADD CONSTRAINT "espacios_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."espacios"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "espacios_rels" ADD CONSTRAINT "espacios_rels_familias_fk" FOREIGN KEY ("familias_id") REFERENCES "public"."familias"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "espacios_rels" ADD CONSTRAINT "espacios_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_espacios_v_version_equipamiento" ADD CONSTRAINT "_espacios_v_version_equipamiento_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_espacios_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_espacios_v" ADD CONSTRAINT "_espacios_v_parent_id_espacios_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."espacios"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_espacios_v" ADD CONSTRAINT "_espacios_v_version_normativa_uso_id_documentos_id_fk" FOREIGN KEY ("version_normativa_uso_id") REFERENCES "public"."documentos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_espacios_v_locales" ADD CONSTRAINT "_espacios_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_espacios_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_espacios_v_rels" ADD CONSTRAINT "_espacios_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_espacios_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_espacios_v_rels" ADD CONSTRAINT "_espacios_v_rels_familias_fk" FOREIGN KEY ("familias_id") REFERENCES "public"."familias"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_espacios_v_rels" ADD CONSTRAINT "_espacios_v_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "tramites_datos_clave" ADD CONSTRAINT "tramites_datos_clave_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."tramites"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "tramites_casuisticas" ADD CONSTRAINT "tramites_casuisticas_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."tramites"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "tramites_plazos" ADD CONSTRAINT "tramites_plazos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."tramites"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "tramites_costes_conceptos" ADD CONSTRAINT "tramites_costes_conceptos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."tramites"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "doc_pres" ADD CONSTRAINT "doc_pres_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."tramites"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "tramites_locales" ADD CONSTRAINT "tramites_locales_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "tramites_locales" ADD CONSTRAINT "tramites_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."tramites"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "tramites_rels" ADD CONSTRAINT "tramites_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."tramites"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "tramites_rels" ADD CONSTRAINT "tramites_rels_documentos_fk" FOREIGN KEY ("documentos_id") REFERENCES "public"."documentos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "tramites_rels" ADD CONSTRAINT "tramites_rels_tramites_fk" FOREIGN KEY ("tramites_id") REFERENCES "public"."tramites"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_tramites_v_version_datos_clave" ADD CONSTRAINT "_tramites_v_version_datos_clave_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_tramites_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_tramites_v_version_casuisticas" ADD CONSTRAINT "_tramites_v_version_casuisticas_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_tramites_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_tramites_v_version_plazos" ADD CONSTRAINT "_tramites_v_version_plazos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_tramites_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_tramites_v_version_costes_conceptos" ADD CONSTRAINT "_tramites_v_version_costes_conceptos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_tramites_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_doc_pres_v" ADD CONSTRAINT "_doc_pres_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_tramites_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_tramites_v" ADD CONSTRAINT "_tramites_v_parent_id_tramites_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."tramites"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_tramites_v_locales" ADD CONSTRAINT "_tramites_v_locales_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_tramites_v_locales" ADD CONSTRAINT "_tramites_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_tramites_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_tramites_v_rels" ADD CONSTRAINT "_tramites_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_tramites_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_tramites_v_rels" ADD CONSTRAINT "_tramites_v_rels_documentos_fk" FOREIGN KEY ("documentos_id") REFERENCES "public"."documentos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_tramites_v_rels" ADD CONSTRAINT "_tramites_v_rels_tramites_fk" FOREIGN KEY ("tramites_id") REFERENCES "public"."tramites"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "avisos_enlaces_relacionados" ADD CONSTRAINT "avisos_enlaces_relacionados_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."avisos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "avisos" ADD CONSTRAINT "avisos_curso_academico_id_cursos_acad_id_fk" FOREIGN KEY ("curso_academico_id") REFERENCES "public"."cursos_acad"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "avisos" ADD CONSTRAINT "avisos_tramite_relacionado_id_tramites_id_fk" FOREIGN KEY ("tramite_relacionado_id") REFERENCES "public"."tramites"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "avisos_locales" ADD CONSTRAINT "avisos_locales_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "avisos_locales" ADD CONSTRAINT "avisos_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."avisos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "avisos_rels" ADD CONSTRAINT "avisos_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."avisos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "avisos_rels" ADD CONSTRAINT "avisos_rels_familias_fk" FOREIGN KEY ("familias_id") REFERENCES "public"."familias"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "avisos_rels" ADD CONSTRAINT "avisos_rels_programas_reglados_fk" FOREIGN KEY ("prog_reg_id") REFERENCES "public"."prog_reg"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "avisos_rels" ADD CONSTRAINT "avisos_rels_documentos_fk" FOREIGN KEY ("documentos_id") REFERENCES "public"."documentos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_avisos_v_version_enlaces_relacionados" ADD CONSTRAINT "_avisos_v_version_enlaces_relacionados_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_avisos_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_avisos_v" ADD CONSTRAINT "_avisos_v_parent_id_avisos_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."avisos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_avisos_v" ADD CONSTRAINT "_avisos_v_version_curso_academico_id_cursos_acad_id_fk" FOREIGN KEY ("version_curso_academico_id") REFERENCES "public"."cursos_acad"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_avisos_v" ADD CONSTRAINT "_avisos_v_version_tramite_relacionado_id_tramites_id_fk" FOREIGN KEY ("version_tramite_relacionado_id") REFERENCES "public"."tramites"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_avisos_v_locales" ADD CONSTRAINT "_avisos_v_locales_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_avisos_v_locales" ADD CONSTRAINT "_avisos_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_avisos_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_avisos_v_rels" ADD CONSTRAINT "_avisos_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_avisos_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_avisos_v_rels" ADD CONSTRAINT "_avisos_v_rels_familias_fk" FOREIGN KEY ("familias_id") REFERENCES "public"."familias"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_avisos_v_rels" ADD CONSTRAINT "_avisos_v_rels_programas_reglados_fk" FOREIGN KEY ("prog_reg_id") REFERENCES "public"."prog_reg"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_avisos_v_rels" ADD CONSTRAINT "_avisos_v_rels_documentos_fk" FOREIGN KEY ("documentos_id") REFERENCES "public"."documentos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "act_premiados" ADD CONSTRAINT "act_premiados_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."actualidad"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "actualidad" ADD CONSTRAINT "actualidad_imagen_id_media_id_fk" FOREIGN KEY ("imagen_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "actualidad" ADD CONSTRAINT "actualidad_datos_actividad_espacio_escuela_id_espacios_id_fk" FOREIGN KEY ("datos_actividad_espacio_escuela_id") REFERENCES "public"."espacios"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "actualidad" ADD CONSTRAINT "actualidad_partner_relacionado_id_partners_id_fk" FOREIGN KEY ("partner_relacionado_id") REFERENCES "public"."partners"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "actualidad" ADD CONSTRAINT "actualidad_curso_academico_id_cursos_acad_id_fk" FOREIGN KEY ("curso_academico_id") REFERENCES "public"."cursos_acad"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "actualidad" ADD CONSTRAINT "actualidad_datos_premio_convocatoria_proyecto_vincu_3355e54c_fk" FOREIGN KEY ("datos_premio_convocatoria_proyecto_vinculado_id") REFERENCES "public"."proyectos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "actualidad_locales" ADD CONSTRAINT "actualidad_locales_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "actualidad_locales" ADD CONSTRAINT "actualidad_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."actualidad"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "actualidad_rels" ADD CONSTRAINT "actualidad_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."actualidad"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "actualidad_rels" ADD CONSTRAINT "actualidad_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "actualidad_rels" ADD CONSTRAINT "actualidad_rels_documentos_fk" FOREIGN KEY ("documentos_id") REFERENCES "public"."documentos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "actualidad_rels" ADD CONSTRAINT "actualidad_rels_familias_fk" FOREIGN KEY ("familias_id") REFERENCES "public"."familias"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "actualidad_rels" ADD CONSTRAINT "actualidad_rels_programas_reglados_fk" FOREIGN KEY ("prog_reg_id") REFERENCES "public"."prog_reg"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "actualidad_rels" ADD CONSTRAINT "actualidad_rels_etiquetas_fk" FOREIGN KEY ("etiquetas_id") REFERENCES "public"."etiquetas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_act_premiados_v" ADD CONSTRAINT "_act_premiados_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_actualidad_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_actualidad_v" ADD CONSTRAINT "_actualidad_v_parent_id_actualidad_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."actualidad"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_actualidad_v" ADD CONSTRAINT "_actualidad_v_version_imagen_id_media_id_fk" FOREIGN KEY ("version_imagen_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_actualidad_v" ADD CONSTRAINT "_actualidad_v_version_partner_relacionado_id_partners_id_fk" FOREIGN KEY ("version_partner_relacionado_id") REFERENCES "public"."partners"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_actualidad_v" ADD CONSTRAINT "_actualidad_v_version_curso_academico_id_cursos_acad_id_fk" FOREIGN KEY ("version_curso_academico_id") REFERENCES "public"."cursos_acad"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_actualidad_v" ADD CONSTRAINT "_actualidad_v_version_datos_actividad_espacio_escue_e9730b2c_fk" FOREIGN KEY ("version_datos_actividad_espacio_escuela_id") REFERENCES "public"."espacios"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_actualidad_v" ADD CONSTRAINT "_actualidad_v_version_datos_premio_convocatoria_pro_003cb3a9_fk" FOREIGN KEY ("version_datos_premio_convocatoria_proyecto_vinculado_id") REFERENCES "public"."proyectos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_actualidad_v_locales" ADD CONSTRAINT "_actualidad_v_locales_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_actualidad_v_locales" ADD CONSTRAINT "_actualidad_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_actualidad_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_actualidad_v_rels" ADD CONSTRAINT "_actualidad_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_actualidad_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_actualidad_v_rels" ADD CONSTRAINT "_actualidad_v_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_actualidad_v_rels" ADD CONSTRAINT "_actualidad_v_rels_documentos_fk" FOREIGN KEY ("documentos_id") REFERENCES "public"."documentos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_actualidad_v_rels" ADD CONSTRAINT "_actualidad_v_rels_familias_fk" FOREIGN KEY ("familias_id") REFERENCES "public"."familias"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_actualidad_v_rels" ADD CONSTRAINT "_actualidad_v_rels_programas_reglados_fk" FOREIGN KEY ("prog_reg_id") REFERENCES "public"."prog_reg"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_actualidad_v_rels" ADD CONSTRAINT "_actualidad_v_rels_etiquetas_fk" FOREIGN KEY ("etiquetas_id") REFERENCES "public"."etiquetas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "proyectos_autores" ADD CONSTRAINT "proyectos_autores_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."proyectos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "proyectos" ADD CONSTRAINT "proyectos_programa_id_prog_reg_id_fk" FOREIGN KEY ("programa_id") REFERENCES "public"."prog_reg"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "proyectos" ADD CONSTRAINT "proyectos_curso_academico_id_cursos_acad_id_fk" FOREIGN KEY ("curso_academico_id") REFERENCES "public"."cursos_acad"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "proyectos" ADD CONSTRAINT "proyectos_modulo_id_modulos_id_fk" FOREIGN KEY ("modulo_id") REFERENCES "public"."modulos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "proyectos" ADD CONSTRAINT "proyectos_familia_id_familias_id_fk" FOREIGN KEY ("familia_id") REFERENCES "public"."familias"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "proyectos" ADD CONSTRAINT "proyectos_imagen_principal_id_media_id_fk" FOREIGN KEY ("imagen_principal_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "proyectos" ADD CONSTRAINT "proyectos_memoria_id_documentos_id_fk" FOREIGN KEY ("memoria_id") REFERENCES "public"."documentos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "proyectos_locales" ADD CONSTRAINT "proyectos_locales_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "proyectos_locales" ADD CONSTRAINT "proyectos_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."proyectos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "proyectos_rels" ADD CONSTRAINT "proyectos_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."proyectos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "proyectos_rels" ADD CONSTRAINT "proyectos_rels_personal_fk" FOREIGN KEY ("personal_id") REFERENCES "public"."personal"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "proyectos_rels" ADD CONSTRAINT "proyectos_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "proyectos_rels" ADD CONSTRAINT "proyectos_rels_etiquetas_fk" FOREIGN KEY ("etiquetas_id") REFERENCES "public"."etiquetas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_proyectos_v_version_autores" ADD CONSTRAINT "_proyectos_v_version_autores_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_proyectos_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_proyectos_v" ADD CONSTRAINT "_proyectos_v_parent_id_proyectos_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."proyectos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_proyectos_v" ADD CONSTRAINT "_proyectos_v_version_programa_id_prog_reg_id_fk" FOREIGN KEY ("version_programa_id") REFERENCES "public"."prog_reg"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_proyectos_v" ADD CONSTRAINT "_proyectos_v_version_curso_academico_id_cursos_acad_id_fk" FOREIGN KEY ("version_curso_academico_id") REFERENCES "public"."cursos_acad"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_proyectos_v" ADD CONSTRAINT "_proyectos_v_version_modulo_id_modulos_id_fk" FOREIGN KEY ("version_modulo_id") REFERENCES "public"."modulos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_proyectos_v" ADD CONSTRAINT "_proyectos_v_version_familia_id_familias_id_fk" FOREIGN KEY ("version_familia_id") REFERENCES "public"."familias"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_proyectos_v" ADD CONSTRAINT "_proyectos_v_version_imagen_principal_id_media_id_fk" FOREIGN KEY ("version_imagen_principal_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_proyectos_v" ADD CONSTRAINT "_proyectos_v_version_memoria_id_documentos_id_fk" FOREIGN KEY ("version_memoria_id") REFERENCES "public"."documentos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_proyectos_v_locales" ADD CONSTRAINT "_proyectos_v_locales_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_proyectos_v_locales" ADD CONSTRAINT "_proyectos_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_proyectos_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_proyectos_v_rels" ADD CONSTRAINT "_proyectos_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_proyectos_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_proyectos_v_rels" ADD CONSTRAINT "_proyectos_v_rels_personal_fk" FOREIGN KEY ("personal_id") REFERENCES "public"."personal"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_proyectos_v_rels" ADD CONSTRAINT "_proyectos_v_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_proyectos_v_rels" ADD CONSTRAINT "_proyectos_v_rels_etiquetas_fk" FOREIGN KEY ("etiquetas_id") REFERENCES "public"."etiquetas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "partners" ADD CONSTRAINT "partners_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "partners" ADD CONSTRAINT "partners_fact_sheet_id_documentos_id_fk" FOREIGN KEY ("fact_sheet_id") REFERENCES "public"."documentos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "partners_locales" ADD CONSTRAINT "partners_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."partners"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "partners_rels" ADD CONSTRAINT "partners_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."partners"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "partners_rels" ADD CONSTRAINT "partners_rels_familias_fk" FOREIGN KEY ("familias_id") REFERENCES "public"."familias"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "partners_rels" ADD CONSTRAINT "partners_rels_programas_reglados_fk" FOREIGN KEY ("prog_reg_id") REFERENCES "public"."prog_reg"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "candidaturas" ADD CONSTRAINT "candidaturas_programa_id_prog_reg_id_fk" FOREIGN KEY ("programa_id") REFERENCES "public"."prog_reg"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "ofertas_bolsa_rels" ADD CONSTRAINT "ofertas_bolsa_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."ofertas_bolsa"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "ofertas_bolsa_rels" ADD CONSTRAINT "ofertas_bolsa_rels_programas_reglados_fk" FOREIGN KEY ("prog_reg_id") REFERENCES "public"."prog_reg"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_hero" ADD CONSTRAINT "pages_blocks_hero_imagen_id_media_id_fk" FOREIGN KEY ("imagen_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_hero" ADD CONSTRAINT "pages_blocks_hero_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_texto_rico" ADD CONSTRAINT "pages_blocks_texto_rico_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "blk_ficha_filas" ADD CONSTRAINT "blk_ficha_filas_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."blk_ficha"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "blk_ficha" ADD CONSTRAINT "blk_ficha_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_lista_documentos" ADD CONSTRAINT "pages_blocks_lista_documentos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "blk_act" ADD CONSTRAINT "blk_act_familia_id_familias_id_fk" FOREIGN KEY ("familia_id") REFERENCES "public"."familias"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "blk_act" ADD CONSTRAINT "blk_act_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_lista_programas" ADD CONSTRAINT "pages_blocks_lista_programas_familia_id_familias_id_fk" FOREIGN KEY ("familia_id") REFERENCES "public"."familias"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_lista_programas" ADD CONSTRAINT "pages_blocks_lista_programas_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "blk_tram" ADD CONSTRAINT "blk_tram_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_galeria" ADD CONSTRAINT "pages_blocks_galeria_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_acordeon_items" ADD CONSTRAINT "pages_blocks_acordeon_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_acordeon"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_acordeon" ADD CONSTRAINT "pages_blocks_acordeon_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_enlaces_items" ADD CONSTRAINT "pages_blocks_enlaces_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_enlaces"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_enlaces" ADD CONSTRAINT "pages_blocks_enlaces_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_lista_partners" ADD CONSTRAINT "pages_blocks_lista_partners_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cierre_links" ADD CONSTRAINT "cierre_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_breadcrumbs" ADD CONSTRAINT "pages_breadcrumbs_doc_id_pages_id_fk" FOREIGN KEY ("doc_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_breadcrumbs" ADD CONSTRAINT "pages_breadcrumbs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages" ADD CONSTRAINT "pages_parent_id_pages_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_locales" ADD CONSTRAINT "pages_locales_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_locales" ADD CONSTRAINT "pages_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_documentos_fk" FOREIGN KEY ("documentos_id") REFERENCES "public"."documentos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_programas_reglados_fk" FOREIGN KEY ("prog_reg_id") REFERENCES "public"."prog_reg"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_tramites_fk" FOREIGN KEY ("tramites_id") REFERENCES "public"."tramites"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_avisos_fk" FOREIGN KEY ("avisos_id") REFERENCES "public"."avisos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_actualidad_fk" FOREIGN KEY ("actualidad_id") REFERENCES "public"."actualidad"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_proyectos_fk" FOREIGN KEY ("proyectos_id") REFERENCES "public"."proyectos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_espacios_fk" FOREIGN KEY ("espacios_id") REFERENCES "public"."espacios"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_cursos_cortos_fk" FOREIGN KEY ("cursos_cortos_id") REFERENCES "public"."cursos_cortos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_hero" ADD CONSTRAINT "_pages_v_blocks_hero_imagen_id_media_id_fk" FOREIGN KEY ("imagen_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_hero" ADD CONSTRAINT "_pages_v_blocks_hero_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_texto_rico" ADD CONSTRAINT "_pages_v_blocks_texto_rico_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_blk_ficha_v_filas" ADD CONSTRAINT "_blk_ficha_v_filas_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_blk_ficha_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_blk_ficha_v" ADD CONSTRAINT "_blk_ficha_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_lista_documentos" ADD CONSTRAINT "_pages_v_blocks_lista_documentos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_blk_act_v" ADD CONSTRAINT "_blk_act_v_familia_id_familias_id_fk" FOREIGN KEY ("familia_id") REFERENCES "public"."familias"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_blk_act_v" ADD CONSTRAINT "_blk_act_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_lista_programas" ADD CONSTRAINT "_pages_v_blocks_lista_programas_familia_id_familias_id_fk" FOREIGN KEY ("familia_id") REFERENCES "public"."familias"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_lista_programas" ADD CONSTRAINT "_pages_v_blocks_lista_programas_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_blk_tram_v" ADD CONSTRAINT "_blk_tram_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_galeria" ADD CONSTRAINT "_pages_v_blocks_galeria_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_acordeon_items" ADD CONSTRAINT "_pages_v_blocks_acordeon_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_acordeon"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_acordeon" ADD CONSTRAINT "_pages_v_blocks_acordeon_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_enlaces_items" ADD CONSTRAINT "_pages_v_blocks_enlaces_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_enlaces"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_enlaces" ADD CONSTRAINT "_pages_v_blocks_enlaces_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_lista_partners" ADD CONSTRAINT "_pages_v_blocks_lista_partners_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_cierre_links_v" ADD CONSTRAINT "_cierre_links_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_version_breadcrumbs" ADD CONSTRAINT "_pages_v_version_breadcrumbs_doc_id_pages_id_fk" FOREIGN KEY ("doc_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_version_breadcrumbs" ADD CONSTRAINT "_pages_v_version_breadcrumbs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v" ADD CONSTRAINT "_pages_v_parent_id_pages_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v" ADD CONSTRAINT "_pages_v_version_parent_id_pages_id_fk" FOREIGN KEY ("version_parent_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_locales" ADD CONSTRAINT "_pages_v_locales_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_locales" ADD CONSTRAINT "_pages_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_documentos_fk" FOREIGN KEY ("documentos_id") REFERENCES "public"."documentos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_programas_reglados_fk" FOREIGN KEY ("prog_reg_id") REFERENCES "public"."prog_reg"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_tramites_fk" FOREIGN KEY ("tramites_id") REFERENCES "public"."tramites"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_avisos_fk" FOREIGN KEY ("avisos_id") REFERENCES "public"."avisos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_actualidad_fk" FOREIGN KEY ("actualidad_id") REFERENCES "public"."actualidad"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_proyectos_fk" FOREIGN KEY ("proyectos_id") REFERENCES "public"."proyectos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_espacios_fk" FOREIGN KEY ("espacios_id") REFERENCES "public"."espacios"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_cursos_cortos_fk" FOREIGN KEY ("cursos_cortos_id") REFERENCES "public"."cursos_cortos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cap_hist" ADD CONSTRAINT "cap_hist_imagen_destacada_id_media_id_fk" FOREIGN KEY ("imagen_destacada_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cap_hist_locales" ADD CONSTRAINT "cap_hist_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."cap_hist"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_cap_hist_v" ADD CONSTRAINT "_cap_hist_v_parent_id_cap_hist_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."cap_hist"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_cap_hist_v" ADD CONSTRAINT "_cap_hist_v_version_imagen_destacada_id_media_id_fk" FOREIGN KEY ("version_imagen_destacada_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_cap_hist_v_locales" ADD CONSTRAINT "_cap_hist_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_cap_hist_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "publicaciones" ADD CONSTRAINT "publicaciones_portada_id_media_id_fk" FOREIGN KEY ("portada_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "publicaciones" ADD CONSTRAINT "publicaciones_documento_pdf_id_documentos_id_fk" FOREIGN KEY ("documento_pdf_id") REFERENCES "public"."documentos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "publicaciones_locales" ADD CONSTRAINT "publicaciones_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."publicaciones"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_publicaciones_v" ADD CONSTRAINT "_publicaciones_v_parent_id_publicaciones_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."publicaciones"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_publicaciones_v" ADD CONSTRAINT "_publicaciones_v_version_portada_id_media_id_fk" FOREIGN KEY ("version_portada_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_publicaciones_v" ADD CONSTRAINT "_publicaciones_v_version_documento_pdf_id_documentos_id_fk" FOREIGN KEY ("version_documento_pdf_id") REFERENCES "public"."documentos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_publicaciones_v_locales" ADD CONSTRAINT "_publicaciones_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_publicaciones_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "documentos" ADD CONSTRAINT "documentos_curso_academico_id_cursos_acad_id_fk" FOREIGN KEY ("curso_academico_id") REFERENCES "public"."cursos_acad"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "documentos_locales" ADD CONSTRAINT "documentos_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."documentos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "documentos_rels" ADD CONSTRAINT "documentos_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."documentos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "documentos_rels" ADD CONSTRAINT "documentos_rels_familias_fk" FOREIGN KEY ("familias_id") REFERENCES "public"."familias"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "documentos_rels" ADD CONSTRAINT "documentos_rels_programas_reglados_fk" FOREIGN KEY ("prog_reg_id") REFERENCES "public"."prog_reg"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "media_locales" ADD CONSTRAINT "media_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "familias" ADD CONSTRAINT "familias_imagen_portada_id_media_id_fk" FOREIGN KEY ("imagen_portada_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "familias" ADD CONSTRAINT "familias_folleto_id_documentos_id_fk" FOREIGN KEY ("folleto_id") REFERENCES "public"."documentos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "familias_locales" ADD CONSTRAINT "familias_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."familias"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "familias_rels" ADD CONSTRAINT "familias_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."familias"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "familias_rels" ADD CONSTRAINT "familias_rels_documentos_fk" FOREIGN KEY ("documentos_id") REFERENCES "public"."documentos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "departamentos" ADD CONSTRAINT "departamentos_familia_vinculada_id_familias_id_fk" FOREIGN KEY ("familia_vinculada_id") REFERENCES "public"."familias"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "departamentos" ADD CONSTRAINT "departamentos_jefatura_departamento_id_personal_id_fk" FOREIGN KEY ("jefatura_departamento_id") REFERENCES "public"."personal"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "departamentos_locales" ADD CONSTRAINT "departamentos_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."departamentos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "etiquetas_locales" ADD CONSTRAINT "etiquetas_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."etiquetas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "users_roles" ADD CONSTRAINT "users_roles_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "users_sessions" ADD CONSTRAINT "users_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "users" ADD CONSTRAINT "users_perfil_personal_id_personal_id_fk" FOREIGN KEY ("perfil_personal_id") REFERENCES "public"."personal"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "users_rels" ADD CONSTRAINT "users_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "users_rels" ADD CONSTRAINT "users_rels_departamentos_fk" FOREIGN KEY ("departamentos_id") REFERENCES "public"."departamentos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "users_rels" ADD CONSTRAINT "users_rels_familias_fk" FOREIGN KEY ("familias_id") REFERENCES "public"."familias"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "redirects_rels" ADD CONSTRAINT "redirects_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."redirects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "redirects_rels" ADD CONSTRAINT "redirects_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "redirects_rels" ADD CONSTRAINT "redirects_rels_programas_reglados_fk" FOREIGN KEY ("prog_reg_id") REFERENCES "public"."prog_reg"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "redirects_rels" ADD CONSTRAINT "redirects_rels_cursos_cortos_fk" FOREIGN KEY ("cursos_cortos_id") REFERENCES "public"."cursos_cortos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "redirects_rels" ADD CONSTRAINT "redirects_rels_tramites_fk" FOREIGN KEY ("tramites_id") REFERENCES "public"."tramites"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "redirects_rels" ADD CONSTRAINT "redirects_rels_avisos_fk" FOREIGN KEY ("avisos_id") REFERENCES "public"."avisos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "redirects_rels" ADD CONSTRAINT "redirects_rels_actualidad_fk" FOREIGN KEY ("actualidad_id") REFERENCES "public"."actualidad"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "redirects_rels" ADD CONSTRAINT "redirects_rels_publicaciones_fk" FOREIGN KEY ("publicaciones_id") REFERENCES "public"."publicaciones"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "redirects_rels" ADD CONSTRAINT "redirects_rels_proyectos_fk" FOREIGN KEY ("proyectos_id") REFERENCES "public"."proyectos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "redirects_rels" ADD CONSTRAINT "redirects_rels_espacios_fk" FOREIGN KEY ("espacios_id") REFERENCES "public"."espacios"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "forms_blocks_checkbox" ADD CONSTRAINT "forms_blocks_checkbox_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."forms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "forms_blocks_checkbox_locales" ADD CONSTRAINT "forms_blocks_checkbox_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."forms_blocks_checkbox"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "forms_blocks_email" ADD CONSTRAINT "forms_blocks_email_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."forms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "forms_blocks_email_locales" ADD CONSTRAINT "forms_blocks_email_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."forms_blocks_email"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "forms_blocks_message" ADD CONSTRAINT "forms_blocks_message_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."forms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "forms_blocks_message_locales" ADD CONSTRAINT "forms_blocks_message_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."forms_blocks_message"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "forms_blocks_number" ADD CONSTRAINT "forms_blocks_number_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."forms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "forms_blocks_number_locales" ADD CONSTRAINT "forms_blocks_number_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."forms_blocks_number"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "forms_blocks_select_options" ADD CONSTRAINT "forms_blocks_select_options_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."forms_blocks_select"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "forms_blocks_select_options_locales" ADD CONSTRAINT "forms_blocks_select_options_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."forms_blocks_select_options"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "forms_blocks_select" ADD CONSTRAINT "forms_blocks_select_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."forms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "forms_blocks_select_locales" ADD CONSTRAINT "forms_blocks_select_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."forms_blocks_select"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "forms_blocks_text" ADD CONSTRAINT "forms_blocks_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."forms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "forms_blocks_text_locales" ADD CONSTRAINT "forms_blocks_text_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."forms_blocks_text"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "forms_blocks_textarea" ADD CONSTRAINT "forms_blocks_textarea_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."forms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "forms_blocks_textarea_locales" ADD CONSTRAINT "forms_blocks_textarea_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."forms_blocks_textarea"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "forms_emails" ADD CONSTRAINT "forms_emails_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."forms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "forms_emails_locales" ADD CONSTRAINT "forms_emails_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."forms_emails"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "forms_locales" ADD CONSTRAINT "forms_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."forms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "forms_rels" ADD CONSTRAINT "forms_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."forms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "forms_rels" ADD CONSTRAINT "forms_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "form_submissions_submission_data" ADD CONSTRAINT "form_submissions_submission_data_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."form_submissions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "form_submissions" ADD CONSTRAINT "form_submissions_form_id_forms_id_fk" FOREIGN KEY ("form_id") REFERENCES "public"."forms"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload_jobs_log" ADD CONSTRAINT "payload_jobs_log_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."payload_jobs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_programas_reglados_fk" FOREIGN KEY ("prog_reg_id") REFERENCES "public"."prog_reg"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_modulos_fk" FOREIGN KEY ("modulos_id") REFERENCES "public"."modulos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_guias_docentes_fk" FOREIGN KEY ("guias_id") REFERENCES "public"."guias"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_cursos_cortos_fk" FOREIGN KEY ("cursos_cortos_id") REFERENCES "public"."cursos_cortos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_grupos_horarios_fk" FOREIGN KEY ("grp_hor_id") REFERENCES "public"."grp_hor"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_hitos_calendario_fk" FOREIGN KEY ("hitos_cal_id") REFERENCES "public"."hitos_cal"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_personal_fk" FOREIGN KEY ("personal_id") REFERENCES "public"."personal"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_espacios_fk" FOREIGN KEY ("espacios_id") REFERENCES "public"."espacios"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_tramites_fk" FOREIGN KEY ("tramites_id") REFERENCES "public"."tramites"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_avisos_fk" FOREIGN KEY ("avisos_id") REFERENCES "public"."avisos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_actualidad_fk" FOREIGN KEY ("actualidad_id") REFERENCES "public"."actualidad"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_proyectos_fk" FOREIGN KEY ("proyectos_id") REFERENCES "public"."proyectos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_partners_fk" FOREIGN KEY ("partners_id") REFERENCES "public"."partners"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_candidaturas_fk" FOREIGN KEY ("candidaturas_id") REFERENCES "public"."candidaturas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_ofertas_bolsa_fk" FOREIGN KEY ("ofertas_bolsa_id") REFERENCES "public"."ofertas_bolsa"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_capitulos_historia_fk" FOREIGN KEY ("cap_hist_id") REFERENCES "public"."cap_hist"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_publicaciones_fk" FOREIGN KEY ("publicaciones_id") REFERENCES "public"."publicaciones"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_documentos_fk" FOREIGN KEY ("documentos_id") REFERENCES "public"."documentos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_familias_fk" FOREIGN KEY ("familias_id") REFERENCES "public"."familias"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_departamentos_fk" FOREIGN KEY ("departamentos_id") REFERENCES "public"."departamentos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_cursos_academicos_fk" FOREIGN KEY ("cursos_acad_id") REFERENCES "public"."cursos_acad"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_etiquetas_fk" FOREIGN KEY ("etiquetas_id") REFERENCES "public"."etiquetas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_suscriptores_fk" FOREIGN KEY ("suscriptores_id") REFERENCES "public"."suscriptores"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_redirects_fk" FOREIGN KEY ("redirects_id") REFERENCES "public"."redirects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_forms_fk" FOREIGN KEY ("forms_id") REFERENCES "public"."forms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_form_submissions_fk" FOREIGN KEY ("form_submissions_id") REFERENCES "public"."form_submissions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "portada_datos_clave" ADD CONSTRAINT "portada_datos_clave_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."portada"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "portada" ADD CONSTRAINT "portada_hero_imagen_inline_id_media_id_fk" FOREIGN KEY ("hero_imagen_inline_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "portada" ADD CONSTRAINT "portada_video_poster_id_media_id_fk" FOREIGN KEY ("video_poster_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "portada_locales" ADD CONSTRAINT "portada_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."portada"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "portada_rels" ADD CONSTRAINT "portada_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."portada"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "portada_rels" ADD CONSTRAINT "portada_rels_avisos_fk" FOREIGN KEY ("avisos_id") REFERENCES "public"."avisos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "portada_rels" ADD CONSTRAINT "portada_rels_actualidad_fk" FOREIGN KEY ("actualidad_id") REFERENCES "public"."actualidad"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "escuela_fotos_apertura" ADD CONSTRAINT "escuela_fotos_apertura_imagen_id_media_id_fk" FOREIGN KEY ("imagen_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "escuela_fotos_apertura" ADD CONSTRAINT "escuela_fotos_apertura_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."escuela"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "escuela_fotos_apertura_locales" ADD CONSTRAINT "escuela_fotos_apertura_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."escuela_fotos_apertura"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "escuela_datos_institucionales" ADD CONSTRAINT "escuela_datos_institucionales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."escuela"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "escuela_locales" ADD CONSTRAINT "escuela_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."escuela"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "escuela_rels" ADD CONSTRAINT "escuela_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."escuela"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "escuela_rels" ADD CONSTRAINT "escuela_rels_documentos_fk" FOREIGN KEY ("documentos_id") REFERENCES "public"."documentos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "header_nav_children" ADD CONSTRAINT "header_nav_children_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."header_nav"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "header_nav" ADD CONSTRAINT "header_nav_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."header"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "header_nav_locales" ADD CONSTRAINT "header_nav_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."header_nav"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "header_rels" ADD CONSTRAINT "header_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."header"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "header_rels" ADD CONSTRAINT "header_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "header_rels" ADD CONSTRAINT "header_rels_programas_reglados_fk" FOREIGN KEY ("prog_reg_id") REFERENCES "public"."prog_reg"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "header_rels" ADD CONSTRAINT "header_rels_tramites_fk" FOREIGN KEY ("tramites_id") REFERENCES "public"."tramites"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "header_rels" ADD CONSTRAINT "header_rels_avisos_fk" FOREIGN KEY ("avisos_id") REFERENCES "public"."avisos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "header_rels" ADD CONSTRAINT "header_rels_actualidad_fk" FOREIGN KEY ("actualidad_id") REFERENCES "public"."actualidad"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "header_rels" ADD CONSTRAINT "header_rels_proyectos_fk" FOREIGN KEY ("proyectos_id") REFERENCES "public"."proyectos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "header_rels" ADD CONSTRAINT "header_rels_espacios_fk" FOREIGN KEY ("espacios_id") REFERENCES "public"."espacios"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "header_rels" ADD CONSTRAINT "header_rels_cursos_cortos_fk" FOREIGN KEY ("cursos_cortos_id") REFERENCES "public"."cursos_cortos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "footer_telefonos" ADD CONSTRAINT "footer_telefonos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."footer"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "footer_redes" ADD CONSTRAINT "footer_redes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."footer"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "footer_columnas_enlaces" ADD CONSTRAINT "footer_columnas_enlaces_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."footer_columnas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "footer_columnas" ADD CONSTRAINT "footer_columnas_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."footer"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "footer_columnas_locales" ADD CONSTRAINT "footer_columnas_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."footer_columnas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "footer_enlaces_pie_legal" ADD CONSTRAINT "footer_enlaces_pie_legal_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."footer"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "footer_locales" ADD CONSTRAINT "footer_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."footer"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "footer_rels" ADD CONSTRAINT "footer_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."footer"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "footer_rels" ADD CONSTRAINT "footer_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "footer_rels" ADD CONSTRAINT "footer_rels_programas_reglados_fk" FOREIGN KEY ("prog_reg_id") REFERENCES "public"."prog_reg"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "footer_rels" ADD CONSTRAINT "footer_rels_tramites_fk" FOREIGN KEY ("tramites_id") REFERENCES "public"."tramites"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "footer_rels" ADD CONSTRAINT "footer_rels_avisos_fk" FOREIGN KEY ("avisos_id") REFERENCES "public"."avisos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "footer_rels" ADD CONSTRAINT "footer_rels_actualidad_fk" FOREIGN KEY ("actualidad_id") REFERENCES "public"."actualidad"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "footer_rels" ADD CONSTRAINT "footer_rels_proyectos_fk" FOREIGN KEY ("proyectos_id") REFERENCES "public"."proyectos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "footer_rels" ADD CONSTRAINT "footer_rels_espacios_fk" FOREIGN KEY ("espacios_id") REFERENCES "public"."espacios"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "footer_rels" ADD CONSTRAINT "footer_rels_cursos_cortos_fk" FOREIGN KEY ("cursos_cortos_id") REFERENCES "public"."cursos_cortos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "est_hor_tramos_manana" ADD CONSTRAINT "est_hor_tramos_manana_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."est_hor"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "est_hor_tramos_tarde" ADD CONSTRAINT "est_hor_tramos_tarde_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."est_hor"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "ajustes_bloque_cierre_defecto" ADD CONSTRAINT "ajustes_bloque_cierre_defecto_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."ajustes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "ajustes" ADD CONSTRAINT "ajustes_curso_vigente_id_cursos_acad_id_fk" FOREIGN KEY ("curso_vigente_id") REFERENCES "public"."cursos_acad"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "ajustes_locales" ADD CONSTRAINT "ajustes_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."ajustes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "ajustes_rels" ADD CONSTRAINT "ajustes_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."ajustes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "ajustes_rels" ADD CONSTRAINT "ajustes_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "ajustes_rels" ADD CONSTRAINT "ajustes_rels_programas_reglados_fk" FOREIGN KEY ("prog_reg_id") REFERENCES "public"."prog_reg"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "ajustes_rels" ADD CONSTRAINT "ajustes_rels_tramites_fk" FOREIGN KEY ("tramites_id") REFERENCES "public"."tramites"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "ajustes_rels" ADD CONSTRAINT "ajustes_rels_avisos_fk" FOREIGN KEY ("avisos_id") REFERENCES "public"."avisos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "ajustes_rels" ADD CONSTRAINT "ajustes_rels_actualidad_fk" FOREIGN KEY ("actualidad_id") REFERENCES "public"."actualidad"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "ajustes_rels" ADD CONSTRAINT "ajustes_rels_proyectos_fk" FOREIGN KEY ("proyectos_id") REFERENCES "public"."proyectos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "ajustes_rels" ADD CONSTRAINT "ajustes_rels_espacios_fk" FOREIGN KEY ("espacios_id") REFERENCES "public"."espacios"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "ajustes_rels" ADD CONSTRAINT "ajustes_rels_cursos_cortos_fk" FOREIGN KEY ("cursos_cortos_id") REFERENCES "public"."cursos_cortos"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "prog_reg_turnos_order_idx" ON "prog_reg_turnos" USING btree ("order");
  CREATE INDEX "prog_reg_turnos_parent_idx" ON "prog_reg_turnos" USING btree ("parent_id");
  CREATE INDEX "prog_reg_ficha_filas_extra_order_idx" ON "prog_reg_ficha_filas_extra" USING btree ("_order");
  CREATE INDEX "prog_reg_ficha_filas_extra_parent_id_idx" ON "prog_reg_ficha_filas_extra" USING btree ("_parent_id");
  CREATE INDEX "prog_reg_ficha_filas_extra_locale_idx" ON "prog_reg_ficha_filas_extra" USING btree ("_locale");
  CREATE INDEX "prog_reg_salidas_profesionales_order_idx" ON "prog_reg_salidas_profesionales" USING btree ("_order");
  CREATE INDEX "prog_reg_salidas_profesionales_parent_id_idx" ON "prog_reg_salidas_profesionales" USING btree ("_parent_id");
  CREATE INDEX "prog_reg_salidas_profesionales_locale_idx" ON "prog_reg_salidas_profesionales" USING btree ("_locale");
  CREATE UNIQUE INDEX "prog_reg_slug_idx" ON "prog_reg" USING btree ("slug");
  CREATE INDEX "prog_reg_familia_idx" ON "prog_reg" USING btree ("familia_id");
  CREATE INDEX "prog_reg_imagen_idx" ON "prog_reg" USING btree ("imagen_id");
  CREATE INDEX "prog_reg_hero_display_hero_display_imagen_inline_idx" ON "prog_reg" USING btree ("hero_display_imagen_inline_id");
  CREATE INDEX "prog_reg_decreto_bocm_idx" ON "prog_reg" USING btree ("decreto_bocm_id");
  CREATE INDEX "prog_reg_folleto_idx" ON "prog_reg" USING btree ("folleto_id");
  CREATE INDEX "prog_reg_guia_anteproyecto_pfc_idx" ON "prog_reg" USING btree ("guia_anteproyecto_pfc_id");
  CREATE INDEX "prog_reg_guia_pfc_idx" ON "prog_reg" USING btree ("guia_pfc_id");
  CREATE INDEX "prog_reg_origen_migracion_origen_migracion_source_key_idx" ON "prog_reg" USING btree ("origen_migracion_source_key");
  CREATE INDEX "prog_reg_updated_at_idx" ON "prog_reg" USING btree ("updated_at");
  CREATE INDEX "prog_reg_created_at_idx" ON "prog_reg" USING btree ("created_at");
  CREATE INDEX "prog_reg__status_idx" ON "prog_reg" USING btree ("_status");
  CREATE INDEX "prog_reg_meta_meta_image_idx" ON "prog_reg_locales" USING btree ("meta_image_id","_locale");
  CREATE UNIQUE INDEX "prog_reg_locales_locale_parent_id_unique" ON "prog_reg_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "prog_reg_locales_parent_id_idx" ON "prog_reg_locales" USING btree ("_parent_id");
  CREATE INDEX "_prog_reg_v_version_turnos_order_idx" ON "_prog_reg_v_version_turnos" USING btree ("order");
  CREATE INDEX "_prog_reg_v_version_turnos_parent_idx" ON "_prog_reg_v_version_turnos" USING btree ("parent_id");
  CREATE INDEX "_prog_reg_v_version_ficha_filas_extra_order_idx" ON "_prog_reg_v_version_ficha_filas_extra" USING btree ("_order");
  CREATE INDEX "_prog_reg_v_version_ficha_filas_extra_parent_id_idx" ON "_prog_reg_v_version_ficha_filas_extra" USING btree ("_parent_id");
  CREATE INDEX "_prog_reg_v_version_ficha_filas_extra_locale_idx" ON "_prog_reg_v_version_ficha_filas_extra" USING btree ("_locale");
  CREATE INDEX "_prog_reg_v_version_salidas_profesionales_order_idx" ON "_prog_reg_v_version_salidas_profesionales" USING btree ("_order");
  CREATE INDEX "_prog_reg_v_version_salidas_profesionales_parent_id_idx" ON "_prog_reg_v_version_salidas_profesionales" USING btree ("_parent_id");
  CREATE INDEX "_prog_reg_v_version_salidas_profesionales_locale_idx" ON "_prog_reg_v_version_salidas_profesionales" USING btree ("_locale");
  CREATE INDEX "_prog_reg_v_parent_idx" ON "_prog_reg_v" USING btree ("parent_id");
  CREATE INDEX "_prog_reg_v_version_version_slug_idx" ON "_prog_reg_v" USING btree ("version_slug");
  CREATE INDEX "_prog_reg_v_version_version_familia_idx" ON "_prog_reg_v" USING btree ("version_familia_id");
  CREATE INDEX "_prog_reg_v_version_version_imagen_idx" ON "_prog_reg_v" USING btree ("version_imagen_id");
  CREATE INDEX "_prog_reg_v_version_hero_display_version_hero_display_im_idx" ON "_prog_reg_v" USING btree ("version_hero_display_imagen_inline_id");
  CREATE INDEX "_prog_reg_v_version_version_decreto_bocm_idx" ON "_prog_reg_v" USING btree ("version_decreto_bocm_id");
  CREATE INDEX "_prog_reg_v_version_version_folleto_idx" ON "_prog_reg_v" USING btree ("version_folleto_id");
  CREATE INDEX "_prog_reg_v_version_version_guia_anteproyecto_pfc_idx" ON "_prog_reg_v" USING btree ("version_guia_anteproyecto_pfc_id");
  CREATE INDEX "_prog_reg_v_version_version_guia_pfc_idx" ON "_prog_reg_v" USING btree ("version_guia_pfc_id");
  CREATE INDEX "_prog_reg_v_version_origen_migracion_version_origen_migr_idx" ON "_prog_reg_v" USING btree ("version_origen_migracion_source_key");
  CREATE INDEX "_prog_reg_v_version_version_updated_at_idx" ON "_prog_reg_v" USING btree ("version_updated_at");
  CREATE INDEX "_prog_reg_v_version_version_created_at_idx" ON "_prog_reg_v" USING btree ("version_created_at");
  CREATE INDEX "_prog_reg_v_version_version__status_idx" ON "_prog_reg_v" USING btree ("version__status");
  CREATE INDEX "_prog_reg_v_created_at_idx" ON "_prog_reg_v" USING btree ("created_at");
  CREATE INDEX "_prog_reg_v_updated_at_idx" ON "_prog_reg_v" USING btree ("updated_at");
  CREATE INDEX "_prog_reg_v_snapshot_idx" ON "_prog_reg_v" USING btree ("snapshot");
  CREATE INDEX "_prog_reg_v_published_locale_idx" ON "_prog_reg_v" USING btree ("published_locale");
  CREATE INDEX "_prog_reg_v_latest_idx" ON "_prog_reg_v" USING btree ("latest");
  CREATE INDEX "_prog_reg_v_autosave_idx" ON "_prog_reg_v" USING btree ("autosave");
  CREATE INDEX "_prog_reg_v_version_meta_version_meta_image_idx" ON "_prog_reg_v_locales" USING btree ("version_meta_image_id","_locale");
  CREATE UNIQUE INDEX "_prog_reg_v_locales_locale_parent_id_unique" ON "_prog_reg_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_prog_reg_v_locales_parent_id_idx" ON "_prog_reg_v_locales" USING btree ("_parent_id");
  CREATE INDEX "modulos_resultados_aprendizaje_oficiales_order_idx" ON "modulos_resultados_aprendizaje_oficiales" USING btree ("_order");
  CREATE INDEX "modulos_resultados_aprendizaje_oficiales_parent_id_idx" ON "modulos_resultados_aprendizaje_oficiales" USING btree ("_parent_id");
  CREATE INDEX "modulos_resultados_aprendizaje_oficiales_locale_idx" ON "modulos_resultados_aprendizaje_oficiales" USING btree ("_locale");
  CREATE INDEX "modulos_slug_idx" ON "modulos" USING btree ("slug");
  CREATE INDEX "modulos_programa_idx" ON "modulos" USING btree ("programa_id");
  CREATE INDEX "modulos_departamento_idx" ON "modulos" USING btree ("departamento_id");
  CREATE INDEX "modulos_origen_migracion_origen_migracion_source_key_idx" ON "modulos" USING btree ("origen_migracion_source_key");
  CREATE INDEX "modulos_updated_at_idx" ON "modulos" USING btree ("updated_at");
  CREATE INDEX "modulos_created_at_idx" ON "modulos" USING btree ("created_at");
  CREATE UNIQUE INDEX "modulos_locales_locale_parent_id_unique" ON "modulos_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "modulos_locales_parent_id_idx" ON "modulos_locales" USING btree ("_parent_id");
  CREATE INDEX "guias_docentes_asignados_order_idx" ON "guias_docentes_asignados" USING btree ("_order");
  CREATE INDEX "guias_docentes_asignados_parent_id_idx" ON "guias_docentes_asignados" USING btree ("_parent_id");
  CREATE INDEX "guias_docentes_asignados_docente_idx" ON "guias_docentes_asignados" USING btree ("docente_id");
  CREATE INDEX "guias_unidades_didacticas_order_idx" ON "guias_unidades_didacticas" USING btree ("_order");
  CREATE INDEX "guias_unidades_didacticas_parent_id_idx" ON "guias_unidades_didacticas" USING btree ("_parent_id");
  CREATE INDEX "guias_instrumentos_ordinaria_order_idx" ON "guias_instrumentos_ordinaria" USING btree ("_order");
  CREATE INDEX "guias_instrumentos_ordinaria_parent_id_idx" ON "guias_instrumentos_ordinaria" USING btree ("_parent_id");
  CREATE INDEX "guias_bibliografia_order_idx" ON "guias_bibliografia" USING btree ("_order");
  CREATE INDEX "guias_bibliografia_parent_id_idx" ON "guias_bibliografia" USING btree ("_parent_id");
  CREATE INDEX "guias_modulo_idx" ON "guias" USING btree ("modulo_id");
  CREATE INDEX "guias_curso_academico_idx" ON "guias" USING btree ("curso_academico_id");
  CREATE INDEX "guias_programa_idx" ON "guias" USING btree ("programa_id");
  CREATE INDEX "guias_departamento_idx" ON "guias" USING btree ("departamento_id");
  CREATE INDEX "guias_pdf_oficial_idx" ON "guias" USING btree ("pdf_oficial_id");
  CREATE INDEX "guias_updated_at_idx" ON "guias" USING btree ("updated_at");
  CREATE INDEX "guias_created_at_idx" ON "guias" USING btree ("created_at");
  CREATE INDEX "guias__status_idx" ON "guias" USING btree ("_status");
  CREATE UNIQUE INDEX "guias_locales_locale_parent_id_unique" ON "guias_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "guias_locales_parent_id_idx" ON "guias_locales" USING btree ("_parent_id");
  CREATE INDEX "_guias_v_version_docentes_asignados_order_idx" ON "_guias_v_version_docentes_asignados" USING btree ("_order");
  CREATE INDEX "_guias_v_version_docentes_asignados_parent_id_idx" ON "_guias_v_version_docentes_asignados" USING btree ("_parent_id");
  CREATE INDEX "_guias_v_version_docentes_asignados_docente_idx" ON "_guias_v_version_docentes_asignados" USING btree ("docente_id");
  CREATE INDEX "_guias_v_version_unidades_didacticas_order_idx" ON "_guias_v_version_unidades_didacticas" USING btree ("_order");
  CREATE INDEX "_guias_v_version_unidades_didacticas_parent_id_idx" ON "_guias_v_version_unidades_didacticas" USING btree ("_parent_id");
  CREATE INDEX "_guias_v_version_instrumentos_ordinaria_order_idx" ON "_guias_v_version_instrumentos_ordinaria" USING btree ("_order");
  CREATE INDEX "_guias_v_version_instrumentos_ordinaria_parent_id_idx" ON "_guias_v_version_instrumentos_ordinaria" USING btree ("_parent_id");
  CREATE INDEX "_guias_v_version_bibliografia_order_idx" ON "_guias_v_version_bibliografia" USING btree ("_order");
  CREATE INDEX "_guias_v_version_bibliografia_parent_id_idx" ON "_guias_v_version_bibliografia" USING btree ("_parent_id");
  CREATE INDEX "_guias_v_parent_idx" ON "_guias_v" USING btree ("parent_id");
  CREATE INDEX "_guias_v_version_version_modulo_idx" ON "_guias_v" USING btree ("version_modulo_id");
  CREATE INDEX "_guias_v_version_version_curso_academico_idx" ON "_guias_v" USING btree ("version_curso_academico_id");
  CREATE INDEX "_guias_v_version_version_programa_idx" ON "_guias_v" USING btree ("version_programa_id");
  CREATE INDEX "_guias_v_version_version_departamento_idx" ON "_guias_v" USING btree ("version_departamento_id");
  CREATE INDEX "_guias_v_version_version_pdf_oficial_idx" ON "_guias_v" USING btree ("version_pdf_oficial_id");
  CREATE INDEX "_guias_v_version_version_updated_at_idx" ON "_guias_v" USING btree ("version_updated_at");
  CREATE INDEX "_guias_v_version_version_created_at_idx" ON "_guias_v" USING btree ("version_created_at");
  CREATE INDEX "_guias_v_version_version__status_idx" ON "_guias_v" USING btree ("version__status");
  CREATE INDEX "_guias_v_created_at_idx" ON "_guias_v" USING btree ("created_at");
  CREATE INDEX "_guias_v_updated_at_idx" ON "_guias_v" USING btree ("updated_at");
  CREATE INDEX "_guias_v_snapshot_idx" ON "_guias_v" USING btree ("snapshot");
  CREATE INDEX "_guias_v_published_locale_idx" ON "_guias_v" USING btree ("published_locale");
  CREATE INDEX "_guias_v_latest_idx" ON "_guias_v" USING btree ("latest");
  CREATE INDEX "_guias_v_autosave_idx" ON "_guias_v" USING btree ("autosave");
  CREATE UNIQUE INDEX "_guias_v_locales_locale_parent_id_unique" ON "_guias_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_guias_v_locales_parent_id_idx" ON "_guias_v_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "cursos_cortos_slug_idx" ON "cursos_cortos" USING btree ("slug");
  CREATE INDEX "cursos_cortos_curso_academico_idx" ON "cursos_cortos" USING btree ("curso_academico_id");
  CREATE INDEX "cursos_cortos_imagen_idx" ON "cursos_cortos" USING btree ("imagen_id");
  CREATE INDEX "cursos_cortos_folleto_idx" ON "cursos_cortos" USING btree ("folleto_id");
  CREATE INDEX "cursos_cortos_origen_migracion_origen_migracion_source_k_idx" ON "cursos_cortos" USING btree ("origen_migracion_source_key");
  CREATE INDEX "cursos_cortos_updated_at_idx" ON "cursos_cortos" USING btree ("updated_at");
  CREATE INDEX "cursos_cortos_created_at_idx" ON "cursos_cortos" USING btree ("created_at");
  CREATE INDEX "cursos_cortos__status_idx" ON "cursos_cortos" USING btree ("_status");
  CREATE INDEX "cursos_cortos_meta_meta_image_idx" ON "cursos_cortos_locales" USING btree ("meta_image_id","_locale");
  CREATE UNIQUE INDEX "cursos_cortos_locales_locale_parent_id_unique" ON "cursos_cortos_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "cursos_cortos_locales_parent_id_idx" ON "cursos_cortos_locales" USING btree ("_parent_id");
  CREATE INDEX "cursos_cortos_rels_order_idx" ON "cursos_cortos_rels" USING btree ("order");
  CREATE INDEX "cursos_cortos_rels_parent_idx" ON "cursos_cortos_rels" USING btree ("parent_id");
  CREATE INDEX "cursos_cortos_rels_path_idx" ON "cursos_cortos_rels" USING btree ("path");
  CREATE INDEX "cursos_cortos_rels_familias_id_idx" ON "cursos_cortos_rels" USING btree ("familias_id");
  CREATE INDEX "_cursos_cortos_v_parent_idx" ON "_cursos_cortos_v" USING btree ("parent_id");
  CREATE INDEX "_cursos_cortos_v_version_version_slug_idx" ON "_cursos_cortos_v" USING btree ("version_slug");
  CREATE INDEX "_cursos_cortos_v_version_version_curso_academico_idx" ON "_cursos_cortos_v" USING btree ("version_curso_academico_id");
  CREATE INDEX "_cursos_cortos_v_version_version_imagen_idx" ON "_cursos_cortos_v" USING btree ("version_imagen_id");
  CREATE INDEX "_cursos_cortos_v_version_version_folleto_idx" ON "_cursos_cortos_v" USING btree ("version_folleto_id");
  CREATE INDEX "_cursos_cortos_v_version_origen_migracion_version_origen_idx" ON "_cursos_cortos_v" USING btree ("version_origen_migracion_source_key");
  CREATE INDEX "_cursos_cortos_v_version_version_updated_at_idx" ON "_cursos_cortos_v" USING btree ("version_updated_at");
  CREATE INDEX "_cursos_cortos_v_version_version_created_at_idx" ON "_cursos_cortos_v" USING btree ("version_created_at");
  CREATE INDEX "_cursos_cortos_v_version_version__status_idx" ON "_cursos_cortos_v" USING btree ("version__status");
  CREATE INDEX "_cursos_cortos_v_created_at_idx" ON "_cursos_cortos_v" USING btree ("created_at");
  CREATE INDEX "_cursos_cortos_v_updated_at_idx" ON "_cursos_cortos_v" USING btree ("updated_at");
  CREATE INDEX "_cursos_cortos_v_snapshot_idx" ON "_cursos_cortos_v" USING btree ("snapshot");
  CREATE INDEX "_cursos_cortos_v_published_locale_idx" ON "_cursos_cortos_v" USING btree ("published_locale");
  CREATE INDEX "_cursos_cortos_v_latest_idx" ON "_cursos_cortos_v" USING btree ("latest");
  CREATE INDEX "_cursos_cortos_v_autosave_idx" ON "_cursos_cortos_v" USING btree ("autosave");
  CREATE INDEX "_cursos_cortos_v_version_meta_version_meta_image_idx" ON "_cursos_cortos_v_locales" USING btree ("version_meta_image_id","_locale");
  CREATE UNIQUE INDEX "_cursos_cortos_v_locales_locale_parent_id_unique" ON "_cursos_cortos_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_cursos_cortos_v_locales_parent_id_idx" ON "_cursos_cortos_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_cursos_cortos_v_rels_order_idx" ON "_cursos_cortos_v_rels" USING btree ("order");
  CREATE INDEX "_cursos_cortos_v_rels_parent_idx" ON "_cursos_cortos_v_rels" USING btree ("parent_id");
  CREATE INDEX "_cursos_cortos_v_rels_path_idx" ON "_cursos_cortos_v_rels" USING btree ("path");
  CREATE INDEX "_cursos_cortos_v_rels_familias_id_idx" ON "_cursos_cortos_v_rels" USING btree ("familias_id");
  CREATE INDEX "grp_hor_celdas_order_idx" ON "grp_hor_celdas" USING btree ("_order");
  CREATE INDEX "grp_hor_celdas_parent_id_idx" ON "grp_hor_celdas" USING btree ("_parent_id");
  CREATE INDEX "grp_hor_celdas_modulo_idx" ON "grp_hor_celdas" USING btree ("modulo_id");
  CREATE INDEX "grp_hor_celdas_profesor_idx" ON "grp_hor_celdas" USING btree ("profesor_id");
  CREATE INDEX "grp_hor_curso_academico_idx" ON "grp_hor" USING btree ("curso_academico_id");
  CREATE INDEX "grp_hor_programa_idx" ON "grp_hor" USING btree ("programa_id");
  CREATE INDEX "grp_hor_tutor_idx" ON "grp_hor" USING btree ("tutor_id");
  CREATE INDEX "grp_hor_pdf_respaldo_idx" ON "grp_hor" USING btree ("pdf_respaldo_id");
  CREATE INDEX "grp_hor_origen_migracion_origen_migracion_source_key_idx" ON "grp_hor" USING btree ("origen_migracion_source_key");
  CREATE INDEX "grp_hor_updated_at_idx" ON "grp_hor" USING btree ("updated_at");
  CREATE INDEX "grp_hor_created_at_idx" ON "grp_hor" USING btree ("created_at");
  CREATE INDEX "grp_hor__status_idx" ON "grp_hor" USING btree ("_status");
  CREATE INDEX "_grp_hor_v_version_celdas_order_idx" ON "_grp_hor_v_version_celdas" USING btree ("_order");
  CREATE INDEX "_grp_hor_v_version_celdas_parent_id_idx" ON "_grp_hor_v_version_celdas" USING btree ("_parent_id");
  CREATE INDEX "_grp_hor_v_version_celdas_modulo_idx" ON "_grp_hor_v_version_celdas" USING btree ("modulo_id");
  CREATE INDEX "_grp_hor_v_version_celdas_profesor_idx" ON "_grp_hor_v_version_celdas" USING btree ("profesor_id");
  CREATE INDEX "_grp_hor_v_parent_idx" ON "_grp_hor_v" USING btree ("parent_id");
  CREATE INDEX "_grp_hor_v_version_version_curso_academico_idx" ON "_grp_hor_v" USING btree ("version_curso_academico_id");
  CREATE INDEX "_grp_hor_v_version_version_programa_idx" ON "_grp_hor_v" USING btree ("version_programa_id");
  CREATE INDEX "_grp_hor_v_version_version_tutor_idx" ON "_grp_hor_v" USING btree ("version_tutor_id");
  CREATE INDEX "_grp_hor_v_version_version_pdf_respaldo_idx" ON "_grp_hor_v" USING btree ("version_pdf_respaldo_id");
  CREATE INDEX "_grp_hor_v_version_origen_migracion_version_origen_migra_idx" ON "_grp_hor_v" USING btree ("version_origen_migracion_source_key");
  CREATE INDEX "_grp_hor_v_version_version_updated_at_idx" ON "_grp_hor_v" USING btree ("version_updated_at");
  CREATE INDEX "_grp_hor_v_version_version_created_at_idx" ON "_grp_hor_v" USING btree ("version_created_at");
  CREATE INDEX "_grp_hor_v_version_version__status_idx" ON "_grp_hor_v" USING btree ("version__status");
  CREATE INDEX "_grp_hor_v_created_at_idx" ON "_grp_hor_v" USING btree ("created_at");
  CREATE INDEX "_grp_hor_v_updated_at_idx" ON "_grp_hor_v" USING btree ("updated_at");
  CREATE INDEX "_grp_hor_v_snapshot_idx" ON "_grp_hor_v" USING btree ("snapshot");
  CREATE INDEX "_grp_hor_v_published_locale_idx" ON "_grp_hor_v" USING btree ("published_locale");
  CREATE INDEX "_grp_hor_v_latest_idx" ON "_grp_hor_v" USING btree ("latest");
  CREATE INDEX "_grp_hor_v_autosave_idx" ON "_grp_hor_v" USING btree ("autosave");
  CREATE INDEX "hitos_cal_curso_academico_idx" ON "hitos_cal" USING btree ("curso_academico_id");
  CREATE INDEX "hitos_cal_origen_migracion_origen_migracion_source_key_idx" ON "hitos_cal" USING btree ("origen_migracion_source_key");
  CREATE INDEX "hitos_cal_updated_at_idx" ON "hitos_cal" USING btree ("updated_at");
  CREATE INDEX "hitos_cal_created_at_idx" ON "hitos_cal" USING btree ("created_at");
  CREATE UNIQUE INDEX "hitos_cal_locales_locale_parent_id_unique" ON "hitos_cal_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "hitos_cal_locales_parent_id_idx" ON "hitos_cal_locales" USING btree ("_parent_id");
  CREATE INDEX "hitos_cal_rels_order_idx" ON "hitos_cal_rels" USING btree ("order");
  CREATE INDEX "hitos_cal_rels_parent_idx" ON "hitos_cal_rels" USING btree ("parent_id");
  CREATE INDEX "hitos_cal_rels_path_idx" ON "hitos_cal_rels" USING btree ("path");
  CREATE INDEX "hitos_cal_rels_prog_reg_id_idx" ON "hitos_cal_rels" USING btree ("prog_reg_id");
  CREATE INDEX "personal_cargos_order_idx" ON "personal_cargos" USING btree ("_order");
  CREATE INDEX "personal_cargos_parent_id_idx" ON "personal_cargos" USING btree ("_parent_id");
  CREATE INDEX "personal_tutorias_order_idx" ON "personal_tutorias" USING btree ("_order");
  CREATE INDEX "personal_tutorias_parent_id_idx" ON "personal_tutorias" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "personal_slug_idx" ON "personal" USING btree ("slug");
  CREATE INDEX "personal_foto_idx" ON "personal" USING btree ("foto_id");
  CREATE INDEX "personal_updated_at_idx" ON "personal" USING btree ("updated_at");
  CREATE INDEX "personal_created_at_idx" ON "personal" USING btree ("created_at");
  CREATE INDEX "personal__status_idx" ON "personal" USING btree ("_status");
  CREATE UNIQUE INDEX "personal_locales_locale_parent_id_unique" ON "personal_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "personal_locales_parent_id_idx" ON "personal_locales" USING btree ("_parent_id");
  CREATE INDEX "personal_rels_order_idx" ON "personal_rels" USING btree ("order");
  CREATE INDEX "personal_rels_parent_idx" ON "personal_rels" USING btree ("parent_id");
  CREATE INDEX "personal_rels_path_idx" ON "personal_rels" USING btree ("path");
  CREATE INDEX "personal_rels_departamentos_id_idx" ON "personal_rels" USING btree ("departamentos_id");
  CREATE INDEX "_personal_v_version_cargos_order_idx" ON "_personal_v_version_cargos" USING btree ("_order");
  CREATE INDEX "_personal_v_version_cargos_parent_id_idx" ON "_personal_v_version_cargos" USING btree ("_parent_id");
  CREATE INDEX "_personal_v_version_tutorias_order_idx" ON "_personal_v_version_tutorias" USING btree ("_order");
  CREATE INDEX "_personal_v_version_tutorias_parent_id_idx" ON "_personal_v_version_tutorias" USING btree ("_parent_id");
  CREATE INDEX "_personal_v_parent_idx" ON "_personal_v" USING btree ("parent_id");
  CREATE INDEX "_personal_v_version_version_slug_idx" ON "_personal_v" USING btree ("version_slug");
  CREATE INDEX "_personal_v_version_version_foto_idx" ON "_personal_v" USING btree ("version_foto_id");
  CREATE INDEX "_personal_v_version_version_updated_at_idx" ON "_personal_v" USING btree ("version_updated_at");
  CREATE INDEX "_personal_v_version_version_created_at_idx" ON "_personal_v" USING btree ("version_created_at");
  CREATE INDEX "_personal_v_version_version__status_idx" ON "_personal_v" USING btree ("version__status");
  CREATE INDEX "_personal_v_created_at_idx" ON "_personal_v" USING btree ("created_at");
  CREATE INDEX "_personal_v_updated_at_idx" ON "_personal_v" USING btree ("updated_at");
  CREATE INDEX "_personal_v_snapshot_idx" ON "_personal_v" USING btree ("snapshot");
  CREATE INDEX "_personal_v_published_locale_idx" ON "_personal_v" USING btree ("published_locale");
  CREATE INDEX "_personal_v_latest_idx" ON "_personal_v" USING btree ("latest");
  CREATE INDEX "_personal_v_autosave_idx" ON "_personal_v" USING btree ("autosave");
  CREATE UNIQUE INDEX "_personal_v_locales_locale_parent_id_unique" ON "_personal_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_personal_v_locales_parent_id_idx" ON "_personal_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_personal_v_rels_order_idx" ON "_personal_v_rels" USING btree ("order");
  CREATE INDEX "_personal_v_rels_parent_idx" ON "_personal_v_rels" USING btree ("parent_id");
  CREATE INDEX "_personal_v_rels_path_idx" ON "_personal_v_rels" USING btree ("path");
  CREATE INDEX "_personal_v_rels_departamentos_id_idx" ON "_personal_v_rels" USING btree ("departamentos_id");
  CREATE INDEX "espacios_equipamiento_order_idx" ON "espacios_equipamiento" USING btree ("_order");
  CREATE INDEX "espacios_equipamiento_parent_id_idx" ON "espacios_equipamiento" USING btree ("_parent_id");
  CREATE INDEX "espacios_equipamiento_locale_idx" ON "espacios_equipamiento" USING btree ("_locale");
  CREATE UNIQUE INDEX "espacios_slug_idx" ON "espacios" USING btree ("slug");
  CREATE INDEX "espacios_normativa_uso_idx" ON "espacios" USING btree ("normativa_uso_id");
  CREATE INDEX "espacios_origen_migracion_origen_migracion_source_key_idx" ON "espacios" USING btree ("origen_migracion_source_key");
  CREATE INDEX "espacios_updated_at_idx" ON "espacios" USING btree ("updated_at");
  CREATE INDEX "espacios_created_at_idx" ON "espacios" USING btree ("created_at");
  CREATE INDEX "espacios__status_idx" ON "espacios" USING btree ("_status");
  CREATE UNIQUE INDEX "espacios_locales_locale_parent_id_unique" ON "espacios_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "espacios_locales_parent_id_idx" ON "espacios_locales" USING btree ("_parent_id");
  CREATE INDEX "espacios_rels_order_idx" ON "espacios_rels" USING btree ("order");
  CREATE INDEX "espacios_rels_parent_idx" ON "espacios_rels" USING btree ("parent_id");
  CREATE INDEX "espacios_rels_path_idx" ON "espacios_rels" USING btree ("path");
  CREATE INDEX "espacios_rels_familias_id_idx" ON "espacios_rels" USING btree ("familias_id");
  CREATE INDEX "espacios_rels_media_id_idx" ON "espacios_rels" USING btree ("media_id");
  CREATE INDEX "_espacios_v_version_equipamiento_order_idx" ON "_espacios_v_version_equipamiento" USING btree ("_order");
  CREATE INDEX "_espacios_v_version_equipamiento_parent_id_idx" ON "_espacios_v_version_equipamiento" USING btree ("_parent_id");
  CREATE INDEX "_espacios_v_version_equipamiento_locale_idx" ON "_espacios_v_version_equipamiento" USING btree ("_locale");
  CREATE INDEX "_espacios_v_parent_idx" ON "_espacios_v" USING btree ("parent_id");
  CREATE INDEX "_espacios_v_version_version_slug_idx" ON "_espacios_v" USING btree ("version_slug");
  CREATE INDEX "_espacios_v_version_version_normativa_uso_idx" ON "_espacios_v" USING btree ("version_normativa_uso_id");
  CREATE INDEX "_espacios_v_version_origen_migracion_version_origen_migr_idx" ON "_espacios_v" USING btree ("version_origen_migracion_source_key");
  CREATE INDEX "_espacios_v_version_version_updated_at_idx" ON "_espacios_v" USING btree ("version_updated_at");
  CREATE INDEX "_espacios_v_version_version_created_at_idx" ON "_espacios_v" USING btree ("version_created_at");
  CREATE INDEX "_espacios_v_version_version__status_idx" ON "_espacios_v" USING btree ("version__status");
  CREATE INDEX "_espacios_v_created_at_idx" ON "_espacios_v" USING btree ("created_at");
  CREATE INDEX "_espacios_v_updated_at_idx" ON "_espacios_v" USING btree ("updated_at");
  CREATE INDEX "_espacios_v_snapshot_idx" ON "_espacios_v" USING btree ("snapshot");
  CREATE INDEX "_espacios_v_published_locale_idx" ON "_espacios_v" USING btree ("published_locale");
  CREATE INDEX "_espacios_v_latest_idx" ON "_espacios_v" USING btree ("latest");
  CREATE INDEX "_espacios_v_autosave_idx" ON "_espacios_v" USING btree ("autosave");
  CREATE UNIQUE INDEX "_espacios_v_locales_locale_parent_id_unique" ON "_espacios_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_espacios_v_locales_parent_id_idx" ON "_espacios_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_espacios_v_rels_order_idx" ON "_espacios_v_rels" USING btree ("order");
  CREATE INDEX "_espacios_v_rels_parent_idx" ON "_espacios_v_rels" USING btree ("parent_id");
  CREATE INDEX "_espacios_v_rels_path_idx" ON "_espacios_v_rels" USING btree ("path");
  CREATE INDEX "_espacios_v_rels_familias_id_idx" ON "_espacios_v_rels" USING btree ("familias_id");
  CREATE INDEX "_espacios_v_rels_media_id_idx" ON "_espacios_v_rels" USING btree ("media_id");
  CREATE INDEX "tramites_datos_clave_order_idx" ON "tramites_datos_clave" USING btree ("_order");
  CREATE INDEX "tramites_datos_clave_parent_id_idx" ON "tramites_datos_clave" USING btree ("_parent_id");
  CREATE INDEX "tramites_datos_clave_locale_idx" ON "tramites_datos_clave" USING btree ("_locale");
  CREATE INDEX "tramites_casuisticas_order_idx" ON "tramites_casuisticas" USING btree ("_order");
  CREATE INDEX "tramites_casuisticas_parent_id_idx" ON "tramites_casuisticas" USING btree ("_parent_id");
  CREATE INDEX "tramites_casuisticas_locale_idx" ON "tramites_casuisticas" USING btree ("_locale");
  CREATE INDEX "tramites_plazos_order_idx" ON "tramites_plazos" USING btree ("_order");
  CREATE INDEX "tramites_plazos_parent_id_idx" ON "tramites_plazos" USING btree ("_parent_id");
  CREATE INDEX "tramites_plazos_locale_idx" ON "tramites_plazos" USING btree ("_locale");
  CREATE INDEX "tramites_costes_conceptos_order_idx" ON "tramites_costes_conceptos" USING btree ("_order");
  CREATE INDEX "tramites_costes_conceptos_parent_id_idx" ON "tramites_costes_conceptos" USING btree ("_parent_id");
  CREATE INDEX "tramites_costes_conceptos_locale_idx" ON "tramites_costes_conceptos" USING btree ("_locale");
  CREATE INDEX "doc_pres_order_idx" ON "doc_pres" USING btree ("_order");
  CREATE INDEX "doc_pres_parent_id_idx" ON "doc_pres" USING btree ("_parent_id");
  CREATE INDEX "doc_pres_locale_idx" ON "doc_pres" USING btree ("_locale");
  CREATE UNIQUE INDEX "tramites_slug_idx" ON "tramites" USING btree ("slug");
  CREATE INDEX "tramites_origen_migracion_origen_migracion_source_key_idx" ON "tramites" USING btree ("origen_migracion_source_key");
  CREATE INDEX "tramites_updated_at_idx" ON "tramites" USING btree ("updated_at");
  CREATE INDEX "tramites_created_at_idx" ON "tramites" USING btree ("created_at");
  CREATE INDEX "tramites__status_idx" ON "tramites" USING btree ("_status");
  CREATE INDEX "tramites_meta_meta_image_idx" ON "tramites_locales" USING btree ("meta_image_id","_locale");
  CREATE UNIQUE INDEX "tramites_locales_locale_parent_id_unique" ON "tramites_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "tramites_locales_parent_id_idx" ON "tramites_locales" USING btree ("_parent_id");
  CREATE INDEX "tramites_rels_order_idx" ON "tramites_rels" USING btree ("order");
  CREATE INDEX "tramites_rels_parent_idx" ON "tramites_rels" USING btree ("parent_id");
  CREATE INDEX "tramites_rels_path_idx" ON "tramites_rels" USING btree ("path");
  CREATE INDEX "tramites_rels_locale_idx" ON "tramites_rels" USING btree ("locale");
  CREATE INDEX "tramites_rels_documentos_id_idx" ON "tramites_rels" USING btree ("documentos_id","locale");
  CREATE INDEX "tramites_rels_tramites_id_idx" ON "tramites_rels" USING btree ("tramites_id","locale");
  CREATE INDEX "_tramites_v_version_datos_clave_order_idx" ON "_tramites_v_version_datos_clave" USING btree ("_order");
  CREATE INDEX "_tramites_v_version_datos_clave_parent_id_idx" ON "_tramites_v_version_datos_clave" USING btree ("_parent_id");
  CREATE INDEX "_tramites_v_version_datos_clave_locale_idx" ON "_tramites_v_version_datos_clave" USING btree ("_locale");
  CREATE INDEX "_tramites_v_version_casuisticas_order_idx" ON "_tramites_v_version_casuisticas" USING btree ("_order");
  CREATE INDEX "_tramites_v_version_casuisticas_parent_id_idx" ON "_tramites_v_version_casuisticas" USING btree ("_parent_id");
  CREATE INDEX "_tramites_v_version_casuisticas_locale_idx" ON "_tramites_v_version_casuisticas" USING btree ("_locale");
  CREATE INDEX "_tramites_v_version_plazos_order_idx" ON "_tramites_v_version_plazos" USING btree ("_order");
  CREATE INDEX "_tramites_v_version_plazos_parent_id_idx" ON "_tramites_v_version_plazos" USING btree ("_parent_id");
  CREATE INDEX "_tramites_v_version_plazos_locale_idx" ON "_tramites_v_version_plazos" USING btree ("_locale");
  CREATE INDEX "_tramites_v_version_costes_conceptos_order_idx" ON "_tramites_v_version_costes_conceptos" USING btree ("_order");
  CREATE INDEX "_tramites_v_version_costes_conceptos_parent_id_idx" ON "_tramites_v_version_costes_conceptos" USING btree ("_parent_id");
  CREATE INDEX "_tramites_v_version_costes_conceptos_locale_idx" ON "_tramites_v_version_costes_conceptos" USING btree ("_locale");
  CREATE INDEX "_doc_pres_v_order_idx" ON "_doc_pres_v" USING btree ("_order");
  CREATE INDEX "_doc_pres_v_parent_id_idx" ON "_doc_pres_v" USING btree ("_parent_id");
  CREATE INDEX "_doc_pres_v_locale_idx" ON "_doc_pres_v" USING btree ("_locale");
  CREATE INDEX "_tramites_v_parent_idx" ON "_tramites_v" USING btree ("parent_id");
  CREATE INDEX "_tramites_v_version_version_slug_idx" ON "_tramites_v" USING btree ("version_slug");
  CREATE INDEX "_tramites_v_version_origen_migracion_version_origen_migr_idx" ON "_tramites_v" USING btree ("version_origen_migracion_source_key");
  CREATE INDEX "_tramites_v_version_version_updated_at_idx" ON "_tramites_v" USING btree ("version_updated_at");
  CREATE INDEX "_tramites_v_version_version_created_at_idx" ON "_tramites_v" USING btree ("version_created_at");
  CREATE INDEX "_tramites_v_version_version__status_idx" ON "_tramites_v" USING btree ("version__status");
  CREATE INDEX "_tramites_v_created_at_idx" ON "_tramites_v" USING btree ("created_at");
  CREATE INDEX "_tramites_v_updated_at_idx" ON "_tramites_v" USING btree ("updated_at");
  CREATE INDEX "_tramites_v_snapshot_idx" ON "_tramites_v" USING btree ("snapshot");
  CREATE INDEX "_tramites_v_published_locale_idx" ON "_tramites_v" USING btree ("published_locale");
  CREATE INDEX "_tramites_v_latest_idx" ON "_tramites_v" USING btree ("latest");
  CREATE INDEX "_tramites_v_autosave_idx" ON "_tramites_v" USING btree ("autosave");
  CREATE INDEX "_tramites_v_version_meta_version_meta_image_idx" ON "_tramites_v_locales" USING btree ("version_meta_image_id","_locale");
  CREATE UNIQUE INDEX "_tramites_v_locales_locale_parent_id_unique" ON "_tramites_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_tramites_v_locales_parent_id_idx" ON "_tramites_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_tramites_v_rels_order_idx" ON "_tramites_v_rels" USING btree ("order");
  CREATE INDEX "_tramites_v_rels_parent_idx" ON "_tramites_v_rels" USING btree ("parent_id");
  CREATE INDEX "_tramites_v_rels_path_idx" ON "_tramites_v_rels" USING btree ("path");
  CREATE INDEX "_tramites_v_rels_locale_idx" ON "_tramites_v_rels" USING btree ("locale");
  CREATE INDEX "_tramites_v_rels_documentos_id_idx" ON "_tramites_v_rels" USING btree ("documentos_id","locale");
  CREATE INDEX "_tramites_v_rels_tramites_id_idx" ON "_tramites_v_rels" USING btree ("tramites_id","locale");
  CREATE INDEX "avisos_enlaces_relacionados_order_idx" ON "avisos_enlaces_relacionados" USING btree ("_order");
  CREATE INDEX "avisos_enlaces_relacionados_parent_id_idx" ON "avisos_enlaces_relacionados" USING btree ("_parent_id");
  CREATE INDEX "avisos_enlaces_relacionados_locale_idx" ON "avisos_enlaces_relacionados" USING btree ("_locale");
  CREATE UNIQUE INDEX "avisos_slug_idx" ON "avisos" USING btree ("slug");
  CREATE INDEX "avisos_curso_academico_idx" ON "avisos" USING btree ("curso_academico_id");
  CREATE INDEX "avisos_tramite_relacionado_idx" ON "avisos" USING btree ("tramite_relacionado_id");
  CREATE INDEX "avisos_origen_migracion_origen_migracion_source_key_idx" ON "avisos" USING btree ("origen_migracion_source_key");
  CREATE INDEX "avisos_updated_at_idx" ON "avisos" USING btree ("updated_at");
  CREATE INDEX "avisos_created_at_idx" ON "avisos" USING btree ("created_at");
  CREATE INDEX "avisos__status_idx" ON "avisos" USING btree ("_status");
  CREATE INDEX "avisos_meta_meta_image_idx" ON "avisos_locales" USING btree ("meta_image_id","_locale");
  CREATE UNIQUE INDEX "avisos_locales_locale_parent_id_unique" ON "avisos_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "avisos_locales_parent_id_idx" ON "avisos_locales" USING btree ("_parent_id");
  CREATE INDEX "avisos_rels_order_idx" ON "avisos_rels" USING btree ("order");
  CREATE INDEX "avisos_rels_parent_idx" ON "avisos_rels" USING btree ("parent_id");
  CREATE INDEX "avisos_rels_path_idx" ON "avisos_rels" USING btree ("path");
  CREATE INDEX "avisos_rels_familias_id_idx" ON "avisos_rels" USING btree ("familias_id");
  CREATE INDEX "avisos_rels_prog_reg_id_idx" ON "avisos_rels" USING btree ("prog_reg_id");
  CREATE INDEX "avisos_rels_documentos_id_idx" ON "avisos_rels" USING btree ("documentos_id");
  CREATE INDEX "_avisos_v_version_enlaces_relacionados_order_idx" ON "_avisos_v_version_enlaces_relacionados" USING btree ("_order");
  CREATE INDEX "_avisos_v_version_enlaces_relacionados_parent_id_idx" ON "_avisos_v_version_enlaces_relacionados" USING btree ("_parent_id");
  CREATE INDEX "_avisos_v_version_enlaces_relacionados_locale_idx" ON "_avisos_v_version_enlaces_relacionados" USING btree ("_locale");
  CREATE INDEX "_avisos_v_parent_idx" ON "_avisos_v" USING btree ("parent_id");
  CREATE INDEX "_avisos_v_version_version_slug_idx" ON "_avisos_v" USING btree ("version_slug");
  CREATE INDEX "_avisos_v_version_version_curso_academico_idx" ON "_avisos_v" USING btree ("version_curso_academico_id");
  CREATE INDEX "_avisos_v_version_version_tramite_relacionado_idx" ON "_avisos_v" USING btree ("version_tramite_relacionado_id");
  CREATE INDEX "_avisos_v_version_origen_migracion_version_origen_migrac_idx" ON "_avisos_v" USING btree ("version_origen_migracion_source_key");
  CREATE INDEX "_avisos_v_version_version_updated_at_idx" ON "_avisos_v" USING btree ("version_updated_at");
  CREATE INDEX "_avisos_v_version_version_created_at_idx" ON "_avisos_v" USING btree ("version_created_at");
  CREATE INDEX "_avisos_v_version_version__status_idx" ON "_avisos_v" USING btree ("version__status");
  CREATE INDEX "_avisos_v_created_at_idx" ON "_avisos_v" USING btree ("created_at");
  CREATE INDEX "_avisos_v_updated_at_idx" ON "_avisos_v" USING btree ("updated_at");
  CREATE INDEX "_avisos_v_snapshot_idx" ON "_avisos_v" USING btree ("snapshot");
  CREATE INDEX "_avisos_v_published_locale_idx" ON "_avisos_v" USING btree ("published_locale");
  CREATE INDEX "_avisos_v_latest_idx" ON "_avisos_v" USING btree ("latest");
  CREATE INDEX "_avisos_v_autosave_idx" ON "_avisos_v" USING btree ("autosave");
  CREATE INDEX "_avisos_v_version_meta_version_meta_image_idx" ON "_avisos_v_locales" USING btree ("version_meta_image_id","_locale");
  CREATE UNIQUE INDEX "_avisos_v_locales_locale_parent_id_unique" ON "_avisos_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_avisos_v_locales_parent_id_idx" ON "_avisos_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_avisos_v_rels_order_idx" ON "_avisos_v_rels" USING btree ("order");
  CREATE INDEX "_avisos_v_rels_parent_idx" ON "_avisos_v_rels" USING btree ("parent_id");
  CREATE INDEX "_avisos_v_rels_path_idx" ON "_avisos_v_rels" USING btree ("path");
  CREATE INDEX "_avisos_v_rels_familias_id_idx" ON "_avisos_v_rels" USING btree ("familias_id");
  CREATE INDEX "_avisos_v_rels_prog_reg_id_idx" ON "_avisos_v_rels" USING btree ("prog_reg_id");
  CREATE INDEX "_avisos_v_rels_documentos_id_idx" ON "_avisos_v_rels" USING btree ("documentos_id");
  CREATE INDEX "act_premiados_order_idx" ON "act_premiados" USING btree ("_order");
  CREATE INDEX "act_premiados_parent_id_idx" ON "act_premiados" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "actualidad_slug_idx" ON "actualidad" USING btree ("slug");
  CREATE INDEX "actualidad_imagen_idx" ON "actualidad" USING btree ("imagen_id");
  CREATE INDEX "actualidad_datos_actividad_datos_actividad_espacio_escue_idx" ON "actualidad" USING btree ("datos_actividad_espacio_escuela_id");
  CREATE INDEX "actualidad_datos_premio_convocatoria_datos_premio_convoc_idx" ON "actualidad" USING btree ("datos_premio_convocatoria_proyecto_vinculado_id");
  CREATE INDEX "actualidad_partner_relacionado_idx" ON "actualidad" USING btree ("partner_relacionado_id");
  CREATE INDEX "actualidad_curso_academico_idx" ON "actualidad" USING btree ("curso_academico_id");
  CREATE INDEX "actualidad_origen_migracion_origen_migracion_source_key_idx" ON "actualidad" USING btree ("origen_migracion_source_key");
  CREATE INDEX "actualidad_updated_at_idx" ON "actualidad" USING btree ("updated_at");
  CREATE INDEX "actualidad_created_at_idx" ON "actualidad" USING btree ("created_at");
  CREATE INDEX "actualidad__status_idx" ON "actualidad" USING btree ("_status");
  CREATE INDEX "actualidad_meta_meta_image_idx" ON "actualidad_locales" USING btree ("meta_image_id","_locale");
  CREATE UNIQUE INDEX "actualidad_locales_locale_parent_id_unique" ON "actualidad_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "actualidad_locales_parent_id_idx" ON "actualidad_locales" USING btree ("_parent_id");
  CREATE INDEX "actualidad_rels_order_idx" ON "actualidad_rels" USING btree ("order");
  CREATE INDEX "actualidad_rels_parent_idx" ON "actualidad_rels" USING btree ("parent_id");
  CREATE INDEX "actualidad_rels_path_idx" ON "actualidad_rels" USING btree ("path");
  CREATE INDEX "actualidad_rels_media_id_idx" ON "actualidad_rels" USING btree ("media_id");
  CREATE INDEX "actualidad_rels_documentos_id_idx" ON "actualidad_rels" USING btree ("documentos_id");
  CREATE INDEX "actualidad_rels_familias_id_idx" ON "actualidad_rels" USING btree ("familias_id");
  CREATE INDEX "actualidad_rels_prog_reg_id_idx" ON "actualidad_rels" USING btree ("prog_reg_id");
  CREATE INDEX "actualidad_rels_etiquetas_id_idx" ON "actualidad_rels" USING btree ("etiquetas_id");
  CREATE INDEX "_act_premiados_v_order_idx" ON "_act_premiados_v" USING btree ("_order");
  CREATE INDEX "_act_premiados_v_parent_id_idx" ON "_act_premiados_v" USING btree ("_parent_id");
  CREATE INDEX "_actualidad_v_parent_idx" ON "_actualidad_v" USING btree ("parent_id");
  CREATE INDEX "_actualidad_v_version_version_slug_idx" ON "_actualidad_v" USING btree ("version_slug");
  CREATE INDEX "_actualidad_v_version_version_imagen_idx" ON "_actualidad_v" USING btree ("version_imagen_id");
  CREATE INDEX "_actualidad_v_version_datos_actividad_version_datos_acti_idx" ON "_actualidad_v" USING btree ("version_datos_actividad_espacio_escuela_id");
  CREATE INDEX "_actualidad_v_version_datos_premio_convocatoria_version__idx" ON "_actualidad_v" USING btree ("version_datos_premio_convocatoria_proyecto_vinculado_id");
  CREATE INDEX "_actualidad_v_version_version_partner_relacionado_idx" ON "_actualidad_v" USING btree ("version_partner_relacionado_id");
  CREATE INDEX "_actualidad_v_version_version_curso_academico_idx" ON "_actualidad_v" USING btree ("version_curso_academico_id");
  CREATE INDEX "_actualidad_v_version_origen_migracion_version_origen_mi_idx" ON "_actualidad_v" USING btree ("version_origen_migracion_source_key");
  CREATE INDEX "_actualidad_v_version_version_updated_at_idx" ON "_actualidad_v" USING btree ("version_updated_at");
  CREATE INDEX "_actualidad_v_version_version_created_at_idx" ON "_actualidad_v" USING btree ("version_created_at");
  CREATE INDEX "_actualidad_v_version_version__status_idx" ON "_actualidad_v" USING btree ("version__status");
  CREATE INDEX "_actualidad_v_created_at_idx" ON "_actualidad_v" USING btree ("created_at");
  CREATE INDEX "_actualidad_v_updated_at_idx" ON "_actualidad_v" USING btree ("updated_at");
  CREATE INDEX "_actualidad_v_snapshot_idx" ON "_actualidad_v" USING btree ("snapshot");
  CREATE INDEX "_actualidad_v_published_locale_idx" ON "_actualidad_v" USING btree ("published_locale");
  CREATE INDEX "_actualidad_v_latest_idx" ON "_actualidad_v" USING btree ("latest");
  CREATE INDEX "_actualidad_v_autosave_idx" ON "_actualidad_v" USING btree ("autosave");
  CREATE INDEX "_actualidad_v_version_meta_version_meta_image_idx" ON "_actualidad_v_locales" USING btree ("version_meta_image_id","_locale");
  CREATE UNIQUE INDEX "_actualidad_v_locales_locale_parent_id_unique" ON "_actualidad_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_actualidad_v_locales_parent_id_idx" ON "_actualidad_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_actualidad_v_rels_order_idx" ON "_actualidad_v_rels" USING btree ("order");
  CREATE INDEX "_actualidad_v_rels_parent_idx" ON "_actualidad_v_rels" USING btree ("parent_id");
  CREATE INDEX "_actualidad_v_rels_path_idx" ON "_actualidad_v_rels" USING btree ("path");
  CREATE INDEX "_actualidad_v_rels_media_id_idx" ON "_actualidad_v_rels" USING btree ("media_id");
  CREATE INDEX "_actualidad_v_rels_documentos_id_idx" ON "_actualidad_v_rels" USING btree ("documentos_id");
  CREATE INDEX "_actualidad_v_rels_familias_id_idx" ON "_actualidad_v_rels" USING btree ("familias_id");
  CREATE INDEX "_actualidad_v_rels_prog_reg_id_idx" ON "_actualidad_v_rels" USING btree ("prog_reg_id");
  CREATE INDEX "_actualidad_v_rels_etiquetas_id_idx" ON "_actualidad_v_rels" USING btree ("etiquetas_id");
  CREATE INDEX "proyectos_autores_order_idx" ON "proyectos_autores" USING btree ("_order");
  CREATE INDEX "proyectos_autores_parent_id_idx" ON "proyectos_autores" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "proyectos_slug_idx" ON "proyectos" USING btree ("slug");
  CREATE INDEX "proyectos_programa_idx" ON "proyectos" USING btree ("programa_id");
  CREATE INDEX "proyectos_curso_academico_idx" ON "proyectos" USING btree ("curso_academico_id");
  CREATE INDEX "proyectos_modulo_idx" ON "proyectos" USING btree ("modulo_id");
  CREATE INDEX "proyectos_familia_idx" ON "proyectos" USING btree ("familia_id");
  CREATE INDEX "proyectos_imagen_principal_idx" ON "proyectos" USING btree ("imagen_principal_id");
  CREATE INDEX "proyectos_memoria_idx" ON "proyectos" USING btree ("memoria_id");
  CREATE INDEX "proyectos_origen_migracion_origen_migracion_source_key_idx" ON "proyectos" USING btree ("origen_migracion_source_key");
  CREATE INDEX "proyectos_updated_at_idx" ON "proyectos" USING btree ("updated_at");
  CREATE INDEX "proyectos_created_at_idx" ON "proyectos" USING btree ("created_at");
  CREATE INDEX "proyectos__status_idx" ON "proyectos" USING btree ("_status");
  CREATE INDEX "proyectos_meta_meta_image_idx" ON "proyectos_locales" USING btree ("meta_image_id","_locale");
  CREATE UNIQUE INDEX "proyectos_locales_locale_parent_id_unique" ON "proyectos_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "proyectos_locales_parent_id_idx" ON "proyectos_locales" USING btree ("_parent_id");
  CREATE INDEX "proyectos_rels_order_idx" ON "proyectos_rels" USING btree ("order");
  CREATE INDEX "proyectos_rels_parent_idx" ON "proyectos_rels" USING btree ("parent_id");
  CREATE INDEX "proyectos_rels_path_idx" ON "proyectos_rels" USING btree ("path");
  CREATE INDEX "proyectos_rels_personal_id_idx" ON "proyectos_rels" USING btree ("personal_id");
  CREATE INDEX "proyectos_rels_media_id_idx" ON "proyectos_rels" USING btree ("media_id");
  CREATE INDEX "proyectos_rels_etiquetas_id_idx" ON "proyectos_rels" USING btree ("etiquetas_id");
  CREATE INDEX "_proyectos_v_version_autores_order_idx" ON "_proyectos_v_version_autores" USING btree ("_order");
  CREATE INDEX "_proyectos_v_version_autores_parent_id_idx" ON "_proyectos_v_version_autores" USING btree ("_parent_id");
  CREATE INDEX "_proyectos_v_parent_idx" ON "_proyectos_v" USING btree ("parent_id");
  CREATE INDEX "_proyectos_v_version_version_slug_idx" ON "_proyectos_v" USING btree ("version_slug");
  CREATE INDEX "_proyectos_v_version_version_programa_idx" ON "_proyectos_v" USING btree ("version_programa_id");
  CREATE INDEX "_proyectos_v_version_version_curso_academico_idx" ON "_proyectos_v" USING btree ("version_curso_academico_id");
  CREATE INDEX "_proyectos_v_version_version_modulo_idx" ON "_proyectos_v" USING btree ("version_modulo_id");
  CREATE INDEX "_proyectos_v_version_version_familia_idx" ON "_proyectos_v" USING btree ("version_familia_id");
  CREATE INDEX "_proyectos_v_version_version_imagen_principal_idx" ON "_proyectos_v" USING btree ("version_imagen_principal_id");
  CREATE INDEX "_proyectos_v_version_version_memoria_idx" ON "_proyectos_v" USING btree ("version_memoria_id");
  CREATE INDEX "_proyectos_v_version_origen_migracion_version_origen_mig_idx" ON "_proyectos_v" USING btree ("version_origen_migracion_source_key");
  CREATE INDEX "_proyectos_v_version_version_updated_at_idx" ON "_proyectos_v" USING btree ("version_updated_at");
  CREATE INDEX "_proyectos_v_version_version_created_at_idx" ON "_proyectos_v" USING btree ("version_created_at");
  CREATE INDEX "_proyectos_v_version_version__status_idx" ON "_proyectos_v" USING btree ("version__status");
  CREATE INDEX "_proyectos_v_created_at_idx" ON "_proyectos_v" USING btree ("created_at");
  CREATE INDEX "_proyectos_v_updated_at_idx" ON "_proyectos_v" USING btree ("updated_at");
  CREATE INDEX "_proyectos_v_snapshot_idx" ON "_proyectos_v" USING btree ("snapshot");
  CREATE INDEX "_proyectos_v_published_locale_idx" ON "_proyectos_v" USING btree ("published_locale");
  CREATE INDEX "_proyectos_v_latest_idx" ON "_proyectos_v" USING btree ("latest");
  CREATE INDEX "_proyectos_v_autosave_idx" ON "_proyectos_v" USING btree ("autosave");
  CREATE INDEX "_proyectos_v_version_meta_version_meta_image_idx" ON "_proyectos_v_locales" USING btree ("version_meta_image_id","_locale");
  CREATE UNIQUE INDEX "_proyectos_v_locales_locale_parent_id_unique" ON "_proyectos_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_proyectos_v_locales_parent_id_idx" ON "_proyectos_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_proyectos_v_rels_order_idx" ON "_proyectos_v_rels" USING btree ("order");
  CREATE INDEX "_proyectos_v_rels_parent_idx" ON "_proyectos_v_rels" USING btree ("parent_id");
  CREATE INDEX "_proyectos_v_rels_path_idx" ON "_proyectos_v_rels" USING btree ("path");
  CREATE INDEX "_proyectos_v_rels_personal_id_idx" ON "_proyectos_v_rels" USING btree ("personal_id");
  CREATE INDEX "_proyectos_v_rels_media_id_idx" ON "_proyectos_v_rels" USING btree ("media_id");
  CREATE INDEX "_proyectos_v_rels_etiquetas_id_idx" ON "_proyectos_v_rels" USING btree ("etiquetas_id");
  CREATE UNIQUE INDEX "partners_slug_idx" ON "partners" USING btree ("slug");
  CREATE INDEX "partners_logo_idx" ON "partners" USING btree ("logo_id");
  CREATE INDEX "partners_fact_sheet_idx" ON "partners" USING btree ("fact_sheet_id");
  CREATE INDEX "partners_origen_migracion_origen_migracion_source_key_idx" ON "partners" USING btree ("origen_migracion_source_key");
  CREATE INDEX "partners_updated_at_idx" ON "partners" USING btree ("updated_at");
  CREATE INDEX "partners_created_at_idx" ON "partners" USING btree ("created_at");
  CREATE UNIQUE INDEX "partners_locales_locale_parent_id_unique" ON "partners_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "partners_locales_parent_id_idx" ON "partners_locales" USING btree ("_parent_id");
  CREATE INDEX "partners_rels_order_idx" ON "partners_rels" USING btree ("order");
  CREATE INDEX "partners_rels_parent_idx" ON "partners_rels" USING btree ("parent_id");
  CREATE INDEX "partners_rels_path_idx" ON "partners_rels" USING btree ("path");
  CREATE INDEX "partners_rels_familias_id_idx" ON "partners_rels" USING btree ("familias_id");
  CREATE INDEX "partners_rels_prog_reg_id_idx" ON "partners_rels" USING btree ("prog_reg_id");
  CREATE INDEX "candidaturas_programa_idx" ON "candidaturas" USING btree ("programa_id");
  CREATE INDEX "candidaturas_updated_at_idx" ON "candidaturas" USING btree ("updated_at");
  CREATE INDEX "candidaturas_created_at_idx" ON "candidaturas" USING btree ("created_at");
  CREATE UNIQUE INDEX "candidaturas_filename_idx" ON "candidaturas" USING btree ("filename");
  CREATE INDEX "ofertas_bolsa_updated_at_idx" ON "ofertas_bolsa" USING btree ("updated_at");
  CREATE INDEX "ofertas_bolsa_created_at_idx" ON "ofertas_bolsa" USING btree ("created_at");
  CREATE INDEX "ofertas_bolsa_rels_order_idx" ON "ofertas_bolsa_rels" USING btree ("order");
  CREATE INDEX "ofertas_bolsa_rels_parent_idx" ON "ofertas_bolsa_rels" USING btree ("parent_id");
  CREATE INDEX "ofertas_bolsa_rels_path_idx" ON "ofertas_bolsa_rels" USING btree ("path");
  CREATE INDEX "ofertas_bolsa_rels_prog_reg_id_idx" ON "ofertas_bolsa_rels" USING btree ("prog_reg_id");
  CREATE INDEX "pages_blocks_hero_order_idx" ON "pages_blocks_hero" USING btree ("_order");
  CREATE INDEX "pages_blocks_hero_parent_id_idx" ON "pages_blocks_hero" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_hero_path_idx" ON "pages_blocks_hero" USING btree ("_path");
  CREATE INDEX "pages_blocks_hero_locale_idx" ON "pages_blocks_hero" USING btree ("_locale");
  CREATE INDEX "pages_blocks_hero_imagen_idx" ON "pages_blocks_hero" USING btree ("imagen_id");
  CREATE INDEX "pages_blocks_texto_rico_order_idx" ON "pages_blocks_texto_rico" USING btree ("_order");
  CREATE INDEX "pages_blocks_texto_rico_parent_id_idx" ON "pages_blocks_texto_rico" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_texto_rico_path_idx" ON "pages_blocks_texto_rico" USING btree ("_path");
  CREATE INDEX "pages_blocks_texto_rico_locale_idx" ON "pages_blocks_texto_rico" USING btree ("_locale");
  CREATE INDEX "blk_ficha_filas_order_idx" ON "blk_ficha_filas" USING btree ("_order");
  CREATE INDEX "blk_ficha_filas_parent_id_idx" ON "blk_ficha_filas" USING btree ("_parent_id");
  CREATE INDEX "blk_ficha_filas_locale_idx" ON "blk_ficha_filas" USING btree ("_locale");
  CREATE INDEX "blk_ficha_order_idx" ON "blk_ficha" USING btree ("_order");
  CREATE INDEX "blk_ficha_parent_id_idx" ON "blk_ficha" USING btree ("_parent_id");
  CREATE INDEX "blk_ficha_path_idx" ON "blk_ficha" USING btree ("_path");
  CREATE INDEX "blk_ficha_locale_idx" ON "blk_ficha" USING btree ("_locale");
  CREATE INDEX "pages_blocks_lista_documentos_order_idx" ON "pages_blocks_lista_documentos" USING btree ("_order");
  CREATE INDEX "pages_blocks_lista_documentos_parent_id_idx" ON "pages_blocks_lista_documentos" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_lista_documentos_path_idx" ON "pages_blocks_lista_documentos" USING btree ("_path");
  CREATE INDEX "pages_blocks_lista_documentos_locale_idx" ON "pages_blocks_lista_documentos" USING btree ("_locale");
  CREATE INDEX "blk_act_order_idx" ON "blk_act" USING btree ("_order");
  CREATE INDEX "blk_act_parent_id_idx" ON "blk_act" USING btree ("_parent_id");
  CREATE INDEX "blk_act_path_idx" ON "blk_act" USING btree ("_path");
  CREATE INDEX "blk_act_locale_idx" ON "blk_act" USING btree ("_locale");
  CREATE INDEX "blk_act_familia_idx" ON "blk_act" USING btree ("familia_id");
  CREATE INDEX "pages_blocks_lista_programas_order_idx" ON "pages_blocks_lista_programas" USING btree ("_order");
  CREATE INDEX "pages_blocks_lista_programas_parent_id_idx" ON "pages_blocks_lista_programas" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_lista_programas_path_idx" ON "pages_blocks_lista_programas" USING btree ("_path");
  CREATE INDEX "pages_blocks_lista_programas_locale_idx" ON "pages_blocks_lista_programas" USING btree ("_locale");
  CREATE INDEX "pages_blocks_lista_programas_familia_idx" ON "pages_blocks_lista_programas" USING btree ("familia_id");
  CREATE INDEX "blk_tram_order_idx" ON "blk_tram" USING btree ("_order");
  CREATE INDEX "blk_tram_parent_id_idx" ON "blk_tram" USING btree ("_parent_id");
  CREATE INDEX "blk_tram_path_idx" ON "blk_tram" USING btree ("_path");
  CREATE INDEX "blk_tram_locale_idx" ON "blk_tram" USING btree ("_locale");
  CREATE INDEX "pages_blocks_galeria_order_idx" ON "pages_blocks_galeria" USING btree ("_order");
  CREATE INDEX "pages_blocks_galeria_parent_id_idx" ON "pages_blocks_galeria" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_galeria_path_idx" ON "pages_blocks_galeria" USING btree ("_path");
  CREATE INDEX "pages_blocks_galeria_locale_idx" ON "pages_blocks_galeria" USING btree ("_locale");
  CREATE INDEX "pages_blocks_acordeon_items_order_idx" ON "pages_blocks_acordeon_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_acordeon_items_parent_id_idx" ON "pages_blocks_acordeon_items" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_acordeon_items_locale_idx" ON "pages_blocks_acordeon_items" USING btree ("_locale");
  CREATE INDEX "pages_blocks_acordeon_order_idx" ON "pages_blocks_acordeon" USING btree ("_order");
  CREATE INDEX "pages_blocks_acordeon_parent_id_idx" ON "pages_blocks_acordeon" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_acordeon_path_idx" ON "pages_blocks_acordeon" USING btree ("_path");
  CREATE INDEX "pages_blocks_acordeon_locale_idx" ON "pages_blocks_acordeon" USING btree ("_locale");
  CREATE INDEX "pages_blocks_enlaces_items_order_idx" ON "pages_blocks_enlaces_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_enlaces_items_parent_id_idx" ON "pages_blocks_enlaces_items" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_enlaces_items_locale_idx" ON "pages_blocks_enlaces_items" USING btree ("_locale");
  CREATE INDEX "pages_blocks_enlaces_order_idx" ON "pages_blocks_enlaces" USING btree ("_order");
  CREATE INDEX "pages_blocks_enlaces_parent_id_idx" ON "pages_blocks_enlaces" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_enlaces_path_idx" ON "pages_blocks_enlaces" USING btree ("_path");
  CREATE INDEX "pages_blocks_enlaces_locale_idx" ON "pages_blocks_enlaces" USING btree ("_locale");
  CREATE INDEX "pages_blocks_lista_partners_order_idx" ON "pages_blocks_lista_partners" USING btree ("_order");
  CREATE INDEX "pages_blocks_lista_partners_parent_id_idx" ON "pages_blocks_lista_partners" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_lista_partners_path_idx" ON "pages_blocks_lista_partners" USING btree ("_path");
  CREATE INDEX "pages_blocks_lista_partners_locale_idx" ON "pages_blocks_lista_partners" USING btree ("_locale");
  CREATE INDEX "cierre_links_order_idx" ON "cierre_links" USING btree ("_order");
  CREATE INDEX "cierre_links_parent_id_idx" ON "cierre_links" USING btree ("_parent_id");
  CREATE INDEX "pages_breadcrumbs_order_idx" ON "pages_breadcrumbs" USING btree ("_order");
  CREATE INDEX "pages_breadcrumbs_parent_id_idx" ON "pages_breadcrumbs" USING btree ("_parent_id");
  CREATE INDEX "pages_breadcrumbs_locale_idx" ON "pages_breadcrumbs" USING btree ("_locale");
  CREATE INDEX "pages_breadcrumbs_doc_idx" ON "pages_breadcrumbs" USING btree ("doc_id");
  CREATE INDEX "pages_slug_idx" ON "pages" USING btree ("slug");
  CREATE INDEX "pages_origen_migracion_origen_migracion_source_key_idx" ON "pages" USING btree ("origen_migracion_source_key");
  CREATE INDEX "pages_parent_idx" ON "pages" USING btree ("parent_id");
  CREATE INDEX "pages_updated_at_idx" ON "pages" USING btree ("updated_at");
  CREATE INDEX "pages_created_at_idx" ON "pages" USING btree ("created_at");
  CREATE INDEX "pages__status_idx" ON "pages" USING btree ("_status");
  CREATE INDEX "pages_meta_meta_image_idx" ON "pages_locales" USING btree ("meta_image_id","_locale");
  CREATE UNIQUE INDEX "pages_locales_locale_parent_id_unique" ON "pages_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_locales_parent_id_idx" ON "pages_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_rels_order_idx" ON "pages_rels" USING btree ("order");
  CREATE INDEX "pages_rels_parent_idx" ON "pages_rels" USING btree ("parent_id");
  CREATE INDEX "pages_rels_path_idx" ON "pages_rels" USING btree ("path");
  CREATE INDEX "pages_rels_locale_idx" ON "pages_rels" USING btree ("locale");
  CREATE INDEX "pages_rels_documentos_id_idx" ON "pages_rels" USING btree ("documentos_id","locale");
  CREATE INDEX "pages_rels_media_id_idx" ON "pages_rels" USING btree ("media_id","locale");
  CREATE INDEX "pages_rels_pages_id_idx" ON "pages_rels" USING btree ("pages_id","locale");
  CREATE INDEX "pages_rels_prog_reg_id_idx" ON "pages_rels" USING btree ("prog_reg_id","locale");
  CREATE INDEX "pages_rels_tramites_id_idx" ON "pages_rels" USING btree ("tramites_id","locale");
  CREATE INDEX "pages_rels_avisos_id_idx" ON "pages_rels" USING btree ("avisos_id","locale");
  CREATE INDEX "pages_rels_actualidad_id_idx" ON "pages_rels" USING btree ("actualidad_id","locale");
  CREATE INDEX "pages_rels_proyectos_id_idx" ON "pages_rels" USING btree ("proyectos_id","locale");
  CREATE INDEX "pages_rels_espacios_id_idx" ON "pages_rels" USING btree ("espacios_id","locale");
  CREATE INDEX "pages_rels_cursos_cortos_id_idx" ON "pages_rels" USING btree ("cursos_cortos_id","locale");
  CREATE INDEX "_pages_v_blocks_hero_order_idx" ON "_pages_v_blocks_hero" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_hero_parent_id_idx" ON "_pages_v_blocks_hero" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_hero_path_idx" ON "_pages_v_blocks_hero" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_hero_locale_idx" ON "_pages_v_blocks_hero" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_hero_imagen_idx" ON "_pages_v_blocks_hero" USING btree ("imagen_id");
  CREATE INDEX "_pages_v_blocks_texto_rico_order_idx" ON "_pages_v_blocks_texto_rico" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_texto_rico_parent_id_idx" ON "_pages_v_blocks_texto_rico" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_texto_rico_path_idx" ON "_pages_v_blocks_texto_rico" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_texto_rico_locale_idx" ON "_pages_v_blocks_texto_rico" USING btree ("_locale");
  CREATE INDEX "_blk_ficha_v_filas_order_idx" ON "_blk_ficha_v_filas" USING btree ("_order");
  CREATE INDEX "_blk_ficha_v_filas_parent_id_idx" ON "_blk_ficha_v_filas" USING btree ("_parent_id");
  CREATE INDEX "_blk_ficha_v_filas_locale_idx" ON "_blk_ficha_v_filas" USING btree ("_locale");
  CREATE INDEX "_blk_ficha_v_order_idx" ON "_blk_ficha_v" USING btree ("_order");
  CREATE INDEX "_blk_ficha_v_parent_id_idx" ON "_blk_ficha_v" USING btree ("_parent_id");
  CREATE INDEX "_blk_ficha_v_path_idx" ON "_blk_ficha_v" USING btree ("_path");
  CREATE INDEX "_blk_ficha_v_locale_idx" ON "_blk_ficha_v" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_lista_documentos_order_idx" ON "_pages_v_blocks_lista_documentos" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_lista_documentos_parent_id_idx" ON "_pages_v_blocks_lista_documentos" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_lista_documentos_path_idx" ON "_pages_v_blocks_lista_documentos" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_lista_documentos_locale_idx" ON "_pages_v_blocks_lista_documentos" USING btree ("_locale");
  CREATE INDEX "_blk_act_v_order_idx" ON "_blk_act_v" USING btree ("_order");
  CREATE INDEX "_blk_act_v_parent_id_idx" ON "_blk_act_v" USING btree ("_parent_id");
  CREATE INDEX "_blk_act_v_path_idx" ON "_blk_act_v" USING btree ("_path");
  CREATE INDEX "_blk_act_v_locale_idx" ON "_blk_act_v" USING btree ("_locale");
  CREATE INDEX "_blk_act_v_familia_idx" ON "_blk_act_v" USING btree ("familia_id");
  CREATE INDEX "_pages_v_blocks_lista_programas_order_idx" ON "_pages_v_blocks_lista_programas" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_lista_programas_parent_id_idx" ON "_pages_v_blocks_lista_programas" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_lista_programas_path_idx" ON "_pages_v_blocks_lista_programas" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_lista_programas_locale_idx" ON "_pages_v_blocks_lista_programas" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_lista_programas_familia_idx" ON "_pages_v_blocks_lista_programas" USING btree ("familia_id");
  CREATE INDEX "_blk_tram_v_order_idx" ON "_blk_tram_v" USING btree ("_order");
  CREATE INDEX "_blk_tram_v_parent_id_idx" ON "_blk_tram_v" USING btree ("_parent_id");
  CREATE INDEX "_blk_tram_v_path_idx" ON "_blk_tram_v" USING btree ("_path");
  CREATE INDEX "_blk_tram_v_locale_idx" ON "_blk_tram_v" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_galeria_order_idx" ON "_pages_v_blocks_galeria" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_galeria_parent_id_idx" ON "_pages_v_blocks_galeria" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_galeria_path_idx" ON "_pages_v_blocks_galeria" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_galeria_locale_idx" ON "_pages_v_blocks_galeria" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_acordeon_items_order_idx" ON "_pages_v_blocks_acordeon_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_acordeon_items_parent_id_idx" ON "_pages_v_blocks_acordeon_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_acordeon_items_locale_idx" ON "_pages_v_blocks_acordeon_items" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_acordeon_order_idx" ON "_pages_v_blocks_acordeon" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_acordeon_parent_id_idx" ON "_pages_v_blocks_acordeon" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_acordeon_path_idx" ON "_pages_v_blocks_acordeon" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_acordeon_locale_idx" ON "_pages_v_blocks_acordeon" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_enlaces_items_order_idx" ON "_pages_v_blocks_enlaces_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_enlaces_items_parent_id_idx" ON "_pages_v_blocks_enlaces_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_enlaces_items_locale_idx" ON "_pages_v_blocks_enlaces_items" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_enlaces_order_idx" ON "_pages_v_blocks_enlaces" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_enlaces_parent_id_idx" ON "_pages_v_blocks_enlaces" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_enlaces_path_idx" ON "_pages_v_blocks_enlaces" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_enlaces_locale_idx" ON "_pages_v_blocks_enlaces" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_lista_partners_order_idx" ON "_pages_v_blocks_lista_partners" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_lista_partners_parent_id_idx" ON "_pages_v_blocks_lista_partners" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_lista_partners_path_idx" ON "_pages_v_blocks_lista_partners" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_lista_partners_locale_idx" ON "_pages_v_blocks_lista_partners" USING btree ("_locale");
  CREATE INDEX "_cierre_links_v_order_idx" ON "_cierre_links_v" USING btree ("_order");
  CREATE INDEX "_cierre_links_v_parent_id_idx" ON "_cierre_links_v" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_version_breadcrumbs_order_idx" ON "_pages_v_version_breadcrumbs" USING btree ("_order");
  CREATE INDEX "_pages_v_version_breadcrumbs_parent_id_idx" ON "_pages_v_version_breadcrumbs" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_version_breadcrumbs_locale_idx" ON "_pages_v_version_breadcrumbs" USING btree ("_locale");
  CREATE INDEX "_pages_v_version_breadcrumbs_doc_idx" ON "_pages_v_version_breadcrumbs" USING btree ("doc_id");
  CREATE INDEX "_pages_v_parent_idx" ON "_pages_v" USING btree ("parent_id");
  CREATE INDEX "_pages_v_version_version_slug_idx" ON "_pages_v" USING btree ("version_slug");
  CREATE INDEX "_pages_v_version_origen_migracion_version_origen_migraci_idx" ON "_pages_v" USING btree ("version_origen_migracion_source_key");
  CREATE INDEX "_pages_v_version_version_parent_idx" ON "_pages_v" USING btree ("version_parent_id");
  CREATE INDEX "_pages_v_version_version_updated_at_idx" ON "_pages_v" USING btree ("version_updated_at");
  CREATE INDEX "_pages_v_version_version_created_at_idx" ON "_pages_v" USING btree ("version_created_at");
  CREATE INDEX "_pages_v_version_version__status_idx" ON "_pages_v" USING btree ("version__status");
  CREATE INDEX "_pages_v_created_at_idx" ON "_pages_v" USING btree ("created_at");
  CREATE INDEX "_pages_v_updated_at_idx" ON "_pages_v" USING btree ("updated_at");
  CREATE INDEX "_pages_v_snapshot_idx" ON "_pages_v" USING btree ("snapshot");
  CREATE INDEX "_pages_v_published_locale_idx" ON "_pages_v" USING btree ("published_locale");
  CREATE INDEX "_pages_v_latest_idx" ON "_pages_v" USING btree ("latest");
  CREATE INDEX "_pages_v_autosave_idx" ON "_pages_v" USING btree ("autosave");
  CREATE INDEX "_pages_v_version_meta_version_meta_image_idx" ON "_pages_v_locales" USING btree ("version_meta_image_id","_locale");
  CREATE UNIQUE INDEX "_pages_v_locales_locale_parent_id_unique" ON "_pages_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_locales_parent_id_idx" ON "_pages_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_rels_order_idx" ON "_pages_v_rels" USING btree ("order");
  CREATE INDEX "_pages_v_rels_parent_idx" ON "_pages_v_rels" USING btree ("parent_id");
  CREATE INDEX "_pages_v_rels_path_idx" ON "_pages_v_rels" USING btree ("path");
  CREATE INDEX "_pages_v_rels_locale_idx" ON "_pages_v_rels" USING btree ("locale");
  CREATE INDEX "_pages_v_rels_documentos_id_idx" ON "_pages_v_rels" USING btree ("documentos_id","locale");
  CREATE INDEX "_pages_v_rels_media_id_idx" ON "_pages_v_rels" USING btree ("media_id","locale");
  CREATE INDEX "_pages_v_rels_pages_id_idx" ON "_pages_v_rels" USING btree ("pages_id","locale");
  CREATE INDEX "_pages_v_rels_prog_reg_id_idx" ON "_pages_v_rels" USING btree ("prog_reg_id","locale");
  CREATE INDEX "_pages_v_rels_tramites_id_idx" ON "_pages_v_rels" USING btree ("tramites_id","locale");
  CREATE INDEX "_pages_v_rels_avisos_id_idx" ON "_pages_v_rels" USING btree ("avisos_id","locale");
  CREATE INDEX "_pages_v_rels_actualidad_id_idx" ON "_pages_v_rels" USING btree ("actualidad_id","locale");
  CREATE INDEX "_pages_v_rels_proyectos_id_idx" ON "_pages_v_rels" USING btree ("proyectos_id","locale");
  CREATE INDEX "_pages_v_rels_espacios_id_idx" ON "_pages_v_rels" USING btree ("espacios_id","locale");
  CREATE INDEX "_pages_v_rels_cursos_cortos_id_idx" ON "_pages_v_rels" USING btree ("cursos_cortos_id","locale");
  CREATE UNIQUE INDEX "cap_hist_slug_idx" ON "cap_hist" USING btree ("slug");
  CREATE INDEX "cap_hist_imagen_destacada_idx" ON "cap_hist" USING btree ("imagen_destacada_id");
  CREATE INDEX "cap_hist_origen_migracion_origen_migracion_source_key_idx" ON "cap_hist" USING btree ("origen_migracion_source_key");
  CREATE INDEX "cap_hist_updated_at_idx" ON "cap_hist" USING btree ("updated_at");
  CREATE INDEX "cap_hist_created_at_idx" ON "cap_hist" USING btree ("created_at");
  CREATE INDEX "cap_hist__status_idx" ON "cap_hist" USING btree ("_status");
  CREATE UNIQUE INDEX "cap_hist_locales_locale_parent_id_unique" ON "cap_hist_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "cap_hist_locales_parent_id_idx" ON "cap_hist_locales" USING btree ("_parent_id");
  CREATE INDEX "_cap_hist_v_parent_idx" ON "_cap_hist_v" USING btree ("parent_id");
  CREATE INDEX "_cap_hist_v_version_version_slug_idx" ON "_cap_hist_v" USING btree ("version_slug");
  CREATE INDEX "_cap_hist_v_version_version_imagen_destacada_idx" ON "_cap_hist_v" USING btree ("version_imagen_destacada_id");
  CREATE INDEX "_cap_hist_v_version_origen_migracion_version_origen_migr_idx" ON "_cap_hist_v" USING btree ("version_origen_migracion_source_key");
  CREATE INDEX "_cap_hist_v_version_version_updated_at_idx" ON "_cap_hist_v" USING btree ("version_updated_at");
  CREATE INDEX "_cap_hist_v_version_version_created_at_idx" ON "_cap_hist_v" USING btree ("version_created_at");
  CREATE INDEX "_cap_hist_v_version_version__status_idx" ON "_cap_hist_v" USING btree ("version__status");
  CREATE INDEX "_cap_hist_v_created_at_idx" ON "_cap_hist_v" USING btree ("created_at");
  CREATE INDEX "_cap_hist_v_updated_at_idx" ON "_cap_hist_v" USING btree ("updated_at");
  CREATE INDEX "_cap_hist_v_snapshot_idx" ON "_cap_hist_v" USING btree ("snapshot");
  CREATE INDEX "_cap_hist_v_published_locale_idx" ON "_cap_hist_v" USING btree ("published_locale");
  CREATE INDEX "_cap_hist_v_latest_idx" ON "_cap_hist_v" USING btree ("latest");
  CREATE INDEX "_cap_hist_v_autosave_idx" ON "_cap_hist_v" USING btree ("autosave");
  CREATE UNIQUE INDEX "_cap_hist_v_locales_locale_parent_id_unique" ON "_cap_hist_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_cap_hist_v_locales_parent_id_idx" ON "_cap_hist_v_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "publicaciones_slug_idx" ON "publicaciones" USING btree ("slug");
  CREATE INDEX "publicaciones_portada_idx" ON "publicaciones" USING btree ("portada_id");
  CREATE INDEX "publicaciones_documento_pdf_idx" ON "publicaciones" USING btree ("documento_pdf_id");
  CREATE INDEX "publicaciones_origen_migracion_origen_migracion_source_k_idx" ON "publicaciones" USING btree ("origen_migracion_source_key");
  CREATE INDEX "publicaciones_updated_at_idx" ON "publicaciones" USING btree ("updated_at");
  CREATE INDEX "publicaciones_created_at_idx" ON "publicaciones" USING btree ("created_at");
  CREATE INDEX "publicaciones__status_idx" ON "publicaciones" USING btree ("_status");
  CREATE UNIQUE INDEX "publicaciones_locales_locale_parent_id_unique" ON "publicaciones_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "publicaciones_locales_parent_id_idx" ON "publicaciones_locales" USING btree ("_parent_id");
  CREATE INDEX "_publicaciones_v_parent_idx" ON "_publicaciones_v" USING btree ("parent_id");
  CREATE INDEX "_publicaciones_v_version_version_slug_idx" ON "_publicaciones_v" USING btree ("version_slug");
  CREATE INDEX "_publicaciones_v_version_version_portada_idx" ON "_publicaciones_v" USING btree ("version_portada_id");
  CREATE INDEX "_publicaciones_v_version_version_documento_pdf_idx" ON "_publicaciones_v" USING btree ("version_documento_pdf_id");
  CREATE INDEX "_publicaciones_v_version_origen_migracion_version_origen_idx" ON "_publicaciones_v" USING btree ("version_origen_migracion_source_key");
  CREATE INDEX "_publicaciones_v_version_version_updated_at_idx" ON "_publicaciones_v" USING btree ("version_updated_at");
  CREATE INDEX "_publicaciones_v_version_version_created_at_idx" ON "_publicaciones_v" USING btree ("version_created_at");
  CREATE INDEX "_publicaciones_v_version_version__status_idx" ON "_publicaciones_v" USING btree ("version__status");
  CREATE INDEX "_publicaciones_v_created_at_idx" ON "_publicaciones_v" USING btree ("created_at");
  CREATE INDEX "_publicaciones_v_updated_at_idx" ON "_publicaciones_v" USING btree ("updated_at");
  CREATE INDEX "_publicaciones_v_snapshot_idx" ON "_publicaciones_v" USING btree ("snapshot");
  CREATE INDEX "_publicaciones_v_published_locale_idx" ON "_publicaciones_v" USING btree ("published_locale");
  CREATE INDEX "_publicaciones_v_latest_idx" ON "_publicaciones_v" USING btree ("latest");
  CREATE INDEX "_publicaciones_v_autosave_idx" ON "_publicaciones_v" USING btree ("autosave");
  CREATE UNIQUE INDEX "_publicaciones_v_locales_locale_parent_id_unique" ON "_publicaciones_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_publicaciones_v_locales_parent_id_idx" ON "_publicaciones_v_locales" USING btree ("_parent_id");
  CREATE INDEX "documentos_numero_impreso_idx" ON "documentos" USING btree ("numero_impreso");
  CREATE INDEX "documentos_codigo_permanente_idx" ON "documentos" USING btree ("codigo_permanente");
  CREATE INDEX "documentos_curso_academico_idx" ON "documentos" USING btree ("curso_academico_id");
  CREATE INDEX "documentos_origen_migracion_origen_migracion_source_key_idx" ON "documentos" USING btree ("origen_migracion_source_key");
  CREATE INDEX "documentos_updated_at_idx" ON "documentos" USING btree ("updated_at");
  CREATE INDEX "documentos_created_at_idx" ON "documentos" USING btree ("created_at");
  CREATE UNIQUE INDEX "documentos_filename_idx" ON "documentos" USING btree ("filename");
  CREATE UNIQUE INDEX "documentos_locales_locale_parent_id_unique" ON "documentos_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "documentos_locales_parent_id_idx" ON "documentos_locales" USING btree ("_parent_id");
  CREATE INDEX "documentos_rels_order_idx" ON "documentos_rels" USING btree ("order");
  CREATE INDEX "documentos_rels_parent_idx" ON "documentos_rels" USING btree ("parent_id");
  CREATE INDEX "documentos_rels_path_idx" ON "documentos_rels" USING btree ("path");
  CREATE INDEX "documentos_rels_familias_id_idx" ON "documentos_rels" USING btree ("familias_id");
  CREATE INDEX "documentos_rels_prog_reg_id_idx" ON "documentos_rels" USING btree ("prog_reg_id");
  CREATE INDEX "media_origen_migracion_origen_migracion_source_key_idx" ON "media" USING btree ("origen_migracion_source_key");
  CREATE INDEX "media_updated_at_idx" ON "media" USING btree ("updated_at");
  CREATE INDEX "media_created_at_idx" ON "media" USING btree ("created_at");
  CREATE UNIQUE INDEX "media_filename_idx" ON "media" USING btree ("filename");
  CREATE INDEX "media_sizes_thumbnail_sizes_thumbnail_filename_idx" ON "media" USING btree ("sizes_thumbnail_filename");
  CREATE INDEX "media_sizes_card_sizes_card_filename_idx" ON "media" USING btree ("sizes_card_filename");
  CREATE INDEX "media_sizes_hero_sizes_hero_filename_idx" ON "media" USING btree ("sizes_hero_filename");
  CREATE UNIQUE INDEX "media_locales_locale_parent_id_unique" ON "media_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "media_locales_parent_id_idx" ON "media_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "familias_slug_idx" ON "familias" USING btree ("slug");
  CREATE INDEX "familias_imagen_portada_idx" ON "familias" USING btree ("imagen_portada_id");
  CREATE INDEX "familias_folleto_idx" ON "familias" USING btree ("folleto_id");
  CREATE INDEX "familias_updated_at_idx" ON "familias" USING btree ("updated_at");
  CREATE INDEX "familias_created_at_idx" ON "familias" USING btree ("created_at");
  CREATE UNIQUE INDEX "familias_locales_locale_parent_id_unique" ON "familias_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "familias_locales_parent_id_idx" ON "familias_locales" USING btree ("_parent_id");
  CREATE INDEX "familias_rels_order_idx" ON "familias_rels" USING btree ("order");
  CREATE INDEX "familias_rels_parent_idx" ON "familias_rels" USING btree ("parent_id");
  CREATE INDEX "familias_rels_path_idx" ON "familias_rels" USING btree ("path");
  CREATE INDEX "familias_rels_documentos_id_idx" ON "familias_rels" USING btree ("documentos_id");
  CREATE UNIQUE INDEX "departamentos_slug_idx" ON "departamentos" USING btree ("slug");
  CREATE INDEX "departamentos_familia_vinculada_idx" ON "departamentos" USING btree ("familia_vinculada_id");
  CREATE INDEX "departamentos_jefatura_departamento_idx" ON "departamentos" USING btree ("jefatura_departamento_id");
  CREATE INDEX "departamentos_updated_at_idx" ON "departamentos" USING btree ("updated_at");
  CREATE INDEX "departamentos_created_at_idx" ON "departamentos" USING btree ("created_at");
  CREATE UNIQUE INDEX "departamentos_locales_locale_parent_id_unique" ON "departamentos_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "departamentos_locales_parent_id_idx" ON "departamentos_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "cursos_acad_nombre_idx" ON "cursos_acad" USING btree ("nombre");
  CREATE INDEX "cursos_acad_updated_at_idx" ON "cursos_acad" USING btree ("updated_at");
  CREATE INDEX "cursos_acad_created_at_idx" ON "cursos_acad" USING btree ("created_at");
  CREATE UNIQUE INDEX "etiquetas_slug_idx" ON "etiquetas" USING btree ("slug");
  CREATE INDEX "etiquetas_updated_at_idx" ON "etiquetas" USING btree ("updated_at");
  CREATE INDEX "etiquetas_created_at_idx" ON "etiquetas" USING btree ("created_at");
  CREATE UNIQUE INDEX "etiquetas_locales_locale_parent_id_unique" ON "etiquetas_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "etiquetas_locales_parent_id_idx" ON "etiquetas_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "suscriptores_email_idx" ON "suscriptores" USING btree ("email");
  CREATE INDEX "suscriptores_updated_at_idx" ON "suscriptores" USING btree ("updated_at");
  CREATE INDEX "suscriptores_created_at_idx" ON "suscriptores" USING btree ("created_at");
  CREATE INDEX "users_roles_order_idx" ON "users_roles" USING btree ("order");
  CREATE INDEX "users_roles_parent_idx" ON "users_roles" USING btree ("parent_id");
  CREATE INDEX "users_sessions_order_idx" ON "users_sessions" USING btree ("_order");
  CREATE INDEX "users_sessions_parent_id_idx" ON "users_sessions" USING btree ("_parent_id");
  CREATE INDEX "users_perfil_personal_idx" ON "users" USING btree ("perfil_personal_id");
  CREATE INDEX "users_updated_at_idx" ON "users" USING btree ("updated_at");
  CREATE INDEX "users_created_at_idx" ON "users" USING btree ("created_at");
  CREATE UNIQUE INDEX "users_email_idx" ON "users" USING btree ("email");
  CREATE INDEX "users_rels_order_idx" ON "users_rels" USING btree ("order");
  CREATE INDEX "users_rels_parent_idx" ON "users_rels" USING btree ("parent_id");
  CREATE INDEX "users_rels_path_idx" ON "users_rels" USING btree ("path");
  CREATE INDEX "users_rels_departamentos_id_idx" ON "users_rels" USING btree ("departamentos_id");
  CREATE INDEX "users_rels_familias_id_idx" ON "users_rels" USING btree ("familias_id");
  CREATE UNIQUE INDEX "redirects_from_idx" ON "redirects" USING btree ("from");
  CREATE INDEX "redirects_updated_at_idx" ON "redirects" USING btree ("updated_at");
  CREATE INDEX "redirects_created_at_idx" ON "redirects" USING btree ("created_at");
  CREATE INDEX "redirects_rels_order_idx" ON "redirects_rels" USING btree ("order");
  CREATE INDEX "redirects_rels_parent_idx" ON "redirects_rels" USING btree ("parent_id");
  CREATE INDEX "redirects_rels_path_idx" ON "redirects_rels" USING btree ("path");
  CREATE INDEX "redirects_rels_pages_id_idx" ON "redirects_rels" USING btree ("pages_id");
  CREATE INDEX "redirects_rels_prog_reg_id_idx" ON "redirects_rels" USING btree ("prog_reg_id");
  CREATE INDEX "redirects_rels_cursos_cortos_id_idx" ON "redirects_rels" USING btree ("cursos_cortos_id");
  CREATE INDEX "redirects_rels_tramites_id_idx" ON "redirects_rels" USING btree ("tramites_id");
  CREATE INDEX "redirects_rels_avisos_id_idx" ON "redirects_rels" USING btree ("avisos_id");
  CREATE INDEX "redirects_rels_actualidad_id_idx" ON "redirects_rels" USING btree ("actualidad_id");
  CREATE INDEX "redirects_rels_publicaciones_id_idx" ON "redirects_rels" USING btree ("publicaciones_id");
  CREATE INDEX "redirects_rels_proyectos_id_idx" ON "redirects_rels" USING btree ("proyectos_id");
  CREATE INDEX "redirects_rels_espacios_id_idx" ON "redirects_rels" USING btree ("espacios_id");
  CREATE INDEX "forms_blocks_checkbox_order_idx" ON "forms_blocks_checkbox" USING btree ("_order");
  CREATE INDEX "forms_blocks_checkbox_parent_id_idx" ON "forms_blocks_checkbox" USING btree ("_parent_id");
  CREATE INDEX "forms_blocks_checkbox_path_idx" ON "forms_blocks_checkbox" USING btree ("_path");
  CREATE UNIQUE INDEX "forms_blocks_checkbox_locales_locale_parent_id_unique" ON "forms_blocks_checkbox_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "forms_blocks_checkbox_locales_parent_id_idx" ON "forms_blocks_checkbox_locales" USING btree ("_parent_id");
  CREATE INDEX "forms_blocks_email_order_idx" ON "forms_blocks_email" USING btree ("_order");
  CREATE INDEX "forms_blocks_email_parent_id_idx" ON "forms_blocks_email" USING btree ("_parent_id");
  CREATE INDEX "forms_blocks_email_path_idx" ON "forms_blocks_email" USING btree ("_path");
  CREATE UNIQUE INDEX "forms_blocks_email_locales_locale_parent_id_unique" ON "forms_blocks_email_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "forms_blocks_email_locales_parent_id_idx" ON "forms_blocks_email_locales" USING btree ("_parent_id");
  CREATE INDEX "forms_blocks_message_order_idx" ON "forms_blocks_message" USING btree ("_order");
  CREATE INDEX "forms_blocks_message_parent_id_idx" ON "forms_blocks_message" USING btree ("_parent_id");
  CREATE INDEX "forms_blocks_message_path_idx" ON "forms_blocks_message" USING btree ("_path");
  CREATE UNIQUE INDEX "forms_blocks_message_locales_locale_parent_id_unique" ON "forms_blocks_message_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "forms_blocks_message_locales_parent_id_idx" ON "forms_blocks_message_locales" USING btree ("_parent_id");
  CREATE INDEX "forms_blocks_number_order_idx" ON "forms_blocks_number" USING btree ("_order");
  CREATE INDEX "forms_blocks_number_parent_id_idx" ON "forms_blocks_number" USING btree ("_parent_id");
  CREATE INDEX "forms_blocks_number_path_idx" ON "forms_blocks_number" USING btree ("_path");
  CREATE UNIQUE INDEX "forms_blocks_number_locales_locale_parent_id_unique" ON "forms_blocks_number_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "forms_blocks_number_locales_parent_id_idx" ON "forms_blocks_number_locales" USING btree ("_parent_id");
  CREATE INDEX "forms_blocks_select_options_order_idx" ON "forms_blocks_select_options" USING btree ("_order");
  CREATE INDEX "forms_blocks_select_options_parent_id_idx" ON "forms_blocks_select_options" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "forms_blocks_select_options_locales_locale_parent_id_unique" ON "forms_blocks_select_options_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "forms_blocks_select_options_locales_parent_id_idx" ON "forms_blocks_select_options_locales" USING btree ("_parent_id");
  CREATE INDEX "forms_blocks_select_order_idx" ON "forms_blocks_select" USING btree ("_order");
  CREATE INDEX "forms_blocks_select_parent_id_idx" ON "forms_blocks_select" USING btree ("_parent_id");
  CREATE INDEX "forms_blocks_select_path_idx" ON "forms_blocks_select" USING btree ("_path");
  CREATE UNIQUE INDEX "forms_blocks_select_locales_locale_parent_id_unique" ON "forms_blocks_select_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "forms_blocks_select_locales_parent_id_idx" ON "forms_blocks_select_locales" USING btree ("_parent_id");
  CREATE INDEX "forms_blocks_text_order_idx" ON "forms_blocks_text" USING btree ("_order");
  CREATE INDEX "forms_blocks_text_parent_id_idx" ON "forms_blocks_text" USING btree ("_parent_id");
  CREATE INDEX "forms_blocks_text_path_idx" ON "forms_blocks_text" USING btree ("_path");
  CREATE UNIQUE INDEX "forms_blocks_text_locales_locale_parent_id_unique" ON "forms_blocks_text_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "forms_blocks_text_locales_parent_id_idx" ON "forms_blocks_text_locales" USING btree ("_parent_id");
  CREATE INDEX "forms_blocks_textarea_order_idx" ON "forms_blocks_textarea" USING btree ("_order");
  CREATE INDEX "forms_blocks_textarea_parent_id_idx" ON "forms_blocks_textarea" USING btree ("_parent_id");
  CREATE INDEX "forms_blocks_textarea_path_idx" ON "forms_blocks_textarea" USING btree ("_path");
  CREATE UNIQUE INDEX "forms_blocks_textarea_locales_locale_parent_id_unique" ON "forms_blocks_textarea_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "forms_blocks_textarea_locales_parent_id_idx" ON "forms_blocks_textarea_locales" USING btree ("_parent_id");
  CREATE INDEX "forms_emails_order_idx" ON "forms_emails" USING btree ("_order");
  CREATE INDEX "forms_emails_parent_id_idx" ON "forms_emails" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "forms_emails_locales_locale_parent_id_unique" ON "forms_emails_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "forms_emails_locales_parent_id_idx" ON "forms_emails_locales" USING btree ("_parent_id");
  CREATE INDEX "forms_updated_at_idx" ON "forms" USING btree ("updated_at");
  CREATE INDEX "forms_created_at_idx" ON "forms" USING btree ("created_at");
  CREATE UNIQUE INDEX "forms_locales_locale_parent_id_unique" ON "forms_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "forms_locales_parent_id_idx" ON "forms_locales" USING btree ("_parent_id");
  CREATE INDEX "forms_rels_order_idx" ON "forms_rels" USING btree ("order");
  CREATE INDEX "forms_rels_parent_idx" ON "forms_rels" USING btree ("parent_id");
  CREATE INDEX "forms_rels_path_idx" ON "forms_rels" USING btree ("path");
  CREATE INDEX "forms_rels_pages_id_idx" ON "forms_rels" USING btree ("pages_id");
  CREATE INDEX "form_submissions_submission_data_order_idx" ON "form_submissions_submission_data" USING btree ("_order");
  CREATE INDEX "form_submissions_submission_data_parent_id_idx" ON "form_submissions_submission_data" USING btree ("_parent_id");
  CREATE INDEX "form_submissions_form_idx" ON "form_submissions" USING btree ("form_id");
  CREATE INDEX "form_submissions_updated_at_idx" ON "form_submissions" USING btree ("updated_at");
  CREATE INDEX "form_submissions_created_at_idx" ON "form_submissions" USING btree ("created_at");
  CREATE UNIQUE INDEX "payload_kv_key_idx" ON "payload_kv" USING btree ("key");
  CREATE INDEX "payload_jobs_log_order_idx" ON "payload_jobs_log" USING btree ("_order");
  CREATE INDEX "payload_jobs_log_parent_id_idx" ON "payload_jobs_log" USING btree ("_parent_id");
  CREATE INDEX "payload_jobs_completed_at_idx" ON "payload_jobs" USING btree ("completed_at");
  CREATE INDEX "payload_jobs_total_tried_idx" ON "payload_jobs" USING btree ("total_tried");
  CREATE INDEX "payload_jobs_has_error_idx" ON "payload_jobs" USING btree ("has_error");
  CREATE INDEX "payload_jobs_task_slug_idx" ON "payload_jobs" USING btree ("task_slug");
  CREATE INDEX "payload_jobs_queue_idx" ON "payload_jobs" USING btree ("queue");
  CREATE INDEX "payload_jobs_wait_until_idx" ON "payload_jobs" USING btree ("wait_until");
  CREATE INDEX "payload_jobs_processing_idx" ON "payload_jobs" USING btree ("processing");
  CREATE INDEX "payload_jobs_updated_at_idx" ON "payload_jobs" USING btree ("updated_at");
  CREATE INDEX "payload_jobs_created_at_idx" ON "payload_jobs" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_global_slug_idx" ON "payload_locked_documents" USING btree ("global_slug");
  CREATE INDEX "payload_locked_documents_updated_at_idx" ON "payload_locked_documents" USING btree ("updated_at");
  CREATE INDEX "payload_locked_documents_created_at_idx" ON "payload_locked_documents" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_order_idx" ON "payload_locked_documents_rels" USING btree ("order");
  CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "payload_locked_documents_rels" USING btree ("parent_id");
  CREATE INDEX "payload_locked_documents_rels_path_idx" ON "payload_locked_documents_rels" USING btree ("path");
  CREATE INDEX "payload_locked_documents_rels_prog_reg_id_idx" ON "payload_locked_documents_rels" USING btree ("prog_reg_id");
  CREATE INDEX "payload_locked_documents_rels_modulos_id_idx" ON "payload_locked_documents_rels" USING btree ("modulos_id");
  CREATE INDEX "payload_locked_documents_rels_guias_id_idx" ON "payload_locked_documents_rels" USING btree ("guias_id");
  CREATE INDEX "payload_locked_documents_rels_cursos_cortos_id_idx" ON "payload_locked_documents_rels" USING btree ("cursos_cortos_id");
  CREATE INDEX "payload_locked_documents_rels_grp_hor_id_idx" ON "payload_locked_documents_rels" USING btree ("grp_hor_id");
  CREATE INDEX "payload_locked_documents_rels_hitos_cal_id_idx" ON "payload_locked_documents_rels" USING btree ("hitos_cal_id");
  CREATE INDEX "payload_locked_documents_rels_personal_id_idx" ON "payload_locked_documents_rels" USING btree ("personal_id");
  CREATE INDEX "payload_locked_documents_rels_espacios_id_idx" ON "payload_locked_documents_rels" USING btree ("espacios_id");
  CREATE INDEX "payload_locked_documents_rels_tramites_id_idx" ON "payload_locked_documents_rels" USING btree ("tramites_id");
  CREATE INDEX "payload_locked_documents_rels_avisos_id_idx" ON "payload_locked_documents_rels" USING btree ("avisos_id");
  CREATE INDEX "payload_locked_documents_rels_actualidad_id_idx" ON "payload_locked_documents_rels" USING btree ("actualidad_id");
  CREATE INDEX "payload_locked_documents_rels_proyectos_id_idx" ON "payload_locked_documents_rels" USING btree ("proyectos_id");
  CREATE INDEX "payload_locked_documents_rels_partners_id_idx" ON "payload_locked_documents_rels" USING btree ("partners_id");
  CREATE INDEX "payload_locked_documents_rels_candidaturas_id_idx" ON "payload_locked_documents_rels" USING btree ("candidaturas_id");
  CREATE INDEX "payload_locked_documents_rels_ofertas_bolsa_id_idx" ON "payload_locked_documents_rels" USING btree ("ofertas_bolsa_id");
  CREATE INDEX "payload_locked_documents_rels_pages_id_idx" ON "payload_locked_documents_rels" USING btree ("pages_id");
  CREATE INDEX "payload_locked_documents_rels_cap_hist_id_idx" ON "payload_locked_documents_rels" USING btree ("cap_hist_id");
  CREATE INDEX "payload_locked_documents_rels_publicaciones_id_idx" ON "payload_locked_documents_rels" USING btree ("publicaciones_id");
  CREATE INDEX "payload_locked_documents_rels_documentos_id_idx" ON "payload_locked_documents_rels" USING btree ("documentos_id");
  CREATE INDEX "payload_locked_documents_rels_media_id_idx" ON "payload_locked_documents_rels" USING btree ("media_id");
  CREATE INDEX "payload_locked_documents_rels_familias_id_idx" ON "payload_locked_documents_rels" USING btree ("familias_id");
  CREATE INDEX "payload_locked_documents_rels_departamentos_id_idx" ON "payload_locked_documents_rels" USING btree ("departamentos_id");
  CREATE INDEX "payload_locked_documents_rels_cursos_acad_id_idx" ON "payload_locked_documents_rels" USING btree ("cursos_acad_id");
  CREATE INDEX "payload_locked_documents_rels_etiquetas_id_idx" ON "payload_locked_documents_rels" USING btree ("etiquetas_id");
  CREATE INDEX "payload_locked_documents_rels_suscriptores_id_idx" ON "payload_locked_documents_rels" USING btree ("suscriptores_id");
  CREATE INDEX "payload_locked_documents_rels_users_id_idx" ON "payload_locked_documents_rels" USING btree ("users_id");
  CREATE INDEX "payload_locked_documents_rels_redirects_id_idx" ON "payload_locked_documents_rels" USING btree ("redirects_id");
  CREATE INDEX "payload_locked_documents_rels_forms_id_idx" ON "payload_locked_documents_rels" USING btree ("forms_id");
  CREATE INDEX "payload_locked_documents_rels_form_submissions_id_idx" ON "payload_locked_documents_rels" USING btree ("form_submissions_id");
  CREATE INDEX "payload_preferences_key_idx" ON "payload_preferences" USING btree ("key");
  CREATE INDEX "payload_preferences_updated_at_idx" ON "payload_preferences" USING btree ("updated_at");
  CREATE INDEX "payload_preferences_created_at_idx" ON "payload_preferences" USING btree ("created_at");
  CREATE INDEX "payload_preferences_rels_order_idx" ON "payload_preferences_rels" USING btree ("order");
  CREATE INDEX "payload_preferences_rels_parent_idx" ON "payload_preferences_rels" USING btree ("parent_id");
  CREATE INDEX "payload_preferences_rels_path_idx" ON "payload_preferences_rels" USING btree ("path");
  CREATE INDEX "payload_preferences_rels_users_id_idx" ON "payload_preferences_rels" USING btree ("users_id");
  CREATE INDEX "payload_migrations_updated_at_idx" ON "payload_migrations" USING btree ("updated_at");
  CREATE INDEX "payload_migrations_created_at_idx" ON "payload_migrations" USING btree ("created_at");
  CREATE INDEX "portada_datos_clave_order_idx" ON "portada_datos_clave" USING btree ("_order");
  CREATE INDEX "portada_datos_clave_parent_id_idx" ON "portada_datos_clave" USING btree ("_parent_id");
  CREATE INDEX "portada_datos_clave_locale_idx" ON "portada_datos_clave" USING btree ("_locale");
  CREATE INDEX "portada_hero_hero_imagen_inline_idx" ON "portada" USING btree ("hero_imagen_inline_id");
  CREATE INDEX "portada_video_video_poster_idx" ON "portada" USING btree ("video_poster_id");
  CREATE UNIQUE INDEX "portada_locales_locale_parent_id_unique" ON "portada_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "portada_locales_parent_id_idx" ON "portada_locales" USING btree ("_parent_id");
  CREATE INDEX "portada_rels_order_idx" ON "portada_rels" USING btree ("order");
  CREATE INDEX "portada_rels_parent_idx" ON "portada_rels" USING btree ("parent_id");
  CREATE INDEX "portada_rels_path_idx" ON "portada_rels" USING btree ("path");
  CREATE INDEX "portada_rels_avisos_id_idx" ON "portada_rels" USING btree ("avisos_id");
  CREATE INDEX "portada_rels_actualidad_id_idx" ON "portada_rels" USING btree ("actualidad_id");
  CREATE INDEX "escuela_fotos_apertura_order_idx" ON "escuela_fotos_apertura" USING btree ("_order");
  CREATE INDEX "escuela_fotos_apertura_parent_id_idx" ON "escuela_fotos_apertura" USING btree ("_parent_id");
  CREATE INDEX "escuela_fotos_apertura_imagen_idx" ON "escuela_fotos_apertura" USING btree ("imagen_id");
  CREATE UNIQUE INDEX "escuela_fotos_apertura_locales_locale_parent_id_unique" ON "escuela_fotos_apertura_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "escuela_fotos_apertura_locales_parent_id_idx" ON "escuela_fotos_apertura_locales" USING btree ("_parent_id");
  CREATE INDEX "escuela_datos_institucionales_order_idx" ON "escuela_datos_institucionales" USING btree ("_order");
  CREATE INDEX "escuela_datos_institucionales_parent_id_idx" ON "escuela_datos_institucionales" USING btree ("_parent_id");
  CREATE INDEX "escuela_datos_institucionales_locale_idx" ON "escuela_datos_institucionales" USING btree ("_locale");
  CREATE UNIQUE INDEX "escuela_locales_locale_parent_id_unique" ON "escuela_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "escuela_locales_parent_id_idx" ON "escuela_locales" USING btree ("_parent_id");
  CREATE INDEX "escuela_rels_order_idx" ON "escuela_rels" USING btree ("order");
  CREATE INDEX "escuela_rels_parent_idx" ON "escuela_rels" USING btree ("parent_id");
  CREATE INDEX "escuela_rels_path_idx" ON "escuela_rels" USING btree ("path");
  CREATE INDEX "escuela_rels_documentos_id_idx" ON "escuela_rels" USING btree ("documentos_id");
  CREATE INDEX "header_nav_children_order_idx" ON "header_nav_children" USING btree ("_order");
  CREATE INDEX "header_nav_children_parent_id_idx" ON "header_nav_children" USING btree ("_parent_id");
  CREATE INDEX "header_nav_order_idx" ON "header_nav" USING btree ("_order");
  CREATE INDEX "header_nav_parent_id_idx" ON "header_nav" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "header_nav_locales_locale_parent_id_unique" ON "header_nav_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "header_nav_locales_parent_id_idx" ON "header_nav_locales" USING btree ("_parent_id");
  CREATE INDEX "header_rels_order_idx" ON "header_rels" USING btree ("order");
  CREATE INDEX "header_rels_parent_idx" ON "header_rels" USING btree ("parent_id");
  CREATE INDEX "header_rels_path_idx" ON "header_rels" USING btree ("path");
  CREATE INDEX "header_rels_pages_id_idx" ON "header_rels" USING btree ("pages_id");
  CREATE INDEX "header_rels_prog_reg_id_idx" ON "header_rels" USING btree ("prog_reg_id");
  CREATE INDEX "header_rels_tramites_id_idx" ON "header_rels" USING btree ("tramites_id");
  CREATE INDEX "header_rels_avisos_id_idx" ON "header_rels" USING btree ("avisos_id");
  CREATE INDEX "header_rels_actualidad_id_idx" ON "header_rels" USING btree ("actualidad_id");
  CREATE INDEX "header_rels_proyectos_id_idx" ON "header_rels" USING btree ("proyectos_id");
  CREATE INDEX "header_rels_espacios_id_idx" ON "header_rels" USING btree ("espacios_id");
  CREATE INDEX "header_rels_cursos_cortos_id_idx" ON "header_rels" USING btree ("cursos_cortos_id");
  CREATE INDEX "footer_telefonos_order_idx" ON "footer_telefonos" USING btree ("_order");
  CREATE INDEX "footer_telefonos_parent_id_idx" ON "footer_telefonos" USING btree ("_parent_id");
  CREATE INDEX "footer_redes_order_idx" ON "footer_redes" USING btree ("_order");
  CREATE INDEX "footer_redes_parent_id_idx" ON "footer_redes" USING btree ("_parent_id");
  CREATE INDEX "footer_columnas_enlaces_order_idx" ON "footer_columnas_enlaces" USING btree ("_order");
  CREATE INDEX "footer_columnas_enlaces_parent_id_idx" ON "footer_columnas_enlaces" USING btree ("_parent_id");
  CREATE INDEX "footer_columnas_order_idx" ON "footer_columnas" USING btree ("_order");
  CREATE INDEX "footer_columnas_parent_id_idx" ON "footer_columnas" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "footer_columnas_locales_locale_parent_id_unique" ON "footer_columnas_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "footer_columnas_locales_parent_id_idx" ON "footer_columnas_locales" USING btree ("_parent_id");
  CREATE INDEX "footer_enlaces_pie_legal_order_idx" ON "footer_enlaces_pie_legal" USING btree ("_order");
  CREATE INDEX "footer_enlaces_pie_legal_parent_id_idx" ON "footer_enlaces_pie_legal" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "footer_locales_locale_parent_id_unique" ON "footer_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "footer_locales_parent_id_idx" ON "footer_locales" USING btree ("_parent_id");
  CREATE INDEX "footer_rels_order_idx" ON "footer_rels" USING btree ("order");
  CREATE INDEX "footer_rels_parent_idx" ON "footer_rels" USING btree ("parent_id");
  CREATE INDEX "footer_rels_path_idx" ON "footer_rels" USING btree ("path");
  CREATE INDEX "footer_rels_pages_id_idx" ON "footer_rels" USING btree ("pages_id");
  CREATE INDEX "footer_rels_prog_reg_id_idx" ON "footer_rels" USING btree ("prog_reg_id");
  CREATE INDEX "footer_rels_tramites_id_idx" ON "footer_rels" USING btree ("tramites_id");
  CREATE INDEX "footer_rels_avisos_id_idx" ON "footer_rels" USING btree ("avisos_id");
  CREATE INDEX "footer_rels_actualidad_id_idx" ON "footer_rels" USING btree ("actualidad_id");
  CREATE INDEX "footer_rels_proyectos_id_idx" ON "footer_rels" USING btree ("proyectos_id");
  CREATE INDEX "footer_rels_espacios_id_idx" ON "footer_rels" USING btree ("espacios_id");
  CREATE INDEX "footer_rels_cursos_cortos_id_idx" ON "footer_rels" USING btree ("cursos_cortos_id");
  CREATE INDEX "est_hor_tramos_manana_order_idx" ON "est_hor_tramos_manana" USING btree ("_order");
  CREATE INDEX "est_hor_tramos_manana_parent_id_idx" ON "est_hor_tramos_manana" USING btree ("_parent_id");
  CREATE INDEX "est_hor_tramos_tarde_order_idx" ON "est_hor_tramos_tarde" USING btree ("_order");
  CREATE INDEX "est_hor_tramos_tarde_parent_id_idx" ON "est_hor_tramos_tarde" USING btree ("_parent_id");
  CREATE INDEX "ajustes_bloque_cierre_defecto_order_idx" ON "ajustes_bloque_cierre_defecto" USING btree ("_order");
  CREATE INDEX "ajustes_bloque_cierre_defecto_parent_id_idx" ON "ajustes_bloque_cierre_defecto" USING btree ("_parent_id");
  CREATE INDEX "ajustes_curso_vigente_idx" ON "ajustes" USING btree ("curso_vigente_id");
  CREATE UNIQUE INDEX "ajustes_locales_locale_parent_id_unique" ON "ajustes_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "ajustes_locales_parent_id_idx" ON "ajustes_locales" USING btree ("_parent_id");
  CREATE INDEX "ajustes_rels_order_idx" ON "ajustes_rels" USING btree ("order");
  CREATE INDEX "ajustes_rels_parent_idx" ON "ajustes_rels" USING btree ("parent_id");
  CREATE INDEX "ajustes_rels_path_idx" ON "ajustes_rels" USING btree ("path");
  CREATE INDEX "ajustes_rels_pages_id_idx" ON "ajustes_rels" USING btree ("pages_id");
  CREATE INDEX "ajustes_rels_prog_reg_id_idx" ON "ajustes_rels" USING btree ("prog_reg_id");
  CREATE INDEX "ajustes_rels_tramites_id_idx" ON "ajustes_rels" USING btree ("tramites_id");
  CREATE INDEX "ajustes_rels_avisos_id_idx" ON "ajustes_rels" USING btree ("avisos_id");
  CREATE INDEX "ajustes_rels_actualidad_id_idx" ON "ajustes_rels" USING btree ("actualidad_id");
  CREATE INDEX "ajustes_rels_proyectos_id_idx" ON "ajustes_rels" USING btree ("proyectos_id");
  CREATE INDEX "ajustes_rels_espacios_id_idx" ON "ajustes_rels" USING btree ("espacios_id");
  CREATE INDEX "ajustes_rels_cursos_cortos_id_idx" ON "ajustes_rels" USING btree ("cursos_cortos_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "prog_reg_turnos" CASCADE;
  DROP TABLE "prog_reg_ficha_filas_extra" CASCADE;
  DROP TABLE "prog_reg_salidas_profesionales" CASCADE;
  DROP TABLE "prog_reg" CASCADE;
  DROP TABLE "prog_reg_locales" CASCADE;
  DROP TABLE "_prog_reg_v_version_turnos" CASCADE;
  DROP TABLE "_prog_reg_v_version_ficha_filas_extra" CASCADE;
  DROP TABLE "_prog_reg_v_version_salidas_profesionales" CASCADE;
  DROP TABLE "_prog_reg_v" CASCADE;
  DROP TABLE "_prog_reg_v_locales" CASCADE;
  DROP TABLE "modulos_resultados_aprendizaje_oficiales" CASCADE;
  DROP TABLE "modulos" CASCADE;
  DROP TABLE "modulos_locales" CASCADE;
  DROP TABLE "guias_docentes_asignados" CASCADE;
  DROP TABLE "guias_unidades_didacticas" CASCADE;
  DROP TABLE "guias_instrumentos_ordinaria" CASCADE;
  DROP TABLE "guias_bibliografia" CASCADE;
  DROP TABLE "guias" CASCADE;
  DROP TABLE "guias_locales" CASCADE;
  DROP TABLE "_guias_v_version_docentes_asignados" CASCADE;
  DROP TABLE "_guias_v_version_unidades_didacticas" CASCADE;
  DROP TABLE "_guias_v_version_instrumentos_ordinaria" CASCADE;
  DROP TABLE "_guias_v_version_bibliografia" CASCADE;
  DROP TABLE "_guias_v" CASCADE;
  DROP TABLE "_guias_v_locales" CASCADE;
  DROP TABLE "cursos_cortos" CASCADE;
  DROP TABLE "cursos_cortos_locales" CASCADE;
  DROP TABLE "cursos_cortos_rels" CASCADE;
  DROP TABLE "_cursos_cortos_v" CASCADE;
  DROP TABLE "_cursos_cortos_v_locales" CASCADE;
  DROP TABLE "_cursos_cortos_v_rels" CASCADE;
  DROP TABLE "grp_hor_celdas" CASCADE;
  DROP TABLE "grp_hor" CASCADE;
  DROP TABLE "_grp_hor_v_version_celdas" CASCADE;
  DROP TABLE "_grp_hor_v" CASCADE;
  DROP TABLE "hitos_cal" CASCADE;
  DROP TABLE "hitos_cal_locales" CASCADE;
  DROP TABLE "hitos_cal_rels" CASCADE;
  DROP TABLE "personal_cargos" CASCADE;
  DROP TABLE "personal_tutorias" CASCADE;
  DROP TABLE "personal" CASCADE;
  DROP TABLE "personal_locales" CASCADE;
  DROP TABLE "personal_rels" CASCADE;
  DROP TABLE "_personal_v_version_cargos" CASCADE;
  DROP TABLE "_personal_v_version_tutorias" CASCADE;
  DROP TABLE "_personal_v" CASCADE;
  DROP TABLE "_personal_v_locales" CASCADE;
  DROP TABLE "_personal_v_rels" CASCADE;
  DROP TABLE "espacios_equipamiento" CASCADE;
  DROP TABLE "espacios" CASCADE;
  DROP TABLE "espacios_locales" CASCADE;
  DROP TABLE "espacios_rels" CASCADE;
  DROP TABLE "_espacios_v_version_equipamiento" CASCADE;
  DROP TABLE "_espacios_v" CASCADE;
  DROP TABLE "_espacios_v_locales" CASCADE;
  DROP TABLE "_espacios_v_rels" CASCADE;
  DROP TABLE "tramites_datos_clave" CASCADE;
  DROP TABLE "tramites_casuisticas" CASCADE;
  DROP TABLE "tramites_plazos" CASCADE;
  DROP TABLE "tramites_costes_conceptos" CASCADE;
  DROP TABLE "doc_pres" CASCADE;
  DROP TABLE "tramites" CASCADE;
  DROP TABLE "tramites_locales" CASCADE;
  DROP TABLE "tramites_rels" CASCADE;
  DROP TABLE "_tramites_v_version_datos_clave" CASCADE;
  DROP TABLE "_tramites_v_version_casuisticas" CASCADE;
  DROP TABLE "_tramites_v_version_plazos" CASCADE;
  DROP TABLE "_tramites_v_version_costes_conceptos" CASCADE;
  DROP TABLE "_doc_pres_v" CASCADE;
  DROP TABLE "_tramites_v" CASCADE;
  DROP TABLE "_tramites_v_locales" CASCADE;
  DROP TABLE "_tramites_v_rels" CASCADE;
  DROP TABLE "avisos_enlaces_relacionados" CASCADE;
  DROP TABLE "avisos" CASCADE;
  DROP TABLE "avisos_locales" CASCADE;
  DROP TABLE "avisos_rels" CASCADE;
  DROP TABLE "_avisos_v_version_enlaces_relacionados" CASCADE;
  DROP TABLE "_avisos_v" CASCADE;
  DROP TABLE "_avisos_v_locales" CASCADE;
  DROP TABLE "_avisos_v_rels" CASCADE;
  DROP TABLE "act_premiados" CASCADE;
  DROP TABLE "actualidad" CASCADE;
  DROP TABLE "actualidad_locales" CASCADE;
  DROP TABLE "actualidad_rels" CASCADE;
  DROP TABLE "_act_premiados_v" CASCADE;
  DROP TABLE "_actualidad_v" CASCADE;
  DROP TABLE "_actualidad_v_locales" CASCADE;
  DROP TABLE "_actualidad_v_rels" CASCADE;
  DROP TABLE "proyectos_autores" CASCADE;
  DROP TABLE "proyectos" CASCADE;
  DROP TABLE "proyectos_locales" CASCADE;
  DROP TABLE "proyectos_rels" CASCADE;
  DROP TABLE "_proyectos_v_version_autores" CASCADE;
  DROP TABLE "_proyectos_v" CASCADE;
  DROP TABLE "_proyectos_v_locales" CASCADE;
  DROP TABLE "_proyectos_v_rels" CASCADE;
  DROP TABLE "partners" CASCADE;
  DROP TABLE "partners_locales" CASCADE;
  DROP TABLE "partners_rels" CASCADE;
  DROP TABLE "candidaturas" CASCADE;
  DROP TABLE "ofertas_bolsa" CASCADE;
  DROP TABLE "ofertas_bolsa_rels" CASCADE;
  DROP TABLE "pages_blocks_hero" CASCADE;
  DROP TABLE "pages_blocks_texto_rico" CASCADE;
  DROP TABLE "blk_ficha_filas" CASCADE;
  DROP TABLE "blk_ficha" CASCADE;
  DROP TABLE "pages_blocks_lista_documentos" CASCADE;
  DROP TABLE "blk_act" CASCADE;
  DROP TABLE "pages_blocks_lista_programas" CASCADE;
  DROP TABLE "blk_tram" CASCADE;
  DROP TABLE "pages_blocks_galeria" CASCADE;
  DROP TABLE "pages_blocks_acordeon_items" CASCADE;
  DROP TABLE "pages_blocks_acordeon" CASCADE;
  DROP TABLE "pages_blocks_enlaces_items" CASCADE;
  DROP TABLE "pages_blocks_enlaces" CASCADE;
  DROP TABLE "pages_blocks_lista_partners" CASCADE;
  DROP TABLE "cierre_links" CASCADE;
  DROP TABLE "pages_breadcrumbs" CASCADE;
  DROP TABLE "pages" CASCADE;
  DROP TABLE "pages_locales" CASCADE;
  DROP TABLE "pages_rels" CASCADE;
  DROP TABLE "_pages_v_blocks_hero" CASCADE;
  DROP TABLE "_pages_v_blocks_texto_rico" CASCADE;
  DROP TABLE "_blk_ficha_v_filas" CASCADE;
  DROP TABLE "_blk_ficha_v" CASCADE;
  DROP TABLE "_pages_v_blocks_lista_documentos" CASCADE;
  DROP TABLE "_blk_act_v" CASCADE;
  DROP TABLE "_pages_v_blocks_lista_programas" CASCADE;
  DROP TABLE "_blk_tram_v" CASCADE;
  DROP TABLE "_pages_v_blocks_galeria" CASCADE;
  DROP TABLE "_pages_v_blocks_acordeon_items" CASCADE;
  DROP TABLE "_pages_v_blocks_acordeon" CASCADE;
  DROP TABLE "_pages_v_blocks_enlaces_items" CASCADE;
  DROP TABLE "_pages_v_blocks_enlaces" CASCADE;
  DROP TABLE "_pages_v_blocks_lista_partners" CASCADE;
  DROP TABLE "_cierre_links_v" CASCADE;
  DROP TABLE "_pages_v_version_breadcrumbs" CASCADE;
  DROP TABLE "_pages_v" CASCADE;
  DROP TABLE "_pages_v_locales" CASCADE;
  DROP TABLE "_pages_v_rels" CASCADE;
  DROP TABLE "cap_hist" CASCADE;
  DROP TABLE "cap_hist_locales" CASCADE;
  DROP TABLE "_cap_hist_v" CASCADE;
  DROP TABLE "_cap_hist_v_locales" CASCADE;
  DROP TABLE "publicaciones" CASCADE;
  DROP TABLE "publicaciones_locales" CASCADE;
  DROP TABLE "_publicaciones_v" CASCADE;
  DROP TABLE "_publicaciones_v_locales" CASCADE;
  DROP TABLE "documentos" CASCADE;
  DROP TABLE "documentos_locales" CASCADE;
  DROP TABLE "documentos_rels" CASCADE;
  DROP TABLE "media" CASCADE;
  DROP TABLE "media_locales" CASCADE;
  DROP TABLE "familias" CASCADE;
  DROP TABLE "familias_locales" CASCADE;
  DROP TABLE "familias_rels" CASCADE;
  DROP TABLE "departamentos" CASCADE;
  DROP TABLE "departamentos_locales" CASCADE;
  DROP TABLE "cursos_acad" CASCADE;
  DROP TABLE "etiquetas" CASCADE;
  DROP TABLE "etiquetas_locales" CASCADE;
  DROP TABLE "suscriptores" CASCADE;
  DROP TABLE "users_roles" CASCADE;
  DROP TABLE "users_sessions" CASCADE;
  DROP TABLE "users" CASCADE;
  DROP TABLE "users_rels" CASCADE;
  DROP TABLE "redirects" CASCADE;
  DROP TABLE "redirects_rels" CASCADE;
  DROP TABLE "forms_blocks_checkbox" CASCADE;
  DROP TABLE "forms_blocks_checkbox_locales" CASCADE;
  DROP TABLE "forms_blocks_email" CASCADE;
  DROP TABLE "forms_blocks_email_locales" CASCADE;
  DROP TABLE "forms_blocks_message" CASCADE;
  DROP TABLE "forms_blocks_message_locales" CASCADE;
  DROP TABLE "forms_blocks_number" CASCADE;
  DROP TABLE "forms_blocks_number_locales" CASCADE;
  DROP TABLE "forms_blocks_select_options" CASCADE;
  DROP TABLE "forms_blocks_select_options_locales" CASCADE;
  DROP TABLE "forms_blocks_select" CASCADE;
  DROP TABLE "forms_blocks_select_locales" CASCADE;
  DROP TABLE "forms_blocks_text" CASCADE;
  DROP TABLE "forms_blocks_text_locales" CASCADE;
  DROP TABLE "forms_blocks_textarea" CASCADE;
  DROP TABLE "forms_blocks_textarea_locales" CASCADE;
  DROP TABLE "forms_emails" CASCADE;
  DROP TABLE "forms_emails_locales" CASCADE;
  DROP TABLE "forms" CASCADE;
  DROP TABLE "forms_locales" CASCADE;
  DROP TABLE "forms_rels" CASCADE;
  DROP TABLE "form_submissions_submission_data" CASCADE;
  DROP TABLE "form_submissions" CASCADE;
  DROP TABLE "payload_kv" CASCADE;
  DROP TABLE "payload_jobs_log" CASCADE;
  DROP TABLE "payload_jobs" CASCADE;
  DROP TABLE "payload_locked_documents" CASCADE;
  DROP TABLE "payload_locked_documents_rels" CASCADE;
  DROP TABLE "payload_preferences" CASCADE;
  DROP TABLE "payload_preferences_rels" CASCADE;
  DROP TABLE "payload_migrations" CASCADE;
  DROP TABLE "portada_datos_clave" CASCADE;
  DROP TABLE "portada" CASCADE;
  DROP TABLE "portada_locales" CASCADE;
  DROP TABLE "portada_rels" CASCADE;
  DROP TABLE "escuela_fotos_apertura" CASCADE;
  DROP TABLE "escuela_fotos_apertura_locales" CASCADE;
  DROP TABLE "escuela_datos_institucionales" CASCADE;
  DROP TABLE "escuela" CASCADE;
  DROP TABLE "escuela_locales" CASCADE;
  DROP TABLE "escuela_rels" CASCADE;
  DROP TABLE "header_nav_children" CASCADE;
  DROP TABLE "header_nav" CASCADE;
  DROP TABLE "header_nav_locales" CASCADE;
  DROP TABLE "header" CASCADE;
  DROP TABLE "header_rels" CASCADE;
  DROP TABLE "footer_telefonos" CASCADE;
  DROP TABLE "footer_redes" CASCADE;
  DROP TABLE "footer_columnas_enlaces" CASCADE;
  DROP TABLE "footer_columnas" CASCADE;
  DROP TABLE "footer_columnas_locales" CASCADE;
  DROP TABLE "footer_enlaces_pie_legal" CASCADE;
  DROP TABLE "footer" CASCADE;
  DROP TABLE "footer_locales" CASCADE;
  DROP TABLE "footer_rels" CASCADE;
  DROP TABLE "est_hor_tramos_manana" CASCADE;
  DROP TABLE "est_hor_tramos_tarde" CASCADE;
  DROP TABLE "est_hor" CASCADE;
  DROP TABLE "ajustes_bloque_cierre_defecto" CASCADE;
  DROP TABLE "ajustes" CASCADE;
  DROP TABLE "ajustes_locales" CASCADE;
  DROP TABLE "ajustes_rels" CASCADE;
  DROP TYPE "public"."_locales";
  DROP TYPE "public"."enum_prog_reg_turnos";
  DROP TYPE "public"."enum_prog_reg_tipo_estudio";
  DROP TYPE "public"."enum_prog_reg_plan";
  DROP TYPE "public"."enum_prog_reg_regimen_normativo";
  DROP TYPE "public"."enum_prog_reg_culminacion_modalidad_proyecto";
  DROP TYPE "public"."enum_prog_reg_status";
  DROP TYPE "public"."enum__prog_reg_v_version_turnos";
  DROP TYPE "public"."enum__prog_reg_v_version_tipo_estudio";
  DROP TYPE "public"."enum__prog_reg_v_version_plan";
  DROP TYPE "public"."enum__prog_reg_v_version_regimen_normativo";
  DROP TYPE "public"."enum__prog_reg_v_version_culminacion_modalidad_proyecto";
  DROP TYPE "public"."enum__prog_reg_v_version_status";
  DROP TYPE "public"."enum__prog_reg_v_published_locale";
  DROP TYPE "public"."enum_modulos_curso";
  DROP TYPE "public"."enum_modulos_caracter";
  DROP TYPE "public"."enum_guias_bibliografia_tipo";
  DROP TYPE "public"."enum_guias_estado_flujo";
  DROP TYPE "public"."enum_guias_status";
  DROP TYPE "public"."enum__guias_v_version_bibliografia_tipo";
  DROP TYPE "public"."enum__guias_v_version_estado_flujo";
  DROP TYPE "public"."enum__guias_v_version_status";
  DROP TYPE "public"."enum__guias_v_published_locale";
  DROP TYPE "public"."enum_cursos_cortos_modalidad_curso";
  DROP TYPE "public"."enum_cursos_cortos_estado_inscripcion";
  DROP TYPE "public"."enum_cursos_cortos_status";
  DROP TYPE "public"."enum__cursos_cortos_v_version_modalidad_curso";
  DROP TYPE "public"."enum__cursos_cortos_v_version_estado_inscripcion";
  DROP TYPE "public"."enum__cursos_cortos_v_version_status";
  DROP TYPE "public"."enum__cursos_cortos_v_published_locale";
  DROP TYPE "public"."enum_grp_hor_celdas_dia";
  DROP TYPE "public"."enum_grp_hor_celdas_subgrupo";
  DROP TYPE "public"."enum_grp_hor_curso";
  DROP TYPE "public"."enum_grp_hor_letra_grupo";
  DROP TYPE "public"."enum_grp_hor_turno";
  DROP TYPE "public"."enum_grp_hor_estado_publicacion";
  DROP TYPE "public"."enum_grp_hor_mostrar_profesor_publico";
  DROP TYPE "public"."enum_grp_hor_status";
  DROP TYPE "public"."enum__grp_hor_v_version_celdas_dia";
  DROP TYPE "public"."enum__grp_hor_v_version_celdas_subgrupo";
  DROP TYPE "public"."enum__grp_hor_v_version_curso";
  DROP TYPE "public"."enum__grp_hor_v_version_letra_grupo";
  DROP TYPE "public"."enum__grp_hor_v_version_turno";
  DROP TYPE "public"."enum__grp_hor_v_version_estado_publicacion";
  DROP TYPE "public"."enum__grp_hor_v_version_mostrar_profesor_publico";
  DROP TYPE "public"."enum__grp_hor_v_version_status";
  DROP TYPE "public"."enum__grp_hor_v_published_locale";
  DROP TYPE "public"."enum_hitos_cal_categoria_hito";
  DROP TYPE "public"."enum_hitos_cal_alcance_regimen";
  DROP TYPE "public"."enum_personal_cargos_cargo";
  DROP TYPE "public"."enum_personal_cuerpo_docente";
  DROP TYPE "public"."enum_personal_status";
  DROP TYPE "public"."enum__personal_v_version_cargos_cargo";
  DROP TYPE "public"."enum__personal_v_version_cuerpo_docente";
  DROP TYPE "public"."enum__personal_v_version_status";
  DROP TYPE "public"."enum__personal_v_published_locale";
  DROP TYPE "public"."enum_espacios_tipo";
  DROP TYPE "public"."enum_espacios_status";
  DROP TYPE "public"."enum__espacios_v_version_tipo";
  DROP TYPE "public"."enum__espacios_v_version_status";
  DROP TYPE "public"."enum__espacios_v_published_locale";
  DROP TYPE "public"."enum_tram_momento";
  DROP TYPE "public"."enum_tramites_regimen_aplicable";
  DROP TYPE "public"."enum_tram_canal";
  DROP TYPE "public"."enum_tramites_status";
  DROP TYPE "public"."enum__tramites_v_version_regimen_aplicable";
  DROP TYPE "public"."enum__tramites_v_version_status";
  DROP TYPE "public"."enum__tramites_v_published_locale";
  DROP TYPE "public"."enum_avisos_tipo";
  DROP TYPE "public"."enum_avisos_curso_dirigido";
  DROP TYPE "public"."enum_avisos_token_color";
  DROP TYPE "public"."enum_avisos_status";
  DROP TYPE "public"."enum__avisos_v_version_tipo";
  DROP TYPE "public"."enum__avisos_v_version_curso_dirigido";
  DROP TYPE "public"."enum__avisos_v_version_token_color";
  DROP TYPE "public"."enum__avisos_v_version_status";
  DROP TYPE "public"."enum__avisos_v_published_locale";
  DROP TYPE "public"."enum_act_prem_perfil";
  DROP TYPE "public"."enum_act_tipo";
  DROP TYPE "public"."enum_act_ambito";
  DROP TYPE "public"."enum_actualidad_token_color";
  DROP TYPE "public"."enum_actualidad_status";
  DROP TYPE "public"."enum__actualidad_v_version_token_color";
  DROP TYPE "public"."enum__actualidad_v_version_status";
  DROP TYPE "public"."enum__actualidad_v_published_locale";
  DROP TYPE "public"."enum_proyectos_tipo_proyecto";
  DROP TYPE "public"."enum_proyectos_origen_envio";
  DROP TYPE "public"."enum_proyectos_orientacion_imagen";
  DROP TYPE "public"."enum_proyectos_status";
  DROP TYPE "public"."enum__proyectos_v_version_tipo_proyecto";
  DROP TYPE "public"."enum__proyectos_v_version_origen_envio";
  DROP TYPE "public"."enum__proyectos_v_version_orientacion_imagen";
  DROP TYPE "public"."enum__proyectos_v_version_status";
  DROP TYPE "public"."enum__proyectos_v_published_locale";
  DROP TYPE "public"."enum_candidaturas_situacion";
  DROP TYPE "public"."enum_ofertas_bolsa_tipo_oferta";
  DROP TYPE "public"."enum_ofertas_bolsa_estado_moderacion";
  DROP TYPE "public"."enum_pages_blocks_lista_documentos_modo";
  DROP TYPE "public"."enum_pages_blocks_lista_documentos_tipo";
  DROP TYPE "public"."enum_blk_act_fuente";
  DROP TYPE "public"."enum_blk_act_tipo";
  DROP TYPE "public"."enum_blk_act_tablon";
  DROP TYPE "public"."enum_blk_tram_mom";
  DROP TYPE "public"."enum_link_tipo";
  DROP TYPE "public"."enum_pages_seccion_menu";
  DROP TYPE "public"."enum_page_cierre_var";
  DROP TYPE "public"."enum_pages_status";
  DROP TYPE "public"."enum__pages_v_blocks_lista_documentos_modo";
  DROP TYPE "public"."enum__pages_v_blocks_lista_documentos_tipo";
  DROP TYPE "public"."enum__pages_v_version_seccion_menu";
  DROP TYPE "public"."enum__pages_v_version_status";
  DROP TYPE "public"."enum__pages_v_published_locale";
  DROP TYPE "public"."enum_cap_placa";
  DROP TYPE "public"."enum_cap_epoca";
  DROP TYPE "public"."enum_cap_hist_status";
  DROP TYPE "public"."enum__cap_hist_v_version_status";
  DROP TYPE "public"."enum__cap_hist_v_published_locale";
  DROP TYPE "public"."enum_publicaciones_coleccion_editorial";
  DROP TYPE "public"."enum_publicaciones_status";
  DROP TYPE "public"."enum__publicaciones_v_version_coleccion_editorial";
  DROP TYPE "public"."enum__publicaciones_v_version_status";
  DROP TYPE "public"."enum__publicaciones_v_published_locale";
  DROP TYPE "public"."enum_documentos_tipo";
  DROP TYPE "public"."enum_familias_token_color";
  DROP TYPE "public"."enum_departamentos_tipo";
  DROP TYPE "public"."enum_cursos_acad_estado";
  DROP TYPE "public"."enum_etiquetas_grupo_etiqueta";
  DROP TYPE "public"."enum_suscriptores_estado";
  DROP TYPE "public"."enum_users_roles";
  DROP TYPE "public"."enum_redirects_to_type";
  DROP TYPE "public"."enum_forms_confirmation_type";
  DROP TYPE "public"."enum_forms_redirect_type";
  DROP TYPE "public"."enum_payload_jobs_log_task_slug";
  DROP TYPE "public"."enum_payload_jobs_log_state";
  DROP TYPE "public"."enum_payload_jobs_task_slug";
  DROP TYPE "public"."enum_header_nav_token_color";
  DROP TYPE "public"."enum_footer_redes_red";`)
}
