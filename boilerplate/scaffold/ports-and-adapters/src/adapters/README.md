# adapters — the implementations, at the edge

Two directions live here, and it is worth separating them in subfolders once there are more than a
handful:

- **driven** (outbound): satisfies a port. The repository that really writes to the database, the
  client that really calls the provider, the publisher that really puts a message on the queue.
- **driving** (inbound): calls the application. The HTTP controller, the command-line entry point,
  the queue consumer, the scheduled job.

**Imports the domain, the ports and the application.** An adapter may import another adapter's
*port*, never another adapter.

This is the only layer allowed to know a product's name, and the only one that has to change when
the product is swapped. If swapping a database would touch a file outside this folder, the
boundary is in the wrong place.
