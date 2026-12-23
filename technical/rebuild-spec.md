# Rebuild specification

For a coding agent, or a developer. It describes how to build **the same kind of project**: a 3D world in SharePoint whose characters answer through a Copilot Studio agent. It does not aim for an identical copy. For that, clone the repository.

## How to use it

1. Replace the theme in the table below. A museum, a factory or a campus works just as well.
2. Give this file to your coding agent, with access to this repository as a reference.
3. Ask for **one step at a time**. Do not start a step before the test of the previous one passes.

| Parameter | In this project | Yours |
|---|---|---|
| World | National park | |
| Characters | Bears | |
| Main character's progress | Beard length | |
| Places and their subjects | 7 places, HR subjects | |
| First quest | Find 5 pages, put a day in order | |
| Languages | French, English | |

## Fixed constraints

- SPFx 1.24.2, React 18.3.1, TypeScript, Three.js. No React Three Fiber.
- No server. No secret. No external model, texture or font.
- Three layers that do not import each other's details: engine, interface, services.
- The product must work without the agent.
- Identifiers of the tenant and the agent are settings, never code.

## Contracts

```ts
interface ProgressStore {
  load(): Promise<Progress>;
  save(progress: Progress): Promise<void>;
}

interface Agent {
  connect(): Promise<void>;
  signIn(): Promise<void>;
  ask(message: string, onUpdate: (text: string) => void): Promise<string>;
}
```

`load` and `save` reject on failure. `connect` and `ask` reject with a dedicated error when a click is needed to sign in.

## Steps

### 1. World

Terrain from a height function stored in a grid. One function returns the height of the visible triangle at any point. Places are data: id, position, radius. Trails all start from one center.

**Test:** the character walks from the center to every place without sinking, floating or crossing an obstacle.

### 2. Character and camera

Keys read by position, not by letter. Camera behind the character. Large objects between them fade out.

**Test:** at 250 random positions, the character is mostly hidden in fewer than 1% of them.

### 3. Interface and quest

Title screen, dialogues, one quest with pure functions for its rules, progress shown in the world. Everything usable with the keyboard. Texts in one file, in every language.

**Test:** the quest can be finished with the keyboard only. Reloading the page resumes it, with a local store.

### 4. SharePoint

A web part that only connects the pieces. A list store with one row per user.

**Test:** two quick events create one row. A failed load is never followed by a save. The production build succeeds.

### 5. Agent connection

MSAL with a dedicated single-tenant app registration, delegated scope `https://api.powerplatform.com/CopilotStudio.Copilots.Invoke`. Silent sign-in first, a button second. Libraries loaded on demand. Open the conversation when the chat opens. Keep the **last** `message` of the stream as the answer.

**Test:** on an isolated page, a question gets an answer, with timings in the log. In SharePoint, no window appears for a signed-in user.

### 6. Context and characters

A context block in front of each question: character, first name, place, progress, language. Never the solution of a puzzle. Clean the answer in code.

**Test:** the same question to two characters, in two places, gives two suitable answers. Unit tests cover the text functions without calling the agent.

### 7. From words to action

Detect a request to be guided, a yes to an offer, and the place in a text. Act at once when the place is known. Always offer a button too.

**Test:** at least ten phrasings per language, with and without accents, and as many that must **not** trigger. Every character can reach every place.

### 8. Resilience

Timeout, a sentence in character when it fails, lower resolution on slow computers, a clear message without WebGL.

**Test:** cut the network during an answer. The product stays usable and the next question works.

## Ask the human, do not guess

- Creating or changing anything in a tenant: lists, pages, permissions, app registrations.
- Deploying a package, publishing an agent, sharing with other people.
- Anything that uses many Copilot Credits.
- Names, logos and real company content.

## Done means

- The eight tests pass, and the build has no warning.
- A person who is not an administrator has played it.
- No identifier, secret or real company name is in the repository.
- Someone has compared [SPFx and Copilot Managed Runtime](07-spfx-or-cmr.md) for this use, and written down the reason for the choice.
