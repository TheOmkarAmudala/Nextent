import { randomInt } from "node:crypto";

/* A short code the visitor can quote back to the team, such as "Reference NXT-4821". */
export const makeReference = (label) => `${label} NXT-${randomInt(1000, 10000)}`;
