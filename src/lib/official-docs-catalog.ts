/**
 * Docker-safe fallback catalog of official numbered Secretaría forms (`impreso-secretaria`)
 * and institutional centre documents (`institucional-centro`), used whenever local PDF binaries
 * have not yet been uploaded into Payload's `documentos` collection.
 */
export const OFFICIAL_IMPRESOS_CATALOG = [
  {
    id: 'imp-04',
    numeroImpreso: '04',
    titulo: 'Solicitud devolución precios públicos estudiante menor de edad',
    url: 'https://artediez.es/wp-content/uploads/2020/06/04.Sol_dev_precios-pub_menor_de_-edad_WEB_cerrado.pdf',
  },
  {
    id: 'imp-05',
    numeroImpreso: '05',
    titulo: 'Solicitud devolución precios públicos estudiante mayor de edad',
    url: 'https://artediez.es/wp-content/uploads/2020/06/05.Sol_dev_precios-pub_mayor-_de_edad_WEB_cerrado.pdf',
  },
  {
    id: 'imp-06',
    numeroImpreso: '06',
    titulo: 'Solicitud devolución tasas expedición título',
    url: 'https://artediez.es/wp-content/uploads/2020/06/06.Sol_dev_Tasas_título_mayor_de-edad_WEB_cerrado.pdf',
  },
  {
    id: 'imp-09',
    numeroImpreso: '09',
    titulo: 'Solicitud convalidación módulos ante la Consejería de Educación y Juventud',
    url: 'https://artediez.es/wp-content/uploads/2020/06/09.Sol_Conva_Consejeria_WEB_cerrado.pdf',
  },
  {
    id: 'imp-11',
    numeroImpreso: '11',
    titulo: 'Solicitud convalidación módulos ante la Directora de la Escuela',
    url: 'https://artediez.es/wp-content/uploads/2020/06/11.Sol_Conva_Escuela_WEB_cerrado-1.pdf',
  },
  {
    id: 'imp-13',
    numeroImpreso: '13',
    titulo: 'Solicitud anulación matrícula (1.º y 2.º)',
    url: 'https://artediez.es/wp-content/uploads/2020/06/13.Sol_Anulación_Matrícula_1º-2º_WEB_cerrado.pdf',
  },
  {
    id: 'imp-14',
    numeroImpreso: '14',
    titulo: 'Solicitud anulación matrícula (PFC)',
    url: 'https://artediez.es/wp-content/uploads/2020/06/14.Sol_Anulación_Matricula_PFC_WEB_cerrado.pdf',
  },
  {
    id: 'imp-15',
    numeroImpreso: '15',
    titulo: 'Solicitud de renuncia a convocatorias',
    url: 'https://artediez.es/wp-content/uploads/2020/06/15.Sol_Renuncia_Convocatorias_WEB_cerrado.pdf',
  },
  {
    id: 'imp-16',
    numeroImpreso: '16',
    titulo: 'Reclamación calificaciones módulos o PFC',
    url: 'https://artediez.es/wp-content/uploads/2020/06/16.Reclamación_calificación_módulos_WEB_cerrado-1-1.pdf',
  },
  {
    id: 'imp-17',
    numeroImpreso: '17',
    titulo: 'Reclamación calificación prueba específica de acceso',
    url: 'https://artediez.es/wp-content/uploads/2020/06/17.Reclamación_calificación_prueba-de-acceso_WEB_cerrado.pdf',
  },
  {
    id: 'imp-20',
    numeroImpreso: '20',
    titulo: 'Solicitud convocatoria extraordinaria',
    url: 'https://artediez.es/wp-content/uploads/2020/06/20.-Sol_Conv_Exta_WEB_cerrado.pdf',
  },
  {
    id: 'imp-22',
    numeroImpreso: '22',
    titulo: 'Solicitud exención FCT (ciclos LOGSE)',
    url: 'https://artediez.es/wp-content/uploads/2020/06/22.Sol_Exencion_FCT_LOGSE_WEB_cerrado.pdf',
  },
  {
    id: 'imp-23',
    numeroImpreso: '23',
    titulo: 'Solicitud exención FCT (ciclos LOE)',
    url: 'https://artediez.es/wp-content/uploads/2020/06/23.Sol_Exencion_FCT_LOE_WEB_cerrado.pdf',
  },
  {
    id: 'imp-25',
    numeroImpreso: '25',
    titulo: 'Solicitud título',
    url: 'https://artediez.es/wp-content/uploads/2020/06/25.Sol_Título_Nueva_WEB_cerrado.pdf',
  },
  {
    id: 'imp-27',
    numeroImpreso: '27',
    titulo: 'Solicitud de certificado',
    url: 'https://artediez.es/wp-content/uploads/2020/06/27.Sol_Certificado_WEB_cerrado.pdf',
  },
  {
    id: 'imp-28',
    numeroImpreso: '28',
    titulo: 'Solicitud traslado de expediente',
    url: 'https://artediez.es/wp-content/uploads/2020/06/28.Sol_traslado_expediente_WEB-1.pdf',
  },
  {
    id: 'imp-29',
    numeroImpreso: '29',
    titulo: 'Solicitud genérica',
    url: 'https://artediez.es/wp-content/uploads/2020/06/29.Sol_Genérica_WEB_cerrado-1.pdf',
  },
  {
    id: 'imp-30',
    numeroImpreso: '30',
    titulo: 'Solicitud para la realización de la parte general prueba de acceso',
    url: 'https://artediez.es/wp-content/uploads/2020/06/30.Sol_Parte_General_Prueba_Acceso_WEB_cerrado-1.pdf',
  },
]

export const OFFICIAL_INSTITUCIONAL_DOCS_CATALOG = [
  {
    id: 'pec',
    titulo: 'Proyecto educativo del centro (PEC)',
    url: 'https://drive.google.com/file/d/16QDKdgd4Cqygzu_yreQiR8LRVL1xRakg/view?usp=sharing',
  },
  {
    id: 'rri-convivencia',
    titulo: 'Plan de convivencia y reglamento de régimen interior',
    url: 'https://drive.google.com/file/d/11hyFRwePYTYfNCa6Cx9aBJBbNXEFzI3A/view',
  },
  {
    id: 'pga',
    titulo: 'Programación general anual (PGA)',
    url: 'https://drive.google.com/file/d/14z2Ue8v3UM5VwwHd1Nc5PRmsYh8IGfsV/view?usp=sharing',
  },
  {
    id: 'memoria-anual',
    titulo: 'Memoria anual',
    url: 'https://drive.google.com/file/d/1dKV7vsdmlMeC55_Hr6bxM3SnKapZhSYh/view?usp=sharing',
  },
  {
    id: 'plan-digital',
    titulo: 'Plan Digital de Centro',
    url: 'https://drive.google.com/file/d/1_WKrn3bonBEZGo6LWe-8tCuGpP0E7xS9/view?usp=sharing',
  },
]
