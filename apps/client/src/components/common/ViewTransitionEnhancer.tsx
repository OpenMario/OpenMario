import { useRouter } from '@tanstack/react-router';
import { withViewTransition } from '@/lib/viewTransition';

/**
 * Chains TanStack Router's React `startTransition` with the View Transitions API.
 * Must render after `<Transitioner />` (via `InnerWrap`) so it wraps the latest handler.
 */
export function ViewTransitionEnhancer() {
   const router = useRouter();
   const reactStartTransition = router.startTransition;

   router.startTransition = (fn, expected) => {
      // Search params change on every keystroke and filter click; only animate real page changes.
      const isSamePage =
         router.latestLocation.pathname === router.state.resolvedLocation?.pathname;
      if (isSamePage) return reactStartTransition(fn, expected);

      return new Promise((resolve, reject) => {
         withViewTransition(() => {
            reactStartTransition(fn, expected).then(resolve, reject);
         }, ['page']);
      });
   };

   return null;
}
