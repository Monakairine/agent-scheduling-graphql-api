import { setup } from '../setup';

before(async () => {
  await setup();
});

console.log('aquiiiiiiiii')
require('./simple.test');

