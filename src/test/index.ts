import { setup } from '../api/setup';

before(async () => {
  await setup();
});

require('./agent-resolver.unit.test');
require('./schedule-resolver.unit.test')
require('./task-resolver.unit.test');

require('./agent-resolver.integration.test');
require('./schedule-resolver.integration.test');
require('./task-resolver.integration.test');

