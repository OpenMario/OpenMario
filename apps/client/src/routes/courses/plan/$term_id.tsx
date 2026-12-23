import { createFileRoute, redirect } from '@tanstack/react-router'
import { z } from 'zod'
import { searchAndFilterParams } from '@/components/Search/url-state'

/** Legacy URL → nested under Quarter Schedule */
export const Route = createFileRoute('/courses/plan/$term_id')({
   validateSearch: z.object(searchAndFilterParams),
   beforeLoad: ({ params, search }) => {
      throw redirect({
         to: '/courses/plan/schedule/$term_id',
         params: { term_id: params.term_id },
         search,
         replace: true,
      })
   },
})
