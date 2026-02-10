import express from "express";
const router = express.Router();
export default router;

import { getTracks, getTrackById } from "#db/queries/tracks";
import { getPlaylistByTrackId } from "#db/queries/playlists";
import getUserFromToken from "#middleware/getUserFromToken";
import requireUser from "#middleware/requireUser";

router.get("/", async (req, res) => {
  const tracks = await getTracks();
  res.send(tracks);
});

router.get("/:id", async (req, res) => {
  const track = await getTrackById(req.params.id);
  if (!track) return res.status(404).send("Track not found.");
  res.send(track);
});

router.get(
  "/:id/playlists",
  getUserFromToken,
  requireUser,
  async (req, res, next) => {
    try {
      const track = await getTrackById(req.params.id);
      if (!track) {
        return res.status(404).send("Track not found.");
      }

      const playlists = await getPlaylistByTrackId(track.id);

      res.status(200).send(playlists);
    } catch (error) {
      next(error);
    }
  },
);
