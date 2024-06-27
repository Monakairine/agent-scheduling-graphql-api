import { setup } from '../api/setup';

before(async () => {
  await setup();
  const serverUrl = `http://localhost:${process.env.PORT}`;
});

require('./agent-resolver.unit.test');
require('./schedule-resolver.unit.test')

require('./agent-resolver.integration.test');
require('./schedule-resolver.integration.test');

