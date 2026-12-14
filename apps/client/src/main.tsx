import { createRouter, RouterProvider, stringifySearchWith } from '@tanstack/react-router';
import * as TanStackQueryProvider from '@/integrations/tanstack-query/root-provider';
import { parseSearchWith } from '@tanstack/react-router';
import { ErrorComponent, NotFoundComponent, LoadingComponent } from '@/components/common';
import { ViewTransitionEnhancer } from '@/components/common/ViewTransitionEnhancer';
import { Provider } from '@/components/ui/provider';
import reportWebVitals from '@/reportWebVitals.ts';
import { Toaster } from '@/components/ui/toaster';
import { routeTree } from '@/routeTree.gen';
import ReactDOM from 'react-dom/client';
import { parse, stringify } from 'jsurl2';
import { StrictMode } from 'react';
import './styles.css';
// TanStack escapes a string only when this does not throw. jsurl2 parses almost anything, so
// leave readable text and plain numbers alone and escape just what would come back changed.
const assertNeedsEscaping = (value: string) => {
   const parsed = parse(value);
   const isPlainNumber = typeof parsed === 'number' && String(parsed) === value;
   if (parsed === value || isPlainNumber) throw new Error('Already readable');
};

const router = createRouter({
   routeTree,
   context: TanStackQueryProvider.getContext(),
   defaultPreload: 'intent',
   scrollRestoration: true,
   stringifySearch: stringifySearchWith(stringify, assertNeedsEscaping),
   parseSearch: parseSearchWith(parse),
   defaultStructuralSharing: true,
   defaultPreloadStaleTime: 0,
   defaultErrorComponent: (props) => <ErrorComponent {...props} />,
   defaultNotFoundComponent: (props) => <NotFoundComponent {...props} />,
   defaultPendingComponent: (props) => <LoadingComponent {...props} />,
   InnerWrap: ({ children }) => (
      <>
         {children}
         <ViewTransitionEnhancer />
      </>
   ),
});

// Register the router instance for type safety
declare module '@tanstack/react-router' {
   interface Register {
      router: typeof router;
   }
}

declare module '@tanstack/react-router' {
   interface RouteContext {
      getLabel?: () => string | Promise<string>;
   }
}

// Render app immediately - migration happens in background
const rootElement = document.getElementById('app');
if (rootElement && !rootElement.innerHTML) {
   const root = ReactDOM.createRoot(rootElement);

   root.render(
      <StrictMode>
         <Provider>
            <Toaster />
            <TanStackQueryProvider.Provider>
               <RouterProvider router={router} />
            </TanStackQueryProvider.Provider>
         </Provider>
      </StrictMode>
   );
}

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
