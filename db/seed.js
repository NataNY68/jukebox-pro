import db from "#db/client";

import { createPlaylist } from "#db/queries/playlists";
import { createPlaylistTrack } from "#db/queries/playlists_tracks";
import { createTrack } from "#db/queries/tracks";
import { createUser } from "#db/queries/users";

await db.connect();
await seed();
await db.end();
console.log("🌱 Database seeded.");

async function seed() {
  for (let i = 1; i <= 2; i++) {
    //Create 2 users:
    const user = await createUser({
      username: `userTest${i}`,
      password: `passwordTest${i}`,
    });

    const createdPlaylist = await createPlaylist(
      "Playlist " + i,
      "lorem ipsum playlist description",
      user.id,
    );

    for (let j = 1; j <= 5; j++) {
      const createdTrack = await createTrack("Track " + j, j * 50000);

      await createPlaylistTrack(createdPlaylist.id, createdTrack.id);
    }
  }
}
