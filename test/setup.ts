import { beforeEach } from 'vitest';
import { knex } from '../src/database';

beforeEach(async () => {
    await knex.migrate.rollback(undefined, true);
    await knex.migrate.latest();
});