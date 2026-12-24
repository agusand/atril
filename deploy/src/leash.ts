// Runs inside the service, before it. Windows does not end a process when the one that started it ends, and does not let one
// ask another to stop. So both things are the same here: when the channel with the other process closes, the service stops.
process.once("disconnect", () => {
  if (!process.emit("SIGTERM")) process.exit(1);
});
// Listening to it would keep the process alive.
process.channel?.unref();
