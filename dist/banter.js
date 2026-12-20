'use strict';

// Both modes share one rotation. Dialogue never draws from the reel generator.
function createBanter(random = Math.random) {
  const lines = {
    loss: [
      'YOU SUCK AT THIS!',
      'EVEN MY HORSE PLAYS BETTER!',
      'THANKS FOR THE MONEY, SUCKER!',
      'DID YOU REALLY EXPECT TO WIN?'
    ],
    win: [
      'YOU LUCKY BASTARD!',
      'WHO THE HELL PROGRAMMED THIS?',
      "THAT WASN'T SUPPOSED TO HAPPEN!"
    ],
    broke: [
      'BROKE AGAIN, GENIUS?',
      'GO GET A JOB!',
      'CONGRATULATIONS! YOU LOST EVERYTHING!'
    ],
    exit: [
      'SO LONG, CHICKEN!',
      'RUNNING AWAY ALREADY?',
      "DON'T LET THE DOOR HIT YOUR ASS!"
    ]
  };
  const remaining = {};
  const previous = {};
  function next(kind) {
    if (!remaining[kind]?.length) remaining[kind] = lines[kind].slice();
    const pool = remaining[kind];
    const choices = pool.filter(line => line !== previous[kind]);
    const line = choices[Math.floor(random() * choices.length)];
    pool.splice(pool.indexOf(line), 1);
    previous[kind] = line;
    return line;
  }
  return {
    result: state => next(state.balance === 0 ? 'broke' : state.win > 0 ? 'win' : 'loss'),
    exit: () => next('exit')
  };
}
if (typeof module !== 'undefined') module.exports = createBanter;
