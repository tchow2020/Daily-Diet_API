import { beforeEach } from 'vitest';
import { execSync } from "node:child_process";

beforeEach(async () => {
    execSync('pnpm knex migrate:rollback --all')
    execSync('pnpm knex migrate:latest')
});