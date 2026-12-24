import { z } from "zod";

// Zod tries to make code to go faster, and the security policy of the pages forbids it. The browser would report each try. It has to
// be said before any schema is made.
z.config({ jitless: true });
