import { cleanClasses } from './clean-classes.js';

describe('cleanClasses', () => {
  const it101 = {
    subject: 'Intro to Computing',
    code: 'IT 101',
    day: 'monday',
    start: '08:00',
    end: '09:30',
    room: 'CL-2',
    teacher: '',
  };
  const at = (more: object) => ({ ...it101, ...more });

  it('keeps good classes, trimmed and sorted Monday first, and drops the rest', () => {
    const classes = cleanClasses([
      at({ day: 'friday', start: '13:00', end: '14:30' }),
      at({ subject: '  Intro to Computing ', room: ' CL-2 ' }),
      at({ subject: 'INTRO TO COMPUTING' }),
      at({ subject: '', code: 'GE 5', day: 'tuesday' }),
      at({ subject: '', code: '' }),
      at({ day: 'someday' }),
      at({ start: '8:00' }),
      at({ start: '24:00' }),
      at({ start: '10:00' }),
      at({ end: '08:00' }),
      at({ subject: 'x'.repeat(101) }),
      at({ teacher: 'x'.repeat(101) }),
      at({ room: undefined }),
      'not a class',
      at({ day: 'monday', start: '07:00', end: '08:00', subject: 'PE 1' }),
    ]);
    expect(classes).toEqual([
      at({ day: 'monday', start: '07:00', end: '08:00', subject: 'PE 1' }),
      it101,
      at({ subject: 'GE 5', code: 'GE 5', day: 'tuesday' }),
      at({ day: 'friday', start: '13:00', end: '14:30' }),
    ]);
  });

  it('answers [] for anything but an array', () => {
    expect(cleanClasses({ classes: [] })).toEqual([]);
    expect(cleanClasses(undefined)).toEqual([]);
  });
});
