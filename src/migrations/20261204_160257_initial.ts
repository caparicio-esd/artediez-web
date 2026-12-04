import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."_locales" AS ENUM('es', 'en');
  CREATE TYPE "public"."enum_pages_blocks_lista_documentos_modo" AS ENUM('filtro', 'manual');
  CREATE TYPE "public"."enum_pages_blocks_lista_documentos_tipo" AS ENUM('institucional', 'normativa', 'formulario', 'horario', 'calendario', 'plan-estudios', 'folleto', 'protocolo');
  CREATE TYPE "public"."enum_pages_blocks_lista_tramites_categoria" AS ENUM('matricula', 'becas', 'evaluacion', 'titulos-certificados', 'expediente', 'acceso');
  CREATE TYPE "public"."enum_pages_blocks_enlaces_items_tipo" AS ENUM('interno', 'externo');
  CREATE TYPE "public"."enum_pages_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__pages_v_blocks_lista_documentos_modo" AS ENUM('filtro', 'manual');
  CREATE TYPE "public"."enum__pages_v_blocks_lista_documentos_tipo" AS ENUM('institucional', 'normativa', 'formulario', 'horario', 'calendario', 'plan-estudios', 'folleto', 'protocolo');
  CREATE TYPE "public"."enum__pages_v_blocks_lista_tramites_categoria" AS ENUM('matricula', 'becas', 'evaluacion', 'titulos-certificados', 'expediente', 'acceso');
  CREATE TYPE "public"."enum__pages_v_blocks_enlaces_items_tipo" AS ENUM('interno', 'externo');
  CREATE TYPE "public"."enum__pages_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__pages_v_published_locale" AS ENUM('es', 'en');
  CREATE TYPE "public"."enum_posts_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__posts_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__posts_v_published_locale" AS ENUM('es', 'en');
  CREATE TYPE "public"."enum_ciclos_modulos_curso" AS ENUM('1', '2');
  CREATE TYPE "public"."enum_ciclos_modulos_tipo" AS ENUM('semanal', 'total');
  CREATE TYPE "public"."enum_ciclos_nivel" AS ENUM('superior', 'medio');
  CREATE TYPE "public"."enum_ciclos_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__ciclos_v_version_modulos_curso" AS ENUM('1', '2');
  CREATE TYPE "public"."enum__ciclos_v_version_modulos_tipo" AS ENUM('semanal', 'total');
  CREATE TYPE "public"."enum__ciclos_v_version_nivel" AS ENUM('superior', 'medio');
  CREATE TYPE "public"."enum__ciclos_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__ciclos_v_published_locale" AS ENUM('es', 'en');
  CREATE TYPE "public"."enum_proyectos_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__proyectos_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__proyectos_v_published_locale" AS ENUM('es', 'en');
  CREATE TYPE "public"."enum_tramites_categoria" AS ENUM('matricula', 'becas', 'evaluacion', 'titulos-certificados', 'expediente', 'acceso');
  CREATE TYPE "public"."enum_tramites_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__tramites_v_version_categoria" AS ENUM('matricula', 'becas', 'evaluacion', 'titulos-certificados', 'expediente', 'acceso');
  CREATE TYPE "public"."enum__tramites_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__tramites_v_published_locale" AS ENUM('es', 'en');
  CREATE TYPE "public"."enum_documentos_tipo" AS ENUM('institucional', 'normativa', 'formulario', 'horario', 'calendario', 'plan-estudios', 'folleto', 'protocolo');
  CREATE TYPE "public"."enum_suscriptores_estado" AS ENUM('pendiente', 'confirmado', 'baja');
  CREATE TYPE "public"."enum_users_roles" AS ENUM('admin', 'secretaria', 'editor', 'area', 'alumno', 'integracion');
  CREATE TYPE "public"."enum_redirects_to_type" AS ENUM('reference', 'custom');
  CREATE TYPE "public"."enum_forms_confirmation_type" AS ENUM('message', 'redirect');
  CREATE TYPE "public"."enum_forms_redirect_type" AS ENUM('reference', 'custom');
  CREATE TYPE "public"."enum_payload_jobs_log_task_slug" AS ENUM('inline', 'schedulePublish');
  CREATE TYPE "public"."enum_payload_jobs_log_state" AS ENUM('failed', 'succeeded');
  CREATE TYPE "public"."enum_payload_jobs_task_slug" AS ENUM('inline', 'schedulePublish');
  CREATE TYPE "public"."enum_header_nav_children_tipo" AS ENUM('interno', 'externo');
  CREATE TYPE "public"."enum_header_nav_tipo" AS ENUM('interno', 'externo');
  CREATE TYPE "public"."enum_footer_redes_red" AS ENUM('instagram', 'youtube', 'facebook', 'linkedin', 'x');
  CREATE TYPE "public"."enum_footer_columnas_enlaces_tipo" AS ENUM('interno', 'externo');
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
  
  CREATE TABLE "pages_blocks_lista_documentos" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"titulo" varchar,
  	"modo" "enum_pages_blocks_lista_documentos_modo" DEFAULT 'filtro',
  	"tipo" "enum_pages_blocks_lista_documentos_tipo",
  	"solo_curso_vigente" boolean DEFAULT true,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_lista_posts" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"titulo" varchar,
  	"blog_id" integer,
  	"categoria_id" integer,
  	"area_id" integer,
  	"limite" numeric DEFAULT 6,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_lista_ciclos" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"titulo" varchar,
  	"area_id" integer,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_lista_tramites" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"titulo" varchar,
  	"categoria" "enum_pages_blocks_lista_tramites_categoria",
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
  	"tipo" "enum_pages_blocks_enlaces_items_tipo" DEFAULT 'interno',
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
  	"parent_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_pages_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "pages_locales" (
  	"titulo" varchar,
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
  	"posts_id" integer,
  	"ciclos_id" integer,
  	"tramites_id" integer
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
  
  CREATE TABLE "_pages_v_blocks_lista_documentos" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"titulo" varchar,
  	"modo" "enum__pages_v_blocks_lista_documentos_modo" DEFAULT 'filtro',
  	"tipo" "enum__pages_v_blocks_lista_documentos_tipo",
  	"solo_curso_vigente" boolean DEFAULT true,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_lista_posts" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"titulo" varchar,
  	"blog_id" integer,
  	"categoria_id" integer,
  	"area_id" integer,
  	"limite" numeric DEFAULT 6,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_lista_ciclos" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"titulo" varchar,
  	"area_id" integer,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_lista_tramites" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"titulo" varchar,
  	"categoria" "enum__pages_v_blocks_lista_tramites_categoria",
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
  	"tipo" "enum__pages_v_blocks_enlaces_items_tipo" DEFAULT 'interno',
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
  	"posts_id" integer,
  	"ciclos_id" integer,
  	"tramites_id" integer
  );
  
  CREATE TABLE "posts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"slug" varchar,
  	"imagen_destacada_id" integer,
  	"blog_id" integer,
  	"es_evento" boolean DEFAULT false,
  	"evento_inicio" timestamp(3) with time zone,
  	"evento_fin" timestamp(3) with time zone,
  	"evento_inscripcion_url" varchar,
  	"autor_id" integer,
  	"firma" varchar,
  	"published_at" timestamp(3) with time zone,
  	"color" varchar,
  	"enviar_newsletter" boolean,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_posts_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "posts_locales" (
  	"titulo" varchar,
  	"extracto" varchar,
  	"contenido" jsonb,
  	"evento_lugar" varchar,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "posts_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"categorias_id" integer,
  	"areas_id" integer,
  	"ciclos_id" integer,
  	"documentos_id" integer
  );
  
  CREATE TABLE "_posts_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_slug" varchar,
  	"version_imagen_destacada_id" integer,
  	"version_blog_id" integer,
  	"version_es_evento" boolean DEFAULT false,
  	"version_evento_inicio" timestamp(3) with time zone,
  	"version_evento_fin" timestamp(3) with time zone,
  	"version_evento_inscripcion_url" varchar,
  	"version_autor_id" integer,
  	"version_firma" varchar,
  	"version_published_at" timestamp(3) with time zone,
  	"version_color" varchar,
  	"version_enviar_newsletter" boolean,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__posts_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__posts_v_published_locale",
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "_posts_v_locales" (
  	"version_titulo" varchar,
  	"version_extracto" varchar,
  	"version_contenido" jsonb,
  	"version_evento_lugar" varchar,
  	"version_meta_title" varchar,
  	"version_meta_description" varchar,
  	"version_meta_image_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_posts_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"categorias_id" integer,
  	"areas_id" integer,
  	"ciclos_id" integer,
  	"documentos_id" integer
  );
  
  CREATE TABLE "partners" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nombre" varchar NOT NULL,
  	"pais" varchar NOT NULL,
  	"ciudad" varchar,
  	"codigo_erasmus" varchar,
  	"web" varchar,
  	"logo_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "partners_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"areas_id" integer
  );
  
  CREATE TABLE "ciclos_modulos" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"curso" "enum_ciclos_modulos_curso",
  	"horas" numeric,
  	"tipo" "enum_ciclos_modulos_tipo" DEFAULT 'semanal'
  );
  
  CREATE TABLE "ciclos_modulos_locales" (
  	"nombre" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "ciclos_horarios" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"curso_id" integer,
  	"grupo" varchar,
  	"documento_id" integer
  );
  
  CREATE TABLE "ciclos_salidas" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "ciclos_salidas_locales" (
  	"texto" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "ciclos" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"slug" varchar,
  	"area_id" integer,
  	"nivel" "enum_ciclos_nivel" DEFAULT 'superior',
  	"duracion_horas" numeric,
  	"ects" numeric,
  	"cursos" numeric DEFAULT 2,
  	"imagen_id" integer,
  	"plan_estudios_id" integer,
  	"folleto_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_ciclos_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "ciclos_locales" (
  	"nombre" varchar,
  	"titulacion" varchar,
  	"turno" varchar,
  	"practicas" varchar,
  	"resumen" varchar,
  	"descripcion" jsonb,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_ciclos_v_version_modulos" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"curso" "enum__ciclos_v_version_modulos_curso",
  	"horas" numeric,
  	"tipo" "enum__ciclos_v_version_modulos_tipo" DEFAULT 'semanal',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_ciclos_v_version_modulos_locales" (
  	"nombre" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_ciclos_v_version_horarios" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"curso_id" integer,
  	"grupo" varchar,
  	"documento_id" integer,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_ciclos_v_version_salidas" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_ciclos_v_version_salidas_locales" (
  	"texto" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_ciclos_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_slug" varchar,
  	"version_area_id" integer,
  	"version_nivel" "enum__ciclos_v_version_nivel" DEFAULT 'superior',
  	"version_duracion_horas" numeric,
  	"version_ects" numeric,
  	"version_cursos" numeric DEFAULT 2,
  	"version_imagen_id" integer,
  	"version_plan_estudios_id" integer,
  	"version_folleto_id" integer,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__ciclos_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__ciclos_v_published_locale",
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "_ciclos_v_locales" (
  	"version_nombre" varchar,
  	"version_titulacion" varchar,
  	"version_turno" varchar,
  	"version_practicas" varchar,
  	"version_resumen" varchar,
  	"version_descripcion" jsonb,
  	"version_meta_title" varchar,
  	"version_meta_description" varchar,
  	"version_meta_image_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "proyectos_autores" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"nombre" varchar
  );
  
  CREATE TABLE "proyectos" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"titulo" varchar,
  	"slug" varchar,
  	"ciclo_id" integer,
  	"curso_id" integer,
  	"area_id" integer,
  	"descripcion" jsonb,
  	"imagen_principal_id" integer,
  	"memoria_id" integer,
  	"video" varchar,
  	"destacado" boolean,
  	"cesion_derechos" boolean,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_proyectos_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "proyectos_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  CREATE TABLE "_proyectos_v_version_autores" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"nombre" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_proyectos_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_titulo" varchar,
  	"version_slug" varchar,
  	"version_ciclo_id" integer,
  	"version_curso_id" integer,
  	"version_area_id" integer,
  	"version_descripcion" jsonb,
  	"version_imagen_principal_id" integer,
  	"version_memoria_id" integer,
  	"version_video" varchar,
  	"version_destacado" boolean,
  	"version_cesion_derechos" boolean,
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
  
  CREATE TABLE "_proyectos_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  CREATE TABLE "tramites_plazos" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"inicio" timestamp(3) with time zone,
  	"fin" timestamp(3) with time zone
  );
  
  CREATE TABLE "tramites_plazos_locales" (
  	"descripcion" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "tramites" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"slug" varchar,
  	"categoria" "enum_tramites_categoria",
  	"orden" numeric DEFAULT 100,
  	"enlace_externo" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_tramites_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "tramites_locales" (
  	"titulo" varchar,
  	"resumen" varchar,
  	"destinatarios" varchar,
  	"requisitos" jsonb,
  	"procedimiento" jsonb,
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
  	"documentos_id" integer
  );
  
  CREATE TABLE "_tramites_v_version_plazos" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"inicio" timestamp(3) with time zone,
  	"fin" timestamp(3) with time zone,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_tramites_v_version_plazos_locales" (
  	"descripcion" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_tramites_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_slug" varchar,
  	"version_categoria" "enum__tramites_v_version_categoria",
  	"version_orden" numeric DEFAULT 100,
  	"version_enlace_externo" varchar,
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
  	"version_destinatarios" varchar,
  	"version_requisitos" jsonb,
  	"version_procedimiento" jsonb,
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
  	"documentos_id" integer
  );
  
  CREATE TABLE "areas" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"slug" varchar NOT NULL,
  	"color" varchar,
  	"imagen_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "areas_locales" (
  	"nombre" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "categorias" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"slug" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "categorias_locales" (
  	"nombre" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "blogs_menu" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"url" varchar NOT NULL
  );
  
  CREATE TABLE "blogs_menu_locales" (
  	"label" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "blogs" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"slug" varchar NOT NULL,
  	"ruta" varchar,
  	"area_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "blogs_locales" (
  	"nombre" varchar NOT NULL,
  	"descripcion" varchar,
  	"acerca" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "cursos_academicos" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nombre" varchar NOT NULL,
  	"inicio" timestamp(3) with time zone NOT NULL,
  	"fin" timestamp(3) with time zone NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "media" (
  	"id" serial PRIMARY KEY NOT NULL,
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
  
  CREATE TABLE "documentos" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"tipo" "enum_documentos_tipo" NOT NULL,
  	"curso_id" integer,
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
  
  CREATE TABLE "candidaturas" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nombre" varchar NOT NULL,
  	"email" varchar NOT NULL,
  	"telefono" varchar,
  	"ciclo_id" integer,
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
  	"areas_id" integer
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
  	"posts_id" integer,
  	"ciclos_id" integer,
  	"tramites_id" integer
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
  	"pages_id" integer,
  	"posts_id" integer,
  	"partners_id" integer,
  	"ciclos_id" integer,
  	"proyectos_id" integer,
  	"tramites_id" integer,
  	"areas_id" integer,
  	"categorias_id" integer,
  	"blogs_id" integer,
  	"cursos_academicos_id" integer,
  	"media_id" integer,
  	"documentos_id" integer,
  	"candidaturas_id" integer,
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
  
  CREATE TABLE "portada_intro" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "portada_intro_locales" (
  	"contenido" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "portada" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "portada_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer,
  	"posts_id" integer
  );
  
  CREATE TABLE "header_nav_children" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"tipo" "enum_header_nav_children_tipo" DEFAULT 'interno',
  	"url" varchar
  );
  
  CREATE TABLE "header_nav" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"tipo" "enum_header_nav_tipo" DEFAULT 'interno',
  	"url" varchar
  );
  
  CREATE TABLE "header" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "header_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"pages_id" integer,
  	"posts_id" integer,
  	"ciclos_id" integer,
  	"tramites_id" integer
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
  	"tipo" "enum_footer_columnas_enlaces_tipo" DEFAULT 'interno',
  	"url" varchar
  );
  
  CREATE TABLE "footer_columnas" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "footer_columnas_locales" (
  	"titulo" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "footer" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"direccion" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "footer_locales" (
  	"horario" varchar,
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
  	"posts_id" integer,
  	"ciclos_id" integer,
  	"tramites_id" integer
  );
  
  CREATE TABLE "ajustes" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"curso_vigente_id" integer,
  	"emails_secretaria" varchar,
  	"emails_jefatura" varchar,
  	"emails_erasmus" varchar,
  	"aviso_activo" boolean,
  	"aviso_url" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "ajustes_locales" (
  	"horario_secretaria" varchar,
  	"aviso_texto" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  ALTER TABLE "pages_blocks_hero" ADD CONSTRAINT "pages_blocks_hero_imagen_id_media_id_fk" FOREIGN KEY ("imagen_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_hero" ADD CONSTRAINT "pages_blocks_hero_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_texto_rico" ADD CONSTRAINT "pages_blocks_texto_rico_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_lista_documentos" ADD CONSTRAINT "pages_blocks_lista_documentos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_lista_posts" ADD CONSTRAINT "pages_blocks_lista_posts_blog_id_blogs_id_fk" FOREIGN KEY ("blog_id") REFERENCES "public"."blogs"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_lista_posts" ADD CONSTRAINT "pages_blocks_lista_posts_categoria_id_categorias_id_fk" FOREIGN KEY ("categoria_id") REFERENCES "public"."categorias"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_lista_posts" ADD CONSTRAINT "pages_blocks_lista_posts_area_id_areas_id_fk" FOREIGN KEY ("area_id") REFERENCES "public"."areas"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_lista_posts" ADD CONSTRAINT "pages_blocks_lista_posts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_lista_ciclos" ADD CONSTRAINT "pages_blocks_lista_ciclos_area_id_areas_id_fk" FOREIGN KEY ("area_id") REFERENCES "public"."areas"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_lista_ciclos" ADD CONSTRAINT "pages_blocks_lista_ciclos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_lista_tramites" ADD CONSTRAINT "pages_blocks_lista_tramites_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_galeria" ADD CONSTRAINT "pages_blocks_galeria_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_acordeon_items" ADD CONSTRAINT "pages_blocks_acordeon_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_acordeon"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_acordeon" ADD CONSTRAINT "pages_blocks_acordeon_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_enlaces_items" ADD CONSTRAINT "pages_blocks_enlaces_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_enlaces"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_enlaces" ADD CONSTRAINT "pages_blocks_enlaces_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_lista_partners" ADD CONSTRAINT "pages_blocks_lista_partners_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_breadcrumbs" ADD CONSTRAINT "pages_breadcrumbs_doc_id_pages_id_fk" FOREIGN KEY ("doc_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_breadcrumbs" ADD CONSTRAINT "pages_breadcrumbs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages" ADD CONSTRAINT "pages_parent_id_pages_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_locales" ADD CONSTRAINT "pages_locales_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_locales" ADD CONSTRAINT "pages_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_documentos_fk" FOREIGN KEY ("documentos_id") REFERENCES "public"."documentos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_ciclos_fk" FOREIGN KEY ("ciclos_id") REFERENCES "public"."ciclos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_tramites_fk" FOREIGN KEY ("tramites_id") REFERENCES "public"."tramites"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_hero" ADD CONSTRAINT "_pages_v_blocks_hero_imagen_id_media_id_fk" FOREIGN KEY ("imagen_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_hero" ADD CONSTRAINT "_pages_v_blocks_hero_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_texto_rico" ADD CONSTRAINT "_pages_v_blocks_texto_rico_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_lista_documentos" ADD CONSTRAINT "_pages_v_blocks_lista_documentos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_lista_posts" ADD CONSTRAINT "_pages_v_blocks_lista_posts_blog_id_blogs_id_fk" FOREIGN KEY ("blog_id") REFERENCES "public"."blogs"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_lista_posts" ADD CONSTRAINT "_pages_v_blocks_lista_posts_categoria_id_categorias_id_fk" FOREIGN KEY ("categoria_id") REFERENCES "public"."categorias"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_lista_posts" ADD CONSTRAINT "_pages_v_blocks_lista_posts_area_id_areas_id_fk" FOREIGN KEY ("area_id") REFERENCES "public"."areas"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_lista_posts" ADD CONSTRAINT "_pages_v_blocks_lista_posts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_lista_ciclos" ADD CONSTRAINT "_pages_v_blocks_lista_ciclos_area_id_areas_id_fk" FOREIGN KEY ("area_id") REFERENCES "public"."areas"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_lista_ciclos" ADD CONSTRAINT "_pages_v_blocks_lista_ciclos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_lista_tramites" ADD CONSTRAINT "_pages_v_blocks_lista_tramites_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_galeria" ADD CONSTRAINT "_pages_v_blocks_galeria_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_acordeon_items" ADD CONSTRAINT "_pages_v_blocks_acordeon_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_acordeon"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_acordeon" ADD CONSTRAINT "_pages_v_blocks_acordeon_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_enlaces_items" ADD CONSTRAINT "_pages_v_blocks_enlaces_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_enlaces"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_enlaces" ADD CONSTRAINT "_pages_v_blocks_enlaces_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_lista_partners" ADD CONSTRAINT "_pages_v_blocks_lista_partners_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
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
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_ciclos_fk" FOREIGN KEY ("ciclos_id") REFERENCES "public"."ciclos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_tramites_fk" FOREIGN KEY ("tramites_id") REFERENCES "public"."tramites"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts" ADD CONSTRAINT "posts_imagen_destacada_id_media_id_fk" FOREIGN KEY ("imagen_destacada_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "posts" ADD CONSTRAINT "posts_blog_id_blogs_id_fk" FOREIGN KEY ("blog_id") REFERENCES "public"."blogs"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "posts" ADD CONSTRAINT "posts_autor_id_users_id_fk" FOREIGN KEY ("autor_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "posts_locales" ADD CONSTRAINT "posts_locales_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "posts_locales" ADD CONSTRAINT "posts_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_rels" ADD CONSTRAINT "posts_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_rels" ADD CONSTRAINT "posts_rels_categorias_fk" FOREIGN KEY ("categorias_id") REFERENCES "public"."categorias"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_rels" ADD CONSTRAINT "posts_rels_areas_fk" FOREIGN KEY ("areas_id") REFERENCES "public"."areas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_rels" ADD CONSTRAINT "posts_rels_ciclos_fk" FOREIGN KEY ("ciclos_id") REFERENCES "public"."ciclos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_rels" ADD CONSTRAINT "posts_rels_documentos_fk" FOREIGN KEY ("documentos_id") REFERENCES "public"."documentos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v" ADD CONSTRAINT "_posts_v_parent_id_posts_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."posts"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_posts_v" ADD CONSTRAINT "_posts_v_version_imagen_destacada_id_media_id_fk" FOREIGN KEY ("version_imagen_destacada_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_posts_v" ADD CONSTRAINT "_posts_v_version_blog_id_blogs_id_fk" FOREIGN KEY ("version_blog_id") REFERENCES "public"."blogs"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_posts_v" ADD CONSTRAINT "_posts_v_version_autor_id_users_id_fk" FOREIGN KEY ("version_autor_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_posts_v_locales" ADD CONSTRAINT "_posts_v_locales_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_posts_v_locales" ADD CONSTRAINT "_posts_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_posts_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v_rels" ADD CONSTRAINT "_posts_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_posts_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v_rels" ADD CONSTRAINT "_posts_v_rels_categorias_fk" FOREIGN KEY ("categorias_id") REFERENCES "public"."categorias"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v_rels" ADD CONSTRAINT "_posts_v_rels_areas_fk" FOREIGN KEY ("areas_id") REFERENCES "public"."areas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v_rels" ADD CONSTRAINT "_posts_v_rels_ciclos_fk" FOREIGN KEY ("ciclos_id") REFERENCES "public"."ciclos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v_rels" ADD CONSTRAINT "_posts_v_rels_documentos_fk" FOREIGN KEY ("documentos_id") REFERENCES "public"."documentos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "partners" ADD CONSTRAINT "partners_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "partners_rels" ADD CONSTRAINT "partners_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."partners"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "partners_rels" ADD CONSTRAINT "partners_rels_areas_fk" FOREIGN KEY ("areas_id") REFERENCES "public"."areas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "ciclos_modulos" ADD CONSTRAINT "ciclos_modulos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."ciclos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "ciclos_modulos_locales" ADD CONSTRAINT "ciclos_modulos_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."ciclos_modulos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "ciclos_horarios" ADD CONSTRAINT "ciclos_horarios_curso_id_cursos_academicos_id_fk" FOREIGN KEY ("curso_id") REFERENCES "public"."cursos_academicos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "ciclos_horarios" ADD CONSTRAINT "ciclos_horarios_documento_id_documentos_id_fk" FOREIGN KEY ("documento_id") REFERENCES "public"."documentos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "ciclos_horarios" ADD CONSTRAINT "ciclos_horarios_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."ciclos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "ciclos_salidas" ADD CONSTRAINT "ciclos_salidas_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."ciclos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "ciclos_salidas_locales" ADD CONSTRAINT "ciclos_salidas_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."ciclos_salidas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "ciclos" ADD CONSTRAINT "ciclos_area_id_areas_id_fk" FOREIGN KEY ("area_id") REFERENCES "public"."areas"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "ciclos" ADD CONSTRAINT "ciclos_imagen_id_media_id_fk" FOREIGN KEY ("imagen_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "ciclos" ADD CONSTRAINT "ciclos_plan_estudios_id_documentos_id_fk" FOREIGN KEY ("plan_estudios_id") REFERENCES "public"."documentos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "ciclos" ADD CONSTRAINT "ciclos_folleto_id_documentos_id_fk" FOREIGN KEY ("folleto_id") REFERENCES "public"."documentos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "ciclos_locales" ADD CONSTRAINT "ciclos_locales_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "ciclos_locales" ADD CONSTRAINT "ciclos_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."ciclos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_ciclos_v_version_modulos" ADD CONSTRAINT "_ciclos_v_version_modulos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_ciclos_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_ciclos_v_version_modulos_locales" ADD CONSTRAINT "_ciclos_v_version_modulos_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_ciclos_v_version_modulos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_ciclos_v_version_horarios" ADD CONSTRAINT "_ciclos_v_version_horarios_curso_id_cursos_academicos_id_fk" FOREIGN KEY ("curso_id") REFERENCES "public"."cursos_academicos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_ciclos_v_version_horarios" ADD CONSTRAINT "_ciclos_v_version_horarios_documento_id_documentos_id_fk" FOREIGN KEY ("documento_id") REFERENCES "public"."documentos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_ciclos_v_version_horarios" ADD CONSTRAINT "_ciclos_v_version_horarios_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_ciclos_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_ciclos_v_version_salidas" ADD CONSTRAINT "_ciclos_v_version_salidas_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_ciclos_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_ciclos_v_version_salidas_locales" ADD CONSTRAINT "_ciclos_v_version_salidas_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_ciclos_v_version_salidas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_ciclos_v" ADD CONSTRAINT "_ciclos_v_parent_id_ciclos_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."ciclos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_ciclos_v" ADD CONSTRAINT "_ciclos_v_version_area_id_areas_id_fk" FOREIGN KEY ("version_area_id") REFERENCES "public"."areas"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_ciclos_v" ADD CONSTRAINT "_ciclos_v_version_imagen_id_media_id_fk" FOREIGN KEY ("version_imagen_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_ciclos_v" ADD CONSTRAINT "_ciclos_v_version_plan_estudios_id_documentos_id_fk" FOREIGN KEY ("version_plan_estudios_id") REFERENCES "public"."documentos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_ciclos_v" ADD CONSTRAINT "_ciclos_v_version_folleto_id_documentos_id_fk" FOREIGN KEY ("version_folleto_id") REFERENCES "public"."documentos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_ciclos_v_locales" ADD CONSTRAINT "_ciclos_v_locales_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_ciclos_v_locales" ADD CONSTRAINT "_ciclos_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_ciclos_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "proyectos_autores" ADD CONSTRAINT "proyectos_autores_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."proyectos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "proyectos" ADD CONSTRAINT "proyectos_ciclo_id_ciclos_id_fk" FOREIGN KEY ("ciclo_id") REFERENCES "public"."ciclos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "proyectos" ADD CONSTRAINT "proyectos_curso_id_cursos_academicos_id_fk" FOREIGN KEY ("curso_id") REFERENCES "public"."cursos_academicos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "proyectos" ADD CONSTRAINT "proyectos_area_id_areas_id_fk" FOREIGN KEY ("area_id") REFERENCES "public"."areas"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "proyectos" ADD CONSTRAINT "proyectos_imagen_principal_id_media_id_fk" FOREIGN KEY ("imagen_principal_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "proyectos" ADD CONSTRAINT "proyectos_memoria_id_documentos_id_fk" FOREIGN KEY ("memoria_id") REFERENCES "public"."documentos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "proyectos_rels" ADD CONSTRAINT "proyectos_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."proyectos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "proyectos_rels" ADD CONSTRAINT "proyectos_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_proyectos_v_version_autores" ADD CONSTRAINT "_proyectos_v_version_autores_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_proyectos_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_proyectos_v" ADD CONSTRAINT "_proyectos_v_parent_id_proyectos_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."proyectos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_proyectos_v" ADD CONSTRAINT "_proyectos_v_version_ciclo_id_ciclos_id_fk" FOREIGN KEY ("version_ciclo_id") REFERENCES "public"."ciclos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_proyectos_v" ADD CONSTRAINT "_proyectos_v_version_curso_id_cursos_academicos_id_fk" FOREIGN KEY ("version_curso_id") REFERENCES "public"."cursos_academicos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_proyectos_v" ADD CONSTRAINT "_proyectos_v_version_area_id_areas_id_fk" FOREIGN KEY ("version_area_id") REFERENCES "public"."areas"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_proyectos_v" ADD CONSTRAINT "_proyectos_v_version_imagen_principal_id_media_id_fk" FOREIGN KEY ("version_imagen_principal_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_proyectos_v" ADD CONSTRAINT "_proyectos_v_version_memoria_id_documentos_id_fk" FOREIGN KEY ("version_memoria_id") REFERENCES "public"."documentos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_proyectos_v_rels" ADD CONSTRAINT "_proyectos_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_proyectos_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_proyectos_v_rels" ADD CONSTRAINT "_proyectos_v_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "tramites_plazos" ADD CONSTRAINT "tramites_plazos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."tramites"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "tramites_plazos_locales" ADD CONSTRAINT "tramites_plazos_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."tramites_plazos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "tramites_locales" ADD CONSTRAINT "tramites_locales_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "tramites_locales" ADD CONSTRAINT "tramites_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."tramites"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "tramites_rels" ADD CONSTRAINT "tramites_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."tramites"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "tramites_rels" ADD CONSTRAINT "tramites_rels_documentos_fk" FOREIGN KEY ("documentos_id") REFERENCES "public"."documentos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_tramites_v_version_plazos" ADD CONSTRAINT "_tramites_v_version_plazos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_tramites_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_tramites_v_version_plazos_locales" ADD CONSTRAINT "_tramites_v_version_plazos_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_tramites_v_version_plazos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_tramites_v" ADD CONSTRAINT "_tramites_v_parent_id_tramites_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."tramites"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_tramites_v_locales" ADD CONSTRAINT "_tramites_v_locales_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_tramites_v_locales" ADD CONSTRAINT "_tramites_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_tramites_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_tramites_v_rels" ADD CONSTRAINT "_tramites_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_tramites_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_tramites_v_rels" ADD CONSTRAINT "_tramites_v_rels_documentos_fk" FOREIGN KEY ("documentos_id") REFERENCES "public"."documentos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "areas" ADD CONSTRAINT "areas_imagen_id_media_id_fk" FOREIGN KEY ("imagen_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "areas_locales" ADD CONSTRAINT "areas_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."areas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "categorias_locales" ADD CONSTRAINT "categorias_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."categorias"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "blogs_menu" ADD CONSTRAINT "blogs_menu_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."blogs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "blogs_menu_locales" ADD CONSTRAINT "blogs_menu_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."blogs_menu"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "blogs" ADD CONSTRAINT "blogs_area_id_areas_id_fk" FOREIGN KEY ("area_id") REFERENCES "public"."areas"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "blogs_locales" ADD CONSTRAINT "blogs_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."blogs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "media_locales" ADD CONSTRAINT "media_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "documentos" ADD CONSTRAINT "documentos_curso_id_cursos_academicos_id_fk" FOREIGN KEY ("curso_id") REFERENCES "public"."cursos_academicos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "documentos_locales" ADD CONSTRAINT "documentos_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."documentos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "candidaturas" ADD CONSTRAINT "candidaturas_ciclo_id_ciclos_id_fk" FOREIGN KEY ("ciclo_id") REFERENCES "public"."ciclos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "users_roles" ADD CONSTRAINT "users_roles_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "users_sessions" ADD CONSTRAINT "users_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "users_rels" ADD CONSTRAINT "users_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "users_rels" ADD CONSTRAINT "users_rels_areas_fk" FOREIGN KEY ("areas_id") REFERENCES "public"."areas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "redirects_rels" ADD CONSTRAINT "redirects_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."redirects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "redirects_rels" ADD CONSTRAINT "redirects_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "redirects_rels" ADD CONSTRAINT "redirects_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "redirects_rels" ADD CONSTRAINT "redirects_rels_ciclos_fk" FOREIGN KEY ("ciclos_id") REFERENCES "public"."ciclos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "redirects_rels" ADD CONSTRAINT "redirects_rels_tramites_fk" FOREIGN KEY ("tramites_id") REFERENCES "public"."tramites"("id") ON DELETE cascade ON UPDATE no action;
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
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_partners_fk" FOREIGN KEY ("partners_id") REFERENCES "public"."partners"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_ciclos_fk" FOREIGN KEY ("ciclos_id") REFERENCES "public"."ciclos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_proyectos_fk" FOREIGN KEY ("proyectos_id") REFERENCES "public"."proyectos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_tramites_fk" FOREIGN KEY ("tramites_id") REFERENCES "public"."tramites"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_areas_fk" FOREIGN KEY ("areas_id") REFERENCES "public"."areas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_categorias_fk" FOREIGN KEY ("categorias_id") REFERENCES "public"."categorias"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_blogs_fk" FOREIGN KEY ("blogs_id") REFERENCES "public"."blogs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_cursos_academicos_fk" FOREIGN KEY ("cursos_academicos_id") REFERENCES "public"."cursos_academicos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_documentos_fk" FOREIGN KEY ("documentos_id") REFERENCES "public"."documentos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_candidaturas_fk" FOREIGN KEY ("candidaturas_id") REFERENCES "public"."candidaturas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_suscriptores_fk" FOREIGN KEY ("suscriptores_id") REFERENCES "public"."suscriptores"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_redirects_fk" FOREIGN KEY ("redirects_id") REFERENCES "public"."redirects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_forms_fk" FOREIGN KEY ("forms_id") REFERENCES "public"."forms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_form_submissions_fk" FOREIGN KEY ("form_submissions_id") REFERENCES "public"."form_submissions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "portada_intro" ADD CONSTRAINT "portada_intro_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."portada"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "portada_intro_locales" ADD CONSTRAINT "portada_intro_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."portada_intro"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "portada_rels" ADD CONSTRAINT "portada_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."portada"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "portada_rels" ADD CONSTRAINT "portada_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "portada_rels" ADD CONSTRAINT "portada_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "header_nav_children" ADD CONSTRAINT "header_nav_children_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."header_nav"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "header_nav" ADD CONSTRAINT "header_nav_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."header"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "header_rels" ADD CONSTRAINT "header_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."header"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "header_rels" ADD CONSTRAINT "header_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "header_rels" ADD CONSTRAINT "header_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "header_rels" ADD CONSTRAINT "header_rels_ciclos_fk" FOREIGN KEY ("ciclos_id") REFERENCES "public"."ciclos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "header_rels" ADD CONSTRAINT "header_rels_tramites_fk" FOREIGN KEY ("tramites_id") REFERENCES "public"."tramites"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "footer_telefonos" ADD CONSTRAINT "footer_telefonos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."footer"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "footer_redes" ADD CONSTRAINT "footer_redes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."footer"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "footer_columnas_enlaces" ADD CONSTRAINT "footer_columnas_enlaces_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."footer_columnas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "footer_columnas" ADD CONSTRAINT "footer_columnas_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."footer"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "footer_columnas_locales" ADD CONSTRAINT "footer_columnas_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."footer_columnas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "footer_locales" ADD CONSTRAINT "footer_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."footer"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "footer_rels" ADD CONSTRAINT "footer_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."footer"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "footer_rels" ADD CONSTRAINT "footer_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "footer_rels" ADD CONSTRAINT "footer_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "footer_rels" ADD CONSTRAINT "footer_rels_ciclos_fk" FOREIGN KEY ("ciclos_id") REFERENCES "public"."ciclos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "footer_rels" ADD CONSTRAINT "footer_rels_tramites_fk" FOREIGN KEY ("tramites_id") REFERENCES "public"."tramites"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "ajustes" ADD CONSTRAINT "ajustes_curso_vigente_id_cursos_academicos_id_fk" FOREIGN KEY ("curso_vigente_id") REFERENCES "public"."cursos_academicos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "ajustes_locales" ADD CONSTRAINT "ajustes_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."ajustes"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_hero_order_idx" ON "pages_blocks_hero" USING btree ("_order");
  CREATE INDEX "pages_blocks_hero_parent_id_idx" ON "pages_blocks_hero" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_hero_path_idx" ON "pages_blocks_hero" USING btree ("_path");
  CREATE INDEX "pages_blocks_hero_locale_idx" ON "pages_blocks_hero" USING btree ("_locale");
  CREATE INDEX "pages_blocks_hero_imagen_idx" ON "pages_blocks_hero" USING btree ("imagen_id");
  CREATE INDEX "pages_blocks_texto_rico_order_idx" ON "pages_blocks_texto_rico" USING btree ("_order");
  CREATE INDEX "pages_blocks_texto_rico_parent_id_idx" ON "pages_blocks_texto_rico" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_texto_rico_path_idx" ON "pages_blocks_texto_rico" USING btree ("_path");
  CREATE INDEX "pages_blocks_texto_rico_locale_idx" ON "pages_blocks_texto_rico" USING btree ("_locale");
  CREATE INDEX "pages_blocks_lista_documentos_order_idx" ON "pages_blocks_lista_documentos" USING btree ("_order");
  CREATE INDEX "pages_blocks_lista_documentos_parent_id_idx" ON "pages_blocks_lista_documentos" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_lista_documentos_path_idx" ON "pages_blocks_lista_documentos" USING btree ("_path");
  CREATE INDEX "pages_blocks_lista_documentos_locale_idx" ON "pages_blocks_lista_documentos" USING btree ("_locale");
  CREATE INDEX "pages_blocks_lista_posts_order_idx" ON "pages_blocks_lista_posts" USING btree ("_order");
  CREATE INDEX "pages_blocks_lista_posts_parent_id_idx" ON "pages_blocks_lista_posts" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_lista_posts_path_idx" ON "pages_blocks_lista_posts" USING btree ("_path");
  CREATE INDEX "pages_blocks_lista_posts_locale_idx" ON "pages_blocks_lista_posts" USING btree ("_locale");
  CREATE INDEX "pages_blocks_lista_posts_blog_idx" ON "pages_blocks_lista_posts" USING btree ("blog_id");
  CREATE INDEX "pages_blocks_lista_posts_categoria_idx" ON "pages_blocks_lista_posts" USING btree ("categoria_id");
  CREATE INDEX "pages_blocks_lista_posts_area_idx" ON "pages_blocks_lista_posts" USING btree ("area_id");
  CREATE INDEX "pages_blocks_lista_ciclos_order_idx" ON "pages_blocks_lista_ciclos" USING btree ("_order");
  CREATE INDEX "pages_blocks_lista_ciclos_parent_id_idx" ON "pages_blocks_lista_ciclos" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_lista_ciclos_path_idx" ON "pages_blocks_lista_ciclos" USING btree ("_path");
  CREATE INDEX "pages_blocks_lista_ciclos_locale_idx" ON "pages_blocks_lista_ciclos" USING btree ("_locale");
  CREATE INDEX "pages_blocks_lista_ciclos_area_idx" ON "pages_blocks_lista_ciclos" USING btree ("area_id");
  CREATE INDEX "pages_blocks_lista_tramites_order_idx" ON "pages_blocks_lista_tramites" USING btree ("_order");
  CREATE INDEX "pages_blocks_lista_tramites_parent_id_idx" ON "pages_blocks_lista_tramites" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_lista_tramites_path_idx" ON "pages_blocks_lista_tramites" USING btree ("_path");
  CREATE INDEX "pages_blocks_lista_tramites_locale_idx" ON "pages_blocks_lista_tramites" USING btree ("_locale");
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
  CREATE INDEX "pages_breadcrumbs_order_idx" ON "pages_breadcrumbs" USING btree ("_order");
  CREATE INDEX "pages_breadcrumbs_parent_id_idx" ON "pages_breadcrumbs" USING btree ("_parent_id");
  CREATE INDEX "pages_breadcrumbs_locale_idx" ON "pages_breadcrumbs" USING btree ("_locale");
  CREATE INDEX "pages_breadcrumbs_doc_idx" ON "pages_breadcrumbs" USING btree ("doc_id");
  CREATE INDEX "pages_slug_idx" ON "pages" USING btree ("slug");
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
  CREATE INDEX "pages_rels_posts_id_idx" ON "pages_rels" USING btree ("posts_id","locale");
  CREATE INDEX "pages_rels_ciclos_id_idx" ON "pages_rels" USING btree ("ciclos_id","locale");
  CREATE INDEX "pages_rels_tramites_id_idx" ON "pages_rels" USING btree ("tramites_id","locale");
  CREATE INDEX "_pages_v_blocks_hero_order_idx" ON "_pages_v_blocks_hero" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_hero_parent_id_idx" ON "_pages_v_blocks_hero" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_hero_path_idx" ON "_pages_v_blocks_hero" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_hero_locale_idx" ON "_pages_v_blocks_hero" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_hero_imagen_idx" ON "_pages_v_blocks_hero" USING btree ("imagen_id");
  CREATE INDEX "_pages_v_blocks_texto_rico_order_idx" ON "_pages_v_blocks_texto_rico" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_texto_rico_parent_id_idx" ON "_pages_v_blocks_texto_rico" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_texto_rico_path_idx" ON "_pages_v_blocks_texto_rico" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_texto_rico_locale_idx" ON "_pages_v_blocks_texto_rico" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_lista_documentos_order_idx" ON "_pages_v_blocks_lista_documentos" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_lista_documentos_parent_id_idx" ON "_pages_v_blocks_lista_documentos" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_lista_documentos_path_idx" ON "_pages_v_blocks_lista_documentos" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_lista_documentos_locale_idx" ON "_pages_v_blocks_lista_documentos" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_lista_posts_order_idx" ON "_pages_v_blocks_lista_posts" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_lista_posts_parent_id_idx" ON "_pages_v_blocks_lista_posts" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_lista_posts_path_idx" ON "_pages_v_blocks_lista_posts" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_lista_posts_locale_idx" ON "_pages_v_blocks_lista_posts" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_lista_posts_blog_idx" ON "_pages_v_blocks_lista_posts" USING btree ("blog_id");
  CREATE INDEX "_pages_v_blocks_lista_posts_categoria_idx" ON "_pages_v_blocks_lista_posts" USING btree ("categoria_id");
  CREATE INDEX "_pages_v_blocks_lista_posts_area_idx" ON "_pages_v_blocks_lista_posts" USING btree ("area_id");
  CREATE INDEX "_pages_v_blocks_lista_ciclos_order_idx" ON "_pages_v_blocks_lista_ciclos" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_lista_ciclos_parent_id_idx" ON "_pages_v_blocks_lista_ciclos" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_lista_ciclos_path_idx" ON "_pages_v_blocks_lista_ciclos" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_lista_ciclos_locale_idx" ON "_pages_v_blocks_lista_ciclos" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_lista_ciclos_area_idx" ON "_pages_v_blocks_lista_ciclos" USING btree ("area_id");
  CREATE INDEX "_pages_v_blocks_lista_tramites_order_idx" ON "_pages_v_blocks_lista_tramites" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_lista_tramites_parent_id_idx" ON "_pages_v_blocks_lista_tramites" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_lista_tramites_path_idx" ON "_pages_v_blocks_lista_tramites" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_lista_tramites_locale_idx" ON "_pages_v_blocks_lista_tramites" USING btree ("_locale");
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
  CREATE INDEX "_pages_v_version_breadcrumbs_order_idx" ON "_pages_v_version_breadcrumbs" USING btree ("_order");
  CREATE INDEX "_pages_v_version_breadcrumbs_parent_id_idx" ON "_pages_v_version_breadcrumbs" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_version_breadcrumbs_locale_idx" ON "_pages_v_version_breadcrumbs" USING btree ("_locale");
  CREATE INDEX "_pages_v_version_breadcrumbs_doc_idx" ON "_pages_v_version_breadcrumbs" USING btree ("doc_id");
  CREATE INDEX "_pages_v_parent_idx" ON "_pages_v" USING btree ("parent_id");
  CREATE INDEX "_pages_v_version_version_slug_idx" ON "_pages_v" USING btree ("version_slug");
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
  CREATE INDEX "_pages_v_rels_posts_id_idx" ON "_pages_v_rels" USING btree ("posts_id","locale");
  CREATE INDEX "_pages_v_rels_ciclos_id_idx" ON "_pages_v_rels" USING btree ("ciclos_id","locale");
  CREATE INDEX "_pages_v_rels_tramites_id_idx" ON "_pages_v_rels" USING btree ("tramites_id","locale");
  CREATE UNIQUE INDEX "posts_slug_idx" ON "posts" USING btree ("slug");
  CREATE INDEX "posts_imagen_destacada_idx" ON "posts" USING btree ("imagen_destacada_id");
  CREATE INDEX "posts_blog_idx" ON "posts" USING btree ("blog_id");
  CREATE INDEX "posts_autor_idx" ON "posts" USING btree ("autor_id");
  CREATE INDEX "posts_updated_at_idx" ON "posts" USING btree ("updated_at");
  CREATE INDEX "posts_created_at_idx" ON "posts" USING btree ("created_at");
  CREATE INDEX "posts__status_idx" ON "posts" USING btree ("_status");
  CREATE INDEX "posts_meta_meta_image_idx" ON "posts_locales" USING btree ("meta_image_id","_locale");
  CREATE UNIQUE INDEX "posts_locales_locale_parent_id_unique" ON "posts_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "posts_locales_parent_id_idx" ON "posts_locales" USING btree ("_parent_id");
  CREATE INDEX "posts_rels_order_idx" ON "posts_rels" USING btree ("order");
  CREATE INDEX "posts_rels_parent_idx" ON "posts_rels" USING btree ("parent_id");
  CREATE INDEX "posts_rels_path_idx" ON "posts_rels" USING btree ("path");
  CREATE INDEX "posts_rels_categorias_id_idx" ON "posts_rels" USING btree ("categorias_id");
  CREATE INDEX "posts_rels_areas_id_idx" ON "posts_rels" USING btree ("areas_id");
  CREATE INDEX "posts_rels_ciclos_id_idx" ON "posts_rels" USING btree ("ciclos_id");
  CREATE INDEX "posts_rels_documentos_id_idx" ON "posts_rels" USING btree ("documentos_id");
  CREATE INDEX "_posts_v_parent_idx" ON "_posts_v" USING btree ("parent_id");
  CREATE INDEX "_posts_v_version_version_slug_idx" ON "_posts_v" USING btree ("version_slug");
  CREATE INDEX "_posts_v_version_version_imagen_destacada_idx" ON "_posts_v" USING btree ("version_imagen_destacada_id");
  CREATE INDEX "_posts_v_version_version_blog_idx" ON "_posts_v" USING btree ("version_blog_id");
  CREATE INDEX "_posts_v_version_version_autor_idx" ON "_posts_v" USING btree ("version_autor_id");
  CREATE INDEX "_posts_v_version_version_updated_at_idx" ON "_posts_v" USING btree ("version_updated_at");
  CREATE INDEX "_posts_v_version_version_created_at_idx" ON "_posts_v" USING btree ("version_created_at");
  CREATE INDEX "_posts_v_version_version__status_idx" ON "_posts_v" USING btree ("version__status");
  CREATE INDEX "_posts_v_created_at_idx" ON "_posts_v" USING btree ("created_at");
  CREATE INDEX "_posts_v_updated_at_idx" ON "_posts_v" USING btree ("updated_at");
  CREATE INDEX "_posts_v_snapshot_idx" ON "_posts_v" USING btree ("snapshot");
  CREATE INDEX "_posts_v_published_locale_idx" ON "_posts_v" USING btree ("published_locale");
  CREATE INDEX "_posts_v_latest_idx" ON "_posts_v" USING btree ("latest");
  CREATE INDEX "_posts_v_autosave_idx" ON "_posts_v" USING btree ("autosave");
  CREATE INDEX "_posts_v_version_meta_version_meta_image_idx" ON "_posts_v_locales" USING btree ("version_meta_image_id","_locale");
  CREATE UNIQUE INDEX "_posts_v_locales_locale_parent_id_unique" ON "_posts_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_posts_v_locales_parent_id_idx" ON "_posts_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_posts_v_rels_order_idx" ON "_posts_v_rels" USING btree ("order");
  CREATE INDEX "_posts_v_rels_parent_idx" ON "_posts_v_rels" USING btree ("parent_id");
  CREATE INDEX "_posts_v_rels_path_idx" ON "_posts_v_rels" USING btree ("path");
  CREATE INDEX "_posts_v_rels_categorias_id_idx" ON "_posts_v_rels" USING btree ("categorias_id");
  CREATE INDEX "_posts_v_rels_areas_id_idx" ON "_posts_v_rels" USING btree ("areas_id");
  CREATE INDEX "_posts_v_rels_ciclos_id_idx" ON "_posts_v_rels" USING btree ("ciclos_id");
  CREATE INDEX "_posts_v_rels_documentos_id_idx" ON "_posts_v_rels" USING btree ("documentos_id");
  CREATE INDEX "partners_logo_idx" ON "partners" USING btree ("logo_id");
  CREATE INDEX "partners_updated_at_idx" ON "partners" USING btree ("updated_at");
  CREATE INDEX "partners_created_at_idx" ON "partners" USING btree ("created_at");
  CREATE INDEX "partners_rels_order_idx" ON "partners_rels" USING btree ("order");
  CREATE INDEX "partners_rels_parent_idx" ON "partners_rels" USING btree ("parent_id");
  CREATE INDEX "partners_rels_path_idx" ON "partners_rels" USING btree ("path");
  CREATE INDEX "partners_rels_areas_id_idx" ON "partners_rels" USING btree ("areas_id");
  CREATE INDEX "ciclos_modulos_order_idx" ON "ciclos_modulos" USING btree ("_order");
  CREATE INDEX "ciclos_modulos_parent_id_idx" ON "ciclos_modulos" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "ciclos_modulos_locales_locale_parent_id_unique" ON "ciclos_modulos_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "ciclos_modulos_locales_parent_id_idx" ON "ciclos_modulos_locales" USING btree ("_parent_id");
  CREATE INDEX "ciclos_horarios_order_idx" ON "ciclos_horarios" USING btree ("_order");
  CREATE INDEX "ciclos_horarios_parent_id_idx" ON "ciclos_horarios" USING btree ("_parent_id");
  CREATE INDEX "ciclos_horarios_curso_idx" ON "ciclos_horarios" USING btree ("curso_id");
  CREATE INDEX "ciclos_horarios_documento_idx" ON "ciclos_horarios" USING btree ("documento_id");
  CREATE INDEX "ciclos_salidas_order_idx" ON "ciclos_salidas" USING btree ("_order");
  CREATE INDEX "ciclos_salidas_parent_id_idx" ON "ciclos_salidas" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "ciclos_salidas_locales_locale_parent_id_unique" ON "ciclos_salidas_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "ciclos_salidas_locales_parent_id_idx" ON "ciclos_salidas_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "ciclos_slug_idx" ON "ciclos" USING btree ("slug");
  CREATE INDEX "ciclos_area_idx" ON "ciclos" USING btree ("area_id");
  CREATE INDEX "ciclos_imagen_idx" ON "ciclos" USING btree ("imagen_id");
  CREATE INDEX "ciclos_plan_estudios_idx" ON "ciclos" USING btree ("plan_estudios_id");
  CREATE INDEX "ciclos_folleto_idx" ON "ciclos" USING btree ("folleto_id");
  CREATE INDEX "ciclos_updated_at_idx" ON "ciclos" USING btree ("updated_at");
  CREATE INDEX "ciclos_created_at_idx" ON "ciclos" USING btree ("created_at");
  CREATE INDEX "ciclos__status_idx" ON "ciclos" USING btree ("_status");
  CREATE INDEX "ciclos_meta_meta_image_idx" ON "ciclos_locales" USING btree ("meta_image_id","_locale");
  CREATE UNIQUE INDEX "ciclos_locales_locale_parent_id_unique" ON "ciclos_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "ciclos_locales_parent_id_idx" ON "ciclos_locales" USING btree ("_parent_id");
  CREATE INDEX "_ciclos_v_version_modulos_order_idx" ON "_ciclos_v_version_modulos" USING btree ("_order");
  CREATE INDEX "_ciclos_v_version_modulos_parent_id_idx" ON "_ciclos_v_version_modulos" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_ciclos_v_version_modulos_locales_locale_parent_id_unique" ON "_ciclos_v_version_modulos_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_ciclos_v_version_modulos_locales_parent_id_idx" ON "_ciclos_v_version_modulos_locales" USING btree ("_parent_id");
  CREATE INDEX "_ciclos_v_version_horarios_order_idx" ON "_ciclos_v_version_horarios" USING btree ("_order");
  CREATE INDEX "_ciclos_v_version_horarios_parent_id_idx" ON "_ciclos_v_version_horarios" USING btree ("_parent_id");
  CREATE INDEX "_ciclos_v_version_horarios_curso_idx" ON "_ciclos_v_version_horarios" USING btree ("curso_id");
  CREATE INDEX "_ciclos_v_version_horarios_documento_idx" ON "_ciclos_v_version_horarios" USING btree ("documento_id");
  CREATE INDEX "_ciclos_v_version_salidas_order_idx" ON "_ciclos_v_version_salidas" USING btree ("_order");
  CREATE INDEX "_ciclos_v_version_salidas_parent_id_idx" ON "_ciclos_v_version_salidas" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_ciclos_v_version_salidas_locales_locale_parent_id_unique" ON "_ciclos_v_version_salidas_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_ciclos_v_version_salidas_locales_parent_id_idx" ON "_ciclos_v_version_salidas_locales" USING btree ("_parent_id");
  CREATE INDEX "_ciclos_v_parent_idx" ON "_ciclos_v" USING btree ("parent_id");
  CREATE INDEX "_ciclos_v_version_version_slug_idx" ON "_ciclos_v" USING btree ("version_slug");
  CREATE INDEX "_ciclos_v_version_version_area_idx" ON "_ciclos_v" USING btree ("version_area_id");
  CREATE INDEX "_ciclos_v_version_version_imagen_idx" ON "_ciclos_v" USING btree ("version_imagen_id");
  CREATE INDEX "_ciclos_v_version_version_plan_estudios_idx" ON "_ciclos_v" USING btree ("version_plan_estudios_id");
  CREATE INDEX "_ciclos_v_version_version_folleto_idx" ON "_ciclos_v" USING btree ("version_folleto_id");
  CREATE INDEX "_ciclos_v_version_version_updated_at_idx" ON "_ciclos_v" USING btree ("version_updated_at");
  CREATE INDEX "_ciclos_v_version_version_created_at_idx" ON "_ciclos_v" USING btree ("version_created_at");
  CREATE INDEX "_ciclos_v_version_version__status_idx" ON "_ciclos_v" USING btree ("version__status");
  CREATE INDEX "_ciclos_v_created_at_idx" ON "_ciclos_v" USING btree ("created_at");
  CREATE INDEX "_ciclos_v_updated_at_idx" ON "_ciclos_v" USING btree ("updated_at");
  CREATE INDEX "_ciclos_v_snapshot_idx" ON "_ciclos_v" USING btree ("snapshot");
  CREATE INDEX "_ciclos_v_published_locale_idx" ON "_ciclos_v" USING btree ("published_locale");
  CREATE INDEX "_ciclos_v_latest_idx" ON "_ciclos_v" USING btree ("latest");
  CREATE INDEX "_ciclos_v_autosave_idx" ON "_ciclos_v" USING btree ("autosave");
  CREATE INDEX "_ciclos_v_version_meta_version_meta_image_idx" ON "_ciclos_v_locales" USING btree ("version_meta_image_id","_locale");
  CREATE UNIQUE INDEX "_ciclos_v_locales_locale_parent_id_unique" ON "_ciclos_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_ciclos_v_locales_parent_id_idx" ON "_ciclos_v_locales" USING btree ("_parent_id");
  CREATE INDEX "proyectos_autores_order_idx" ON "proyectos_autores" USING btree ("_order");
  CREATE INDEX "proyectos_autores_parent_id_idx" ON "proyectos_autores" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "proyectos_slug_idx" ON "proyectos" USING btree ("slug");
  CREATE INDEX "proyectos_ciclo_idx" ON "proyectos" USING btree ("ciclo_id");
  CREATE INDEX "proyectos_curso_idx" ON "proyectos" USING btree ("curso_id");
  CREATE INDEX "proyectos_area_idx" ON "proyectos" USING btree ("area_id");
  CREATE INDEX "proyectos_imagen_principal_idx" ON "proyectos" USING btree ("imagen_principal_id");
  CREATE INDEX "proyectos_memoria_idx" ON "proyectos" USING btree ("memoria_id");
  CREATE INDEX "proyectos_updated_at_idx" ON "proyectos" USING btree ("updated_at");
  CREATE INDEX "proyectos_created_at_idx" ON "proyectos" USING btree ("created_at");
  CREATE INDEX "proyectos__status_idx" ON "proyectos" USING btree ("_status");
  CREATE INDEX "proyectos_rels_order_idx" ON "proyectos_rels" USING btree ("order");
  CREATE INDEX "proyectos_rels_parent_idx" ON "proyectos_rels" USING btree ("parent_id");
  CREATE INDEX "proyectos_rels_path_idx" ON "proyectos_rels" USING btree ("path");
  CREATE INDEX "proyectos_rels_media_id_idx" ON "proyectos_rels" USING btree ("media_id");
  CREATE INDEX "_proyectos_v_version_autores_order_idx" ON "_proyectos_v_version_autores" USING btree ("_order");
  CREATE INDEX "_proyectos_v_version_autores_parent_id_idx" ON "_proyectos_v_version_autores" USING btree ("_parent_id");
  CREATE INDEX "_proyectos_v_parent_idx" ON "_proyectos_v" USING btree ("parent_id");
  CREATE INDEX "_proyectos_v_version_version_slug_idx" ON "_proyectos_v" USING btree ("version_slug");
  CREATE INDEX "_proyectos_v_version_version_ciclo_idx" ON "_proyectos_v" USING btree ("version_ciclo_id");
  CREATE INDEX "_proyectos_v_version_version_curso_idx" ON "_proyectos_v" USING btree ("version_curso_id");
  CREATE INDEX "_proyectos_v_version_version_area_idx" ON "_proyectos_v" USING btree ("version_area_id");
  CREATE INDEX "_proyectos_v_version_version_imagen_principal_idx" ON "_proyectos_v" USING btree ("version_imagen_principal_id");
  CREATE INDEX "_proyectos_v_version_version_memoria_idx" ON "_proyectos_v" USING btree ("version_memoria_id");
  CREATE INDEX "_proyectos_v_version_version_updated_at_idx" ON "_proyectos_v" USING btree ("version_updated_at");
  CREATE INDEX "_proyectos_v_version_version_created_at_idx" ON "_proyectos_v" USING btree ("version_created_at");
  CREATE INDEX "_proyectos_v_version_version__status_idx" ON "_proyectos_v" USING btree ("version__status");
  CREATE INDEX "_proyectos_v_created_at_idx" ON "_proyectos_v" USING btree ("created_at");
  CREATE INDEX "_proyectos_v_updated_at_idx" ON "_proyectos_v" USING btree ("updated_at");
  CREATE INDEX "_proyectos_v_snapshot_idx" ON "_proyectos_v" USING btree ("snapshot");
  CREATE INDEX "_proyectos_v_published_locale_idx" ON "_proyectos_v" USING btree ("published_locale");
  CREATE INDEX "_proyectos_v_latest_idx" ON "_proyectos_v" USING btree ("latest");
  CREATE INDEX "_proyectos_v_autosave_idx" ON "_proyectos_v" USING btree ("autosave");
  CREATE INDEX "_proyectos_v_rels_order_idx" ON "_proyectos_v_rels" USING btree ("order");
  CREATE INDEX "_proyectos_v_rels_parent_idx" ON "_proyectos_v_rels" USING btree ("parent_id");
  CREATE INDEX "_proyectos_v_rels_path_idx" ON "_proyectos_v_rels" USING btree ("path");
  CREATE INDEX "_proyectos_v_rels_media_id_idx" ON "_proyectos_v_rels" USING btree ("media_id");
  CREATE INDEX "tramites_plazos_order_idx" ON "tramites_plazos" USING btree ("_order");
  CREATE INDEX "tramites_plazos_parent_id_idx" ON "tramites_plazos" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "tramites_plazos_locales_locale_parent_id_unique" ON "tramites_plazos_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "tramites_plazos_locales_parent_id_idx" ON "tramites_plazos_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "tramites_slug_idx" ON "tramites" USING btree ("slug");
  CREATE INDEX "tramites_updated_at_idx" ON "tramites" USING btree ("updated_at");
  CREATE INDEX "tramites_created_at_idx" ON "tramites" USING btree ("created_at");
  CREATE INDEX "tramites__status_idx" ON "tramites" USING btree ("_status");
  CREATE INDEX "tramites_meta_meta_image_idx" ON "tramites_locales" USING btree ("meta_image_id","_locale");
  CREATE UNIQUE INDEX "tramites_locales_locale_parent_id_unique" ON "tramites_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "tramites_locales_parent_id_idx" ON "tramites_locales" USING btree ("_parent_id");
  CREATE INDEX "tramites_rels_order_idx" ON "tramites_rels" USING btree ("order");
  CREATE INDEX "tramites_rels_parent_idx" ON "tramites_rels" USING btree ("parent_id");
  CREATE INDEX "tramites_rels_path_idx" ON "tramites_rels" USING btree ("path");
  CREATE INDEX "tramites_rels_documentos_id_idx" ON "tramites_rels" USING btree ("documentos_id");
  CREATE INDEX "_tramites_v_version_plazos_order_idx" ON "_tramites_v_version_plazos" USING btree ("_order");
  CREATE INDEX "_tramites_v_version_plazos_parent_id_idx" ON "_tramites_v_version_plazos" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_tramites_v_version_plazos_locales_locale_parent_id_unique" ON "_tramites_v_version_plazos_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_tramites_v_version_plazos_locales_parent_id_idx" ON "_tramites_v_version_plazos_locales" USING btree ("_parent_id");
  CREATE INDEX "_tramites_v_parent_idx" ON "_tramites_v" USING btree ("parent_id");
  CREATE INDEX "_tramites_v_version_version_slug_idx" ON "_tramites_v" USING btree ("version_slug");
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
  CREATE INDEX "_tramites_v_rels_documentos_id_idx" ON "_tramites_v_rels" USING btree ("documentos_id");
  CREATE UNIQUE INDEX "areas_slug_idx" ON "areas" USING btree ("slug");
  CREATE INDEX "areas_imagen_idx" ON "areas" USING btree ("imagen_id");
  CREATE INDEX "areas_updated_at_idx" ON "areas" USING btree ("updated_at");
  CREATE INDEX "areas_created_at_idx" ON "areas" USING btree ("created_at");
  CREATE UNIQUE INDEX "areas_locales_locale_parent_id_unique" ON "areas_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "areas_locales_parent_id_idx" ON "areas_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "categorias_slug_idx" ON "categorias" USING btree ("slug");
  CREATE INDEX "categorias_updated_at_idx" ON "categorias" USING btree ("updated_at");
  CREATE INDEX "categorias_created_at_idx" ON "categorias" USING btree ("created_at");
  CREATE UNIQUE INDEX "categorias_locales_locale_parent_id_unique" ON "categorias_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "categorias_locales_parent_id_idx" ON "categorias_locales" USING btree ("_parent_id");
  CREATE INDEX "blogs_menu_order_idx" ON "blogs_menu" USING btree ("_order");
  CREATE INDEX "blogs_menu_parent_id_idx" ON "blogs_menu" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "blogs_menu_locales_locale_parent_id_unique" ON "blogs_menu_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "blogs_menu_locales_parent_id_idx" ON "blogs_menu_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "blogs_slug_idx" ON "blogs" USING btree ("slug");
  CREATE INDEX "blogs_area_idx" ON "blogs" USING btree ("area_id");
  CREATE INDEX "blogs_updated_at_idx" ON "blogs" USING btree ("updated_at");
  CREATE INDEX "blogs_created_at_idx" ON "blogs" USING btree ("created_at");
  CREATE UNIQUE INDEX "blogs_locales_locale_parent_id_unique" ON "blogs_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "blogs_locales_parent_id_idx" ON "blogs_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "cursos_academicos_nombre_idx" ON "cursos_academicos" USING btree ("nombre");
  CREATE INDEX "cursos_academicos_updated_at_idx" ON "cursos_academicos" USING btree ("updated_at");
  CREATE INDEX "cursos_academicos_created_at_idx" ON "cursos_academicos" USING btree ("created_at");
  CREATE INDEX "media_updated_at_idx" ON "media" USING btree ("updated_at");
  CREATE INDEX "media_created_at_idx" ON "media" USING btree ("created_at");
  CREATE UNIQUE INDEX "media_filename_idx" ON "media" USING btree ("filename");
  CREATE INDEX "media_sizes_thumbnail_sizes_thumbnail_filename_idx" ON "media" USING btree ("sizes_thumbnail_filename");
  CREATE INDEX "media_sizes_card_sizes_card_filename_idx" ON "media" USING btree ("sizes_card_filename");
  CREATE INDEX "media_sizes_hero_sizes_hero_filename_idx" ON "media" USING btree ("sizes_hero_filename");
  CREATE UNIQUE INDEX "media_locales_locale_parent_id_unique" ON "media_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "media_locales_parent_id_idx" ON "media_locales" USING btree ("_parent_id");
  CREATE INDEX "documentos_curso_idx" ON "documentos" USING btree ("curso_id");
  CREATE INDEX "documentos_updated_at_idx" ON "documentos" USING btree ("updated_at");
  CREATE INDEX "documentos_created_at_idx" ON "documentos" USING btree ("created_at");
  CREATE UNIQUE INDEX "documentos_filename_idx" ON "documentos" USING btree ("filename");
  CREATE UNIQUE INDEX "documentos_locales_locale_parent_id_unique" ON "documentos_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "documentos_locales_parent_id_idx" ON "documentos_locales" USING btree ("_parent_id");
  CREATE INDEX "candidaturas_ciclo_idx" ON "candidaturas" USING btree ("ciclo_id");
  CREATE INDEX "candidaturas_updated_at_idx" ON "candidaturas" USING btree ("updated_at");
  CREATE INDEX "candidaturas_created_at_idx" ON "candidaturas" USING btree ("created_at");
  CREATE UNIQUE INDEX "candidaturas_filename_idx" ON "candidaturas" USING btree ("filename");
  CREATE UNIQUE INDEX "suscriptores_email_idx" ON "suscriptores" USING btree ("email");
  CREATE INDEX "suscriptores_updated_at_idx" ON "suscriptores" USING btree ("updated_at");
  CREATE INDEX "suscriptores_created_at_idx" ON "suscriptores" USING btree ("created_at");
  CREATE INDEX "users_roles_order_idx" ON "users_roles" USING btree ("order");
  CREATE INDEX "users_roles_parent_idx" ON "users_roles" USING btree ("parent_id");
  CREATE INDEX "users_sessions_order_idx" ON "users_sessions" USING btree ("_order");
  CREATE INDEX "users_sessions_parent_id_idx" ON "users_sessions" USING btree ("_parent_id");
  CREATE INDEX "users_updated_at_idx" ON "users" USING btree ("updated_at");
  CREATE INDEX "users_created_at_idx" ON "users" USING btree ("created_at");
  CREATE UNIQUE INDEX "users_email_idx" ON "users" USING btree ("email");
  CREATE INDEX "users_rels_order_idx" ON "users_rels" USING btree ("order");
  CREATE INDEX "users_rels_parent_idx" ON "users_rels" USING btree ("parent_id");
  CREATE INDEX "users_rels_path_idx" ON "users_rels" USING btree ("path");
  CREATE INDEX "users_rels_areas_id_idx" ON "users_rels" USING btree ("areas_id");
  CREATE UNIQUE INDEX "redirects_from_idx" ON "redirects" USING btree ("from");
  CREATE INDEX "redirects_updated_at_idx" ON "redirects" USING btree ("updated_at");
  CREATE INDEX "redirects_created_at_idx" ON "redirects" USING btree ("created_at");
  CREATE INDEX "redirects_rels_order_idx" ON "redirects_rels" USING btree ("order");
  CREATE INDEX "redirects_rels_parent_idx" ON "redirects_rels" USING btree ("parent_id");
  CREATE INDEX "redirects_rels_path_idx" ON "redirects_rels" USING btree ("path");
  CREATE INDEX "redirects_rels_pages_id_idx" ON "redirects_rels" USING btree ("pages_id");
  CREATE INDEX "redirects_rels_posts_id_idx" ON "redirects_rels" USING btree ("posts_id");
  CREATE INDEX "redirects_rels_ciclos_id_idx" ON "redirects_rels" USING btree ("ciclos_id");
  CREATE INDEX "redirects_rels_tramites_id_idx" ON "redirects_rels" USING btree ("tramites_id");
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
  CREATE INDEX "payload_locked_documents_rels_pages_id_idx" ON "payload_locked_documents_rels" USING btree ("pages_id");
  CREATE INDEX "payload_locked_documents_rels_posts_id_idx" ON "payload_locked_documents_rels" USING btree ("posts_id");
  CREATE INDEX "payload_locked_documents_rels_partners_id_idx" ON "payload_locked_documents_rels" USING btree ("partners_id");
  CREATE INDEX "payload_locked_documents_rels_ciclos_id_idx" ON "payload_locked_documents_rels" USING btree ("ciclos_id");
  CREATE INDEX "payload_locked_documents_rels_proyectos_id_idx" ON "payload_locked_documents_rels" USING btree ("proyectos_id");
  CREATE INDEX "payload_locked_documents_rels_tramites_id_idx" ON "payload_locked_documents_rels" USING btree ("tramites_id");
  CREATE INDEX "payload_locked_documents_rels_areas_id_idx" ON "payload_locked_documents_rels" USING btree ("areas_id");
  CREATE INDEX "payload_locked_documents_rels_categorias_id_idx" ON "payload_locked_documents_rels" USING btree ("categorias_id");
  CREATE INDEX "payload_locked_documents_rels_blogs_id_idx" ON "payload_locked_documents_rels" USING btree ("blogs_id");
  CREATE INDEX "payload_locked_documents_rels_cursos_academicos_id_idx" ON "payload_locked_documents_rels" USING btree ("cursos_academicos_id");
  CREATE INDEX "payload_locked_documents_rels_media_id_idx" ON "payload_locked_documents_rels" USING btree ("media_id");
  CREATE INDEX "payload_locked_documents_rels_documentos_id_idx" ON "payload_locked_documents_rels" USING btree ("documentos_id");
  CREATE INDEX "payload_locked_documents_rels_candidaturas_id_idx" ON "payload_locked_documents_rels" USING btree ("candidaturas_id");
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
  CREATE INDEX "portada_intro_order_idx" ON "portada_intro" USING btree ("_order");
  CREATE INDEX "portada_intro_parent_id_idx" ON "portada_intro" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "portada_intro_locales_locale_parent_id_unique" ON "portada_intro_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "portada_intro_locales_parent_id_idx" ON "portada_intro_locales" USING btree ("_parent_id");
  CREATE INDEX "portada_rels_order_idx" ON "portada_rels" USING btree ("order");
  CREATE INDEX "portada_rels_parent_idx" ON "portada_rels" USING btree ("parent_id");
  CREATE INDEX "portada_rels_path_idx" ON "portada_rels" USING btree ("path");
  CREATE INDEX "portada_rels_media_id_idx" ON "portada_rels" USING btree ("media_id");
  CREATE INDEX "portada_rels_posts_id_idx" ON "portada_rels" USING btree ("posts_id");
  CREATE INDEX "header_nav_children_order_idx" ON "header_nav_children" USING btree ("_order");
  CREATE INDEX "header_nav_children_parent_id_idx" ON "header_nav_children" USING btree ("_parent_id");
  CREATE INDEX "header_nav_order_idx" ON "header_nav" USING btree ("_order");
  CREATE INDEX "header_nav_parent_id_idx" ON "header_nav" USING btree ("_parent_id");
  CREATE INDEX "header_rels_order_idx" ON "header_rels" USING btree ("order");
  CREATE INDEX "header_rels_parent_idx" ON "header_rels" USING btree ("parent_id");
  CREATE INDEX "header_rels_path_idx" ON "header_rels" USING btree ("path");
  CREATE INDEX "header_rels_pages_id_idx" ON "header_rels" USING btree ("pages_id");
  CREATE INDEX "header_rels_posts_id_idx" ON "header_rels" USING btree ("posts_id");
  CREATE INDEX "header_rels_ciclos_id_idx" ON "header_rels" USING btree ("ciclos_id");
  CREATE INDEX "header_rels_tramites_id_idx" ON "header_rels" USING btree ("tramites_id");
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
  CREATE UNIQUE INDEX "footer_locales_locale_parent_id_unique" ON "footer_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "footer_locales_parent_id_idx" ON "footer_locales" USING btree ("_parent_id");
  CREATE INDEX "footer_rels_order_idx" ON "footer_rels" USING btree ("order");
  CREATE INDEX "footer_rels_parent_idx" ON "footer_rels" USING btree ("parent_id");
  CREATE INDEX "footer_rels_path_idx" ON "footer_rels" USING btree ("path");
  CREATE INDEX "footer_rels_pages_id_idx" ON "footer_rels" USING btree ("pages_id");
  CREATE INDEX "footer_rels_posts_id_idx" ON "footer_rels" USING btree ("posts_id");
  CREATE INDEX "footer_rels_ciclos_id_idx" ON "footer_rels" USING btree ("ciclos_id");
  CREATE INDEX "footer_rels_tramites_id_idx" ON "footer_rels" USING btree ("tramites_id");
  CREATE INDEX "ajustes_curso_vigente_idx" ON "ajustes" USING btree ("curso_vigente_id");
  CREATE UNIQUE INDEX "ajustes_locales_locale_parent_id_unique" ON "ajustes_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "ajustes_locales_parent_id_idx" ON "ajustes_locales" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "pages_blocks_hero" CASCADE;
  DROP TABLE "pages_blocks_texto_rico" CASCADE;
  DROP TABLE "pages_blocks_lista_documentos" CASCADE;
  DROP TABLE "pages_blocks_lista_posts" CASCADE;
  DROP TABLE "pages_blocks_lista_ciclos" CASCADE;
  DROP TABLE "pages_blocks_lista_tramites" CASCADE;
  DROP TABLE "pages_blocks_galeria" CASCADE;
  DROP TABLE "pages_blocks_acordeon_items" CASCADE;
  DROP TABLE "pages_blocks_acordeon" CASCADE;
  DROP TABLE "pages_blocks_enlaces_items" CASCADE;
  DROP TABLE "pages_blocks_enlaces" CASCADE;
  DROP TABLE "pages_blocks_lista_partners" CASCADE;
  DROP TABLE "pages_breadcrumbs" CASCADE;
  DROP TABLE "pages" CASCADE;
  DROP TABLE "pages_locales" CASCADE;
  DROP TABLE "pages_rels" CASCADE;
  DROP TABLE "_pages_v_blocks_hero" CASCADE;
  DROP TABLE "_pages_v_blocks_texto_rico" CASCADE;
  DROP TABLE "_pages_v_blocks_lista_documentos" CASCADE;
  DROP TABLE "_pages_v_blocks_lista_posts" CASCADE;
  DROP TABLE "_pages_v_blocks_lista_ciclos" CASCADE;
  DROP TABLE "_pages_v_blocks_lista_tramites" CASCADE;
  DROP TABLE "_pages_v_blocks_galeria" CASCADE;
  DROP TABLE "_pages_v_blocks_acordeon_items" CASCADE;
  DROP TABLE "_pages_v_blocks_acordeon" CASCADE;
  DROP TABLE "_pages_v_blocks_enlaces_items" CASCADE;
  DROP TABLE "_pages_v_blocks_enlaces" CASCADE;
  DROP TABLE "_pages_v_blocks_lista_partners" CASCADE;
  DROP TABLE "_pages_v_version_breadcrumbs" CASCADE;
  DROP TABLE "_pages_v" CASCADE;
  DROP TABLE "_pages_v_locales" CASCADE;
  DROP TABLE "_pages_v_rels" CASCADE;
  DROP TABLE "posts" CASCADE;
  DROP TABLE "posts_locales" CASCADE;
  DROP TABLE "posts_rels" CASCADE;
  DROP TABLE "_posts_v" CASCADE;
  DROP TABLE "_posts_v_locales" CASCADE;
  DROP TABLE "_posts_v_rels" CASCADE;
  DROP TABLE "partners" CASCADE;
  DROP TABLE "partners_rels" CASCADE;
  DROP TABLE "ciclos_modulos" CASCADE;
  DROP TABLE "ciclos_modulos_locales" CASCADE;
  DROP TABLE "ciclos_horarios" CASCADE;
  DROP TABLE "ciclos_salidas" CASCADE;
  DROP TABLE "ciclos_salidas_locales" CASCADE;
  DROP TABLE "ciclos" CASCADE;
  DROP TABLE "ciclos_locales" CASCADE;
  DROP TABLE "_ciclos_v_version_modulos" CASCADE;
  DROP TABLE "_ciclos_v_version_modulos_locales" CASCADE;
  DROP TABLE "_ciclos_v_version_horarios" CASCADE;
  DROP TABLE "_ciclos_v_version_salidas" CASCADE;
  DROP TABLE "_ciclos_v_version_salidas_locales" CASCADE;
  DROP TABLE "_ciclos_v" CASCADE;
  DROP TABLE "_ciclos_v_locales" CASCADE;
  DROP TABLE "proyectos_autores" CASCADE;
  DROP TABLE "proyectos" CASCADE;
  DROP TABLE "proyectos_rels" CASCADE;
  DROP TABLE "_proyectos_v_version_autores" CASCADE;
  DROP TABLE "_proyectos_v" CASCADE;
  DROP TABLE "_proyectos_v_rels" CASCADE;
  DROP TABLE "tramites_plazos" CASCADE;
  DROP TABLE "tramites_plazos_locales" CASCADE;
  DROP TABLE "tramites" CASCADE;
  DROP TABLE "tramites_locales" CASCADE;
  DROP TABLE "tramites_rels" CASCADE;
  DROP TABLE "_tramites_v_version_plazos" CASCADE;
  DROP TABLE "_tramites_v_version_plazos_locales" CASCADE;
  DROP TABLE "_tramites_v" CASCADE;
  DROP TABLE "_tramites_v_locales" CASCADE;
  DROP TABLE "_tramites_v_rels" CASCADE;
  DROP TABLE "areas" CASCADE;
  DROP TABLE "areas_locales" CASCADE;
  DROP TABLE "categorias" CASCADE;
  DROP TABLE "categorias_locales" CASCADE;
  DROP TABLE "blogs_menu" CASCADE;
  DROP TABLE "blogs_menu_locales" CASCADE;
  DROP TABLE "blogs" CASCADE;
  DROP TABLE "blogs_locales" CASCADE;
  DROP TABLE "cursos_academicos" CASCADE;
  DROP TABLE "media" CASCADE;
  DROP TABLE "media_locales" CASCADE;
  DROP TABLE "documentos" CASCADE;
  DROP TABLE "documentos_locales" CASCADE;
  DROP TABLE "candidaturas" CASCADE;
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
  DROP TABLE "portada_intro" CASCADE;
  DROP TABLE "portada_intro_locales" CASCADE;
  DROP TABLE "portada" CASCADE;
  DROP TABLE "portada_rels" CASCADE;
  DROP TABLE "header_nav_children" CASCADE;
  DROP TABLE "header_nav" CASCADE;
  DROP TABLE "header" CASCADE;
  DROP TABLE "header_rels" CASCADE;
  DROP TABLE "footer_telefonos" CASCADE;
  DROP TABLE "footer_redes" CASCADE;
  DROP TABLE "footer_columnas_enlaces" CASCADE;
  DROP TABLE "footer_columnas" CASCADE;
  DROP TABLE "footer_columnas_locales" CASCADE;
  DROP TABLE "footer" CASCADE;
  DROP TABLE "footer_locales" CASCADE;
  DROP TABLE "footer_rels" CASCADE;
  DROP TABLE "ajustes" CASCADE;
  DROP TABLE "ajustes_locales" CASCADE;
  DROP TYPE "public"."_locales";
  DROP TYPE "public"."enum_pages_blocks_lista_documentos_modo";
  DROP TYPE "public"."enum_pages_blocks_lista_documentos_tipo";
  DROP TYPE "public"."enum_pages_blocks_lista_tramites_categoria";
  DROP TYPE "public"."enum_pages_blocks_enlaces_items_tipo";
  DROP TYPE "public"."enum_pages_status";
  DROP TYPE "public"."enum__pages_v_blocks_lista_documentos_modo";
  DROP TYPE "public"."enum__pages_v_blocks_lista_documentos_tipo";
  DROP TYPE "public"."enum__pages_v_blocks_lista_tramites_categoria";
  DROP TYPE "public"."enum__pages_v_blocks_enlaces_items_tipo";
  DROP TYPE "public"."enum__pages_v_version_status";
  DROP TYPE "public"."enum__pages_v_published_locale";
  DROP TYPE "public"."enum_posts_status";
  DROP TYPE "public"."enum__posts_v_version_status";
  DROP TYPE "public"."enum__posts_v_published_locale";
  DROP TYPE "public"."enum_ciclos_modulos_curso";
  DROP TYPE "public"."enum_ciclos_modulos_tipo";
  DROP TYPE "public"."enum_ciclos_nivel";
  DROP TYPE "public"."enum_ciclos_status";
  DROP TYPE "public"."enum__ciclos_v_version_modulos_curso";
  DROP TYPE "public"."enum__ciclos_v_version_modulos_tipo";
  DROP TYPE "public"."enum__ciclos_v_version_nivel";
  DROP TYPE "public"."enum__ciclos_v_version_status";
  DROP TYPE "public"."enum__ciclos_v_published_locale";
  DROP TYPE "public"."enum_proyectos_status";
  DROP TYPE "public"."enum__proyectos_v_version_status";
  DROP TYPE "public"."enum__proyectos_v_published_locale";
  DROP TYPE "public"."enum_tramites_categoria";
  DROP TYPE "public"."enum_tramites_status";
  DROP TYPE "public"."enum__tramites_v_version_categoria";
  DROP TYPE "public"."enum__tramites_v_version_status";
  DROP TYPE "public"."enum__tramites_v_published_locale";
  DROP TYPE "public"."enum_documentos_tipo";
  DROP TYPE "public"."enum_suscriptores_estado";
  DROP TYPE "public"."enum_users_roles";
  DROP TYPE "public"."enum_redirects_to_type";
  DROP TYPE "public"."enum_forms_confirmation_type";
  DROP TYPE "public"."enum_forms_redirect_type";
  DROP TYPE "public"."enum_payload_jobs_log_task_slug";
  DROP TYPE "public"."enum_payload_jobs_log_state";
  DROP TYPE "public"."enum_payload_jobs_task_slug";
  DROP TYPE "public"."enum_header_nav_children_tipo";
  DROP TYPE "public"."enum_header_nav_tipo";
  DROP TYPE "public"."enum_footer_redes_red";
  DROP TYPE "public"."enum_footer_columnas_enlaces_tipo";`)
}
