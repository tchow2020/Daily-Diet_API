import { randomUUID } from "crypto";
import type { FastifyInstance } from "fastify";
import { knex } from "../database";
import z from "zod";

export async function userRoutes(app: FastifyInstance) {
    app.post('/create', async (request, reply) => {

        const createUserSchema = z.object({
            name: z.string()
        })

        const { name } = createUserSchema.parse(request.body)

        let sessionId = request.cookies.sessionId as string

        // if (!sessionId) {
        //     sessionId = randomUUID()

        //     reply.cookie('sessionId', sessionId, {
        //         path: '/users',
        //         maxAge: 60 * 60 * 24 * 7 // 7 days
        //     })
        // }


        if (sessionId || !sessionId) {
            sessionId = randomUUID()

            reply.cookie('sessionId', sessionId, {
                path: '/',
                maxAge: 60 * 60 * 24 * 7 // 7 days
            })
        }

        await knex('users').insert({
            id: randomUUID(),
            name,
            session_id: sessionId,
        })

        return reply.status(201).send()
    })

    app.get('/getAll', async (request, reply) => {
        const users = await knex('users')

        if(!users) {
            return reply.status(404).send('Not users in the table!')
        }

        return reply.status(200).send(users)
    })

    app.delete('/delete/:id', async (request, reply) => {

        const getUserIdSchema = z.object({
            id: z.uuid()
        })

        const { id } = getUserIdSchema.parse(request.params)

       const userDeleted = await knex('users').where('id', id).delete()

       if(!userDeleted) {
        return reply.status(404).send({Response: 'User not found or a problem occurred with the bank operation!'})
       }

        return reply.status(200).send({Response: 'User deleted!'} )
    })
}