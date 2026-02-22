import { error } from '@sveltejs/kit';

export const requireUser = (locals: App.Locals): { id: string; worldNullifierHash: string } => {
  if (!locals.user) {
    throw error(401, 'unauthorized');
  }

  return locals.user;
};
