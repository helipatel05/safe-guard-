import { Router, type IRouter, type Request, type Response } from "express";
import { and, eq, desc } from "drizzle-orm";
import { db, alertsTable } from "@workspace/db";
import { CreateAlertBody, ResolveAlertParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/alerts", async (req: Request, res: Response) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const rows = await db
    .select()
    .from(alertsTable)
    .where(eq(alertsTable.userId, req.user.id))
    .orderBy(desc(alertsTable.createdAt))
    .limit(100);
  res.json(rows);
});

router.post("/alerts", async (req: Request, res: Response) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const parsed = CreateAlertBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid body" });
    return;
  }
  const [created] = await db
    .insert(alertsTable)
    .values({
      userId: req.user.id,
      triggerType: parsed.data.triggerType,
      latitude: parsed.data.latitude ?? null,
      longitude: parsed.data.longitude ?? null,
      address: parsed.data.address ?? null,
      note: parsed.data.note ?? null,
      status: "active",
    })
    .returning();
  res.status(201).json(created);
});

router.patch("/alerts/:id/resolve", async (req: Request, res: Response) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const params = ResolveAlertParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const [updated] = await db
    .update(alertsTable)
    .set({ status: "resolved", resolvedAt: new Date() })
    .where(
      and(
        eq(alertsTable.id, params.data.id),
        eq(alertsTable.userId, req.user.id),
      ),
    )
    .returning();
  if (!updated) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(updated);
});

export default router;
