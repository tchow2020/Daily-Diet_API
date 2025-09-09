import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { execSync } from "child_process";
import request from "supertest";
import { app } from "../src/app";

describe('User routes', () => {
    beforeAll(async () => {
        await app.ready()
    })

    afterAll(async () => {
        await app.close()
    })

    beforeEach(() => {
        execSync('pnpm run knex migrate:rollback --all')
        execSync('pnpm run knex migrate:latest')
    })

    it('should be able to create a new user', async () => {
        await request(app.server)
            .post('/users/create')
            .send({
                name: 'Mark 1',
                email: 'ironMan@outlook.com'
            })
            .send({
                name: 'Mark 2',
                email: 'Mark2@outlook.com'
            })
            .expect(201)
    })

    it('sould be able to get all users', async () => {
        const createUser = await request(app.server)
            .post('/users/create')
            .send({
                name: 'Mark 1',
                email: 'ironMan@outlook.com'
            })

        const cookies = createUser.get('Set-Cookie') as string[]

        const listAllUsers = await request(app.server)
            .get('/users/getAll')
            .set('Cookie', cookies)
            .expect(200)

        expect(listAllUsers.body).toEqual([
            expect.objectContaining({
                name: 'Mark 1',
                email: 'ironMan@outlook.com'
            })
        ])
    })
})