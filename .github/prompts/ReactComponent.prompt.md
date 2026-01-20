Separate the concerns of UI and logic by creating reusable React components and custom hooks.
Always create new components in TypeScript in separate files.
Never use a nested function to define a component inside another component.
If nested components are needed define them in same folder or a subfolder, unless they need to be used in other parts of the app, in which case place them in a more general Components/ folder.
Define generic components like buttons, inputs, modals, dropdowns, etc in a general Components/ folder.
Use an app-wide theme for colors, fonts, spacings, etc. and avoid hardcoding styles in components.
Never load all records from database e.g. all vendors or all users, if needed use autocomplete component with debounced search, and make sure you initially load only a small number of records and the initial value in case of editing.
Use Tanstack pacer for debouncing, throttling, rate limiting, queuing, and batching