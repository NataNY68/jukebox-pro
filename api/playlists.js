import express from "express";
const router = express.Router();
export default router;

import {
  createPlaylist,
  getPlaylistsByUserId,
  getPlaylistById,
  getPlaylists,
} from "#db/queries/playlists";
import { createPlaylistTrack } from "#db/queries/playlists_tracks";
import { getTrackById, getTracksByPlaylistId } from "#db/queries/tracks";
import requireUser from "#middleware/requireUser";
import getUserFromToken from "#middleware/getUserFromToken";
import requireBody from "#middleware/requireBody";

router.get("/", getUserFromToken, requireUser, async (req, res, next) => {
  try {
    //const playlists = await getPlaylists();
    const playlists = await getPlaylistsByUserId(req.user.id);

    res.status(200).send(playlists);
  } catch (error) {
    next(error);
  }
});

router.post(
  "/",
  getUserFromToken,
  requireUser,
  requireBody(["name", "description"]),
  async (req, res) => {
    if (!req.body) return res.status(400).send("Request body is required.");

    const { name, description } = req.body;

    const playlist = await createPlaylist(name, description, req.user.id);
    if (!playlist) {
      return res.status(400).send("Playlist was not created.");
    }
    res.status(201).send(playlist);
  },
);

router.get("/:id", getUserFromToken, requireUser, async (req, res, next) => {
  try {
    const playlist = await getPlaylistById(req.params.id);
    if (!playlist) {
      return res.status(404).send("Playlist is not found");
    }

    if (req.user.id !== playlist.user_id) {
      return res
        .status(403)
        .send("You are not authorized to view this playlist.");
    }
    res.send(playlist);
  } catch (error) {
    next(error);
  }
});

router.get("/:id/tracks", getUserFromToken, requireUser, async (req, res) => {
  const playlist = await getPlaylistById(req.params.id);
  if (!playlist) {
    return res.status(404).send("Playlist is not found.");
  }

  if (req.user.id !== playlist.user_id) {
    return res
      .status(403)
      .send("You are not authorized to view this playlist.");
  }

  const tracks = await getTracksByPlaylistId(playlist.id);
  if (!tracks) {
    return res.status(404).send("Tracks are not found.");
  }

  res.send(tracks);
});

router.post(
  "/:id/tracks",
  getUserFromToken,
  requireUser,
  async (req, res, next) => {
    try {
      const playlist = await getPlaylistById(req.params.id);
      if (!playlist) {
        return res.status(404).send("Playlist is not found.");
      }

      if (playlist.user_id !== req.user.id) {
        return res
          .status(403)
          .send("You are not authorized to view this playlist.");
      }

      const { trackId } = req.body;
      if (!trackId) {
        return res.status(400).send("Request body requires: trackId");
      }

      const track = await getTrackById(trackId);
      if (!track) {
        return res.status(404).send("Track is not found.");
      }

      const playlistTrack = await createPlaylistTrack(playlist.id, track.id);

      res.status(201).send(playlistTrack);
    } catch (error) {
      next(error);
    }
  },
);
