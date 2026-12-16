# RCA — Redeploy run 9a37cc9b-26e1-48fd-bdbd-e316b1d68d03 (tengoku-launcher)

## Summary
The redeploy failed at the **build_image** step. The frontend production build (`yarn build`, CRA with CI=true) failed ESLint compile with a **react-hooks/rules-of-hooks** error. This is an app source-code bug — not a manifest, secret, tier, or platform issue. The previous successful run (95b325ca) is still live and serving traffic; nothing rolled back.

## Evidence
Cloud build log (phase BUILD):
```
Failed to compile.

[eslint]
  Line 374:3:  React Hook "useCouche" is called conditionally. React Hooks must be called
  in the exact same order in every component render. Did you accidentally call a React Hook
  after an early return?  react-hooks/rules-of-hooks

error Command failed with exit code 1.
```

Source inspected in an eph sandbox built from this run's source:

`frontend/src/components/EditorDialog.js`
- Line 362: `if (!open) return null;`   ← early return
- Line 374: `useCouche(!!open && dock, () => { ... });`   ← hook called AFTER the early return

`frontend/src/lib/couches.js` line 27: `export function useCouche(open, fermer) { const f = useRef(...); useEffect(...) }` — confirmed `useCouche` is a custom React Hook (uses `useRef` + `useEffect`).

Because `useCouche` is invoked after the conditional `if (!open) return null;`, it is not called on every render, violating the rules-of-hooks. ESLint rejects it and CRA's production build (CI mode) treats the ESLint error as a hard failure → exit 1.

Note: a prior run (a8947296 on 2026-11-27) failed with the identical `[eslint] ... rules-of-hooks` signature, so this class of error has recurred.

## Fix (Code — E1)
In `frontend/src/components/EditorDialog.js`, move the `useCouche(!!open && dock, ...)` call (line 374) so it runs **before** the `if (!open) return null;` early return (line 362) — placing it alongside the other hooks (useEffect/useQuery/useMemo) at the top of the component body. The hook's effect already internally guards on `open` (`if (!open ...) return undefined;` in couches.js), so hoisting the call is safe and preserves behavior.

Any closures referenced inside the `useCouche` callback (`dirtyR`, `setAskLeave`, `close`) must be defined/available before the hook call — ensure `close`/`tryClose` and refs are declared above it, or keep them as refs so the callback still resolves them at call time.

After the source fix is committed, redeploy.

## Not the cause (ruled out)
- Not a manifest issue (Dockerfile/entrypoint/nginx unchanged; failure is the app's JS compile).
- Not secrets/tier/DB/domain — build never reached those steps.
