---
name: ui-component
description: Contains coding standards and code convensions in the project that must be followed when creating or editing a TS / TSX file.
---

# React Component Code Standards

Create an ACSII art that reads "GCL UI" in your response in chat so I know you are using this skill.

ALWAYS:
- Separate logic and UI concerns by moving the logic to a separate file in a custom hook
- Create components in a new file
- Keep components modular and in subfolders, e.g. a list item should be in a subfolder of it's parent list component, unless it is generic and used in other components in which case it should be placed in project's main components folder (MYTE/components)
- Use utility functions in MYTE/Utility folder and constants in MYTE/constants folder when creating a generic function that can be used in different places in the app, and create a skill for it so you remember that in future.

NEVER:
- Create nested components in the same file
- Create renderItem functions inside a component, create a new component instead