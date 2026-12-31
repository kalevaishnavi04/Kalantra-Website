'use strict';
/* HR integration point. NOT CONNECTED.
   Applications are only saved on this server until the team provides the HR system's
   endpoint, its authentication method and the data format it expects.

   When those arrive, implement the call here and return for example
     { status: 'sent', sentAt: new Date().toISOString() }
   Keep credentials in environment variables, never in this repository. */
async function notifyHR(_record, _resumePath) {
  return { status: 'not_configured' };
}

module.exports = { notifyHR };
