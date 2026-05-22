import { Router, type IRouter, type Request, type Response } from "express";
import { and, count, desc, eq } from "drizzle-orm";
import { db, alertsTable, contactsTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/dashboard/summary", async (req: Request, res: Response) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const userId = req.user.id;

  const [totalRow] = await db
    .select({ value: count() })
    .from(alertsTable)
    .where(eq(alertsTable.userId, userId));

  const [activeRow] = await db
    .select({ value: count() })
    .from(alertsTable)
    .where(
      and(eq(alertsTable.userId, userId), eq(alertsTable.status, "active")),
    );

  const [contactsRow] = await db
    .select({ value: count() })
    .from(contactsTable)
    .where(eq(contactsTable.userId, userId));

  const [latestAlert] = await db
    .select()
    .from(alertsTable)
    .where(eq(alertsTable.userId, userId))
    .orderBy(desc(alertsTable.createdAt))
    .limit(1);

  const [lastResolved] = await db
    .select()
    .from(alertsTable)
    .where(
      and(eq(alertsTable.userId, userId), eq(alertsTable.status, "resolved")),
    )
    .orderBy(desc(alertsTable.resolvedAt))
    .limit(1);

  res.json({
    totalAlerts: totalRow?.value ?? 0,
    activeAlerts: activeRow?.value ?? 0,
    contactsCount: contactsRow?.value ?? 0,
    latestAlert: latestAlert ?? null,
    lastSafeAt: lastResolved?.resolvedAt ?? null,
  });
});

export default router;
