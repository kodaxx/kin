declare global {
  namespace App {
    interface Locals {
      sessionId: string | null;
      user: {
        id: string;
        worldNullifierHash: string;
      } | null;
    }
  }
}

export {};
