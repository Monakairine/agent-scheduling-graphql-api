import { setup } from '../setup';

before(async () => {
  await setup();
});


require('./simple.test');

