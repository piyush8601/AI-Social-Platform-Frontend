import { useState } from 'react';

export function useQueryState<T>(initial: T) {
    return useState<T>(initial);
}
