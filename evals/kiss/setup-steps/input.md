## Getting started with the checks

In order to get your machine ready so that you are able to run the checks locally before you push anything, there are a few different things that you are going to need to do, and it is important that you do them in the order that is described here.

First of all, you should make sure that you have Bun installed on your machine, and you will want it to be version 1.4.5 or newer, because older versions do not have some of the commands that the scripts in this repository rely on in order to work properly.

Once you have done that, the next thing that you will need to do is to run `bun install` from the top folder of the repository, which will go ahead and download all of the development dependencies, bearing in mind that packages that were published less than one day ago will not be installed, as a measure for supply-chain safety.

After the install has finished, you can then run `bun run ci`, which is going to check the formatting, run the linter, check the types and run the tests. If the formatting check fails, you can simply run `bun run fmt` to fix it, and then run the checks again. Please do not push your branch until all of these checks have passed.
