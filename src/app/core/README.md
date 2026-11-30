# Core

Reserved for application-wide infrastructure that is instantiated once, such as global configuration, guards, interceptors, and singleton services.

Feature-specific services should remain inside their owning `features/<feature>/` directory. Reusable UI belongs in `shared/`.
