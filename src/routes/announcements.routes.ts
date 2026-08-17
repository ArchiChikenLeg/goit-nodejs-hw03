import { Router } from "express";
import {
  createAnnouncement,
  deleteAnnouncement,
  getAnnouncement,
  listAnnouncements,
  updateAnnouncement,
} from "../controllers/announcements.controller.ts";
import { authenticate } from "../middleware/authenticate.ts";
import upload from "../middleware/upload.ts";
import { validateBody, validateParams, validateQuery } from "../middleware/validate.ts";
import {
  announcementCreateSchema,
  announcementParamsSchema,
  announcementQuerySchema,
  announcementUpdateSchema,
} from "../validators/announcements.validator.ts";

const router = Router();

router.get("/", validateQuery(announcementQuerySchema), listAnnouncements);
router.get("/:id", validateParams(announcementParamsSchema), getAnnouncement);
router.post("/", authenticate, upload.single("image"), validateBody(announcementCreateSchema), createAnnouncement);
router.patch(
  "/:id",
  authenticate,
  upload.single("image"),
  validateParams(announcementParamsSchema),
  validateBody(announcementUpdateSchema),
  updateAnnouncement,
);
router.delete("/:id", authenticate, validateParams(announcementParamsSchema), deleteAnnouncement);

export default router;
