'use server';

// Server Action des préférences d'accessibilité (cookie, voir accessibilite.js).

import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { optionsCookie } from '../utils';
import { COOKIE_ACCESSIBILITE, OPTIONS_ACCESSIBILITE } from './accessibilite';

const UN_AN = 60 * 60 * 24 * 365;

// Utilisé avec useActionState : une case à cocher par option (name = clé).
export async function enregistrerAccessibilite(_etatPrecedent, formData) {
  const actives = Object.keys(OPTIONS_ACCESSIBILITE).filter((cle) => formData.get(cle) === 'on');

  (await cookies()).set(COOKIE_ACCESSIBILITE, actives.join(','), optionsCookie(UN_AN));
  revalidatePath('/', 'layout');
  return { message: 'Préférences enregistrées.' };
}
