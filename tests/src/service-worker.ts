// @ts-nocheck

import rexCorePlugin, {
  registerREXModule,
  REXServiceWorkerModule,
} from '@bric/rex-core/service-worker'
import { DateString } from '@bric/rex-core/types'
import { REXContentProcessorManager } from '@bric/rex-content-processing/library'
import { createListEntry, hasListEntries } from '@bric/rex-lists'
import rexListsPlugin, { listsLoaded } from '@bric/rex-lists/service-worker'
import rexPageEventsPlugin from '@bric/rex-page-events/service-worker'
import rexPDKPlugin from '@bric/rex-passive-data-kit/service-worker'
import rexContentProcessingRedactionUrlPlugin from '@bric/rex-content-processing-redaction-url/service-worker'
import { resolveAddress } from '../../src/address-rules.mts'

self['__capturedEvents'] = []

let processing = Promise.resolve()

// Builds the stored record from a persistEvent and runs the content processors on it, as a collector does.
class EventCaptureModule extends REXServiceWorkerModule {
  moduleName() {
    return 'EventCapture'
  }
  setup() { /* no-op */ }
  handleMessage(message, sender, sendResponse) {
    if (message.messageType !== 'persistEvent') {
      return false
    }

    const record = {
      name: message.name,
      ...message.payload,
    }

    processing = processing
      .then(() => REXContentProcessorManager.getInstance().processContent(record))
      .then((processed) => {
        self['__capturedEvents'].push(processed)
        sendResponse({ messageType: 'persistEvent', handler: 'event-capture', outcome: 'success' })
      })

    return true
  }
}

registerREXModule(new EventCaptureModule())

function persistRecord(record) {
  const { name, ...payload } = record
  const date = record.date

  return new Promise((resolve) => {
    rexCorePlugin.handleMessage({
      messageType: 'persistEvent',
      name,
      source: 'rex-content-processing-redaction-url-test',
      when: new DateString(new Date(date ?? Date.now())),
      payload,
    }, null, resolve)
  })
}

self['rexCorePlugin'] = rexCorePlugin
self['rexPageEventsPlugin'] = rexPageEventsPlugin
self['rexContentProcessingRedactionUrlPlugin'] = rexContentProcessingRedactionUrlPlugin
self['rexPDKPlugin'] = rexPDKPlugin
self['createListEntry'] = createListEntry
self['hasListEntries'] = hasListEntries
self['listsLoaded'] = listsLoaded
self['rexListsPlugin'] = rexListsPlugin
self['resolveAddress'] = resolveAddress
self['REXContentProcessorManager'] = REXContentProcessorManager
self['persistRecord'] = persistRecord

rexCorePlugin.setup()
