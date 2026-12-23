import { Field, Stack, Text } from '@chakra-ui/react'
import type { withForm } from './context'
import { capitalizeWords, defaultValues, isInvalid, orpc, useSearchClient } from '@/helpers'
import {
   EXACT_MATCH_LIMIT,
   searchCompanyOptions,
   searchPositionOptions,
   type EntityOption,
} from '@/helpers/salary-meili'
import { AsyncCreatableSelect } from 'chakra-react-select'
import { useMutation } from '@tanstack/react-query'
import { useStore } from '@tanstack/react-form'
import { useMobile } from '@/hooks'
import { toaster } from '@/components/ui/toaster'
import { asyncComponents } from '@/components/common'
import { useEntityCreateBusy } from './entityCreateBusy'
import { UnmatchedHint, useEntityMatch } from './entityMatch'

function entityValue(id: string | undefined, name: string | undefined): EntityOption | null {
   if (id && name) return { value: id, label: name, variant: 'subtle' }
   return null
}

export default (withForm: withForm) =>
   withForm({
      defaultValues,
      render: ({ form }) => {
         const isMobile = useMobile()
         const { searchClient } = useSearchClient()
         const createBusy = useEntityCreateBusy()
         const createCompany = useMutation(orpc.company.create.mutationOptions())
         const createPosition = useMutation(orpc.position.create.mutationOptions())

         const company = useStore(form.store, s => s.values.company)
         const company_id = useStore(form.store, s => s.values.company_id)
         const position = useStore(form.store, s => s.values.position)
         const position_id = useStore(form.store, s => s.values.position_id)

         const companyMatch = useEntityMatch({
            kind: 'company',
            name: company,
            id: company_id,
            search: name =>
               searchCompanyOptions(searchClient as never, name, EXACT_MATCH_LIMIT),
            onMatch: match => {
               // Listeners would clear the position that came with this company.
               const quiet = { dontUpdateMeta: true, dontRunListeners: true }
               form.setFieldValue('company', match.label, quiet)
               form.setFieldValue('company_id', match.value, quiet)
            },
         })
         const positionMatch = useEntityMatch({
            kind: 'position',
            name: position,
            id: position_id,
            scope: company_id,
            enabled: Boolean(company_id),
            search: name =>
               searchPositionOptions(
                  searchClient as never,
                  name,
                  company_id,
                  EXACT_MATCH_LIMIT,
               ),
            onMatch: match => {
               const quiet = { dontUpdateMeta: true, dontRunListeners: true }
               form.setFieldValue('position', match.label, quiet)
               form.setFieldValue('position_id', match.value, quiet)
            },
         })

         const addCompany = async (name: string) => {
            createBusy.begin('Creating company…')
            try {
               const { company } = await createCompany.mutateAsync({ name })
               form.setFieldValue('company', company.name)
               form.setFieldValue('company_id', company.id)
               toaster.create({ title: 'Company added', type: 'success' })
            } catch (e) {
               console.error(e)
               toaster.create({ title: 'Failed to create company', type: 'error' })
            } finally {
               createBusy.end()
            }
         }

         const addPosition = async (name: string) => {
            if (!company_id) return
            createBusy.begin('Creating position…')
            try {
               const { position } = await createPosition.mutateAsync({ name, company_id })
               form.setFieldValue('position', position.name)
               form.setFieldValue('position_id', position.id)
               toaster.create({ title: 'Position added', type: 'success' })
            } catch (e) {
               console.error(e)
               toaster.create({ title: 'Failed to create position', type: 'error' })
            } finally {
               createBusy.end()
            }
         }

         return (
            <Stack direction={isMobile ? 'column' : 'row'} mb={2} gap={6}>
               <form.Field
                  name='company'
                  listeners={{
                     onChange: ({ value, fieldApi }) => {
                        // A position without an ID came from a link or draft and
                        // still has to be matched against the chosen company.
                        const current = fieldApi.form.getFieldValue('position_id')
                        if (value && current) {
                           fieldApi.form.setFieldValue('position', '')
                           fieldApi.form.setFieldValue('position_id', '')
                        }
                     },
                  }}
               >
                  {field => (
                     <Field.Root required invalid={isInvalid({ field })}>
                        <Field.Label fontSize='md'>
                           {capitalizeWords(field.name)}
                           <Field.RequiredIndicator />
                        </Field.Label>
                        {/*@ts-ignore*/}
                        <AsyncCreatableSelect
                           name='company'
                           required
                           components={asyncComponents}
                           placeholder={company || 'Select a company'}
                           isDisabled={createBusy.busy}
                           isLoading={createCompany.isPending || companyMatch.isMatching}
                           loadingMessage={() => 'Loading…'}
                           noOptionsMessage={() => 'Keep typing — or add a new company'}
                           value={entityValue(
                              form.getFieldValue('company_id'),
                              field.state.value,
                           )}
                           defaultOptions
                           cacheOptions
                           onBlur={field.handleBlur}
                           onChange={(opt: EntityOption | null, meta?: { action?: string }) => {
                              if (!opt) {
                                 if (
                                    meta?.action === 'clear' ||
                                    meta?.action === 'pop-value' ||
                                    meta?.action === 'remove-value'
                                 ) {
                                    field.handleChange('')
                                    form.setFieldValue('company_id', '')
                                    form.setFieldValue('position', '')
                                    form.setFieldValue('position_id', '')
                                 }
                                 return
                              }
                              field.handleChange(opt.label)
                              form.setFieldValue('company_id', opt.value)
                           }}
                           onCreateOption={addCompany}
                           loadOptions={(inputValue, callback) => {
                              const q = inputValue.length >= 1 ? inputValue : field.state.value
                              if (!q || q.length < 1) {
                                 callback([])
                                 return
                              }
                              void searchCompanyOptions(searchClient as never, q)
                                 .then(callback)
                                 .catch(() => callback([]))
                           }}
                           formatCreateLabel={(input: string) => `Add company “${input}”`}
                        />
                        <Field.HelperText>
                           <Text textStyle='2xs' color='fg.muted'>
                              Pick a match or add a new company when none appear
                           </Text>
                        </Field.HelperText>
                        <UnmatchedHint
                           kind='company'
                           name={company}
                           match={companyMatch}
                           disabled={createBusy.busy}
                           onAdd={addCompany}
                        />
                     </Field.Root>
                  )}
               </form.Field>

               <form.Subscribe selector={state => state.values.company_id}>
                  {companyId => (
                     <form.Field name='position'>
                        {field => (
                           <Field.Root required invalid={isInvalid({ field })}>
                              <Field.Label fontSize='md'>
                                 {capitalizeWords(field.name)}
                                 <Field.RequiredIndicator />
                              </Field.Label>
                              {/*@ts-ignore*/}
                              <AsyncCreatableSelect
                                 name='position'
                                 required
                                 components={asyncComponents}
                                 placeholder={position || 'Select a position'}
                                 isDisabled={!companyId || createBusy.busy}
                                 isLoading={createPosition.isPending || positionMatch.isMatching}
                                 loadingMessage={() => 'Loading…'}
                                 noOptionsMessage={() =>
                                    companyId
                                       ? 'Keep typing — or add a new position'
                                       : 'Select a company first'
                                 }
                                 value={entityValue(
                                    form.getFieldValue('position_id'),
                                    field.state.value,
                                 )}
                                 defaultOptions
                                 cacheOptions
                                 onBlur={field.handleBlur}
                                 onChange={(
                                    opt: EntityOption | null,
                                    meta?: { action?: string },
                                 ) => {
                                    if (!opt) {
                                       if (
                                          meta?.action === 'clear' ||
                                          meta?.action === 'pop-value' ||
                                          meta?.action === 'remove-value'
                                       ) {
                                          field.handleChange('')
                                          form.setFieldValue('position_id', '')
                                       }
                                       return
                                    }
                                    field.handleChange(opt.label)
                                    form.setFieldValue('position_id', opt.value)
                                 }}
                                 onCreateOption={addPosition}
                                 loadOptions={(inputValue, callback) => {
                                    if (!companyId) {
                                       callback([])
                                       return
                                    }
                                    const q =
                                       inputValue.length >= 1 ? inputValue : field.state.value
                                    if (!q || q.length < 1) {
                                       callback([])
                                       return
                                    }
                                    void searchPositionOptions(searchClient as never, q, companyId)
                                       .then(callback)
                                       .catch(() => callback([]))
                                 }}
                                 formatCreateLabel={(input: string) => `Add position “${input}”`}
                              />
                              <UnmatchedHint
                                 kind='position'
                                 name={position}
                                 match={positionMatch}
                                 disabled={createBusy.busy}
                                 onAdd={addPosition}
                              />
                           </Field.Root>
                        )}
                     </form.Field>
                  )}
               </form.Subscribe>
            </Stack>
         )
      },
   })
