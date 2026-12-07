export function enumValues<T extends Record<string, string | number>>(enumObj: T): T[keyof T][] {
    const values = Object.values(enumObj);
    const isStringEnum = values.every((v) => typeof v === 'string');

    return isStringEnum
        ? (values as unknown as T[keyof T][])
        : (values.filter((value) => typeof value === 'number') as T[keyof T][]);
}
