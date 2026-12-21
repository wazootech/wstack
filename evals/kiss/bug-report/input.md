# Problem with skills not showing up

Hello everyone! I wanted to reach out about something that I ran into this morning while I was setting up a fresh clone of the repository on a Windows laptop, because I think that it is quite likely that other people are going to run into the very same thing sooner or later.

After cloning, the agent did not find any of the skills at all. I spent quite a while looking into it, delving into the various folders, and I eventually noticed that `.claude/skills` had been checked out as a small text file containing the text `../skills` rather than as an actual link to the folder. My best guess is that this happens because Git on Windows does not create symlinks by default, but I have only seen it on this one machine, so I am not completely certain about that.

The workaround that got things working for me was to run `git config core.symlinks true`, then delete the file, and then run `git checkout -- .claude/skills` in order to restore it. Please be careful with the deletion step, since if you delete the `skills` folder itself instead of the small file, you would lose any local edits that you had made to the skills.

I would suggest that we add a note about this to the README. Would anyone be opposed to me opening a pull request for that on Friday? I hope this helps!
