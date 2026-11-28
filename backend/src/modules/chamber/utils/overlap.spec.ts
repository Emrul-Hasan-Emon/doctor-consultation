import { findClashes, WeeklyTurn } from './overlap';

const turn = (
  chamberId: number,
  startTime: string,
  endTime: string,
  weekday = 2,
  chamberType = 'SELF',
): WeeklyTurn => ({
  chamberId,
  chamberType,
  chamberName: `Room ${chamberId}`,
  weekday,
  startTime,
  endTime,
});

describe('findClashes', () => {
  it('reports an overlap with another chamber, naming online', () => {
    expect(
      findClashes(
        [
          turn(1, '10:00', '11:00'),
          turn(2, '10:30:00', '12:00:00', 2, 'ONLINE'),
        ],
        1,
      ),
    ).toEqual(['Monday 10:00-11:00 overlaps Online 10:30-12:00']);
  });
  it('allows turns that only touch, or fall on another day', () => {
    const turns = [
      turn(1, '09:00', '10:00'),
      turn(2, '10:00', '11:00'),
      turn(3, '09:00', '10:00', 3),
    ];
    expect(findClashes(turns, 1)).toEqual([]);
  });
  it('ignores clashes the saved chamber is not part of', () => {
    const turns = [
      turn(1, '15:00', '16:00'),
      turn(2, '09:00', '11:00'),
      turn(3, '10:00', '12:00'),
    ];
    expect(findClashes(turns, 1)).toEqual([]);
  });
});
