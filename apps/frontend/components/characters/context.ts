import { createContext } from 'svelte';
import type { Character } from '@/types/character/character.svelte';

interface CharactersContext {
    baseUrl: string;
    character: Character;
}

export const [getCharactersContext, setCharactersContext] =
    createContext<() => CharactersContext>();
