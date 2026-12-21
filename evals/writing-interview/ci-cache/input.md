ok so the CI cache thing. builds went from 14 min to 6 after we cached the deps, but only on linux, windows didnt move

i dont think caching is the whole story. we also dropped two old test jobs that week so some of the win is probably that

thing i want people to take away: measure before you add a cache. we didnt, and now i cant say how much it gave us

first try was caching node_modules directly, that broke in a weird way when the lockfile changed. not doing that again

caching the download folder and keying on the lockfile hash worked

maybe a post title like we sped up CI and i dont know why
