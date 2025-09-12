import { FastifyInstance } from "fastify";
import z from "zod";
import { knex } from "../database";
import { checkSessionIdExists } from "../middlewares/checkSessionIdExists";
import { randomUUID } from "crypto";

export async function mealsRoutes(app: FastifyInstance) {
    app.post('/create', {
        preHandler: [checkSessionIdExists]
    }, async (request, reply) => {

        const createMealSchema = z.object({
            name: z.string(),
            description: z.string(),
            date: z.string(),
            is_on_diet: z.boolean()
        })

        const { name, description, date, is_on_diet } = createMealSchema.parse(request.body)

        const { sessionId } = request.cookies

        const user = await knex('users')
            .where('session_id', sessionId)
            .first()

        if (!user) {
            return reply.status(404).send("User not found")
        }

        await knex('meals').insert({
            id: randomUUID(),
            name,
            user_id: user.id,
            description,
            date: date,
            is_on_diet,
            created_at: knex.fn.now(),
        })

        return reply.status(201).send()
    })

    app.get('/getAll', {
        preHandler: [checkSessionIdExists]
    }, async (request, reply) => {

        const { sessionId } = request.cookies

        const user = await knex('users')
            .where('session_id', sessionId)
            .first()

        const meals = await knex('meals').where('user_id', user?.id)

        return reply.status(200).send(meals)
    })

    app.get('/get/:id', {
        preHandler: [checkSessionIdExists]
    }, async (request, reply) => {

        const mealIdSchema = z.object({
            id: z.uuid()
        })

        const { id } = mealIdSchema.parse(request.params)

        const { sessionId } = request.cookies

        const user = await knex('users')
            .where('session_id', sessionId)
            .first()

        const meal = await knex('meals')
            .where('user_id', user?.id)
            .where('id', id)

        return reply.status(200).send(meal)
    })

    app.get('/metrics', {
        preHandler: [checkSessionIdExists]
    }, async (request, reply) => {
        const { sessionId } = request.cookies

        const user = await knex('users')
            .where('session_id', sessionId)
            .first()

        const registredMealsTotal = await knex('meals')
            .where('user_id', user?.id)
            .orderBy('date', 'asc')

        if (!registredMealsTotal) {
            return reply.status(404).send({ Response: 'No meals found for this user!' })
        }

        const mealsOnDiet = await knex('meals')
            .where('user_id', user?.id)
            .andWhere('is_on_diet', true)
            .count('id', { as: 'meals_on_diet' })

        const mealsOffDiet = await knex('meals')
            .where('user_id', user?.id)
            .andWhere('is_on_diet', false)
            .count('id', { as: 'meals_off_diet' })

        let bestSequence = 0
        let currentSequence = 0

        for (const meal of registredMealsTotal) {
            if (meal.is_on_diet) {
                currentSequence += 1
                if (currentSequence > bestSequence) {
                    bestSequence = currentSequence
                }
            } else {
                currentSequence = 0
            }
        }

        return reply.status(200).send({
            total_meals: registredMealsTotal.length,
            meals_on_diet: mealsOnDiet[0]?.meals_on_diet ?? 0,
            meals_off_diet: mealsOffDiet[0]?.meals_off_diet ?? 0,
            best_sequence: bestSequence
        })
    })

    app.put('/update/:id', {
        preHandler: [checkSessionIdExists]
    }, async (request, reply) => {

        const mealIdSchema = z.object({
            id: z.uuid()
        })

        const updateMealSchema = z.object({
            name: z.string().optional(),
            description: z.string().optional(),
            date: z.string().optional(),
            is_on_diet: z.boolean().optional()
        })

        if (!request.body) {
            return reply.status(400).send({ Response: 'No data provided to update!' })
        }

        const { id } = mealIdSchema.parse(request.params)

        if (!id) {
            return reply.status(400).send({ Response: 'Meal ID not provided!' })
        }

        const { name, description, date, is_on_diet } = updateMealSchema.parse(request.body)

        const dataToUpdate: any = {}
        if (name !== undefined) dataToUpdate.name = name
        if (description !== undefined) dataToUpdate.description = description
        if (date !== undefined) dataToUpdate.date = date
        if (is_on_diet !== undefined) dataToUpdate.is_on_diet = is_on_diet

        const { sessionId } = request.cookies

        const user = await knex('users')
            .where('session_id', sessionId)
            .first()

        const verifyIfMealsAreTheUser = await knex('meals')
            .where('id', id)
            .where('user_id', user?.id)
            .first()

        if (!verifyIfMealsAreTheUser) {
            return reply.status(401).send()
        }

        await knex('meals').where('id', id)
            .update({
                ...dataToUpdate,
                updated_at: knex.fn.now()
            })

        return reply.status(200).send({
            Response: 'Meal updated successfully!'
        })
    })

    app.delete('/delete/:id', {
        preHandler: [checkSessionIdExists]
    }, async (request, reply) => {

        const mealIdSchema = z.object({
            id: z.uuid()
        })

        const { id } = mealIdSchema.parse(request.params)

        const { sessionId } = request.cookies

        const user = await knex('users')
            .where('session_id', sessionId)
            .first()

        const verifyIfMealsAreTheUser = await knex('meals')
            .where('id', id)
            .where('user_id', user?.id)
            .first()

        if (!verifyIfMealsAreTheUser) {
            return reply.status(401).send()
        }

        await knex('meals').where('id', id).delete()

        return reply.status(200).send({
            Response: 'Meal deleted successfully!'
        })

    })
}