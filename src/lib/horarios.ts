/**
 * Default morning and afternoon/evening bell-schedule time slots (shared between
 * server globals/seeds and the client-side `ScheduleGrid` admin editor).
 */
export const DEFAULT_TRAMOS_MANANA = [
  { codigo: 'M1', etiqueta: '1ª hora', inicio: '08:15', fin: '09:10', esLectivo: true },
  { codigo: 'M2', etiqueta: '2ª hora', inicio: '09:10', fin: '10:05', esLectivo: true },
  { codigo: 'M3', etiqueta: '3ª hora', inicio: '10:05', fin: '11:00', esLectivo: true },
  { codigo: 'REC-M', etiqueta: 'Descanso', inicio: '11:00', fin: '11:30', esLectivo: false },
  { codigo: 'M4', etiqueta: '4ª hora', inicio: '11:30', fin: '12:25', esLectivo: true },
  { codigo: 'M5', etiqueta: '5ª hora', inicio: '12:25', fin: '13:20', esLectivo: true },
  { codigo: 'M6', etiqueta: '6ª hora', inicio: '13:20', fin: '14:15', esLectivo: true },
  { codigo: 'M7', etiqueta: '7ª hora', inicio: '14:15', fin: '15:15', esLectivo: true },
]

export const DEFAULT_TRAMOS_TARDE = [
  { codigo: 'T1', etiqueta: '1ª hora', inicio: '14:15', fin: '15:10', esLectivo: true },
  { codigo: 'T2', etiqueta: '2ª hora', inicio: '15:10', fin: '16:05', esLectivo: true },
  { codigo: 'T3', etiqueta: '3ª hora', inicio: '16:05', fin: '17:00', esLectivo: true },
  { codigo: 'REC-T', etiqueta: 'Descanso', inicio: '17:00', fin: '17:30', esLectivo: false },
  { codigo: 'T4', etiqueta: '4ª hora', inicio: '17:30', fin: '18:25', esLectivo: true },
  { codigo: 'T5', etiqueta: '5ª hora', inicio: '18:25', fin: '19:20', esLectivo: true },
  { codigo: 'T6', etiqueta: '6ª hora', inicio: '19:20', fin: '20:15', esLectivo: true },
  { codigo: 'T7', etiqueta: '7ª hora', inicio: '20:15', fin: '21:15', esLectivo: true },
]
