import { Button, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useEffectEvent } from 'react';
import { type EntityOption, findExactOption } from '@/helpers/salary-meili';

type EntityMatchOptions = {
   kind: 'company' | 'position' | 'location';
   name: string;
   id: string | undefined;
   /** Positions are only unique within a company. */
   scope?: string;
   enabled?: boolean;
   search: (name: string) => Promise<EntityOption[]>;
   onMatch: (option: EntityOption) => void;
};

/**
 * Links, drafts and past reports store names without IDs, but the form submits
 * IDs. Selects the entry whose name is exactly the stored one, and reports
 * names that have none so the student can choose or add it.
 */
export function useEntityMatch({
   kind,
   name,
   id,
   scope = '',
   enabled = true,
   search,
   onMatch
}: EntityMatchOptions) {
   const pending = enabled && Boolean(name) && !id;

   const { data, isSuccess, isError, isFetching } = useQuery({
      queryKey: ['salary-entity-match', kind, scope, name],
      queryFn: async () => findExactOption(await search(name), name),
      enabled: pending,
      retry: 1
   });

   const select = useEffectEvent(onMatch);
   useEffect(() => {
      if (pending && data) select(data);
   }, [pending, data]);

   return {
      isMatching: pending && isFetching,
      unmatched: pending && !isFetching && isSuccess && !data,
      failed: pending && !isFetching && isError
   };
}

export function UnmatchedHint({
   kind,
   name,
   match,
   disabled,
   onAdd
}: {
   kind: EntityMatchOptions['kind'];
   name: string;
   match: ReturnType<typeof useEntityMatch>;
   disabled: boolean;
   onAdd: (name: string) => void;
}) {
   if (match.failed) {
      return (
         <Text textStyle="xs" color="fg.warning">
            Could not look up “{name}”. Search for it above.
         </Text>
      );
   }
   if (!match.unmatched) return null;

   return (
      <Text textStyle="xs" color="fg.warning">
         “{name}” has no exact match. Choose one above, or{' '}
         <Button
            variant="plain"
            size="xs"
            h="auto"
            minW={0}
            p={0}
            verticalAlign="baseline"
            textDecoration="underline"
            whiteSpace="normal"
            disabled={disabled}
            onClick={() => onAdd(name)}
         >
            add it as a new {kind}
         </Button>
      </Text>
   );
}
