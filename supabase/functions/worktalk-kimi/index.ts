import {createCoach} from './coach.mjs';
Deno.serve(createCoach((name:string)=>Deno.env.get(name)));
