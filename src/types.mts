import { type ListEntry } from '@bric/rex-lists'

export type OnFailure = 'pass' | 'hide'

export type NotOnAllowlistBehavior = 'category' | 'domain_only'

export interface AddressFields {
  url?: string
  title?: string
  domain?: string
  copies?: string[]
  other_addresses?: string[]
  links?: LinkFields[]
}

// A link's address and its text. When the record's own address is hidden, the link takes its label; when the link's address is hidden, its text is blanked.
export interface LinkFields {
  url: string
  text: string
}

export interface RecordType {
  name: string
  event_name?: string
  container?: string
  fields: AddressFields
}

export interface REXContentProcessingRedactionUrlConfiguration {
  enabled: boolean
  allow_lists?: string[]
  filter_lists?: string[]
  domain_only_lists?: string[]
  on_failure?: OnFailure
  not_on_allowlist_behavior?: NotOnAllowlistBehavior
  record_types?: RecordType[]
}

export interface AddressResult {
  url: string
  title: string
  domain: string
  filtered: boolean
  failed: boolean
  filtered_by_list?: string
  filtered_by_list_entry?: ListEntry
  allowed_by_list?: string
  allowed_by_list_entry?: ListEntry
}
