import { Router } from "express";
import { db } from "../db/db.js";
import { commentary } from "../db/schema.js";
import { createCommentarySchema, listCommentaryQuerySchema } from "../validation/commentary.js";
import { matchIdParamSchema } from "../validation/matches.js";
import { desc, eq } from "drizzle-orm";

const MAX_LIMIT = 100;

export const commentaryRouter = Router({ mergeParams: true });

commentaryRouter.post("/", async (req, res) => {
    const parsedParams = matchIdParamSchema.safeParse(req.params);

    if (!parsedParams.success) {
        return res.status(400).json({
            error: "invalid match id.",
            details: parsedParams.error.issues
        });
    }

    const parsedBody = createCommentarySchema.safeParse(req.body);

    if (!parsedBody.success) {
        return res.status(400).json({
            error: "invalid payload.",
            details: parsedBody.error.issues
        });
    }

    try {
        const { minute, ...rest} = parsedBody.data;
        const [result] = await db
            .insert(commentary)
            .values({
                matchId: parsedParams.data.id,
                minute,
                ...rest
            })
            .returning();

            if(res.app.locals.broadcastCommentary){
                res.app.locals.broadcastCommentary(result.matchId, result);
            }

        res.status(201).json({ data: result });
    } catch (e) {
        console.error("Failed to create commentary", e);
        res.status(500).json({
            error: "Failed to create commentary."
        });
    }
});

commentaryRouter.get("/", async (req, res) => {
    const paramsResult = matchIdParamSchema.safeParse(req.params);

    if (!paramsResult.success){
        return res.status(400).json({ 
            error: "Invalid match ID.", 
            details: paramsResult.error.issues
        });
    }

    const queryResult = listCommentaryQuerySchema.safeParse(req.query);
    if (!queryResult.success) {
        return res.status(400).json({
            error : "Invalid query parameters.",
            details: queryResult.error.issues
        });
    }

    try {
        const { id: matchId } = paramsResult.data;
        const { limit=MAX_LIMIT } = queryResult.data;

        const safeLimit = Math.min(limit, MAX_LIMIT);

        const results = await db
            .select()
            .from(commentary)
            .where(eq(commentary.matchId, matchId))
            .orderBy(desc(commentary.createdAt))
            .limit(safeLimit);

        res.status(200).json({
            data: results
        });
    } catch (error) {
        console.error("failed to fetch commentary:", error);
        res.status(500).json({
            error: "Filed to fetch commentary."
        });
    }
});

