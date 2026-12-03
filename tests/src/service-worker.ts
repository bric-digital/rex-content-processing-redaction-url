// @ts-nocheck

import rexCorePlugin, {
  registerREXModule,
  REXServiceWorkerModule,
} from '@bric/rex-core/service-worker'
import { DateString } from '@bric/rex-core/types'
import { REXContentProcessorManager } from '@bric/rex-content-processing/library'
import { createListEntry } from '@bric/rex-lists'
import rexPageEventsPlugin from '@bric/rex-page-events/service-worker'
import rexContentProcessingUrlRedactionPlugin from '@bric/rex-content-processing-url-redaction/service-worker'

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
      date: message.when.timestamp(),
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
  const { name, date, ...payload } = record

  return new Promise((resolve) => {
    rexCorePlugin.handleMessage({
      messageType: 'persistEvent',
      name,
      source: 'rex-content-processing-url-redaction-test',
      when: new DateString(new Date(date ?? Date.now())),
      payload,
    }, null, resolve)
  })
}

self['rexCorePlugin'] = rexCorePlugin
self['rexPageEventsPlugin'] = rexPageEventsPlugin
self['rexContentProcessingUrlRedactionPlugin'] = rexContentProcessingUrlRedactionPlugin
self['createListEntry'] = createListEntry
self['REXContentProcessorManager'] = REXContentProcessorManager
self['persistRecord'] = persistRecord

rexCorePlugin.setup()
