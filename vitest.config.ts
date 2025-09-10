import { defineConfig } from 'vitest/config'

export default defineConfig({
    test: {
        setupFiles: ['test/setup.ts'],
        pool: 'forks',
        poolOptions: {
            forks: {
                singleFork: true,
            }
        },
        include: [
            'test/user.spec.ts',
            'test/meal.spec.ts'
        ]
    }
})