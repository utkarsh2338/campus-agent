export const CRASH_EXIT_CODE = 42;
export function crashPoint(name) {
    if (process.env.CRASH_AT === name) process.exit(CRASH_EXIT_CODE);
}